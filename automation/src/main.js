const axios = require('axios');
const LeetCodeFetcher = require('./fetchers/leetcode');
const { generateSolution } = require('./ai/solver');

async function runDailyAutomation() {
  console.log('Fetching LeetCode Daily Challenge...');
  const problem = await new LeetCodeFetcher().getDailyProblem();
  if (!problem) throw new Error('Could not fetch the LeetCode Daily Challenge.');

  console.log('Generating solution for: ' + problem.title);
  const solution = await generateSolution(problem);
  const approvalUrl = process.env.APPROVAL_SERVICE_URL;
  const apiSecret = process.env.APPROVAL_API_SECRET;
  if (!approvalUrl || !apiSecret) {
    throw new Error('Missing APPROVAL_SERVICE_URL or APPROVAL_API_SECRET GitHub Actions secret.');
  }

  const response = await axios.post(
    approvalUrl.replace(/\/$/, '') + '/api/requests',
    { problem, solution, sourceDate: new Date().toISOString().slice(0, 10) },
    { headers: { 'x-automation-secret': apiSecret }, timeout: 30000 }
  );
  console.log('Solution sent for review. It has NOT been archived. Request: ' + response.data.requestId);
}

runDailyAutomation().catch(error => {
  console.error('Daily automation failed:', error.response && error.response.data || error.message);
  process.exit(1);
});
