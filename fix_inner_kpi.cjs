const fs = require('fs');
let content = fs.readFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', 'utf8');

content = content.replace(
    /<PremiumGlassCard className="h-full flex flex-col justify-between !p-5" hoverLift=\{false\}>\n                <div className="flex justify-between items-start mb-4">/g,
    '<PremiumGlassCard className="h-full !p-5" hoverLift={false}>\n                <div className="flex flex-col h-full justify-between">\n                <div className="flex justify-between items-start mb-4">'
);

content = content.replace(
    /<\/p>\n                <\/div>\n            <\/PremiumGlassCard>/g,
    '</p>\n                </div>\n                </div>\n            </PremiumGlassCard>'
);

fs.writeFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', content);
