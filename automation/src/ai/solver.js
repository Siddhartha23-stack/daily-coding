const axios = require('axios');

function stripHtml(html = '') {
  return String(html)
    .replace(/<script[\\s\\S]*?<\\/script>/gi, ' ')
    .replace(/<style[\\s\\S]*?<\\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/\\s+/g, ' ').trim();
}

async function generateSolution(problem) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('Missing GEMINI_API_KEY secret.');
  const language = process.env.PREFERRED_LANGUAGE || 'python';
  const prompt = [
    'Solve the following coding problem. Return only JSON with keys: approach, code, time_complexity, space_complexity, edge_cases, test_cases.',
    'code must be complete executable ' + language + ' code, without markdown fences. edge_cases and test_cases must be arrays of strings.',
    'Be careful about constraints, correctness, and required function/class signature. Do not claim the code was submitted or accepted.',
    'Title: ' + problem.title,
    'Difficulty: ' + problem.difficulty,
    'Topics: ' + (problem.tags || []).join(', '),
    'Problem statement:',
    stripHtml(problem.description).slice(0, 24000)
  ].join('\\n');
  const response = await axios.post(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',
    { contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.2 } },
    { params: { key: apiKey }, timeout: 120000 }
  );
  const raw = response.data && response.data.candidates && response.data.candidates[0] &&
    response.data.candidates[0].content.parts.map(part => part.text || '').join('');
  if (!raw) throw new Error('Gemini returned an empty response.');
  const solution = JSON.parse(raw.trim().replace(/^\`\`\`(?:json)?\\s*/i, '').replace(/\\s*\`\`\`$/, ''));
  for (const key of ['approach', 'code', 'time_complexity', 'space_complexity']) {
    if (typeof solution[key] !== 'string' || !solution[key].trim()) throw new Error('Invalid AI output field: ' + key);
  }
  solution.edge_cases = Array.isArray(solution.edge_cases) ? solution.edge_cases : [];
  solution.test_cases = Array.isArray(solution.test_cases) ? solution.test_cases : [];
  solution.language = language;
  return solution;
}

module.exports = { generateSolution };
