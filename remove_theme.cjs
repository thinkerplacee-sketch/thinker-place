const fs = require('fs');
let content = fs.readFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', 'utf8');

// Remove theme state
content = content.replace(
    /const \[theme, setTheme\] = useState\(localStorage\.getItem\('arms_theme'\) \|\| 'light'\);\n\n  useEffect\(\(\) => \{\n    localStorage\.setItem\('arms_theme', theme\);\n  \}, \[theme\]\);\n  \n  const toggleTheme = \(\) => setTheme\(prev => prev === 'light' \? 'dark' : 'light'\);/,
    ''
);

// Remove classes from wrapper
content = content.replace(
    /\$\{theme === "dark" \? "dark" : ""\}/g,
    ''
);

content = content.replace(
    /data-theme=\{theme\}/g,
    ''
);

// Remove props to AdminCommandHero
content = content.replace(
    /<AdminCommandHero apps=\{apps\} jobs=\{jobs\} theme=\{theme\} toggleTheme=\{toggleTheme\} \/>/g,
    '<AdminCommandHero apps={apps} jobs={jobs} />'
);

content = content.replace(
    /const AdminCommandHero = \(\{ apps, jobs, theme, toggleTheme \}: \{ apps: ApplicationContext\[\], jobs: Job\[\], theme: string, toggleTheme: \(\) => void \}\) => \{/g,
    'const AdminCommandHero = ({ apps, jobs }: { apps: ApplicationContext[], jobs: Job[] }) => {'
);

// Remove the theme toggle button DOM element
content = content.replace(
    /<button onClick=\{toggleTheme\}[\s\S]*?<\/button>/,
    ''
);

fs.writeFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', content);
