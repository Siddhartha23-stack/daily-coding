const axios = require('axios');
const cheerio = require('cheerio');

class CodeforcesFetcher {
  constructor() {
    this.baseURL = 'https://codeforces.com/api';
    this.headers = { 'User-Agent': 'DailyCodingAutomation/1.0' };
  }

  async getRandomUnseenProblem(seenIds) {
    const response = await axios.get(this.baseURL + '/problemset.problems', {
      headers: this.headers, timeout: 30000
    });
    if (response.data.status !== 'OK') {
      throw new Error('Codeforces API: ' + (response.data.comment || 'request failed'));
    }

    const problems = (response.data.result.problems || []).filter(p =>
      p.contestId && p.index &&
      !seenIds.has(String(p.contestId) + p.index)
    );
    if (!problems.length) throw new Error('No unseen Codeforces problems found.');

    for (let attempt = 0; attempt < Math.min(20, problems.length); attempt++) {
      const index = Math.floor(Math.random() * problems.length);
      const [candidate] = problems.splice(index, 1);
      try {
        const problem = await this.fetchStatement(candidate);
        if (problem.description.length > 100) return problem;
      } catch (error) {
        console.warn('Skipping Codeforces problem: ' + error.message);
      }
    }
    throw new Error('Could not retrieve a usable Codeforces statement after direct and fallback requests. Try again.');
  }

  async fetchStatement(problem) {
    const url = 'https://codeforces.com/problemset/problem/' +
      problem.contestId + '/' + encodeURIComponent(problem.index);

    let html;
    try {
      const response = await axios.get(url, {
        headers: this.headers,
        timeout: 20000
      });
      html = response.data;
    } catch (directError) {
      console.warn('Direct Codeforces statement request failed (' +
        (directError.response?.status || directError.message) +
        '); trying Jina Reader fallback.');

      // GitHub-hosted runners may receive HTTP 403 from Codeforces.
      // Jina Reader fetches the public page and returns its HTML representation.
      const readerUrl = 'https://r.jina.ai/' + url;
      const fallback = await axios.get(readerUrl, {
        headers: {
          'User-Agent': 'DailyCodingAutomation/1.0',
          'X-Respond-With': 'html'
        },
        timeout: 60000,
        responseType: 'text'
      });
      html = fallback.data;
    }

    const $ = cheerio.load(html);
    const statement = $('.problem-statement').first();
    if (!statement.length) {
      throw new Error('Problem statement was not found in the direct response or fallback response.');
    }

    const title = statement.find('.title').first().text().trim() || problem.name;
    statement.find('.header, .time-limit, .memory-limit').remove();
    const description = statement.text().replace(/\u00a0/g, ' ')
      .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();

    const sampleTests = [];
    $('.sample-test').each((_, node) => {
      const input = $(node).find('.input').first().text().trim();
      const output = $(node).find('.output').first().text().trim();
      if (input && output) sampleTests.push({ input, output });
    });

    if (description.length < 100) {
      throw new Error('Retrieved statement is incomplete.');
    }

    return {
      platform: 'codeforces',
      date: new Date().toISOString().slice(0, 10),
      id: String(problem.contestId) + problem.index,
      title,
      slug: String(problem.contestId) + problem.index,
      difficulty: problem.rating ? String(problem.rating) + ' rating' : 'Unrated',
      url,
      tags: problem.tags || [],
      description,
      sampleTests
    };
  }
}

module.exports = CodeforcesFetcher;
