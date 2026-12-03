const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const config = require('./config');
const CodeforcesFetcher = require('./fetchers/codeforces');
const LeetCodeFetcher = require('./fetchers/leetcode');
const { SolutionGenerator } = require('./solver/solution-generator');
const { generateSolutionPath, createSolutionFile } = require('./solver/template');

function syntaxCheck(file) {
  const result = spawnSync('python', ['-m', 'py_compile', file], { encoding: 'utf8' });
  if (result.status !== 0) throw new Error(`Python syntax check failed: ${result.stderr || result.stdout}`);
}

async function runDailyAutomation() {
  console.log('=== Daily Coding: generate submission drafts ===');
  const fetchers = { leetcode: new LeetCodeFetcher(), codeforces: new CodeforcesFetcher() };
  const generator = new SolutionGenerator(config.ai);
  const drafted = [];
  const failed = [];

  for (const platform of config.platforms) {
    const fetcher = fetchers[platform];
    if (!fetcher) { console.warn(`Skipping unsupported platform: ${platform}`); continue; }
    try {
      console.log(`[${platform}] Fetching problem...`);
      const problem = await fetcher.getDailyProblem();
      if (!problem) throw new Error('Fetcher returned no problem.');
      console.log(`[${platform}] Generating Python solution for ${problem.title || problem.name}`);
      const code = await generator.generate(problem);
      const directory = generateSolutionPath(platform, problem.id, problem.title || problem.name);
      const solutionFile = createSolutionFile(directory, platform, problem, code);
      syntaxCheck(solutionFile);
      drafted.push({ platform, id: problem.id, title: problem.title || problem.name, url: problem.url, path: path.relative(process.cwd(), directory).replace(/\\/g, '/') });
      console.log(`[${platform}] Draft ready: ${solutionFile}`);
    } catch (error) {
      failed.push({ platform, error: error.message });
      console.error(`[${platform}] ${error.message}`);
    }
  }

  const out = { generatedAt: new Date().toISOString(), drafts: drafted, failures: failed, pushed: false, submissionMode: 'manual', pushGate: 'user-confirmed-accepted-verdict' };
  const statusPath = path.join(__dirname, '..', 'daily_problem.json');
  fs.writeFileSync(statusPath, JSON.stringify(out, null, 2) + '\n');
  console.log(`\nDrafts generated: ${drafted.length}; failures: ${failed.length}. No Git push performed.`);
  if (!drafted.length) process.exitCode = 1;
}

runDailyAutomation().catch(error => { console.error('Fatal:', error.message); process.exit(1); });
