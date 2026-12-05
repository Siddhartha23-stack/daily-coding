/**
 * Daily Coding external scheduler.
 * Deploy this in Google Apps Script, set the Script Property GITHUB_TOKEN,
 * then run installDailyCodingTrigger() once manually.
 */
const CONFIG = {
  owner: 'Siddhartha23-stack',
  repo: 'daily-coding',
  workflowFile: 'daily-coding.yml',
  branch: 'main',
  timeZone: 'Asia/Kolkata',
  hour: 8,
  minute: 30
};

function installDailyCodingTrigger() {
  // Prevent duplicate time-driven triggers for this handler.
  ScriptApp.getProjectTriggers()
    .filter(trigger => trigger.getHandlerFunction() === 'triggerDailyCoding')
    .forEach(trigger => ScriptApp.deleteTrigger(trigger));

  ScriptApp.newTrigger('triggerDailyCoding')
    .timeBased()
    .everyDays(1)
    .atHour(CONFIG.hour)
    .nearMinute(CONFIG.minute)
    .inTimezone(CONFIG.timeZone)
    .create();
}

function triggerDailyCoding() {
  const token = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');
  if (!token) throw new Error('Set Script Property GITHUB_TOKEN before running.');

  const url = 'https://api.github.com/repos/' + CONFIG.owner + '/' + CONFIG.repo +
    '/actions/workflows/' + CONFIG.workflowFile + '/dispatches';

  let lastError;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = UrlFetchApp.fetch(url, {
        method: 'post',
        contentType: 'application/json',
        headers: {
          Authorization: 'Bearer ' + token,
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28'
        },
        payload: JSON.stringify({
          ref: CONFIG.branch,
          inputs: { run_type: 'daily', platform: 'leetcode' }
        }),
        muteHttpExceptions: true
      });

      const status = response.getResponseCode();
      if (status === 204) {
        console.log('Daily LeetCode challenge dispatch accepted by GitHub.');
        return;
      }
      lastError = new Error('GitHub workflow dispatch failed. HTTP ' + status + ': ' +
        response.getContentText());
      if (status < 500 && status !== 429) throw lastError;
    } catch (error) {
      lastError = error;
    }

    if (attempt < 3) Utilities.sleep(attempt * 2000);
  }
  throw lastError || new Error('GitHub dispatch failed after 3 attempts.');
}
