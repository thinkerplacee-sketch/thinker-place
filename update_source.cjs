const fs = require('fs');
let content = fs.readFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', 'utf8');

// Update Source Intelligence strings and cards
content = content.replace(
    /className="flex justify-between items-center text-sm p-3.5 bg-slate-50 rounded-\[14px\] border border-slate-100"/g,
    'className="flex justify-between items-center text-sm p-4 bg-white/40 backdrop-blur-sm rounded-[14px] border border-slate-200/50 shadow-sm hover:shadow-md hover:bg-white/60 transition-all duration-300 group"'
);
content = content.replace(
    /<span className="font-bold text-slate-700">\{source\}<\/span>/g,
    '<span className="font-bold text-slate-700 group-hover:text-indigo-700 transition-colors">{source}</span>'
);

// Smart Funnel enhancements
content = content.replace(
    /<span className="text-\[11px\] font-bold uppercase tracking-wider text-slate-500 group-hover:text-indigo-600 transition-colors">\{s\.label\}<\/span>/g,
    '<span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 group-hover:text-indigo-700 transition-colors relative z-10">{s.label}</span>'
);
content = content.replace(
    /<div className="flex items-center gap-2 mb-6">/g,
    '<div className="flex items-center gap-3 mb-6 relative z-10">'
);
content = content.replace(
    /<h2 className="text-lg font-heading font-semibold text-slate-800 tracking-tight">/g,
    '<h2 className="text-lg font-heading font-bold text-slate-800 tracking-tight">'
);

fs.writeFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', content);
