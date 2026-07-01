const fs = require('fs');
let content = fs.readFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', 'utf8');

const regex = /<div className="flex items-center gap-[234] mb-[468](?: relative z-10)?">\s*<([a-zA-Z0-9]+) className="([^"]+)" \/>\s*<h2 className="text-lg font-heading font-(?:bold|semibold) text-slate-800 dark:text-slate-100 tracking-tight(?: leading-tight)?">([^<]+)<\/h2>\s*<\/div>/g;

content = content.replace(regex, (match, Icon, iconClass, title) => {
    let eyebrowText = "Workspace";
    if (title.includes('Pipeline') || title.includes('Funnel') || title.includes('Source')) eyebrowText = "Pipeline Analytics";
    else if (title.includes('Priority Actions') || title.includes('Strategy') || title.includes('Health')) eyebrowText = "Operations";
    else if (title.includes('Protocol') || title.includes('Risk') || title.includes('Audit')) eyebrowText = "Governance";
    else eyebrowText = "Insights";
    
    return `<div className="mb-6 relative z-10">
                <div className="flex items-center gap-2 mb-1.5 opacity-80">
                    <${Icon} className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">${eyebrowText}</span>
                </div>
                <h2 className="text-xl font-heading font-bold text-slate-800 dark:text-slate-100 tracking-tight drop-shadow-sm">${title}</h2>
            </div>`;
});

fs.writeFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', content);
