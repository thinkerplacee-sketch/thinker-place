import * as fs from 'fs';
import * as path from 'path';

const walkSync = (dir: string, filelist: string[] = []): string[] => {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const dirFile = path.join(dir, file);
    const dirent = fs.statSync(dirFile);
    if (dirent.isDirectory()) {
      filelist = walkSync(dirFile, filelist);
    } else {
      if (dirFile.endsWith('.ts') || dirFile.endsWith('.tsx') || dirFile.endsWith('.html')) {
        filelist.push(dirFile);
      }
    }
  }
  return filelist;
};

const regexes = [
  // Specific phrases
  { pattern: /HireSync\s+AI/gi, replacement: 'HireSync' },
  { pattern: /enterprise\s+AI/gi, replacement: 'enterprise automation' },
  { pattern: /HireSync\s+<span className="text-cyan-600">AI<\/span>/g, replacement: 'HireSync' },
  { pattern: /AI\s+Evaluation/gi, replacement: 'Automated Evaluation' },
  { pattern: /AI\s+Intelligence/gi, replacement: 'Smart Intelligence' },
  { pattern: /AI\s+Screening/gi, replacement: 'Smart Screening' },
  { pattern: /AI\s+evaluating/gi, replacement: 'automated evaluating' },
  { pattern: /AI\s+Screener/gi, replacement: 'Automated Screener' },
  { pattern: /Gemini\s+AI/gi, replacement: 'Advanced' },
  { pattern: /AI\s+Interview/gi, replacement: 'Automated Interview' },
  { pattern: /AI\s+generation/gi, replacement: 'Automated generation' },
  { pattern: /AI\s+code\s+execution/gi, replacement: 'Automated code execution' },
  { pattern: /AI\s+tools/gi, replacement: 'Automated tools' },
  { pattern: /AI\s+voice/gi, replacement: 'Automated voice' },
  { pattern: /AI\s+Scorecard/gi, replacement: 'Automated Scorecard' },
  { pattern: /AI\s+Intelligent/gi, replacement: 'Automated Intelligent' },
  { pattern: /AI\s+Synthesis/gi, replacement: 'Automated Synthesis' },
  { pattern: /PROCESSED\s+BY\s+AI/gi, replacement: 'AUTOMATED PROCESSING' },
  { pattern: /AI\s+Speech/gi, replacement: 'Automated Speech' },
  { pattern: /Interviewer\s+AI/gi, replacement: 'Interviewer Automated' },
  { pattern: /AI\s+Grade/gi, replacement: 'Automated Grade' },
  { pattern: /AI\s+&\s+Research/gi, replacement: 'R&D' },
  { pattern: /AI-powered/gi, replacement: 'Automated' },
  { pattern: /AI\s+&\s+Automation/gi, replacement: 'Automation' },
  { pattern: /AI\s+Usage\s+Policy/gi, replacement: 'Usage Policy' },
  { pattern: /AI\s+Pre-Screen/gi, replacement: 'Automated Pre-Screen' },
  { pattern: /AI\s+confidence/gi, replacement: 'Automated confidence' },
  { pattern: /AI\s+Monitoring/gi, replacement: 'Automated Monitoring' },
  { pattern: /AI\s+Evaluating/gi, replacement: 'Automated Evaluating' },
  { pattern: /AI\s+Evaluated/gi, replacement: 'System Evaluated' },
  { pattern: /AI\s+Research/gi, replacement: 'Advanced Research' },
  { pattern: /AI\s+agents/gi, replacement: 'software agents' },
  { pattern: /advanced\s+AI/gi, replacement: 'advanced automation' },
  { pattern: /powered\s+by\s+enterprise\s+AI/gi, replacement: 'powered by automation' },
  { pattern: /ai-orchestrator/gi, replacement: 'automation-orchestrator' },
  { pattern: /ai-governance/gi, replacement: 'automation-governance' },
  { pattern: /aiNotes/g, replacement: 'systemNotes' },
  { pattern: /ai-screening/gi, replacement: 'smart-screening' },
  { pattern: /ai-policy/gi, replacement: 'usage-policy' },
  { pattern: /ai-monitoring/gi, replacement: 'automated-monitoring' },
  { pattern: /AI\s+pipeline/gi, replacement: 'automated pipeline' }
];

const generalRegex = /\bAI\b/gi;

const files = walkSync('./src');
let changed = 0;

for (const file of files) {
  let content = fs.readFileSync(file, 'utf-8');
  let originalContent = content;
  
  // Apply specific replacements first
  for (const {pattern, replacement} of regexes) {
    content = content.replace(pattern, replacement);
  }
  
  // Then replace stray "AI" words with "Automation"
  content = content.replace(generalRegex, 'Automation');
  
  if (content !== originalContent) {
    fs.writeFileSync(file, content, 'utf-8');
    changed++;
    console.log(`Updated ${file}`);
  }
}
console.log(`Changed ${changed} files.`);
