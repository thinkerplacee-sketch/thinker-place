const fs = require('fs');
let content = fs.readFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', 'utf8');

// Replace layout
content = content.replace(
    /      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">[\s\S]*?<div className="xl:col-span-4 flex flex-col gap-8">[\s\S]*?<\/div>\n      <\/div>/,
    `      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="md:col-span-2 lg:col-span-4 flex flex-col min-h-[380px]">
              <PredictiveRiskPanel apps={apps} />
          </div>
          
          <div className="md:col-span-2 lg:col-span-2 flex flex-col min-h-[380px]">
              <ActivityStream apps={apps} jobs={jobs} />
          </div>
          
          <div className="col-span-1 flex flex-col min-h-[380px]">
              <SmartFunnel apps={apps} />
          </div>

          <div className="col-span-1 flex flex-col min-h-[380px]">
              <SourceIntelligencePanel apps={apps} />
          </div>
          
          <div className="col-span-1 flex flex-col min-h-[380px]">
              <AIActionQueue apps={apps} awaitingHR={awaitingHRValidation} pendingScores={fitnessScoresPending} pendingOffers={offersAwaiting} />
          </div>
          
          <div className="col-span-1 flex flex-col min-h-[380px]">
              <TodayMissionControl apps={apps} interviews={interviewsScheduled} />
          </div>

          <div className="col-span-1 md:col-span-2 lg:col-span-2 flex flex-col min-h-[380px]">
              <GovernancePanel />
          </div>
      </div>`
);

// Remove QuickActionLaunchpad component
content = content.replace(/\/\/ 14\. QUICK ACTION LAUNCHPAD[\s\S]*?const QuickActionLaunchpad = \(\) => \{[\s\S]*?\}\);\n};\n\n/, '');

fs.writeFileSync('src/modules/admin/pages/AdminOverviewPage.tsx', content);
