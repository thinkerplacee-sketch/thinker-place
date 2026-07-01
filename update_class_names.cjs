const fs = require('fs');
let content = fs.readFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', 'utf8');

// Global Typography Replace
content = content.replace(/text-slate-900/g, 'text-slate-900 dark:text-slate-50');
content = content.replace(/text-slate-800/g, 'text-slate-800 dark:text-slate-100');
content = content.replace(/text-slate-700/g, 'text-slate-700 dark:text-slate-200');
content = content.replace(/text-slate-600/g, 'text-slate-600 dark:text-slate-300');
content = content.replace(/text-slate-500/g, 'text-slate-500 dark:text-slate-400');
content = content.replace(/text-slate-400/g, 'text-slate-400 dark:text-slate-500');

// Component specific changes
// GlassCard
content = content.replace(
    /bg-white\/70 backdrop-blur-md rounded-3xl border border-slate-200\/50 p-6 md:p-8 shadow-sm relative overflow-hidden transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl group \$\{className\}/g,
    'bg-white/70 dark:bg-slate-900/40 backdrop-blur-xl rounded-[24px] border border-slate-200/50 dark:border-cyan-500/20 p-6 md:p-8 shadow-lg dark:shadow-[0_8px_32px_rgba(6,182,212,0.04)] relative overflow-hidden transition-all duration-500 ease-out hover:-translate-y-1 hover:shadow-xl dark:hover:border-cyan-500/40 dark:hover:shadow-[0_8px_30px_rgba(6,182,212,0.1)] group ${className}'
);

content = content.replace(
    /bg-white\/50 backdrop-blur-3xl border border-white\/60 shadow-\[0_8px_32px_rgba\(0,0,0,0\.04\)\]/g,
    'bg-white/50 dark:bg-slate-900/50 backdrop-blur-3xl border border-white/60 dark:border-slate-700/50 shadow-[0_8px_32px_rgba(0,0,0,0.04)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.2)]'
);

// KPI Stat Card
content = content.replace(
    /bg-white\/70 backdrop-blur-xl rounded-2xl p-5 border border-slate-200\/50 shadow-sm hover:shadow-lg hover:bg-white\/90 transition-all duration-500 ease-out relative overflow-hidden h-full flex flex-col justify-between hover:-translate-y-1\.5 hover:border-slate-300\/60 group\/kpi/g,
    'bg-white/70 dark:bg-slate-900/40 backdrop-blur-xl rounded-2xl p-5 border border-slate-200/50 dark:border-cyan-500/20 shadow-sm dark:shadow-none hover:shadow-lg dark:hover:shadow-[0_8px_20px_rgba(6,182,212,0.1)] hover:bg-white/90 dark:hover:bg-slate-800/60 transition-all duration-500 ease-out relative overflow-hidden h-full flex flex-col justify-between hover:-translate-y-1.5 hover:border-slate-300/60 dark:hover:border-cyan-400/40 group/kpi'
);

// Generic cards inner bg
content = content.replace(/bg-white\/40/g, 'bg-white/40 dark:bg-slate-800/40');
content = content.replace(/bg-white\/60/g, 'bg-white/60 dark:bg-slate-800/60');
content = content.replace(/bg-white\/80/g, 'bg-white/80 dark:bg-slate-800/80');
content = content.replace(/bg-white\/90/g, 'bg-white/90 dark:bg-slate-900/90');

// Headings and Titles
// Gradient text effect on the Admin Overview heading
content = content.replace(
    /<h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-semibold text-slate-800 dark:text-slate-100 text-slate-900 dark:text-slate-50 tracking-tight leading-tight">Welcome back, Admin<\/h1>/,
    '<h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-slate-800 to-indigo-600 dark:from-white dark:to-cyan-400 tracking-tight leading-tight drop-shadow-sm">Welcome back, Admin</h1>'
);

fs.writeFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', content);
