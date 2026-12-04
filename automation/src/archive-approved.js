const fs = require('fs');
const path = require('path');
const axios = require('axios');

const API_ROOT = 'https://api.github.com';

function headers() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error('Missing GITHUB_TOKEN.');
  return {
    Authorization: 'Bearer ' + token,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28'
  };
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

function slugify(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);
}

async function putFile(owner, repo, filePath, content, message) {
  const url = API_ROOT + '/repos/' + owner + '/' + repo + '/contents/' +
    filePath.split('/').map(encodeURIComponent).join('/');
  let sha;
  try {
    const existing = await axios.get(url, { headers: headers(), timeout: 20000 });
    sha = existing.data.sha;
  } catch (error) {
    if (!error.response || error.response.status !== 404) throw error;
  }
  const body = {
    message,
    content: Buffer.from(content, 'utf8').toString('base64')
  };
  if (sha) body.sha = sha;
  await axios.put(url, body, { headers: headers(), timeout: 30000 });
}

async function addIssueComment(owner, repo, issueNumber, body) {
  await axios.post(
    API_ROOT + '/repos/' + owner + '/' + repo + '/issues/' + issueNumber + '/comments',
    { body },
    { headers: headers(), timeout: 20000 }
  );
}

async function addArchivedLabel(owner, repo, issueNumber) {
  const labelsUrl = API_ROOT + '/repos/' + owner + '/' + repo + '/labels';
  try {
    await axios.get(labelsUrl + '/archived', { headers: headers(), timeout: 15000 });
  } catch (error) {
    if (!error.response || error.response.status !== 404) throw error;
    await axios.post(labelsUrl, { name: 'archived', color: '0e8a16', description: 'Solution archived after explicit Accepted confirmation' }, { headers: headers(), timeout: 15000 });
  }
  const issueLabelsUrl = API_ROOT + '/repos/' + owner + '/' + repo + '/issues/' + issueNumber + '/labels';
  await axios.post(issueLabelsUrl, { labels: ['archived'] }, { headers: headers(), timeout: 20000 });
}

async function main() {
  const eventPath = process.env.GITHUB_EVENT_PATH;
  const repository = process.env.GITHUB_REPOSITORY || '';
  const [owner, repo] = repository.split('/');
  if (!eventPath || !owner || !repo) fail('Missing GitHub event context.');

  const event = JSON.parse(fs.readFileSync(eventPath, 'utf8'));
  let issue = event.issue;
  const comment = event.comment;
  if (!issue || !comment || issue.pull_request) fail('This event is not a normal issue comment.');
  const issueResponse = await axios.get(API_ROOT + '/repos/' + owner + '/' + repo + '/issues/' + issue.number, {
    headers: headers(), timeout: 20000
  });
  issue = issueResponse.data;
  if (String(comment.body || '').trim() !== 'ACCEPTED') {
    console.log('Comment is not the exact ACCEPTED confirmation. No archival performed.');
    return;
  }

  const actor = String(comment.user && comment.user.login || '').toLowerCase();
  if (!actor || actor !== owner.toLowerCase()) {
    fail('Only the repository owner can confirm archival. No files were changed.');
  }

  const labels = (issue.labels || []).map(label => typeof label === 'string' ? label : label.name);
  if (labels.includes('archived')) {
    console.log('This issue is already archived. No duplicate archival performed.');
    return;
  }

  const body = String(issue.body || '');
  const match = body.match(/<!-- DAILY_CODING_PAYLOAD:([A-Za-z0-9+/=]+) -->/);
  if (!match) fail('The issue does not contain a valid Daily Coding payload.');

  const payload = JSON.parse(Buffer.from(match[1], 'base64').toString('utf8'));
  const problem = payload.problem || {};
  const solution = payload.solution || {};
  if (!problem.id || !problem.title || !problem.url || !solution.code || !solution.approach) {
    fail('The issue payload is missing required problem or solution fields.');
  }

  const platform = String(problem.platform || 'leetcode').toLowerCase();
  const folder = 'problems/' + platform + '/'+
    String(problem.id).replace(/[^a-zA-Z0-9_-]/g, '') + '-' + slugify(problem.title);
  const language = String(solution.language || 'python').toLowerCase();
  const extension = language === 'javascript' ? 'js' :
    language === 'cpp' ? 'cpp' : language === 'java' ? 'java' :
    language === 'c' ? 'c' : 'py';

  const readme = [
    '# ' + problem.title,
    '',
    '- Platform: ' + platform,
    '- Difficulty: ' + (problem.difficulty || 'Unknown'),
    '- Problem: ' + problem.url,
    '- Accepted verdict: explicitly confirmed by the repository owner on GitHub',
    '',
    '## Approach',
    solution.approach,
    '',
    '## Complexity',
    '- Time: ' + (solution.time_complexity || 'Not provided'),
    '- Space: ' + (solution.space_complexity || 'Not provided'),
    '',
    '## Edge cases',
    ...(Array.isArray(solution.edge_cases) ? solution.edge_cases.map(x => '- ' + x) : []),
    '',
    '## Test cases',
    ...(Array.isArray(solution.test_cases) ? solution.test_cases.map(x => '- ' + x) : [])
  ].join('\n');

  await putFile(owner, repo, folder + '/README.md', readme,
    'Archive accepted ' + platform + ' solution: ' + problem.title);
  await putFile(owner, repo, folder + '/solution.' + extension, solution.code,
    'Archive accepted ' + platform + ' solution code: ' + problem.title);

  await addArchivedLabel(owner, repo, issue.number);
  await addIssueComment(owner, repo, issue.number,
    'Archived to `' + folder + '/`. Your explicit ACCEPTED confirmation was recorded. No code was submitted to any coding platform by this workflow.');

  console.log('Successfully archived issue #' + issue.number + ' to ' + folder);
}

main().catch(error => {
  console.error('Archival failed:', error.response && error.response.data || error.message);
  process.exit(1);
});
