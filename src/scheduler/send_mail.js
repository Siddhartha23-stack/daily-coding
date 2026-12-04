const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

async function sendDailyProblemMail() {
  const statusFile = path.resolve(__dirname, '..', '..', 'daily_problem.json');

  let subject = 'Daily Coding - No Problem Solved Today';
  let html = `
    <h2>Daily Coding Report</h2>
    <p>No coding problem was solved today.</p>
    <p>Date: ${new Date().toISOString().split('T')[0]}</p>
  `;

  if (fs.existsSync(statusFile)) {
    const data = JSON.parse(fs.readFileSync(statusFile, 'utf8'));
    subject = `Daily Coding - ${data.platform}: ${data.name}`;
    html = `
      <h2>Daily Coding Report</h2>
      <p>Problem solved today:</p>
      <ul>
        <li><strong>Platform:</strong> ${data.platform}</li>
        <li><strong>Problem:</strong> ${data.name}</li>
        <li><strong>Difficulty:</strong> ${data.difficulty || 'Unknown'}</li>
        <li><strong>URL:</strong> <a href="${data.url}">${data.url}</a></li>
      </ul>
      <p>Date: ${data.date}</p>
    `;
  }

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER || 'nimmanagotisiddhartha@gmail.com',
      pass: process.env.EMAIL_PASS || '',
    },
  );

  try {
    const info = await transporter.sendMail({
      from: 'nimmanagotisiddhartha@gmail.com',
      to: 'nimmanagotisiddhartha@gmail.com',
      subject,
      html,
    });
    console.log('Email sent:', info.messageId);
  } catch (error) {
    console.error('Failed to send email:', error.message);
  }
}

sendDailyProblemMail().catch(console.error);