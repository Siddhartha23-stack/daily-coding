/**
 * Daily Coding self-recovery scheduler.
 *
 * Install one 15-minute trigger. After 08:30 Asia/Kolkata, it checks the
 * dedicated GitHub Actions workflow for today's run:
 * - success: stop checking/dispatching for today
 * - queued or running: wait
 * - missing or failed: dispatch, up to MAX_DISPATCHES_PER_DAY
 *
 * Script Property required: GITHUB_TOKEN (Actions: read/write).
 */
const CONFIG = {
  owner: 'Siddhartha23-stack',
  repo: 'daily-coding',
  workflowFile: 'daily-coding-external.yml',
  branch: 'main',
  timeZone: 'Asia/Kolkata',
  hour: 8,
  minute: 30,
  pollMinutes: 15,
  maxDispatchesPerDay: 3
};

function installDailyCodingTrigger() {
  // Replace old daily trigger(s) so only one watchdog remains.
  ScriptApp.getProjectTriggers()
    .filter(trigger => trigger.getHandlerFunction() === 'triggerDailyCoding')
    .forEach(trigger => ScriptApp.deleteTrigger(trigger));

  ScriptApp.newTrigger('triggerDailyCoding')
    .timeBased()
    .everyMinutes(CONFIG.pollMinutes)
    .create();
}

function triggerDailyCoding() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) {
    console.log('Another scheduler check is already running; skipping this tick.');
    return;
  }

  try {
    const token = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');
    if (!token) throw new Error('Set Script Property GITHUB_TOKEN before running.');

    const now = new Date();
    const localHour = Number(Utilities.formatDate(now, CONFIG.timeZone, 'H'));
    const localMinute = Number(Utilities.formatDate(now, CONFIG.timeZone, 'm'));
    if (localHour < CONFIG.hour || (localHour === CONFIG.hour && localMinute < CONFIG.minute)) {
      console.log('Before 08:30 Asia/Kolkata; no dispatch needed.');
      return;
    }

    const localDate = Utilities.formatDate(now, CONFIG.timeZone, 'yyyy-MM-dd');
    const props = PropertiesService.getScriptProperties();
    const attemptsKey = 'DISPATCH_COUNT_' + localDate;
    const attempts = Number(props.getProperty(attemptsKey) || '0');

    const dayParts = localDate.split('-').map(Number);
    const localMidnightUtc = Date.UTC(dayParts[0], dayParts[1] - 1, dayParts[2]) - (5.5 * 60 * 60 * 1000);
    const createdAfter = new Date(localMidnightUtc).toISOString();

    const baseUrl = 'https://api.github.com/repos/' + CONFIG.owner + '/' + CONFIG.repo;
    const headers = {
      Authorization: 'Bearer ' + token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28'
    };

    const runsResponse = UrlFetchApp.fetch(
      baseUrl + '/actions/workflows/' + CONFIG.workflowFile + '/runs?per_page=100&event=workflow_dispatch&created=%3E%3D' + encodeURIComponent(createdAfter),
      { method: 'get', headers: headers, muteHttpExceptions: true }
    );
    const runsStatus = runsResponse.getResponseCode();
    if (runsStatus !== 200) {
      throw new Error('Could not inspect GitHub Actions runs. HTTP ' + runsStatus + ': ' + runsResponse.getContentText());
    }

    const runs = JSON.parse(runsResponse.getContentText()).workflow_runs || [];
    const todayRuns = runs.filter(run => new Date(run.created_at).getTime() >= localMidnightUtc);
    const latest = todayRuns.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];

    if (latest && latest.conclusion === 'success') {
      props.setProperty('SUCCESS_DATE', localDate);
      console.log('Today\'s Daily Coding workflow succeeded (run #' + latest.run_number + '). No dispatch needed.');
      return;
    }

    if (latest && (latest.status === 'queued' || latest.status === 'in_progress' || latest.status === 'waiting' || latest.status === 'requested')) {
      console.log('Workflow run #' + latest.run_number + ' is ' + latest.status + '; waiting for completion.');
      return;
    }

    if (attempts >= CONFIG.maxDispatchesPerDay) {
      console.error('Daily dispatch limit reached (' + attempts + '). Check GitHub Actions manually.');
      return;
    }

    const dispatchUrl = baseUrl + '/actions/workflows/' + CONFIG.workflowFile + '/dispatches';
    const dispatchResponse = UrlFetchApp.fetch(dispatchUrl, {
      method: 'post',
      contentType: 'application/json',
      headers: headers,
      payload: JSON.stringify({ ref: CONFIG.branch }),
      muteHttpExceptions: true
    });

    const dispatchStatus = dispatchResponse.getResponseCode();
    if (dispatchStatus !== 204) {
      throw new Error('GitHub workflow dispatch failed. HTTP ' + dispatchStatus + ': ' + dispatchResponse.getContentText());
    }

    props.setProperty(attemptsKey, String(attempts + 1));
    console.log('Recovery dispatch accepted for ' + localDate + '. Dispatch count: ' + (attempts + 1));
  } finally {
    lock.releaseLock();
  }
}
