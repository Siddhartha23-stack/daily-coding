const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

function normalize(value) {
  return String(value || '').trim().split(/\s+/).join(' ');
}

function executePython(code, input) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'daily-coding-'));
  const file = path.join(dir, 'main.py');
  fs.writeFileSync(file, code, 'utf8');
  try {
    const result = spawnSync('docker', [
      'run', '--rm', '--network', 'none', '--memory=128m', '--cpus=1',
      '--pids-limit=32', '--cap-drop=ALL', '--security-opt=no-new-privileges', '--read-only', '--tmpfs', '/tmp:rw,noexec,nosuid,size=16m',
      '-i', '-v', dir + ':/work:ro', '-w', '/work',
      'python:3.12-alpine', 'python', '-I', '-S', '/work/main.py'
    ], {
      input: input || '', encoding: 'utf8', timeout: 15000,
      maxBuffer: 1024 * 1024,
      env: { PATH: process.env.PATH || '/usr/bin:/bin', HOME: os.tmpdir() }
    });
    if (result.error) throw result.error;
    return result;
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function validateSolution(problem, solution) {
  const language = String(solution.language || '').toLowerCase();
  if (!['python', 'python3'].includes(language)) {
    return { status: 'NOT RUN', reason: 'The isolated runner currently supports Python only.' };
  }

  if (problem.platform === 'codeforces') {
    const samples = problem.sampleTests || [];
    if (!samples.length) return { status: 'NOT RUN', reason: 'No public sample tests could be extracted.' };
    for (let i = 0; i < samples.length; i++) {
      try {
        const result = executePython(solution.code, samples[i].input + '\n');
        if (result.status !== 0) {
          return { status: 'FAIL', reason: 'Sample ' + (i + 1) + ' exited unsuccessfully: ' + String(result.stderr || '').slice(0, 500) };
        }
        if (normalize(result.stdout) !== normalize(samples[i].output)) {
          return {
            status: 'FAIL',
            reason: 'Sample ' + (i + 1) + ' output mismatch.',
            expected: samples[i].output,
            actual: String(result.stdout || '').trim()
          };
        }
      } catch (error) {
        return { status: 'NOT RUN', reason: 'Isolated execution unavailable: ' + error.message };
      }
    }
    return { status: 'PASS', reason: 'All ' + samples.length + ' public sample tests passed in an isolated container.' };
  }

  if (problem.platform === 'leetcode') {
    if (!solution.test_harness) {
      return { status: 'NOT RUN', reason: 'No executable LeetCode test harness was generated.' };
    }
    try {
      const result = executePython(solution.code + '\n\n' + solution.test_harness, '');
      if (result.status !== 0) {
        return { status: 'FAIL', reason: 'LeetCode test harness failed: ' + String(result.stderr || '').slice(0, 700) };
      }
      if (!String(result.stdout || '').includes('ALL_TESTS_PASSED')) {
        return { status: 'FAIL', reason: 'Harness did not report ALL_TESTS_PASSED.' };
      }
      return { status: 'PASS', reason: 'Generated LeetCode test harness passed in an isolated container.' };
    } catch (error) {
      return { status: 'NOT RUN', reason: 'Isolated execution unavailable: ' + error.message };
    }
  }

  return { status: 'NOT RUN', reason: 'No test adapter exists for this platform yet.' };
}

module.exports = { validateSolution };
