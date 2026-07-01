const fs = require('fs');
const content = fs.readFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', 'utf8');

const matches = content.match(/bg-(white|slate-\d+)\/?[^\s"']*/g);
const set = new Set(matches);
console.log(Array.from(set).join('\\n'));
