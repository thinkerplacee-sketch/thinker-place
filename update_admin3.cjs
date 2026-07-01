const fs = require('fs');
let content = fs.readFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', 'utf8');

// Update KPI colors to Premium UI gradients
const originalColors = `     const colors = {
        indigo: 'text-indigo-600 bg-indigo-50 border-indigo-100',
        blue: 'text-blue-600 bg-blue-50 border-blue-100',
        emerald: 'text-emerald-600 bg-emerald-50 border-emerald-100',
        amber: 'text-amber-600 bg-amber-50 border-amber-100',
        violet: 'text-violet-600 bg-violet-50 border-violet-100',
        rose: 'text-rose-600 bg-rose-50 border-rose-100',
     }[color as string] || 'text-slate-600 bg-slate-50 border-slate-100';`;

const premiumColors = `     const colors = {
        indigo: 'text-white bg-gradient-to-br from-indigo-500 to-indigo-700 border-indigo-300/30 shadow-[0_0_15px_rgba(99,102,241,0.3)]',
        blue: 'text-white bg-gradient-to-br from-blue-500 to-cyan-600 border-blue-300/30 shadow-[0_0_15px_rgba(59,130,246,0.3)]',
        emerald: 'text-white bg-gradient-to-br from-emerald-400 to-teal-600 border-emerald-300/30 shadow-[0_0_15px_rgba(16,185,129,0.3)]',
        amber: 'text-white bg-gradient-to-br from-amber-400 to-orange-500 border-amber-300/30 shadow-[0_0_15px_rgba(245,158,11,0.3)]',
        violet: 'text-white bg-gradient-to-br from-violet-500 to-fuchsia-600 border-violet-300/30 shadow-[0_0_15px_rgba(139,92,246,0.3)]',
        rose: 'text-white bg-gradient-to-br from-rose-400 to-red-600 border-rose-300/30 shadow-[0_0_15px_rgba(244,63,94,0.3)]',
     }[color as string] || 'text-white bg-gradient-to-br from-slate-500 to-slate-700 border-slate-300/30 shadow-[0_0_15px_rgba(100,116,139,0.3)]';`;

content = content.replace(originalColors, premiumColors);

fs.writeFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', content);
