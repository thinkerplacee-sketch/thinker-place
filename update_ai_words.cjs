const fs = require('fs');
let content = fs.readFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', 'utf8');

// Replace UI text
content = content.replace(/AI Recruitment Command Center/g, 'Recruitment Command Center');
content = content.replace(/AI COMMAND HERO/g, 'COMMAND HERO');
content = content.replace(/AI COPILOT BRIEFING/g, 'EXECUTIVE BRIEFING');
content = content.replace(/AI BOTTLENECK DETECTOR/g, 'PIPELINE EFFICIENCY');
content = content.replace(/AI ACTION QUEUE/g, 'PRIORITY ACTIONS');
content = content.replace(/AI reports/i, 'system reports');
content = content.replace(/Abstract AI circuit/g, 'Abstract logic circuit');

// Remove border from action buttons if looking bad? No, wait:
// Let's ensure GovernancePanel text fits
content = content.replace(/Evaluation Protocol/g, 'Evaluation Protocol'); // already done

fs.writeFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', content);
