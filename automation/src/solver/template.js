const fs = require('fs');
const path = require('path');

function safeSegment(value) {
  return String(value || 'unknown').toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 90) || 'unknown';
}

function generateSolutionPath(platform, problemId, problemName) {
  return path.join('problems', 'pending', safeSegment(platform), `${safeSegment(problemId)}-${safeSegment(problemName)}`);
}

function createSolutionFile(problemDir, platform, problem, code) {
  const dir = path.resolve(problemDir);
  fs.mkdirSync(dir, { recursive: true });
  const filePath = path.join(dir, 'solution.py');
  fs.writeFileSync(filePath, `${String(code).trim()}\n`, 'utf8');
  const metadata = {
    platform,
    id: String(problem.id),
    title: problem.title || problem.name,
    difficulty: problem.difficulty || problem.rating || 'Unknown',
    tags: problem.tags || [],
    url: problem.url,
    generatedAt: new Date().toISOString(),
    language: 'python3',
    submissionRequired: true,
    acceptedPushGate: 'manual-user-confirmation',
  };
  fs.writeFileSync(path.join(dir, 'problem.json'), JSON.stringify(metadata, null, 2) + '\n');
  const readme = `# ${metadata.title}\n\n- Platform: ${platform}\n- Difficulty: ${metadata.difficulty}\n- Tags: ${(metadata.tags || []).join(', ')}\n- Problem: ${metadata.url}\n- Language: Python 3\n\nGenerated draft. Submit manually, verify the Accepted verdict, then run the accepted-solution workflow.\n`;
  fs.writeFileSync(path.join(dir, 'README.md'), readme);
  return filePath;
}

module.exports = { generateSolutionPath, createSolutionFile };
