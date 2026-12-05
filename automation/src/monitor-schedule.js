const axios = require('axios');
const nodemailer = require('nodemailer');

const ownerRepo = process.env.GITHUB_REPOSITORY || '';
const token = process.env.GITHUB_TOKEN;
const emailUser = process.env.EMAIL_USER;
const emailPass = process.env.EMAIL_PASS;
const emailTo = process.env.EMAIL_TO || emailUser;
const workflowFile = process.env.DAILY_WORKFLOW_FILE || 'daily-coding-external.yml';

async function main() {
  if (!ownerRepo.includes('/') || !token || !emailUser || !emailPass || !emailTo) {
    throw new Error('Missing repository, GitHub token, or email configuration.');
  }

  const [owner, repo] = ownerRepo.split('/');
  const now = new Date();
  const utcDate = now.toISOString().slice(0, 10);
  const expectedStart = new Date(utcDate + 'T03:00:00Z');

  const response = await axios.get(
    'https://api.github.com/repos/' + owner + '/' + repo + '/actions/workflows/' + workflowFile + '/runs',
    {
      headers: {
        Authorization: 'Bearer ' + token,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28'
      },
      params: { per_page: 100, event: 'workflow_dispatch', created: '>=' + expectedStart.toISOString() },
      timeout: 30000
    }
  );

  const runs = response.data.workflow_runs || [];
  const todayRun = runs.find(run => new Date(run.created_at) >= expectedStart);

  if (todayRun && (todayRun.conclusion === 'success' || todayRun.status === 'in_progress' || todayRun.status === 'queued')) {
    console.log('Daily workflow exists and is ' + todayRun.status + (todayRun.conclusion ? ' (' + todayRun.conclusion + ')' : '') + '. No alert needed.');
    return;
  }

  const reason = todayRun
    ? 'The scheduled workflow started but finished with conclusion: ' + (todayRun.conclusion || 'unknown') + '.'
    : 'No Google Apps Script-triggered daily run was found after 08:30 Asia/Kolkata today.';

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: { user: emailUser, pass: emailPass }
  });

  await transporter.sendMail({
    from: '"Daily Coding Monitor" <' + emailUser + '>',
    to: emailTo,
    subject: 'Daily Coding alert — ' + utcDate,
    text: [
      'Daily Coding did not complete normally today.',
      '',
      reason,
      '',
      'Check GitHub Actions: https://github.com/' + ownerRepo + '/actions',
      'You can manually run Daily Coding Automation and select LeetCode.',
      '',
      'This monitor only sends an alert. It does not submit or archive any solution.'
    ].join('\n')
  });

  console.log('Monitoring alert email sent: ' + reason);
}

main().catch(error => {
  console.error(error.response ? 'Monitor failed: HTTP ' + error.response.status : error.message);
  process.exitCode = 1;
});
