require('dotenv').config();

const config = {
  github: {
    username: process.env.GITHUB_USERNAME || 'Siddhartha23-stack',
    repo: process.env.GITHUB_REPO || 'daily-coding',
    token: process.env.GITHUB_TOKEN || '',
    remote: process.env.GITHUB_REMOTE || '',
    localPath: process.env.DAILY_CODING_PATH || process.cwd(),
  },
  platforms: process.env.PLATFORMS ? process.env.PLATFORMS.split(',').map(s => s.trim().toLowerCase()) : ['leetcode', 'codeforces'],
  preferredLanguage: 'python',
  ai: {
    apiKey: process.env.AI_API_KEY || '',
    baseUrl: process.env.AI_BASE_URL || 'https://api.openai.com/v1',
    model: process.env.AI_MODEL || 'gpt-4o-mini',
    ollamaBase: process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434',
    ollamaModel: process.env.OLLAMA_MODEL || 'qwen2.5-coder:7b',
  },
};

module.exports = config;
