const fs = require('fs');
let content = fs.readFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', 'utf8');

// Quick Actions
content = content.replace(
    /text-indigo-600 bg-indigo-50 hover:bg-indigo-100 ring-indigo-100/g,
    'text-white bg-gradient-to-br from-indigo-500 to-indigo-700 shadow-[0_0_15px_rgba(99,102,241,0.3)]'
);
content = content.replace(
    /text-blue-600 bg-blue-50 hover:bg-blue-100 ring-blue-100/g,
    'text-white bg-gradient-to-br from-blue-500 to-cyan-600 shadow-[0_0_15px_rgba(59,130,246,0.3)]'
);
content = content.replace(
    /text-emerald-600 bg-emerald-50 hover:bg-emerald-100 ring-emerald-100/g,
    'text-white bg-gradient-to-br from-emerald-400 to-teal-600 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
);
content = content.replace(
    /text-violet-600 bg-violet-50 hover:bg-violet-100 ring-violet-100/g,
    'text-white bg-gradient-to-br from-violet-500 to-fuchsia-600 shadow-[0_0_15px_rgba(139,92,246,0.3)]'
);
content = content.replace(
    /text-amber-600 bg-amber-50 hover:bg-amber-100 ring-amber-100/g,
    'text-white bg-gradient-to-br from-amber-400 to-orange-500 shadow-[0_0_15px_rgba(245,158,11,0.3)]'
);
content = content.replace(
    /text-slate-600 bg-slate-100 hover:bg-slate-200 ring-slate-200/g,
    'text-white bg-gradient-to-br from-slate-500 to-slate-700 shadow-[0_0_15px_rgba(100,116,139,0.3)]'
);
content = content.replace(/{ label: 'AI Review'/g, "{ label: 'Auto Review'");

content = content.replace(
    /bg-white flex items-center justify-center/g,
    'bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center'
);

fs.writeFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', content);
