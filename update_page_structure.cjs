const fs = require('fs');
let content = fs.readFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', 'utf8');

// 1. Import Moon and Sun icons
content = content.replace(
    /BrainCircuit, Search, Bell, Plus, FileText, CheckCircle2, User, Users,/,
    'BrainCircuit, Search, Bell, Plus, FileText, CheckCircle2, User, Users, Moon, Sun,'
);

// 2. Add Theme Toggle State
content = content.replace(
    /const \[loading, setLoading\] = useState\(true\);/,
    `const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState(localStorage.getItem('arms_theme') || 'light');

  useEffect(() => {
    localStorage.setItem('arms_theme', theme);
  }, [theme]);
  
  const toggleTheme = () => setTheme(prev => prev === 'light' ? 'dark' : 'light');`
);

// 3. Apply theme class to wrapper
content = content.replace(
    /className="max-w-\[1400px\] mx-auto space-y-8 relative pb-16 px-4 sm:px-6 lg:px-8 mt-6"/,
    'className={`max-w-[1400px] mx-auto space-y-8 relative pb-16 px-4 sm:px-6 lg:px-8 mt-6 ${theme === "dark" ? "dark" : ""}`}'
);

// 4. Transform Hero
content = content.replace(
    /const AdminCommandHero = \(\{ apps, jobs \}: \{ apps: ApplicationContext\[\], jobs: Job\[\] \}\) => \{/,
    'const AdminCommandHero = ({ apps, jobs, theme, toggleTheme }: { apps: ApplicationContext[], jobs: Job[], theme: string, toggleTheme: () => void }) => {'
);
content = content.replace(
    /return \(\s*<motion.div/,
    `return (
        <motion.div`
);

// Add the Toggle to Hero inside the flex block next to search
content = content.replace(
    /<div className="flex gap-3 isolate w-full sm:w-auto relative z-10">/,
    `<div className="flex gap-3 isolate w-full sm:w-auto relative z-10">
                     <button onClick={toggleTheme} className="hidden sm:flex items-center justify-center w-14 h-14 rounded-2xl bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl border border-white/80 dark:border-slate-700 hover:border-indigo-200 dark:hover:border-cyan-500/50 shadow-sm hover:shadow-md transition-all group overflow-hidden relative">
                         <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-violet-500/10 dark:from-cyan-500/20 dark:to-blue-500/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                         {theme === 'light' ? <Moon className="w-5 h-5 text-slate-600 group-hover:text-indigo-600 relative z-10 transition-colors" /> : <Sun className="w-5 h-5 text-cyan-400 group-hover:text-cyan-300 relative z-10 transition-colors" />}
                     </button>`
);

// Pass theme and toggle down
content = content.replace(
    /<AdminCommandHero apps=\{apps\} jobs=\{jobs\} \/>/,
    '<AdminCommandHero apps={apps} jobs={jobs} theme={theme} toggleTheme={toggleTheme} />'
);

fs.writeFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', content);
