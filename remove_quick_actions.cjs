const fs = require('fs');
let content = fs.readFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', 'utf8');
content = content.replace(/\/\/ 14\. QUICK ACTION LAUNCHPAD[\s\S]*?const QuickActionLaunchpad = \(\) => \{[\s\S]*?\}\);\n};\n\n/, '');
fs.writeFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', content);
