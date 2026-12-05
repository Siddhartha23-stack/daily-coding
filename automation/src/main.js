const axios = require('axios');
const nodemailer = require('nodemailer');
const LeetCodeFetcher = require('./fetchers/leetcode');
const CodeforcesFetcher = require('./fetchers/codeforces');
const { validateSolution } = require('./testing/validator');
const { generateSolution } = require('./ai/solver');

const API_ROOT = 'https://api.github.com';

function githubHeaders() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('Missing GitHub Actions GITHUB_TOKEN.');
  return {
    Authorization: 'Bearer ' + token,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28'
  };
}

function repositoryParts() {
  const value = process.env.GITHUB_REPOSITORY || '';
  const parts = value.split('/');
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    throw new Error('GITHUB_REPOSITORY is missing or invalid.');
  }
  return { owner: parts[0], repo: parts[1] };
}

function htmlEscape(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function dateMarker(date) {
  return '<!-- DAILY_CODING_DATE:' + date + ' -->';
}

async function ensureIssueLabel(owner, repo, issueNumber, labelName) {
  const labelsUrl = API_ROOT + '/repos/' + owner + '/' + repo + '/labels';
  try {
    await axios.get(labelsUrl + '/' + encodeURIComponent(labelName), {
      headers: githubHeaders(), timeout: 15000
    });
  } catch (error) {
    if (!error.response || error.response.status !== 404) throw error;
    try {
      await axios.post(labelsUrl, {
        name: labelName,
        color: labelName === 'email-sent' ? '1d76db' : '0e8a16',
        description: labelName === 'email-sent'
          ? 'Solution email successfully sent'
          : 'Solution archived after explicit Accepted confirmation'
      }, { headers: githubHeaders(), timeout: 15000 });
    } catch (createError) {
      if (!createError.response || createError.response.status !== 422) throw createError;
    }
  }
  await axios.post(
    API_ROOT + '/repos/' + owner + '/' + repo + '/issues/' + issueNumber + '/labels',
    { labels: [labelName] },
    { headers: githubHeaders(), timeout: 20000 }
  );
}

function decodeIssuePayload(body) {
  const match = String(body || '').match(/<!-- DAILY_CODING_PAYLOAD:([A-Za-z0-9+/=]+) -->/);
  if (!match) throw new Error('Existing Daily Coding issue is missing its solution payload.');
  const payload = JSON.parse(Buffer.from(match[1], 'base64').toString('utf8'));
  if (!payload.problem || !payload.solution || !payload.solution.code) {
    throw new Error('Existing Daily Coding issue contains an invalid payload.');
  }
  return payload;
}

function problemIdMarker(problem) {
  return '<!-- DAILY_CODING_PROBLEM_ID:' + String(problem.platform || 'leetcode') + ':' + String(problem.id) + ' -->';
}

async function listDailyIssues(owner, repo) {
  const issues = [];
  for (let page = 1; page <= 10; page++) {
    const response = await axios.get(API_ROOT + '/repos/' + owner + '/' + repo + '/issues', {
      headers: githubHeaders(),
      params: { state: 'all', per_page: 100, page, sort: 'created', direction: 'desc' },
      timeout: 30000
    });
    issues.push(...response.data.filter(issue =>
      !issue.pull_request && String(issue.body || '').includes('DAILY_CODING_')
    ));
    if (response.data.length < 100) break;
  }
  return issues;
}

async function getSeenProblemIds(owner, repo) {
  const issues = await listDailyIssues(owner, repo);
  const ids = new Set();
  for (const issue of issues) {
    const body = String(issue.body || '');
    const markerMatch = body.match(/<!-- DAILY_CODING_PROBLEM_ID:([^\s>]+) -->/);
    if (markerMatch) ids.add(String(markerMatch[1]).includes(':') ? String(markerMatch[1]) : 'leetcode:' + String(markerMatch[1]));

    // Backward compatibility: older Daily Coding issues stored the full
    // problem ID only inside the base64 payload, before the visible ID marker existed.
    const payloadMatch = body.match(/<!-- DAILY_CODING_PAYLOAD:([A-Za-z0-9+/=]+) -->/);
    if (payloadMatch) {
      try {
        const payload = JSON.parse(Buffer.from(payloadMatch[1], 'base64').toString('utf8'));
        if (payload.problem && payload.problem.id != null) {
          ids.add(String(payload.problem.platform || 'leetcode') + ':' + String(payload.problem.id));
        }
      } catch (error) {
        console.warn('Could not read stored problem ID from issue #' + issue.number);
      }
    }
  }
  return ids;
}

async function findExistingIssue(owner, repo, problem, date, mode) {
  const issues = await listDailyIssues(owner, repo);
  const byId = issues.find(issue => String(issue.body || '').includes(problemIdMarker(problem)));
  if (byId) return byId;
  if (mode === 'daily') {
    return issues.find(issue => String(issue.body || '').includes(dateMarker(date))) || null;
  }
  return null;
}

function buildIssueBody(payload) {
  const { problem: p, solution: s, sourceDate } = payload;
  const codeFence = '~~~~' + (s.language || 'text');
  const visible = [
    '## Daily Coding challenge',
    '',
    '- **Date:** ' + sourceDate,
    '- **Platform:** ' + (p.platform || 'leetcode'),
    '- **Difficulty:** ' + p.difficulty,
    '- **Problem:** ' + p.url,
    '',
    '## Approach',
    s.approach,
    '',
    '## Complexity',
    '- **Time:** ' + s.time_complexity,
    '- **Space:** ' + s.space_complexity,
    '',
    '## Edge cases',
    ...(s.edge_cases || []).map(item => '- ' + item),
    '',
    '## Test cases',
    ...(s.test_cases || []).map(item => '- ' + item),
    '',
    '## Complete solution (' + s.language + ')',
    codeFence,
    s.code,
    '~~~~',
    '',
    '## Automated validation',
    '- **Status:** ' + (payload.testResult && payload.testResult.status || 'NOT RUN'),
    '- **Details:** ' + (payload.testResult && payload.testResult.reason || 'Validation unavailable'),
    '',
    'Automated sample checks are not equivalent to an official platform Accepted verdict.',
    '',
    '## Manual verification required',
    '1. Open the problem on ' + (p.platform || 'the coding platform') + ' and test this solution yourself.',
    '2. Submit it yourself on the relevant platform.',
    '3. Only if the platform visibly shows **Accepted** for this solution, comment exactly `ACCEPTED` on this issue.',
    '4. A GitHub Actions workflow will then archive the solution in this repository.',
    '',
    '**No code is submitted to any coding platform automatically.** AI-generated solutions may be incorrect and must be tested.',
    '',
    dateMarker(sourceDate),
    problemIdMarker(p),
    '<!-- DAILY_CODING_PAYLOAD:' + Buffer.from(JSON.stringify(payload), 'utf8').toString('base64') + ' -->'
  ];
  return visible.join('\n');
}

async function createOrReuseIssue(owner, repo, problem, sourceDate, mode) {
  const existing = await findExistingIssue(owner, repo, problem, sourceDate, mode);
  if (existing) {
    console.log('Reusing existing Daily Coding issue #' + existing.number + ' for ' + sourceDate);
    return { issue: existing, payload: decodeIssuePayload(existing.body) };
  }

  const solution = await generateSolution(problem);
  const testResult = validateSolution(problem, solution);
  console.log('Automated validation: ' + testResult.status + ' — ' + testResult.reason);
  const compactProblem = {
    platform: problem.platform,
    id: problem.id,
    title: problem.title,
    slug: problem.slug,
    difficulty: problem.difficulty,
    url: problem.url,
    tags: problem.tags || []
  };
  const payload = { problem: compactProblem, solution, sourceDate, testResult };
  const title = '[Daily Coding][' + (problem.platform || 'leetcode') + '] ' + problem.id + ' — ' + problem.title;
  const response = await axios.post(
    API_ROOT + '/repos/' + owner + '/' + repo + '/issues',
    { title, body: buildIssueBody(payload) },
    { headers: githubHeaders(), timeout: 30000 }
  );
  console.log('Created review issue #' + response.data.number);
  return { issue: response.data, payload };
}

function emailText(payload, issueUrl) {
  const p = payload.problem;
  const s = payload.solution;
  return [
    'DAILY CODING SOLUTION — REVIEW REQUIRED',
    '',
    p.title + ' | ' + p.difficulty + ' | ' + (p.platform || 'leetcode'),
    'Problem: ' + p.url,
    'GitHub review issue: ' + issueUrl,
    '',
    'APPROACH',
    s.approach,
    '',
    'COMPLEXITY',
    'Time: ' + s.time_complexity,
    'Space: ' + s.space_complexity,
    '',
    'EDGE CASES',
    ...(s.edge_cases || []).map((item, index) => (index + 1) + '. ' + item),
    '',
    'TEST CASES',
    ...(s.test_cases || []).map((item, index) => (index + 1) + '. ' + item),
    '',
    'COMPLETE SOLUTION (' + s.language + ')',
    'The same code is attached as a source file for easy opening and copying.',
    '',
    s.code,
    '',
    'AUTOMATED VALIDATION',
    'Status: ' + (payload.testResult && payload.testResult.status || 'NOT RUN'),
    'Details: ' + (payload.testResult && payload.testResult.reason || 'Validation unavailable'),
    'This check does not establish an official Accepted verdict.',
    '',
    'MANUAL VERIFICATION',
    'Test and submit the solution yourself on ' + (p.platform || 'the platform') + '. Nothing is submitted automatically.',
    'Only after LeetCode visibly shows Accepted, comment exactly ACCEPTED on the GitHub issue to archive it.'
  ].join('\n');
}

function solutionFileExtension(language) {
  const value = String(language || '').toLowerCase();
  if (value === 'javascript' || value === 'js') return 'js';
  if (value === 'typescript' || value === 'ts') return 'ts';
  if (value === 'cpp' || value === 'c++') return 'cpp';
  if (value === 'java') return 'java';
  if (value === 'c') return 'c';
  return 'py';
}
function emailHtml(payload, issueUrl) {
  const p = payload.problem;
  const s = payload.solution;
  const list = values => (values || []).map(value => '<li>' + htmlEscape(value) + '</li>').join('');
  return `<div style="font-family:Arial,sans-serif;max-width:760px;margin:auto;color:#202124">
    <h2>Daily Coding Solution — Review Required</h2>
    <p><b>${htmlEscape(p.title)}</b> · ${htmlEscape(p.difficulty)} · ${htmlEscape(p.platform || 'leetcode')}</p>
    <p><a href="${htmlEscape(p.url)}">Open problem on ${htmlEscape(p.platform || 'the platform')}</a></p>
    <h3>Approach</h3><p>${htmlEscape(s.approach).replace(/\n/g, '<br>')}</p>
    <h3>Complexity</h3><p>Time: ${htmlEscape(s.time_complexity)}<br>Space: ${htmlEscape(s.space_complexity)}</p>
    <h3>Automated validation</h3><p><b>${htmlEscape(payload.testResult && payload.testResult.status || 'NOT RUN')}</b> — ${htmlEscape(payload.testResult && payload.testResult.reason || 'Validation unavailable')}</p><p>This does not establish an official Accepted verdict.</p><h3>Edge cases</h3><ul>${list(s.edge_cases)}</ul>
    <h3>Test cases</h3><ul>${list(s.test_cases)}</ul>
    <h3>Complete solution (${htmlEscape(s.language)})</h3>
    <p>The solution is also attached as a source file so you can open it and copy the code easily.</p>\n    <pre style="white-space:pre;background:#f4f4f4;padding:16px;border-radius:8px;overflow-x:auto;font-family:Consolas,Monaco,monospace;font-size:13px;line-height:1.5;user-select:text"><code>${htmlEscape(s.code)}</code></pre>
    <p><b>Important:</b> This is an AI-generated suggestion. Test and submit it yourself on ${htmlEscape(p.platform || 'the platform')}. Nothing has been submitted or archived automatically.</p>
    <p><a href="${htmlEscape(issueUrl)}">Open GitHub review issue</a></p>
    <p>Only after the platform visibly shows <b>Accepted</b>, comment exactly <code>ACCEPTED</code> on that issue to archive the solution.</p>
  </div>`;
}

async function sendSolutionEmail(payload, issue) {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  if (!user || !pass) throw new Error('Missing EMAIL_USER or EMAIL_PASS GitHub Actions secret.');

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: { user, pass }
  });

  await transporter.sendMail({
    from: '"Daily Coding Automation" <' + user + '>',
    to: process.env.EMAIL_TO || user,
    subject: 'Daily Coding — ' + payload.problem.title + ' (review required)',
    text: emailText(payload, issue.html_url),
    html: emailHtml(payload, issue.html_url),
    attachments: [{
      filename: 'solution.' + solutionFileExtension(payload.solution.language),
      content: payload.solution.code,
      contentType: 'text/plain; charset=utf-8'
    }]
  });
  console.log('Solution email sent. Review issue: ' + issue.html_url);
}

