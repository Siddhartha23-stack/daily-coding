const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

async function sendDailyProblemMail() {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  const recipient = process.env.EMAIL_TO || user;
  if (!user || !pass || !recipient) throw new Error('Set EMAIL_USER, EMAIL_PASS, and EMAIL_TO (or EMAIL_TO=EMAIL_USER).');

  const statusFile = path.resolve(__dirname, '..', '..', 'daily_problem.json');
  const data = fs.existsSync(statusFile) ? JSON.parse(fs.readFileSync(statusFile, 'utf8')) : {};
  const subject = `Daily Coding - Accepted: ${data.name || data.title || 'Solution pushed'}`;
  const html = `<h2>Daily Coding</h2><p>Accepted solution pushed to GitHub.</p><p><strong>Platform:</strong> ${data.platform || 'Unknown'}</p><p><strong>Problem:</strong> ${data.name || data.title || 'Unknown'}</p><p><strong>Submission:</strong> <a href="${data.submissionUrl || '#'}">${data.submissionUrl || 'Not provided'}</a></p><p><strong>Repository:</strong> ${data.repositoryPath || 'problems/'}</p>`;
  const transporter = nodemailer.createTransport({ host: 'smtp.gmail.com', port: 587, secure: false, auth: { user, pass } });
  const info = await transporter.sendMail({ from: user, to: recipient, subject, html });
  console.log('Accepted-solution email sent:', info.messageId);
}

sendDailyProblemMail().catch(error => { console.error('Email failed:', error.message); process.exit(1); });
