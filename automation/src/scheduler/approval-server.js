const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const axios = require('axios');
const nodemailer = require('nodemailer');

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '../../data');
const BASE_URL = (process.env.PUBLIC_BASE_URL || '').replace(/\/$/, '');
const API_SECRET = process.env.APPROVAL_API_SECRET || '';
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || '';
const GITHUB_OWNER = process.env.GITHUB_USERNAME || 'Siddhartha23-stack';
const GITHUB_REPO = process.env.GITHUB_REPO || 'daily-coding';

fs.mkdirSync(DATA_DIR, { recursive: true });

function htmlEscape(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}
function send(res, status, body, type = 'text/html; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 1024 * 1024) {
        reject(new Error('Request body too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      try { resolve(JSON.parse(raw || '{}')); } catch { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}
function timingSafeEqualText(a, b) {
  const aa = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return aa.length === bb.length && crypto.timingSafeEqual(aa, bb);
}
function recordPath(id) {
  if (!/^[a-f0-9-]{36}$/i.test(id)) throw new Error('Invalid request id');
  return path.join(DATA_DIR, id + '.json');
}
function saveRecord(record) {
  const target = recordPath(record.id);
  const temp = target + '.tmp';
  fs.writeFileSync(temp, JSON.stringify(record, null, 2), { mode: 0o600 });
  fs.renameSync(temp, target);
}
function loadRecord(id) {
  return JSON.parse(fs.readFileSync(recordPath(id), 'utf8'));
}
function findByToken(token) {
  const hash = crypto.createHash('sha256').update(token).digest('hex');
  for (const name of fs.readdirSync(DATA_DIR).filter(n => n.endsWith('.json'))) {
    const record = JSON.parse(fs.readFileSync(path.join(DATA_DIR, name), 'utf8'));
    if (record.tokenHash && timingSafeEqualText(record.tokenHash, hash)) return record;
  }
  return null;
}
function emailHtml(record, approvalLink) {
  const p = record.problem;
  const s = record.solution;
  const code = htmlEscape(s.code);
  const bullets = values => (values || []).map(v => '<li>' + htmlEscape(v) + '</li>').join('');
  return `<div style="font-family:Arial,sans-serif;max-width:760px;margin:auto;color:#202124">
    <h2>Daily Coding Solution — Review Required</h2>
    <p><b>${htmlEscape(p.title)}</b> · ${htmlEscape(p.difficulty)} · LeetCode</p>
    <p><a href="${htmlEscape(p.url)}">Open problem on LeetCode</a></p>
    <h3>Approach</h3><p>${htmlEscape(s.approach).replace(/\n/g,'<br>')}</p>
    <h3>Complexity</h3><p>Time: ${htmlEscape(s.time_complexity)}<br>Space: ${htmlEscape(s.space_complexity)}</p>
    <h3>Edge cases</h3><ul>${bullets(s.edge_cases)}</ul>
    <h3>Test cases</h3><ul>${bullets(s.test_cases)}</ul>
    <h3>Complete solution (${htmlEscape(s.language)})</h3>
    <pre style="white-space:pre-wrap;background:#f4f4f4;padding:16px;border-radius:8px"><code>${code}</code></pre>
    <p><b>Important:</b> This is an AI-generated suggestion. Test it yourself on LeetCode. Nothing has been submitted or archived.</p>
    <p><a href="${htmlEscape(approvalLink)}">Review solution and confirm Accepted verdict</a></p>
  </div>`;
}
async function githubPut(filePath, content) {
  if (!GITHUB_TOKEN) throw new Error('GITHUB_TOKEN is not configured on approval service.');
  const url = 'https://api.github.com/repos/' + GITHUB_OWNER + '/' + GITHUB_REPO + '/contents/' + filePath.split('/').map(encodeURIComponent).join('/');
  const headers = {
    Authorization: 'Bearer ' + GITHUB_TOKEN,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28'
  };
  let sha;
  try {
    const existing = await axios.get(url, { headers, timeout: 20000 });
    sha = existing.data.sha;
  } catch (error) {
    if (!error.response || error.response.status !== 404) throw error;
  }
  const body = {
    message: 'Archive accepted LeetCode solution: ' + path.basename(path.dirname(filePath)),
    content: Buffer.from(content, 'utf8').toString('base64')
  };
  if (sha) body.sha = sha;
  await axios.put(url, body, { headers, timeout: 30000 });
}
function slugify(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);
}
async function archive(record) {
  const problem = record.problem;
  const solution = record.solution;
  const folder = 'problems/leetcode/' + String(problem.id).replace(/[^a-zA-Z0-9_-]/g, '') + '-' + slugify(problem.title);
  const extension = solution.language === 'javascript' ? 'js' : solution.language === 'cpp' ? 'cpp' : solution.language === 'java' ? 'java' : solution.language === 'c' ? 'c' : 'py';
  const readme = [
    '# ' + problem.title,
    '',
    '- Platform: LeetCode',
    '- Difficulty: ' + problem.difficulty,
    '- Problem: ' + problem.url,
    '- Accepted verdict: explicitly confirmed by the user before archival',
    '',
    '## Approach',
    solution.approach,
    '',
    '## Complexity',
    '- Time: ' + solution.time_complexity,
    '- Space: ' + solution.space_complexity,
    '',
    '## Edge cases',
    ...(solution.edge_cases || []).map(x => '- ' + x),
    '',
    '## Test cases',
    ...(solution.test_cases || []).map(x => '- ' + x)
  ].join('\n');
  await githubPut(folder + '/README.md', readme);
  await githubPut(folder + '/solution.' + extension, solution.code);
}
async function handle(req, res) {
  const url = new URL(req.url, 'http://localhost');
  if (req.method === 'GET' && url.pathname === '/health') return send(res, 200, 'ok', 'text/plain');
  if (req.method === 'POST' && url.pathname === '/api/requests') {
    if (!API_SECRET || !timingSafeEqualText(req.headers['x-automation-secret'] || '', API_SECRET)) {
      return send(res, 401, 'Unauthorized', 'text/plain');
    }
    const body = await readBody(req);
    const p = body.problem || {};
    const s = body.solution || {};
    if (!p.id || !p.title || !p.url || !s.code || !s.approach) return send(res, 400, 'Missing problem or solution fields', 'text/plain');
    if (!BASE_URL.startsWith('https://')) return send(res, 500, 'PUBLIC_BASE_URL must be an HTTPS URL', 'text/plain');
    const id = crypto.randomUUID();
    const token = crypto.randomBytes(32).toString('hex');
    const record = {
      id, tokenHash: crypto.createHash('sha256').update(token).digest('hex'),
      status: 'pending', createdAt: new Date().toISOString(),
      problem: p, solution: s
    };
    saveRecord(record);
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com', port: 587, secure: false,
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    });
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_TO || process.env.EMAIL_USER,
      subject: 'Daily Coding — ' + p.title + ' (review required)',
      html: emailHtml(record, BASE_URL + '/review/' + token)
    });
    return send(res, 201, JSON.stringify({ requestId: id }), 'application/json');
  }
  const reviewMatch = url.pathname.match(/^\/review\/([a-f0-9]{64})$/);
  if (req.method === 'GET' && reviewMatch) {
    const record = findByToken(reviewMatch[1]);
    if (!record) return send(res, 404, '<h2>Approval link not found</h2>');
    if (record.status !== 'pending') return send(res, 200, '<h2>This request is already ' + htmlEscape(record.status) + '.</h2>');
    return send(res, 200, `<!doctype html><html><head><meta name="viewport" content="width=device-width"><title>Confirm Accepted</title></head><body style="font-family:Arial;max-width:650px;margin:48px auto;padding:16px"><h2>${htmlEscape(record.problem.title)}</h2><p>First, submit and test this solution yourself on LeetCode. This page does not submit code.</p><p>Only continue if LeetCode visibly shows the verdict <b>Accepted</b> for this solution.</p><form method="POST" action="/approve/${reviewMatch[1]}"><label><input type="checkbox" name="accepted" value="yes" required> I confirm LeetCode shows Accepted for this solution.</label><p><button type="submit">I confirm Accepted — archive to GitHub</button></p></form></body></html>`);
  }
  const approveMatch = url.pathname.match(/^\/approve\/([a-f0-9]{64})$/);
  if (req.method === 'POST' && approveMatch) {
    const record = findByToken(approveMatch[1]);
    if (!record) return send(res, 404, '<h2>Approval link not found</h2>');
    if (record.status !== 'pending') return send(res, 409, '<h2>This request has already been processed.</h2>');
    const raw = await new Promise((resolve, reject) => {
      let data = '';
      req.on('data', chunk => { data += chunk; if (data.length > 4096) reject(new Error('Form too large')); });
      req.on('end', () => resolve(data));
      req.on('error', reject);
    });
    const form = new URLSearchParams(raw);
    if (form.get('accepted') !== 'yes') return send(res, 400, '<h2>Confirmation is required.</h2>');
    record.status = 'archiving';
    record.confirmedAt = new Date().toISOString();
    saveRecord(record);
    try {
      await archive(record);
      record.status = 'archived';
      record.archivedAt = new Date().toISOString();
      saveRecord(record);
      return send(res, 200, '<h2>Archived to GitHub.</h2><p>Your explicit Accepted confirmation was recorded.</p>');
    } catch (error) {
      // Keep the same one-time link retryable. If README was written but the
      // solution write failed, the next attempt updates README and completes.
      record.status = 'pending';
      record.lastArchiveError = String(error.message).slice(0, 500);
      saveRecord(record);
      console.error('GitHub archive failed:', error.message);
      return send(res, 500, '<h2>Archival failed.</h2><p>No platform submission was made. Contact the repository maintainer or retry after checking the service logs.</p>');
    }
  }
  return send(res, 404, 'Not found', 'text/plain');
}
http.createServer((req, res) => {
  handle(req, res).catch(error => {
    console.error(error);
    if (!res.headersSent) send(res, 500, 'Internal server error', 'text/plain');
  });
}).listen(PORT, () => console.log('Approval service listening on port ' + PORT));
