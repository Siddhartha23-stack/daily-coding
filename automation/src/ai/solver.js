const axios = require('axios');

function stripHtml(html = '') {
  return String(html)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

async function generateSolution(problem) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('Missing GEMINI_API_KEY secret.');
  const language = process.env.PREFERRED_LANGUAGE || 'python';
  const prompt = [
    'Solve this programming problem accurately.',
    'Return only valid JSON with keys approach, code, time_complexity, space_complexity, edge_cases, test_cases, test_harness. For LeetCode, test_harness must instantiate the submitted class and call the correct method with representative assertions, then print ALL_TESTS_PASSED only if all assertions pass. For Codeforces, test_harness must be an empty string because the platform supplies stdin/stdout samples.',
    'code must be complete ' + language + ' code, with no markdown fences. For LeetCode use the platform class/method signature; for Codeforces provide a complete stdin/stdout program.',
    'edge_cases and test_cases must be arrays of strings. Respect the platform signature and constraints.',
    'Never claim the solution was submitted or accepted.',
    'Title: ' + problem.title,
    'Difficulty: ' + problem.difficulty,
    'Topics: ' + (problem.tags || []).join(', '),
    'Problem statement:',
    stripHtml(problem.description).slice(0, 24000)
  ].join('\n');

  const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';
  const requestBody = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: 'application/json', thinkingConfig: { thinkingLevel: 'LOW' } }
  };

  let response;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      response = await axios.post(
        endpoint,
        requestBody,
        { params: { key: apiKey }, timeout: 120000 }
      );
      break;
    } catch (error) {
      const status = error.response?.status;
      const retryable = status === 503 || status === 500;
      if (!retryable || attempt === 3) {
        throw error;
      }
      const retryAfter = Number(error.response?.headers?.['retry-after']);
      const backoffMs = [5000, 15000, 30000][attempt];
      const delayMs = (Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : backoffMs) + Math.floor(Math.random() * 1500);
      console.warn('Gemini temporarily unavailable (HTTP ' + status + '). Retry ' +
        (attempt + 1) + '/2 in ' + delayMs + 'ms.');
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }
  }

  const raw = response.data?.candidates?.[0]?.content?.parts?.map(part => part.text || '').join('');
  if (!raw) throw new Error('Gemini returned an empty response.');
  const solution = JSON.parse(raw.trim().replace(/^\x60\x60\x60(?:json)?\s*/i, '').replace(/\s*\x60\x60\x60$/, ''));
  for (const key of ['approach', 'code', 'time_complexity', 'space_complexity']) {
    if (typeof solution[key] !== 'string' || !solution[key].trim()) {
      throw new Error('Invalid AI output field: ' + key);
    }
  }
  solution.edge_cases = Array.isArray(solution.edge_cases) ? solution.edge_cases : [];
  solution.test_cases = Array.isArray(solution.test_cases) ? solution.test_cases : [];
  solution.test_harness = typeof solution.test_harness === 'string' ? solution.test_harness : '';
  solution.language = language;
  return solution;
}

module.exports = { generateSolution };
