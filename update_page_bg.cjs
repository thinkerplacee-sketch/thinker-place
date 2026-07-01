const fs = require('fs');
let content = fs.readFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', 'utf8');

// Replace the background effects entirely
content = content.replace(
    /\{\/\* Cinematic Light Theme Background Effects \*\/\}[\s\S]*?<div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden bg-slate-50">[\s\S]*?<motion.div[\s\S]*?\/>\n\s*<\/div>/,
    `{/* Premium Theme Background Effects */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden dark:bg-[#030712] bg-[#f8fafc] transition-colors duration-700">
        {/* Light Mode Bg */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#eff6ff]/80 via-white to-[#f5f3ff]/80 dark:opacity-0 transition-opacity duration-700" />
        <div className="absolute inset-0 opacity-100 dark:opacity-0 pointer-events-none bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />

        {/* Dark Mode Bg */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#030712] via-[#0f172a] to-[#1e1b4b] opacity-0 dark:opacity-100 transition-opacity duration-700" />
        <div className="absolute inset-0 opacity-0 dark:opacity-100 pointer-events-none bg-[linear-gradient(to_right,#0ef_1px,transparent_1px),linear-gradient(to_bottom,#0ef_1px,transparent_1px)] bg-[size:32px_32px] opacity-[0.03]" />
        
        {/* Orbs */}
        <motion.div animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.4, 0.3] }} transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }} className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-200/40 dark:bg-indigo-600/10 blur-[140px] mix-blend-multiply dark:mix-blend-screen transition-colors duration-700" />
        <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.3, 0.2] }} transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 2 }} className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-violet-200/40 dark:bg-cyan-600/10 blur-[120px] mix-blend-multiply dark:mix-blend-screen transition-colors duration-700" />
      </div>`
);

fs.writeFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', content);
