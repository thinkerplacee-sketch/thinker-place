const fs = require('fs');
let content = fs.readFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', 'utf8');

content = content.replace(/text-slate-800 text-slate-800/g, 'text-slate-800');

fs.writeFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', content);
