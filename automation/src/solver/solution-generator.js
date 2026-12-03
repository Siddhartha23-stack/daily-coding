const stripHtml = (value = '') => value
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<br\s*\/?>/gi, '\n')
  .replace(/<\/p>|<\/li>|<\/pre>|<\/h[1-6]>/gi, '\n')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/gi, ' ')
  .replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
  .replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
  .replace(/&amp;/gi, '&')
  .replace(/[ \t]+/g, ' ')
  .replace(/\n[ \t]+/g, '\n')
  .trim();

function removePythonComments(source) {
  let out = '';
  let quote = null;
  let triple = false;
  let escaped = false;
  for (let i = 0; i < source.length; i++) {
    const c = source[i];
    if (!quote && (c === '"' || c === "'")) {
      quote = c;
      triple = source.slice(i, i + 3) === c.repeat(3);
      out += triple ? c.repeat(3) : c;
      if (triple) i += 2;
      escaped = false;
      continue;
    }
    if (quote) {
      if (triple && source.slice(i, i + 3) === quote.repeat(3) && !escaped) {
        out += quote.repeat(3);
        i += 2;
        quote = null;
        triple = false;
        continue;
      }
      if (!triple && c === quote && !escaped) quote = null;
      out += c;
      if (c === '\\' && !escaped) escaped = true;
      else escaped = false;
      continue;
    }
    if (c === '#') {
      while (i < source.length && source[i] !== '\n') i++;
      if (i < source.length) out += '\n';
      continue;
    }
    out += c;
  }
  return out.replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

function extractCode(text) {
  let code = String(text || '').trim();
  const fenced = code.match(/```(?:python|py)?\s*([\s\S]*?)```/i);
  if (fenced) code = fenced[1].trim();
  code = code.replace(/^```[^\n]*\n?/g, '').replace(/```$/g, '').trim();
  return removePythonComments(code);
}

class SolutionGenerator {
  constructor(config = {}) {
    this.cloudKey = config.apiKey || process.env.AI_API_KEY || '';
    this.cloudBase = (config.baseUrl || process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
    this.cloudModel = config.model || process.env.AI_MODEL || 'gpt-4o-mini';
    this.ollamaBase = (config.ollamaBase || process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434').replace(/\/$/, '');
    this.ollamaModel = config.ollamaModel || process.env.OLLAMA_MODEL || 'qwen2.5-coder:7b';
  }

  buildPrompt(problem) {
    const platform = problem.platform;
    const title = problem.title || problem.name || 'Untitled';
    const statement = stripHtml(problem.description || '');
    if (statement.length < 80) throw new Error(`Problem statement is missing or too short for ${title}.`);
    const mode = platform === 'leetcode'
      ? 'Return a LeetCode Python 3 submission: implement class Solution and the exact method signature implied by the statement. Do not include a main function or input parsing.'
      : 'Return a Codeforces Python 3 submission that reads from stdin and writes to stdout. Implement the complete program, including input parsing and output formatting.';
    return `You are an expert competitive-programming solver. Solve the problem correctly and efficiently.\n${mode}\nOutput ONLY executable Python 3 source code. Do not include markdown fences, explanations, docstrings, or comments. Do not leave placeholders, pass, TODOs, or unimplemented methods. Use an algorithm appropriate for the constraints.\n\nProblem: ${title}\nDifficulty: ${problem.difficulty || problem.rating || 'Unknown'}\nTags: ${(problem.tags || []).join(', ')}\n\nStatement:\n${statement.slice(0, 30000)}`;
  }

  async cloud(prompt) {
    if (!this.cloudKey) throw new Error('AI_API_KEY is not configured');
    const response = await fetch(`${this.cloudBase}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${this.cloudKey}` },
      body: JSON.stringify({ model: this.cloudModel, temperature: 0.1, messages: [{ role: 'system', content: 'Return only valid Python source code with no comments.' }, { role: 'user', content: prompt }] }),
      signal: AbortSignal.timeout(90000),
    });
    if (!response.ok) throw new Error(`Cloud model HTTP ${response.status}`);
    const data = await response.json();
    return data.choices?.[0]?.message?.content || '';
  }

  async local(prompt) {
    const response = await fetch(`${this.ollamaBase}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: this.ollamaModel, stream: false, messages: [{ role: 'system', content: 'Return only valid Python source code with no comments.' }, { role: 'user', content: prompt }], options: { temperature: 0.1 } }),
      signal: AbortSignal.timeout(180000),
    });
    if (!response.ok) throw new Error(`Ollama HTTP ${response.status}`);
    const data = await response.json();
    return data.message?.content || '';
  }

  async generate(problem) {
    const prompt = this.buildPrompt(problem);
    const errors = [];
    if (this.cloudKey) {
      try { return this.validate(await this.cloud(prompt)); }
      catch (e) { errors.push(`cloud: ${e.message}`); }
    }
    try { return this.validate(await this.local(prompt)); }
    catch (e) { errors.push(`local: ${e.message}`); }
    throw new Error(`Both solution providers failed. ${errors.join(' | ')}`);
  }

  validate(raw) {
    const code = extractCode(raw);
    if (code.length < 30) throw new Error('Model returned too little code.');
    if (/\b(pass|TODO|NotImplementedError)\b/.test(code)) throw new Error('Generated solution contains a placeholder.');
    if (/^\s*#/m.test(code)) throw new Error('Generated solution still contains comment lines.');
    return code;
  }
}

module.exports = { SolutionGenerator, stripHtml, extractCode, removePythonComments };
