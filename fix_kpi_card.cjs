const fs = require('fs');
let content = fs.readFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', 'utf8');

content = content.replace(
    /<div className="bg-white\/70 dark:bg-slate-900\/40 backdrop-blur-xl rounded-2xl p-5 border border-slate-200 dark:border-slate-700\/50 dark:border-cyan-500\/20 shadow-sm dark:shadow-none hover:shadow-lg dark:hover:shadow-\[0_8px_20px_rgba\(6,182,212,0\.1\)\] hover:bg-white\/90 dark:bg-slate-900\/90 dark:hover:bg-slate-800\/60 transition-all duration-500 ease-out relative overflow-hidden h-full flex flex-col justify-between hover:-translate-y-1\.5 hover:border-slate-300\/60 dark:hover:border-cyan-400\/40 group\/kpi">/g,
    '<PremiumGlassCard className="h-full flex flex-col justify-between !p-5" hoverLift={false}>'
);

content = content.replace(
    /<\/p>\n                <\/div>\n            <\/div>\n         <\/Link>/g,
    '</p>\n                </div>\n            </PremiumGlassCard>\n         </Link>'
);

fs.writeFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', content);