async function runDailyAutomation() {
  const mode = process.env.RUN_MODE === 'random' ? 'random' : 'daily';
  const platform = mode === 'daily' ? 'leetcode' : String(process.env.INPUT_PLATFORM || 'leetcode').toLowerCase();
  if (!['leetcode', 'codeforces'].includes(platform)) throw new Error('Unsupported platform: ' + platform + '. Choose leetcode or codeforces.');
  const fetcher = platform === 'codeforces' ? new CodeforcesFetcher() : new LeetCodeFetcher();
  const { owner, repo } = repositoryParts();
  let problem;

  if (mode === 'random') {
    console.log('Manual run detected: selecting a random unseen ' + platform + ' problem...');
    const allSeen = await getSeenProblemIds(owner, repo);
    const seenIds = new Set(Array.from(allSeen).filter(id => id.startsWith(platform + ':')).map(id => id.slice(platform.length + 1)));
    console.log('Previously sent ' + platform + ' problem IDs found: ' + seenIds.size);
    problem = await fetcher.getRandomUnseenProblem(seenIds);
  } else {
    console.log('Scheduled run detected: fetching the LeetCode Daily Challenge...');
    problem = await fetcher.getDailyProblem();
  }

  if (!problem) throw new Error('Could not fetch a LeetCode problem.');
  const sourceDate = problem.date || new Date().toISOString().slice(0, 10);
  console.log('Preparing ' + mode + ' solution for: ' + problem.title + ' (' + sourceDate + ')');

  const { issue, payload } = await createOrReuseIssue(owner, repo, problem, sourceDate, mode);
  const labels = (issue.labels || []).map(label => typeof label === 'string' ? label : label.name);
  if (labels.includes('archived')) {
    console.log('This challenge is already archived. No duplicate email sent.');
    return;
  }
  if (labels.includes('email-sent')) {
    console.log('Email already sent for this challenge. Duplicate trigger safely skipped.');
    return;
  }
  await sendSolutionEmail(payload, issue);
  await ensureIssueLabel(owner, repo, issue.number, 'email-sent');
  console.log('Marked issue #' + issue.number + ' as email-sent.');
}

runDailyAutomation().catch(error => {
  console.error('Daily automation failed:', error.response && error.response.data || error.message);
  process.exit(1);
});
