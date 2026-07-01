const fs = require('fs');
let content = fs.readFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', 'utf8');

// Fonts
content = content.replace(/font-display/g, 'font-heading font-medium text-slate-800');
content = content.replace(/text-slate-800 text-slate-800/g, 'text-slate-800');
content = content.replace(/font-heading font-medium text-slate-800 font-semibold/g, 'font-heading font-semibold text-slate-800');
content = content.replace(/font-heading font-medium text-slate-800 font-bold/g, 'font-heading font-bold text-slate-800');

// AI terms
content = content.replace(/AI Copilot Briefing/g, 'Executive Briefing');
content = content.replace(/No AI briefing/g, 'No formal briefing');
content = content.replace(/AI Bottleneck Detector/g, 'Pipeline Efficiency');
content = content.replace(/AI Action Queue/g, 'Priority Actions');
content = content.replace(/Review AI screening reports/g, 'Review preliminary reports');
content = content.replace(/Today's Mission Control/g, 'Strategy Overview');
content = content.replace(/AI-Human Governance/g, 'Evaluation Protocol');
content = content.replace(/AI Reports/g, 'System Reports');
content = content.replace(/AI supports evaluation/g, 'The platform supports evaluation');
content = content.replace(/AI Evaluations/g, 'Automated Reviews');
content = content.replace(/AI Screen/g, 'Auto Screen');

// Update KPIStatCard icon transition to be more smooth
content = content.replace(/group-hover\/kpi:scale-110 transition-transform duration-500 ease-out/g, 'group-hover/kpi:scale-110 shadow-md group-hover/kpi:shadow-lg transition-all duration-300 ease-out');

fs.writeFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', content);
