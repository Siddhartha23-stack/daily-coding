const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const config = require('../config');

class GitManager {
  constructor() { this.repoPath = config.github.localPath; }

  commitAndPush(platform, problemName, files, acceptance = {}) {
    if (acceptance.accepted !== true || !/^https:\/\/(leetcode\.com|codeforces\.com)\//.test(acceptance.submissionUrl || '')) {
      console.error('[Git] Refusing to push: accepted verdict and valid submission URL are required.');
      return false;
    }
    try {
      if (!fs.existsSync(this.repoPath)) throw new Error(`Repository path does not exist: ${this.repoPath}`);
      const relFiles = files.map(f => path.relative(this.repoPath, path.resolve(this.repoPath, f)));
      for (const file of relFiles) if (file.startsWith('..') || path.isAbsolute(file)) throw new Error('Refusing to stage a path outside the repository.');
      execFileSync('git', ['config', 'user.name', 'daily-coding-bot'], { cwd: this.repoPath });
      execFileSync('git', ['config', 'user.email', 'daily-coding-bot@users.noreply.github.com'], { cwd: this.repoPath });
      execFileSync('git', ['add', '--', ...relFiles], { cwd: this.repoPath, stdio: 'inherit' });
      const status = execFileSync('git', ['diff', '--cached', '--name-only'], { cwd: this.repoPath, encoding: 'utf8' }).trim();
      if (!status) return false;
      execFileSync('git', ['commit', '-m', `feat(${platform}): record accepted ${problemName}`], { cwd: this.repoPath, stdio: 'inherit' });
      execFileSync('git', ['push', 'origin', 'HEAD'], { cwd: this.repoPath, stdio: 'inherit' });
      return true;
    } catch (error) {
      console.error('[Git] Commit/push failed:', error.message);
      return false;
    }
  }
}

module.exports = GitManager;
