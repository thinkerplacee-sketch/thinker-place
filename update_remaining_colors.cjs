const fs = require('fs');
let content = fs.readFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', 'utf8');

content = content.replace(/bg-slate-50\/50/g, 'bg-slate-50/50 dark:bg-slate-800/50');
content = content.replace(/bg-slate-50/g, 'bg-slate-50 dark:bg-slate-800');
content = content.replace(/bg-slate-100/g, 'bg-slate-100 dark:bg-slate-800');
content = content.replace(/bg-slate-200/g, 'bg-slate-200 dark:bg-slate-700');

content = content.replace(/border-slate-100/g, 'border-slate-100 dark:border-slate-700/50');
content = content.replace(/border-slate-200/g, 'border-slate-200 dark:border-slate-700');

fs.writeFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', content);
