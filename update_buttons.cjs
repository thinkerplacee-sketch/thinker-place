const fs = require('fs');
let content = fs.readFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', 'utf8');

// Update heroic buttons
content = content.replace(
    /className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-2xl transition-all shadow-\[0_4px_14px_0_rgb\(79,70,229,0\.39\)\] hover:shadow-\[0_6px_20px_rgb\(79,70,229,0\.23\)\] hover:-translate-y-1 relative overflow-hidden group"/,
    'className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-4 bg-indigo-600 hover:bg-indigo-500 dark:bg-cyan-600 dark:hover:bg-cyan-500 text-white font-semibold rounded-[20px] transition-all duration-300 shadow-[0_4px_20px_rgba(79,70,229,0.4)] dark:shadow-[0_4px_20px_rgba(6,182,212,0.4)] hover:shadow-[0_8px_30px_rgba(79,70,229,0.5)] dark:hover:shadow-[0_8px_30px_rgba(6,182,212,0.5)] hover:-translate-y-1 relative overflow-hidden group border border-indigo-500 dark:border-cyan-400 backdrop-blur-xl"'
);

content = content.replace(
    /className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-4 bg-white\/80 dark:bg-slate-800\/80 hover:bg-white dark:hover:bg-slate-900\/90 backdrop-blur-xl border border-white dark:border-slate-700\/50 hover:border-slate-200 dark:hover:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold rounded-2xl transition-all shadow-sm dark:shadow-none hover:shadow-md hover:-translate-y-1"/,
    'className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-4 bg-white/40 dark:bg-slate-800/40 hover:bg-white/80 dark:hover:bg-slate-800/80 backdrop-blur-md border border-white/80 dark:border-slate-700/50 hover:border-slate-200 dark:hover:border-cyan-500/30 text-slate-700 dark:text-slate-200 font-semibold rounded-[20px] transition-all duration-300 shadow-sm hover:shadow-lg hover:-translate-y-1 group"'
);

fs.writeFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', content);
