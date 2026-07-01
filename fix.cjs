const fs = require('fs');
const path = require('path');

const files = fs.readdirSync('src/modules/candidate/pages').filter(f => f.endsWith('.tsx'));

for (const file of files) {
  const p = path.join('src/modules/candidate/pages', file);
  let content = fs.readFileSync(p, 'utf8');
  content = content.replace(/performerId:/g, 'actorId:');
  content = content.replace(/performerName:/g, 'actorName:');
  
  // also replace ApplicationStage references in CandidateOfferPage:
  if (file === 'CandidateOfferPage.tsx') {
      content = content.replace(/'Offer Accepted'/g, "'hired'");
      content = content.replace(/'Offer Declined'/g, "'rejected'");
      content = content.replace(/status: 'Open'/g, "status: 'Pending'");
      content = content.replace(/hrContact:/g, "/* hrContact: */");
  }
  
  // Also we need to fix profile missing in SettingsPage
  if (file === 'SettingsPage.tsx') {
       content = content.replace(/const handleTest = \(\) => \{/g, `const { profile } = useAuth();\n    const handleTest = () => {`);
  }
  
  fs.writeFileSync(p, content, 'utf8');
}

let ah = fs.readFileSync('src/lib/auditHelper.ts', 'utf8');
ah = ah.replace(/api\.getApplicationContext\(id\)\?/g, "api.getAllApplications().find(a => a.id === id)?");
ah = ah.replace(/api\.getApplicationContext\(id\)/g, "api.getAllApplications().find(a => a.id === id)");
fs.writeFileSync('src/lib/auditHelper.ts', ah, 'utf8');

let notif = fs.readFileSync('src/modules/candidate/pages/NotificationsPage.tsx', 'utf8');
notif = notif.replace(/senderId/g, 'sender');
fs.writeFileSync('src/modules/candidate/pages/NotificationsPage.tsx', notif, 'utf8');
