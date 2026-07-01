const fs = require('fs');
let content = fs.readFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', 'utf8');

content = content.replace(
    /                     <h2 className="text-xl font-heading font-semibold text-slate-800 dark:text-slate-100 tracking-tight leading-tight">Executive Briefing<\/h2>\n                     <p className="text-sm font-medium text-slate-500 dark:text-slate-400 dark:text-slate-500">Intelligent priority summary for today's operations\.<\/p>/g,
    `                     <h2 className="text-xl font-heading font-bold text-slate-800 dark:text-slate-100 tracking-tight leading-tight drop-shadow-sm">Executive Briefing</h2>
                     <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Intelligent priority summary for today's operations.</p>`
);

// Fix the insight styles to support dark mode
content = content.replace(
    /                        focus: 'from-amber-50\/80 to-amber-100\/50 border-amber-200\/60 text-amber-900 shadow-\[0_4px_12px_rgba\(245,158,11,0\.06\)\]',/g,
    `                        focus: 'from-amber-50/80 to-amber-100/50 border-amber-200/60 text-amber-900 dark:from-amber-950/40 dark:to-amber-900/40 dark:border-amber-700/50 dark:text-amber-200 shadow-[0_4px_12px_rgba(245,158,11,0.06)]',`
);
content = content.replace(
    /                        info: 'from-blue-50\/80 to-indigo-50\/50 border-indigo-200\/60 text-indigo-900 shadow-\[0_4px_12px_rgba\(99,102,241,0\.06\)\]',/g,
    `                        info: 'from-blue-50/80 to-indigo-50/50 border-indigo-200/60 text-indigo-900 dark:from-blue-950/40 dark:to-indigo-900/40 dark:border-indigo-700/50 dark:text-indigo-200 shadow-[0_4px_12px_rgba(99,102,241,0.06)]',`
);
content = content.replace(
    /                        alert: 'from-rose-50\/80 to-rose-100\/50 border-rose-200\/60 text-rose-900 shadow-\[0_4px_12px_rgba\(244,63,94,0\.06\)\]',/g,
    `                        alert: 'from-rose-50/80 to-rose-100/50 border-rose-200/60 text-rose-900 dark:from-rose-950/40 dark:to-rose-900/40 dark:border-rose-700/50 dark:text-rose-200 shadow-[0_4px_12px_rgba(244,63,94,0.06)]',`
);
content = content.replace(
    /                        success: 'from-emerald-50\/80 to-emerald-100\/50 border-emerald-200\/60 text-emerald-900 shadow-\[0_4px_12px_rgba\(16,185,129,0\.06\)\]',/g,
    `                        success: 'from-emerald-50/80 to-emerald-100/50 border-emerald-200/60 text-emerald-900 dark:from-emerald-950/40 dark:to-emerald-900/40 dark:border-emerald-700/50 dark:text-emerald-200 shadow-[0_4px_12px_rgba(16,185,129,0.06)]',`
);

fs.writeFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', content);
