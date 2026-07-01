const fs = require('fs');
let content = fs.readFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', 'utf8');

content = content.replace(
    /const PremiumEmptyState = \(\{ message, icon: Icon \}: any\) => \([\s\S]*?<p className="text-\[13px\] font-semibold text-slate-500 dark:text-slate-400 dark:text-slate-500 leading-relaxed max-w-\[260px\] tracking-tight">\{message\}<\/p>\n    <\/div>\n\);/,
    `const PremiumEmptyState = ({ message, icon: Icon }: any) => (
    <div className="flex flex-col items-center justify-center p-10 text-center bg-white/40 dark:bg-slate-900/40 backdrop-blur-md rounded-[24px] border border-slate-200/50 dark:border-slate-800 border-dashed transition-all duration-300 hover:bg-white/60 dark:hover:bg-slate-800/60 hover:shadow-sm hover:border-slate-300/50 dark:hover:border-cyan-500/30 group">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-b from-white to-slate-50 dark:from-slate-800 dark:to-slate-900 shadow-sm dark:shadow-[0_4px_20px_rgba(6,182,212,0.1)] border border-slate-100 dark:border-slate-700 flex items-center justify-center mb-5 group-hover:-translate-y-1 transition-transform duration-300 group-hover:shadow-md relative overflow-hidden">
            <div className="absolute inset-0 bg-indigo-500/5 dark:bg-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            <Icon className="w-7 h-7 text-slate-300 dark:text-slate-500 group-hover:text-indigo-500 dark:group-hover:text-cyan-400 transition-colors relative z-10" />
        </div>
        <p className="text-[13px] font-semibold text-slate-500 dark:text-slate-400 leading-relaxed max-w-[260px] tracking-tight">{message}</p>
    </div>
);`
);

fs.writeFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', content);
