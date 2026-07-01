const fs = require('fs');
let content = fs.readFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', 'utf8');

content = content.replace(
    /<div className="relative z-10 w-full h-full flex flex-col">\n\s*\{children\}\n\s*<\/div>/,
    '{children}'
);

fs.writeFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', content);
