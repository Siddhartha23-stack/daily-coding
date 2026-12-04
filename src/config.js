require('dotenv').config();

const path = require('path');
const fs = require('fs');

// Resolve localPath relative to the project root (where package.json is)
// or use env variable if explicitly set
const projectRoot = path.resolve(__dirname, '..');
const defaultLocalPath = fs.existsSync(path.join(projectRoot, 'daily-coding'))
  ? path.join(projectRoot, 'daily-coding')
  : path.join(projectRoot, '..', 'daily-coding');

const config = {
  github: {
    username: process.env.GITHUB_USERNAME || 'Siddhartha23-stack',
    repo: process.env.GITHUB_REPO || 'daily-coding',
    token: process.env.GITHUB_TOKEN || '',
    remote: process.env.GITHUB_REMOTE || 'https://github.com/Siddhartha23-stack/daily-coding.git',
    localPath: process.env.DAILY_CODING_PATH || defaultLocalPath,
  },
  platforms: process.env.PLATFORMS ? process.env.PLATFORMS.split(',').map(s => s.trim()) : ['leetcode', 'codeforces'],
  preferredLanguage: process.env.PREFERRED_LANGUAGE || 'python',
  dailyTime: process.env.DAILY_PROBLEM_TIME || '09:00',
};

module.exports = config;
