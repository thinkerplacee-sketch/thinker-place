import * as fs from 'fs';

const updatedContent = `import React, { useState, useEffect, useMemo, useRef } from 'react';
import { api, ApplicationContext, Job, CandidateProfile } from '../../../lib/db';
import { 
  Search, Clock, AlertCircle, ArrowRight, Activity, Filter, 
  Target as TargetIcon, BrainCircuit, TrendingDown, TriangleAlert, 
  CheckCircle2, X, ChevronRight, ChevronLeft, CalendarClock, Briefcase, UserCircle, MessageSquare, Check, XCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';

const PIPELINE_STAGES = [
  "Application Submitted",
  "Resume Validation",
  "AI Resume Screening",
  "HR Validation",
  "Role-Level Check",
  "Senior Assessment, when applicable",
  "Shortlisted",
  "Interview Scheduling",
  "AI Interview Readiness",
  "AI Interview",
  "Interview Summary",
  "AI-Assisted Fitness Score",
  "Human Interview",
  "HR and Management Decision",
  "Background Verification",
  "Compensation Approval",
  "Offer Release",
  "Offer Accepted / Declined",
  "Pre-Joining",
  "Onboarding Handover",
  "Joined"
];

const MAP_DB_STAGE_TO_PIPELINE = (stage: string): string => {
  if (stage.includes("Application Submitted")) return "Application Submitted";
  if (stage.includes("Resume Validation")) return "Resume Validation";
  if (stage.includes("Screening") || stage.includes("screen")) return "AI Resume Screening";
  if (stage.includes("Role Check")) return "Role-Level Check";
  if (stage.includes("Assessment")) return "Senior Assessment, when applicable";
  if (stage.includes("Shortlisted") || stage.includes("Talent Pool") || stage.includes("Ready for Interview")) return "Shortlisted";
  if (stage.includes("Interview Scheduled") || stage.includes("Slot Selection")) return "Interview Scheduling";
  if (stage.includes("AI Interview Readiness")) return "AI Interview Readiness";
  if (stage.includes("Human Interview") || stage === "Ready for Human Interview") return "Human Interview";
  if (stage.includes("AI Interview") || stage === "In Progress") return "AI Interview";
  if (stage.includes("Interview Summary")) return "Interview Summary";
  if (stage.includes("Fitness Score") || stage.includes("HR Review")) return "AI-Assisted Fitness Score";
  if (stage.includes("Management Decision") || stage.includes("Selected") || stage.includes("On Hold") || stage.includes("Additional Round")) return "HR and Management Decision";
  if (stage.includes("Verification")) return "Background Verification";
  if (stage.includes("Compensation")) return "Compensation Approval";
  if (stage === "Ready for Offer Generation") return "Offer Release";
  if (stage.includes("Offer Declined")) return "Offer Accepted / Declined";
  if (stage.includes("Pre-Joining Pending")) return "Pre-Joining";
  if (stage.includes("Joined") && !stage.includes("Pre")) return "Joined";
  if (stage.includes("Handover")) return "Onboarding Handover";
  
  if (stage.includes("Under HR review")) return "HR Validation";

  for (const s of PIPELINE_STAGES) {
      if (stage.toLowerCase() === s.toLowerCase()) return s;
  }
  
  return "Application Submitted"; 
};

// Next recommended actions per stage
const GET_NEXT_ACTION = (stage: string) => {
  switch (stage) {
    case "Application Submitted": return "Review Application";
    case "Resume Validation": return "Validate Resume format";
    case "AI Resume Screening": return "Review AI Screening Report";
    case "HR Validation": return "Complete HR Review";
    case "Role-Level Check": return "Confirm Role Alignment";
    case "Senior Assessment, when applicable": return "Assign or Review Assessment";
    case "Shortlisted": return "Move to Interview Scheduling";
    case "Interview Scheduling": return "Schedule Interview Slots";
    case "AI Interview Readiness": return "Verify Setup";
    case "AI Interview": return "Monitor AI Interview";
    case "Interview Summary": return "Review Interview Summary";
    case "AI-Assisted Fitness Score": return "Approve Fitness Score";
    case "Human Interview": return "Record Interview Feedback";
    case "HR and Management Decision": return "Make Final Decision";
    case "Background Verification": return "Start BGV Process";
    case "Compensation Approval": return "Prepare Offer Package";
    case "Offer Release": return "Send Offer Letter";
    case "Offer Accepted / Declined": return "Follow up on Offer";
    case "Pre-Joining": return "Collect Documents";
    case "Onboarding Handover": return "Create Handover Plan";
    case "Joined": return "Pipeline clear";
    default: return "Review Candidate";
  }
};

export function AdminPipelinePage() {
  const [applications, setApplications] = useState<ApplicationContext[]>([]);
  const [jobs, setJobs] = useState<Record<string, Job>>({});
  const [profiles, setProfiles] = useState<Record<string, CandidateProfile>>({});
  
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  
  // Filters
  const [filterJobId, setFilterJobId] = useState<string>('');
  const [filterRisk, setFilterRisk] = useState<boolean | null>(null);
  
  const [focusedStage, setFocusedStage] = useState<string | null>(null);
  const [selectedApp, setSelectedApp] = useState<ApplicationContext | null>(null);

  const boardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadPipelineData();
    
    // Simulate real-time
    const interval = setInterval(() => {
      // Keep time updated conceptually
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  const loadPipelineData = () => {
    const allApps = api.getAllApplications();
    const allJobs = api.getAllJobs().reduce((acc, j) => ({ ...acc, [j.id]: j }), {} as Record<string, Job>);
    const allProfiles = api.getAllCandidateProfiles().reduce((acc, p) => ({ ...acc, [p.userId]: p }), {} as Record<string, CandidateProfile>);
    setApplications(allApps);
    setJobs(allJobs);
    setProfiles(allProfiles);
  };

  const currentCols = useMemo(() => {
    const cols = Object.fromEntries(PIPELINE_STAGES.map(s => [s, [] as ApplicationContext[]]));
    applications.forEach(app => {
      const mappedStage = MAP_DB_STAGE_TO_PIPELINE(app.stage);
      const p = profiles[app.userId];
      const j = jobs[app.jobId];
      const daysOld = Math.floor((Date.now() - new Date(app.createdAt).getTime()) / (1000 * 3600 * 24));
      const isRisk = daysOld > 14;

      let match = true;
      if (debouncedSearch) {
        const query = debouncedSearch.toLowerCase();
        const candName = p?.fullName?.toLowerCase() || '';
        const email = p?.email?.toLowerCase() || '';
        const jobTitle = j?.title?.toLowerCase() || '';
        if (!candName.includes(query) && !jobTitle.includes(query) && !email.includes(query) && !mappedStage.toLowerCase().includes(query)) match = false;
      }
      
      if (filterJobId && app.jobId !== filterJobId) match = false;
      if (filterRisk !== null && isRisk !== filterRisk) match = false;
      
      if (match && cols[mappedStage]) {
        cols[mappedStage].push(app);
      }
    });
    return cols;
  }, [applications, profiles, jobs, debouncedSearch, filterJobId, filterRisk]);

  const { totalFiltered, highRiskCount, bottleneckStage, bottleneckCount } = useMemo(() => {
     let hRisk = 0;
     let bStage = "";
     let bCount = 0;
     let totalF = 0;
     
     for (const [stage, apps] of Object.entries(currentCols)) {
         totalF += apps.length;
         apps.forEach(app => {
             const daysOld = Math.floor((Date.now() - new Date(app.createdAt).getTime()) / (1000 * 3600 * 24));
             if (daysOld > 14) hRisk++;
         });

         if (apps.length > bCount && !["Joined", "Offer Accepted / Declined", "Pre-Joining"].includes(stage)) {
            bCount = apps.length;
            bStage = stage;
         }
     }
     return { totalFiltered: totalF, highRiskCount: hRisk, bottleneckStage: bStage, bottleneckCount: bCount };
  }, [currentCols]);

  const scrollBoard = (dir: "left" | "right") => {
    if (boardRef.current) {
        boardRef.current.scrollBy({ left: dir === "left" ? -400 : 400, behavior: 'smooth' });
    }
  };

  const handleStageMove = (e: React.MouseEvent, app: ApplicationContext, newStage: string) => {
     e.stopPropagation();
     // Simulating strict rule validation
     if (newStage === "Offer Release" && !app.stage.includes("Compensation")) {
         alert("This candidate cannot move to this stage yet. Complete the required previous step first (Compensation Approval).");
         return;
     }

     if (newStage === "Joined" && !app.stage.includes("Handover")) {
         alert("Cannot move to Joined yet. Onboarding Handover must be completed.");
         return;
     }

     if (newStage === "AI Interview" && !app.stage.includes("Readiness")) {
         alert("Requires AI Interview Readiness check first.");
         return;
     }
     
     // Optimistically update
     const updated = [...applications];
     const idx = updated.findIndex(a => a.id === app.id);
     if (idx >= 0) {
         updated[idx] = { ...updated[idx], stage: newStage };
         setApplications(updated);
     }
     
     api.createAuditLog(1, "PIPELINE_STAGE_UPDATE", \`Moved candidate to \${newStage}\`);
     setSelectedApp(null);
  };

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-64px)] bg-slate-50 dark:bg-slate-950 font-sans overflow-hidden relative">
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-blue-500/10 dark:bg-indigo-500/10 blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-violet-500/10 dark:bg-purple-500/10 blur-[120px]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.02)_1px,transparent_1px)] dark:bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:32px_32px] opacity-100 dark:opacity-50" />
      </div>

      {/* Header and Controls */}
      <div className="z-10 relative flex-shrink-0 border-b border-slate-200 dark:border-slate-800/60 bg-white/70 dark:bg-slate-900/60 backdrop-blur-xl">
        <div className="px-6 py-5 md:px-8 max-w-[1600px] mx-auto w-full">
           <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-6">
              <div className="flex items-center gap-5">
                 <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-500/20 dark:to-purple-500/20 border border-indigo-100 dark:border-indigo-500/30 flex items-center justify-center p-0.5 shadow-sm relative group overflow-hidden shrink-0">
                   <div className="absolute inset-0 bg-indigo-500/10 blur-xl rounded-full" />
                   <div className="w-full h-full bg-white dark:bg-slate-950/80 rounded-[14px] flex items-center justify-center relative z-10 border border-white/50 dark:border-white/5">
                     <TargetIcon className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                   </div>
                 </div>
                 <div>
                    <h1 className="text-2xl font-black font-display text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 tracking-[-0.02em] pb-1">Hiring Pipeline Command Center</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium flex items-center gap-2">
                      <span className="flex h-2 w-2 relative pt-0.5"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span></span>
                      Live tracking across {Object.keys(currentCols).length} stages covering {applications.length} candidates.
                    </p>
                 </div>
              </div>

              <div className="flex items-center gap-3">
                 <button className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-sm font-semibold transition-all shadow-sm">
                   Refresh
                 </button>
                 <button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-all shadow-sm flex items-center gap-2">
                   <BrainCircuit className="w-4 h-4" /> AI Pipeline Insights
                 </button>
              </div>
           </div>

           {/* Metrics Strip */}
           <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 mb-6">
              {[
                { label: 'Active Pipeline', value: applications.length, icon: Activity, tone: 'blue' },
                { label: 'High Risk Apps', value: highRiskCount, icon: TriangleAlert, tone: 'rose' },
                { label: 'Pending Interviews', value: (currentCols['Interview Scheduling']?.length || 0) + (currentCols['Human Interview']?.length || 0), icon: CalendarClock, tone: 'amber' },
                { label: 'Offers Processing', value: currentCols['Offer Release']?.length || 0, icon: Briefcase, tone: 'indigo' },
                { label: 'Joined (Total)', value: currentCols['Joined']?.length || 0, icon: CheckCircle2, tone: 'emerald' },
                { label: 'Stage Bottleneck', value: bottleneckCount > 0 ? bottleneckStage : 'None', icon: TrendingDown, tone: 'purple', isText: true }
              ].map((stat, i) => (
                <div key={i} className="bg-white/80 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/50 rounded-xl p-3 flex items-center gap-3 hover:shadow-md transition-shadow cursor-pointer">
                   <div className={\`w-8 h-8 rounded-lg bg-\${stat.tone}-50 dark:bg-\${stat.tone}-500/10 text-\${stat.tone}-600 dark:text-\${stat.tone}-400 flex items-center justify-center shrink-0\`}>
                     <stat.icon className="w-4 h-4" />
                   </div>
                   <div className="flex-1 w-0">
                     <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest truncate">{stat.label}</p>
                     <p className={\`font-black text-slate-900 dark:text-white \${stat.isText ? 'text-xs truncate pt-0.5' : 'text-lg'}\`}>{stat.value}</p>
                   </div>
                </div>
              ))}
           </div>

           {/* Search & Filters */}
           <div className="flex flex-col lg:flex-row gap-3 items-center">
              <div className="relative group flex-[2] w-full">
                 <Search className="w-4 h-4 text-slate-400 group-focus-within:text-indigo-500 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors relative z-10" />
                 <input 
                   type="text" 
                   placeholder="Search candidates, jobs, skills or stages..." 
                   value={searchTerm} 
                   onChange={e => setSearchTerm(e.target.value)} 
                   className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-10 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500 shadow-sm"
                 />
                 {searchTerm && (
                   <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                     <X className="w-4 h-4" />
                   </button>
                 )}
              </div>

              <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar flex-1 pb-1 lg:pb-0 w-full shrink-0">
                 <div className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shrink-0">
                    <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <select 
                      value={filterJobId} 
                      onChange={e => setFilterJobId(e.target.value)}
                      className="bg-transparent text-sm font-semibold text-slate-700 dark:text-slate-300 focus:outline-none max-w-[120px] truncate"
                    >
                      <option value="">All Jobs</option>
                      {Object.values(jobs).map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
                    </select>
                 </div>
                 <div className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shrink-0">
                    <select 
                      value={filterRisk === null ? '' : filterRisk.toString()} 
                      onChange={e => setFilterRisk(e.target.value === '' ? null : e.target.value === 'true')}
                      className="bg-transparent text-sm font-semibold text-slate-700 dark:text-slate-300 focus:outline-none"
                    >
                      <option value="">All Risks Status</option>
                      <option value="true">High Risk Only</option>
                      <option value="false">Healthy Only</option>
                    </select>
                 </div>
                 
                 { (debouncedSearch || filterJobId || filterRisk !== null) && (
                    <button 
                      onClick={() => { setSearchTerm(''); setFilterJobId(''); setFilterRisk(null); }}
                      className="text-xs font-bold text-slate-500 hover:text-slate-900 dark:hover:text-white px-2 transition-colors shrink-0"
                    >
                      Reset All
                    </button>
                 )}
                 
                 <div className="ml-auto flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400 px-3 py-2 bg-indigo-50 dark:bg-indigo-500/10 rounded-xl shrink-0">
                   {totalFiltered} Match{totalFiltered !== 1 && 'es'}
                 </div>
              </div>
           </div>
        </div>
      </div>

      {/* Main Board Area */}
      <div className="flex-1 flex flex-col relative min-h-0 bg-transparent">
        {/* Left/Right scroll indicators */}
        <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-slate-50 dark:from-slate-950 to-transparent z-20 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-slate-50 dark:from-slate-950 to-transparent z-20 pointer-events-none" />
        
        <button onClick={() => scrollBoard('left')} className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shadow-lg z-30 hover:scale-110 transition-transform">
          <ChevronLeft className="w-5 h-5 ml-0.5" />
        </button>
        <button onClick={() => scrollBoard('right')} className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shadow-lg z-30 hover:scale-110 transition-transform">
           <ChevronRight className="w-5 h-5 mr-0.5" />
        </button>

        <div className="flex-1 overflow-x-auto overflow-y-hidden custom-scrollbar" ref={boardRef}>
           <div className="flex items-start h-full p-6 md:p-8 gap-6 min-w-max">
              {PIPELINE_STAGES.map((stageName, index) => {
                const stageApps = currentCols[stageName] || [];
                const isEmpty = stageApps.length === 0;
                const isFocused = focusedStage === null || focusedStage === stageName;

                return (
                  <div 
                    key={stageName} 
                    className={\`w-[340px] shrink-0 h-full flex flex-col transition-all duration-300 \${isFocused ? 'opacity-100' : 'opacity-40 grayscale-[50%]'}\`}
                    onMouseEnter={() => setFocusedStage(stageName)}
                    onMouseLeave={() => setFocusedStage(null)}
                  >
                     <div className="flex items-center justify-between mb-4 sticky left-0 right-0 z-10 px-1">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200 flex items-center gap-2">
                           <span className="w-6 h-6 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[10px] text-slate-600 dark:text-slate-400 font-mono shadow-sm shrink-0">
                              {index + 1}
                           </span>
                           <span className="truncate">{stageName}</span>
                        </h3>
                        {!isEmpty && (
                          <span className="px-2.5 py-0.5 rounded-full bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 text-[10px] font-black shadow-sm shrink-0">
                            {stageApps.length}
                          </span>
                        )}
                     </div>
                     
                     <div className={\`flex-1 overflow-y-auto custom-scrollbar rounded-2xl flex flex-col gap-3 transition-colors pb-4 px-1 \${!isEmpty ? 'border-transparent' : 'border border-dashed border-slate-300/60 dark:border-slate-800/80 bg-white/30 dark:bg-slate-900/20'}\`}>
                        {stageName === bottleneckStage && bottleneckCount > 0 && (
                           <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-700 dark:text-amber-400 rounded-xl p-2.5 mb-2 text-[11px] font-bold shadow-sm flex items-center justify-between">
                             <div className="flex items-center gap-2">
                               <TrendingDown className="w-3.5 h-3.5" /> Stage Bottleneck
                             </div>
                             <span className="px-1.5 py-0.5 bg-amber-100 dark:bg-amber-500/20 rounded font-black">{bottleneckCount}</span>
                           </div>
                        )}

                        {isEmpty ? (
                           <div className="m-auto text-center py-8">
                              <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-center mx-auto mb-3">
                                <CheckCircle2 className="w-6 h-6 text-slate-300 dark:text-slate-600" />
                              </div>
                              <span className="text-sm font-bold text-slate-400 dark:text-slate-500">Pipeline Clear</span>
                           </div>
                        ) : (
                           <AnimatePresence>
                              {stageApps.map((app, i) => {
                                 const profile = profiles[app.userId];
                                 const job = jobs[app.jobId];
                                 const daysOld = Math.floor((Date.now() - new Date(app.createdAt).getTime()) / (1000 * 3600 * 24));
                                 const isRisk = daysOld > 14;
                                 
                                 const aiAction = GET_NEXT_ACTION(stageName);

                                 return (
                                   <motion.div 
                                      key={app.id}
                                      onClick={() => setSelectedApp(app)}
                                      initial={{ opacity: 0, scale: 0.98, y: 10 }}
                                      animate={{ opacity: 1, scale: 1, y: 0 }}
                                      exit={{ opacity: 0, scale: 0.98 }}
                                      transition={{ duration: 0.2, delay: i * 0.05 }}
                                      className={\`bg-white/90 dark:bg-slate-900 border p-4 rounded-[20px] shadow-sm hover:shadow-lg transition-all group relative cursor-pointer backdrop-blur-md \${isRisk ? 'border-rose-300 dark:border-rose-500/40 outline outline-1 outline-rose-500/20' : 'border-slate-200 dark:border-slate-700/80 hover:border-indigo-400 dark:hover:border-indigo-500/50'}\`}
                                   >
                                      {/* Top Badges / Indicators */}
                                      <div className="flex items-start justify-between gap-3 mb-3">
                                         <div className="flex-1 w-0">
                                            <div className="flex items-center gap-3">
                                               <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-white dark:border-slate-700 flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                                                  {profile?.avatarUrl ? <img src={profile.avatarUrl} className="w-full h-full object-cover" /> : <span className="text-xs font-bold text-slate-500">{profile?.fullName?.[0] || '?'}</span>}
                                               </div>
                                               <div className="flex-1 w-0">
                                                  <h4 className="font-bold text-slate-900 dark:text-white text-sm tracking-tight leading-tight truncate" title={profile?.fullName}>{profile?.fullName || 'Anonymous Candidate'}</h4>
                                                  <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5 truncate"><Briefcase className="w-3 h-3 shrink-0" /> {job?.title || 'System Role'}</p>
                                               </div>
                                            </div>
                                         </div>
                                         {isRisk && (
                                            <div className="flex items-center justify-center w-6 h-6 rounded-full bg-rose-50 dark:bg-rose-500/10 shrink-0" title="High Risk - Delayed">
                                              <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
                                            </div>
                                         )}
                                      </div>
                                      
                                      {/* Scores row */}
                                      <div className="flex flex-wrap gap-1.5 mb-3">
                                         <div className="px-2 py-1 rounded bg-slate-50 dark:bg-slate-800/80 border border-slate-100 dark:border-slate-700 text-[10px] font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-1 shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)]">
                                            <Clock className="w-3 h-3 text-slate-400" /> {daysOld}d
                                         </div>
                                         <div className={\`px-2 py-1 rounded \${app.screeningReport && app.screeningReport.totalScore >= 70 ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20 text-emerald-700 dark:text-emerald-400' : 'bg-slate-50 dark:bg-slate-800/80 border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300'} border text-[10px] font-semibold flex items-center gap-1 shadow-[inset_0_1px_2px_rgba(0,0,0,0.02)]\`}>
                                            <CheckCircle2 className="w-3 h-3 opacity-70" /> AI: {app.screeningReport ? app.screeningReport.totalScore + '%' : 'Pending'}
                                         </div>
                                      </div>
                                      
                                      <div className="border-t border-slate-200 dark:border-slate-800/80 pt-3 flex items-center justify-between">
                                         <div className="flex flex-col flex-1 w-0">
                                            <span className="text-[8px] uppercase tracking-widest font-black text-indigo-400 dark:text-indigo-500 mb-0.5">AI Next Action</span>
                                            <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 truncate"><BrainCircuit className="w-3 h-3 text-indigo-500 shrink-0" /> <span className="truncate">{aiAction}</span></span>
                                         </div>
                                      </div>
                                   </motion.div>
                                 );
                              })}
                           </AnimatePresence>
                        )}
                     </div>
                  </div>
                );
              })}
           </div>
        </div>
      </div>

      {/* Candidate Detail Drawer Slide-over */}
      <AnimatePresence>
         {selectedApp && profiles[selectedApp.userId] && (
            <>
               <motion.div 
                 initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                 className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm z-40"
                 onClick={() => setSelectedApp(null)}
               />
               <motion.div 
                 initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                 transition={{ type: 'spring', damping: 25, stiffness: 250 }}
                 className="fixed top-0 right-0 bottom-0 w-full max-w-[420px] bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 z-50 flex flex-col shadow-2xl"
               >
                  {(() => {
                    const profile = profiles[selectedApp.userId];
                    const job = jobs[selectedApp.jobId];
                    const daysOld = Math.floor((Date.now() - new Date(selectedApp.createdAt).getTime()) / (1000 * 3600 * 24));
                    const aiAction = GET_NEXT_ACTION(MAP_DB_STAGE_TO_PIPELINE(selectedApp.stage));
                    
                    return (
                        <>
                           <div className="p-5 border-b border-slate-200 dark:border-slate-800/60 bg-slate-50/80 dark:bg-slate-900/80 flex items-center justify-between shrink-0">
                              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <TargetIcon className="w-4 h-4 text-indigo-500" /> Pipeline Controls
                              </h2>
                              <button onClick={() => setSelectedApp(null)} className="p-1.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors">
                                 <X className="w-4 h-4 text-slate-500" />
                              </button>
                           </div>
                           
                           <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6 custom-scrollbar bg-white dark:bg-slate-950">
                              <div className="flex items-start gap-4">
                                <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-900 border-4 border-white dark:border-slate-950 shadow-md overflow-hidden shrink-0 flex items-center justify-center">
                                   {profile?.avatarUrl ? <img src={profile.avatarUrl} className="w-full h-full object-cover" /> : <span className="text-2xl font-bold text-slate-400">{profile.fullName[0]}</span>}
                                </div>
                                <div className="flex-1 min-w-0 pt-1">
                                   <h3 className="text-xl font-bold text-slate-900 dark:text-white truncate">{profile.fullName}</h3>
                                   <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400 truncate">{job?.title}</p>
                                   <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> In Pipeline: {daysOld} Days</p>
                                </div>
                              </div>

                              <div className="p-4 rounded-[16px] bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 shadow-sm relative overflow-hidden group">
                                 <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-colors" />
                                 <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-2 flex items-center gap-1.5 relative z-10">
                                   <BrainCircuit className="w-4 h-4" /> AI Recommended Action
                                 </h4>
                                 <p className="text-sm font-bold text-slate-800 dark:text-indigo-100 relative z-10">{aiAction}</p>
                                 <button className="mt-4 w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-md active:scale-[0.98] relative z-10 hidden">
                                   Execute Action Contextually
                                 </button>
                                 <p className="text-[10px] font-semibold text-indigo-600/70 mt-3 relative z-10 flex items-center gap-1"><ArrowRight className="w-3 h-3"/> Context actions require stage-specific module</p>
                              </div>

                              <div>
                                 <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">Health Status</h4>
                                 <div className="grid grid-cols-2 gap-3">
                                    <div className="p-3.5 rounded-[16px] bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 shadow-sm">
                                       <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block mb-1">Current Block</span>
                                       <span className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2">{MAP_DB_STAGE_TO_PIPELINE(selectedApp.stage)}</span>
                                    </div>
                                    <div className="p-3.5 rounded-[16px] bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800/80 shadow-sm">
                                       <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 block mb-1">AI Fitness</span>
                                       <span className={\`text-lg font-black \${selectedApp.screeningReport && selectedApp.screeningReport.totalScore >= 70 ? 'text-emerald-500 dark:text-emerald-400' : 'text-slate-700 dark:text-slate-300'}\`}>
                                         {selectedApp.screeningReport ? selectedApp.screeningReport.totalScore + '%' : 'Pending'}
                                       </span>
                                    </div>
                                 </div>
                              </div>

                              <div className="flex-1 flex flex-col min-h-0">
                                 <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3 flex-shrink-0">Stage Override</h4>
                                 <div className="p-3 rounded-[16px] bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800/80 flex-1 flex flex-col overflow-hidden">
                                     <p className="text-[10px] font-semibold text-slate-500 mb-3 flex-shrink-0 flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Manually force stage movement. Strict validation applies.</p>
                                     <div className="flex-1 overflow-y-auto custom-scrollbar pr-1 grid grid-cols-1 gap-1.5 pb-2">
                                        {PIPELINE_STAGES.map(stage => {
                                           const isActive = MAP_DB_STAGE_TO_PIPELINE(selectedApp.stage) === stage;
                                           return (
                                              <button 
                                                key={stage}
                                                onClick={(e) => handleStageMove(e, selectedApp, stage)}
                                                disabled={isActive}
                                                className={\`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between \${isActive ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20 shadow-[inset_0_1px_2px_rgba(0,0,0,0.05)] cursor-default' : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700/60 hover:bg-slate-100 hover:border-indigo-300 dark:hover:border-indigo-600 dark:hover:bg-slate-800 cursor-pointer shadow-sm hover:shadow active:scale-[0.99]'}\`}
                                              >
                                                <span className="truncate pr-2">{stage}</span>
                                                {isActive && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                                              </button>
                                           )
                                        })}
                                     </div>
                                 </div>
                              </div>
                           </div>

                           <div className="p-5 border-t border-slate-200 dark:border-slate-800/60 bg-white dark:bg-slate-950 shrink-0">
                              <Link to={\`/admin/candidates\`} className="w-full py-3 bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 dark:text-slate-900 text-white text-sm font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2 active:scale-[0.99]">
                                <UserCircle className="w-4 h-4" /> Open Full Profile
                              </Link>
                           </div>
                        </>
                    )
                  })()}
               </motion.div>
            </>
         )}
      </AnimatePresence>

    </div>
  );
}
`

fs.writeFileSync('rewrite_pipeline.ts', `import * as fs from 'fs'; fs.writeFileSync('src/modules/admin/pages/AdminPipelinePage.tsx', \`${updatedContent}\`);`);
