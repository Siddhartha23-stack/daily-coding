const axios = require('axios');

function htmlToText(html) {
  return String(html || '').replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<br\s*\/?>|<\/p>|<\/div>|<\/li>/gi, '\n')
    .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>').replace(/&amp;/gi, '&').replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'").replace(/[ \t]+/g, ' ').replace(/\n[ \t]+/g, '\n').trim();
}

class CodeforcesFetcher {
  constructor() { this.baseURL = 'https://codeforces.com/api'; }

  async getProblems() {
    const response = await axios.get(`${this.baseURL}/problemset.problems`, { timeout: 30000 });
    return response.data.result.problems.map(p => ({
      platform: 'codeforces', contestId: p.contestId, index: p.index, name: p.name,
      title: p.name, rating: p.rating, tags: p.tags,
      url: `https://codeforces.com/problemset/problem/${p.contestId}/${p.index}`,
      id: `${p.contestId}${p.index}`,
    }));
  }

  async getUserSubmissions(handle) {
    if (!handle) return new Set();
    try {
      const response = await axios.get(`${this.baseURL}/user.status`, { params: { handle, from: 1, count: 1000 }, timeout: 30000 });
      const solved = new Set();
      for (const s of response.data.result || []) if (s.verdict === 'OK') solved.add(`${s.problem.contestId}${s.problem.index}`);
      return solved;
    } catch (error) {
      console.warn(`Could not load solved Codeforces submissions for ${handle}: ${error.message}`);
      return new Set();
    }
  }

  async getDailyProblem() {
    const all = await this.getProblems();
    const handle = process.env.CODEFORCES_HANDLE || '';
    const solved = await this.getUserSubmissions(handle);
    const pool = all.filter(p => p.rating && p.rating >= 800 && p.rating <= 1600 && !solved.has(p.id));
    if (!pool.length) throw new Error('No unsolved Codeforces problems found in the configured rating range.');
    const day = new Date().toISOString().slice(0, 10);
    let hash = 0;
    for (const ch of `${day}:${handle}`) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    const problem = pool[hash % pool.length];
    const page = await axios.get(problem.url, { timeout: 30000, headers: { 'User-Agent': 'daily-coding-study-tool/1.0' } });
    const html = page.data;
    const start = html.indexOf('class="problem-statement"');
    const end = html.indexOf('<!--problem-statement-->', start);
    const section = start >= 0 ? html.slice(start, end > start ? end : start + 50000) : '';
    const description = htmlToText(section);
    if (description.length < 80) throw new Error(`Could not extract Codeforces statement for ${problem.url}. Open it and supply the statement locally.`);
    return { ...problem, description };
  }
}

module.exports = CodeforcesFetcher;
