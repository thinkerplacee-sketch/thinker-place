import React, { useState, useEffect, useMemo, useRef } from 'react';
import { api, ApplicationContext, Job, CandidateProfile } from '../../../lib/db';
import { 
  Search, Clock, AlertCircle, ArrowRight, Activity, Filter, 
  Target as TargetIcon, BrainCircuit, TrendingDown, TriangleAlert, 
  CheckCircle2, X, ChevronRight, ChevronLeft, CalendarClock, Briefcase, UserCircle, MessageSquare, Check, XCircle,
  FileText, FileCheck, ShieldCheck, Layers, BadgeCheck, Video, Sparkles, FileSearch, Gauge, UserCheck, ClipboardCheck, Shield, Wallet, Send, ClipboardList, Handshake, Trophy, Users, Circle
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

const STAGE_ICONS: Record<string, any> = {
  "Application Submitted": FileText,
  "Resume Validation": FileCheck,
  "AI Resume Screening": BrainCircuit,
  "HR Validation": ShieldCheck,
  "Role-Level Check": Layers,
  "Senior Assessment, when applicable": BadgeCheck,
  "Shortlisted": TargetIcon,
  "Interview Scheduling": CalendarClock,
  "AI Interview Readiness": Video,
  "AI Interview": Sparkles,
  "Interview Summary": FileSearch,
  "AI-Assisted Fitness Score": Gauge,
  "Human Interview": UserCheck,
  "HR and Management Decision": ClipboardCheck,
  "Background Verification": Shield,
  "Compensation Approval": Wallet,
  "Offer Release": Send,
  "Offer Accepted / Declined": CheckCircle2,
  "Pre-Joining": ClipboardList,
  "Onboarding Handover": Handshake,
  "Joined": Trophy
};

const STAGE_DESCRIPTIONS: Record<string, string> = {
  "Application Submitted": "Candidate has submitted the application and entered the recruitment flow.",
  "Resume Validation": "Resume file and basic application information are checked for completeness.",
  "AI Resume Screening": "AI evaluates resume using approved screening criteria and generates a structured report.",
  "HR Validation": "HR reviews AI screening output and validates candidate movement.",
  "Role-Level Check": "System identifies whether the role requires senior assessment or normal processing.",
  "Senior Assessment, when applicable": "Senior or leadership candidates complete advanced assessment where applicable.",
  "Shortlisted": "Candidate is approved for the next recruitment interaction.",
  "Interview Scheduling": "Interview slot, availability and meeting details are coordinated.",
  "AI Interview Readiness": "Candidate completes readiness checks before AI interview.",
  "AI Interview": "Candidate completes AI-assisted interview round.",
  "Interview Summary": "Transcript and interview summary are prepared for review.",
  "AI-Assisted Fitness Score": "Final AI-assisted score is calculated using approved formula.",
  "Human Interview": "HR or management records human interview feedback.",
  "HR and Management Decision": "Final human decision is recorded by HR or management.",
  "Background Verification": "Candidate documents and background checks are reviewed.",
  "Compensation Approval": "Compensation proposal is reviewed and approved internally.",
  "Offer Release": "Offer is generated, approved and sent to candidate.",
  "Offer Accepted / Declined": "Candidate responds to the offer.",
  "Pre-Joining": "Candidate completes pre-joining tasks and document checklist.",
  "Onboarding Handover": "Hiring information is handed over for onboarding.",
  "Joined": "Candidate has joined and recruitment flow is completed."
};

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

const PremiumGlassCard = ({ children, className = "", hoverLift = true, onClick }: any) => (
    <div onClick={onClick} className={`bg-white/70 dark:bg-slate-900/60 backdrop-blur-[22px] rounded-[24px] border border-slate-200/50 dark:border-sky-300/20 shadow-lg dark:shadow-[0_24px_80px_rgba(0,0,0,0.45),0_0_40px_rgba(59,130,246,0.12)] p-6 md:p-8 relative overflow-hidden transition-all duration-500 ease-out ${hoverLift ? 'hover:-translate-y-1.5 hover:shadow-xl dark:hover:border-sky-300/40 dark:hover:shadow-[0_24px_80px_rgba(0,0,0,0.6),0_0_50px_rgba(59,130,246,0.25)]' : ''} text-left group ${className} ${onClick ? 'cursor-pointer' : ''}`}>
        <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent dark:from-white/[0.08] dark:to-transparent opacity-0 dark:opacity-100 pointer-events-none rounded-[24px]" />
        <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500/0 via-cyan-500/10 to-violet-500/0 opacity-0 group-hover:opacity-100 dark:group-hover:opacity-100 blur-xl transition-all duration-700 pointer-events-none" />
        <div className="absolute top-0 left-[-100%] w-1/2 h-full bg-gradient-to-r from-transparent via-white/20 dark:via-white/5 to-transparent skew-x-[-30deg] group-hover:left-[200%] transition-all duration-1000 ease-in-out pointer-events-none delay-100" />
        {children}
    </div>
);

const PremiumIcon = ({ icon: Icon, className = "", color = "indigo" }: any) => {
    return (
        <div className={`relative flex items-center justify-center shrink-0 rounded-[16px] w-[52px] h-[52px] group-hover:scale-110 group-hover:-rotate-3 transition-all duration-500 ${className}`}>
            <div className="absolute inset-0 rounded-[16px] bg-gradient-to-br from-blue-500 to-violet-600 dark:opacity-0 transition-opacity shadow-[0_4px_16px_rgba(59,130,246,0.25)]" />
            <div className="absolute inset-0 rounded-[16px] bg-[linear-gradient(135deg,rgba(59,130,246,0.35),rgba(139,92,246,0.35))] opacity-0 dark:opacity-100 border border-white/15 dark:shadow-[0_0_20px_rgba(56,189,248,0.25)] transition-opacity" />
            <Icon className="relative z-10 w-6 h-6 text-white" strokeWidth={2} />
        </div>
    );
};

const PipelineHealthStrip = ({ activeCandidates, pendingHR, highRiskCount, stageData }: any) => {
  const toneMap: Record<string, { bg: string; border: string; text: string }> = {
    indigo: { bg: 'bg-indigo-100/50 dark:bg-indigo-500/10', border: 'border-indigo-200/50 dark:border-indigo-400/20', text: 'text-indigo-600 dark:text-indigo-400' },
    amber: { bg: 'bg-amber-100/50 dark:bg-amber-500/10', border: 'border-amber-200/50 dark:border-amber-400/20', text: 'text-amber-600 dark:text-amber-400' },
    rose: { bg: 'bg-rose-100/50 dark:bg-rose-500/10', border: 'border-rose-200/50 dark:border-rose-400/20', text: 'text-rose-600 dark:text-rose-400' },
    violet: { bg: 'bg-violet-100/50 dark:bg-violet-500/10', border: 'border-violet-200/50 dark:border-violet-400/20', text: 'text-violet-600 dark:text-violet-400' },
    cyan: { bg: 'bg-cyan-100/50 dark:bg-cyan-500/10', border: 'border-cyan-200/50 dark:border-cyan-400/20', text: 'text-cyan-600 dark:text-cyan-400' },
    emerald: { bg: 'bg-emerald-100/50 dark:bg-emerald-500/10', border: 'border-emerald-200/50 dark:border-emerald-400/20', text: 'text-emerald-600 dark:text-emerald-400' }
  };

  return (
  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 xl:gap-6">
      {[
          { label: 'Active Candidates', value: activeCandidates, icon: Users, tone: 'indigo' },
          { label: 'Pending HR Action', value: pendingHR, icon: ShieldCheck, tone: 'amber' },
          { label: 'Delayed Candidates', value: highRiskCount, icon: TriangleAlert, tone: 'rose' },
          { label: 'Interviews Pending', value: (stageData['Interview Scheduling']?.length || 0) + (stageData['Human Interview']?.length || 0), icon: CalendarClock, tone: 'violet' },
          { label: 'Offers Awaiting', value: stageData['Offer Release']?.length || 0, icon: Briefcase, tone: 'cyan' },
          { label: 'Joined This Month', value: stageData['Joined']?.length || 0, icon: Trophy, tone: 'emerald' },
      ].map((stat, i) => {
          const colors = toneMap[stat.tone] || toneMap.indigo;
          return (
          <PremiumGlassCard key={i} className="!p-4 group cursor-pointer" hoverLift={true}>
              <div className="flex flex-col h-full justify-center">
                  <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-[14px] border flex items-center justify-center shadow-sm shrink-0 group-hover:scale-110 transition-transform duration-300 ${colors.bg} ${colors.border}`}>
                          {stat.icon && <stat.icon className={`w-5 h-5 ${colors.text}`} />}
                      </div>
                      <div className="min-w-0 flex-1 flex flex-col justify-center">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-cyan-100/60 leading-tight mb-1 break-words line-clamp-2" title={stat.label}>{stat.label}</p>
                          <p className="text-xl font-heading font-black text-slate-900 dark:text-slate-50 leading-none">{stat.value}</p>
                      </div>
                  </div>
              </div>
          </PremiumGlassCard>
      )})}
  </div>
  );
};

export function AdminPipelinePage() {
  const [applications, setApplications] = useState<ApplicationContext[]>([]);
  const [jobs, setJobs] = useState<Record<string, Job>>({});
  const [profiles, setProfiles] = useState<Record<string, CandidateProfile>>({});
  
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterJobId, setFilterJobId] = useState<string>('');
  const [filterRisk, setFilterRisk] = useState<boolean | null>(null);
  
  const [selectedStage, setSelectedStage] = useState<string | null>(null);
  const [focusedCandidate, setFocusedCandidate] = useState<ApplicationContext | null>(null);

  useEffect(() => {
    loadPipelineData();
    const interval = setInterval(() => {}, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(searchTerm), 300);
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

  const stageData = useMemo(() => {
    const cols: Record<string, ApplicationContext[]> = Object.fromEntries(PIPELINE_STAGES.map(s => [s, [] as ApplicationContext[]]));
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
     
     for (const [stage, appsRaw] of Object.entries(stageData)) {
         const apps = appsRaw as any[];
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
  }, [stageData]);

  const handleStageMove = (e: React.MouseEvent, app: ApplicationContext, newStage: string) => {
     e.stopPropagation();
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
     
     const updated = [...applications];
     const idx = updated.findIndex(a => a.id === app.id);
     if (idx >= 0) {
         updated[idx] = { ...updated[idx], stage: newStage as any };
         setApplications(updated);
     }
     
     api.createAuditLog({
         actor: 'Admin', actorRole: 'Admin', action: 'PIPELINE_STAGE_UPDATE',
         recordType: 'Application', recordId: app.id, applicationId: app.id, previousStatus: app.stage, newStatus: newStage
     });
     setFocusedCandidate(null);
  };

  const handleOpenStage = (stage: string) => {
      setSelectedStage(stage);
      api.createAuditLog({
          actor: 'Admin', actorRole: 'Admin', action: 'PIPELINE_STAGE_OPENED',
          recordType: 'System', recordId: stage, previousStatus: 'None', newStatus: 'Viewed'
      });
  };

  const activeCandidates = Object.entries(stageData).filter(([k, _]) => k !== 'Joined' && k !== 'Offer Accepted / Declined' && k !== 'Pre-Joining').reduce((acc, [_, arr]) => acc + (arr as ApplicationContext[]).length, 0);
  const pendingHR = (stageData['HR Validation']?.length || 0) + (stageData['HR and Management Decision']?.length || 0);

  return (
    <div className={`admin-pipeline-page group/admin w-full min-h-screen relative`}>
      <div className="fixed inset-0 pointer-events-none z-0 dark:bg-[#030712] bg-[#f8fafc] transition-colors duration-700">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/80 dark:opacity-0 transition-opacity duration-700" />
        <div className="absolute inset-0 opacity-100 dark:opacity-0 pointer-events-none bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
        
        <div className="absolute inset-0 bg-gradient-to-br from-[#030712] via-[#0f172a] to-[#1e1b4b] opacity-0 dark:opacity-100 transition-opacity duration-700" />
        <div className="absolute inset-0 opacity-0 dark:opacity-100 pointer-events-none bg-[linear-gradient(to_right,#0ef_1px,transparent_1px),linear-gradient(to_bottom,#0ef_1px,transparent_1px)] bg-[size:32px_32px] opacity-[0.03]" />
        
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-200/40 dark:bg-indigo-600/10 blur-[140px] mix-blend-multiply dark:mix-blend-screen transition-colors duration-700 animate-[pulse_12s_ease-in-out_infinite]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-violet-200/40 dark:bg-cyan-600/10 blur-[120px] mix-blend-multiply dark:mix-blend-screen transition-colors duration-700 animate-[pulse_15s_ease-in-out_infinite_2s]" />
      </div>

      <div className="max-w-[1400px] mx-auto space-y-6 relative z-10 pb-16 px-4 sm:px-6 lg:px-8 mt-6">
        {/* Header Hero */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="w-full group">
            <PremiumGlassCard className="!p-4 md:!p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4" hoverLift={false}>
                <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-transparent to-white/10 pointer-events-none" />
                <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-indigo-400/10 rounded-full blur-[80px] pointer-events-none opacity-60 mix-blend-multiply" />
                
                <div className="relative z-10 flex-1">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-[10px] bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center shadow-sm shrink-0">
                            <Layers className="w-4 h-4" />
                        </div>
                        <div>
                            <h1 className="text-xl md:text-2xl font-heading font-bold text-slate-900 dark:text-white tracking-tight leading-tight">Hiring Pipeline Console</h1>
                            <p className="text-slate-500 dark:text-slate-400 mt-0.5 text-xs font-medium">Track candidate movement through the recruitment flow.</p>
                        </div>
                    </div>
                </div>
                
                <div className="flex items-center gap-2 w-full md:w-auto relative z-20 justify-end">
                    <button onClick={loadPipelineData} className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3 py-2 bg-white/80 dark:bg-slate-800/80 hover:bg-white backdrop-blur-xl border border-white hover:border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-lg transition-all shadow-sm hover:shadow-md hover:-translate-y-0.5">
                        <Activity className="w-3.5 h-3.5 text-indigo-500" />
                        <span className="text-[10px] uppercase tracking-wider font-bold">Refresh</span>
                    </button>
                    <button className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-500 dark:bg-cyan-600 dark:hover:bg-cyan-500 text-white font-semibold rounded-lg transition-all duration-300 shadow-[0_4px_15px_rgba(79,70,229,0.3)] hover:-translate-y-0.5 border border-indigo-500 dark:border-cyan-400">
                        <BrainCircuit className="w-3.5 h-3.5" />
                        <span className="text-[10px] uppercase tracking-wider font-bold">AI Insights</span>
                    </button>
                </div>
            </PremiumGlassCard>
        </motion.div>

        {/* Health Strip */}
        <PipelineHealthStrip 
           activeCandidates={activeCandidates} 
           pendingHR={pendingHR} 
           highRiskCount={highRiskCount} 
           stageData={stageData} 
        />

        {/* Search & Filters */}
        <PremiumGlassCard className="!p-4 sm:!p-6 z-20">
             <div className="flex flex-col lg:flex-row items-center gap-4">
                <div className="relative w-full lg:flex-[2]">
                    <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 z-10" />
                    <input 
                       type="text" placeholder="Search by name, email, job title or stage..." 
                       value={searchTerm}
                       onChange={e => setSearchTerm(e.target.value)}
                       className="w-full bg-slate-50/50 dark:bg-slate-800/50 backdrop-blur-md border border-slate-200 dark:border-slate-700 pl-11 pr-10 py-3.5 rounded-[16px] text-sm focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 transition-all font-semibold text-slate-900 dark:text-slate-50 shadow-sm"
                    />
                    {searchTerm && (
                        <button onClick={() => setSearchTerm('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none z-10">
                            <X className="w-4 h-4" />
                        </button>
                    )}
                </div>
                <div className="flex items-center gap-3 w-full lg:flex-1 overflow-x-auto pb-1 lg:pb-0 hide-scrollbar">
                    <div className="flex items-center gap-2 px-3 py-3 bg-slate-50/50 dark:bg-slate-800/50 backdrop-blur-md border border-slate-200 dark:border-slate-700 rounded-[14px] shrink-0">
                        <Filter className="w-4 h-4 text-slate-400 shrink-0" />
                        <select 
                            value={filterJobId} 
                            onChange={e => setFilterJobId(e.target.value)}
                            className="bg-transparent text-sm font-semibold text-slate-700 dark:text-slate-300 focus:outline-none min-w-[100px]"
                        >
                            <option value="">All Jobs</option>
                            {(Object.values(jobs) as Job[]).map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
                        </select>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-3 bg-slate-50/50 dark:bg-slate-800/50 backdrop-blur-md border border-slate-200 dark:border-slate-700 rounded-[14px] shrink-0">
                        <select 
                            value={filterRisk === null ? '' : filterRisk.toString()} 
                            onChange={e => setFilterRisk(e.target.value === '' ? null : e.target.value === 'true')}
                            className="bg-transparent text-sm font-semibold text-slate-700 dark:text-slate-300 focus:outline-none min-w-[120px]"
                        >
                            <option value="">Risk Status</option>
                            <option value="true">High Risk Only</option>
                            <option value="false">Healthy Only</option>
                        </select>
                    </div>
                    {(debouncedSearch || filterJobId || filterRisk !== null) && (
                        <div className="ml-auto px-4 py-3 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 rounded-[14px] text-sm font-bold shrink-0 whitespace-nowrap">
                            Showing {totalFiltered} matching candidates
                        </div>
                    )}
                </div>
             </div>
        </PremiumGlassCard>

        {/* AI Action Queue & Bottleneck Detector */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {bottleneckStage && bottleneckCount > 0 && (
                <PremiumGlassCard className="!p-6 border-amber-200 dark:border-amber-500/20" hoverLift={false}>
                    <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-[16px] bg-amber-100/50 dark:bg-amber-500/10 flex items-center justify-center border border-amber-200/50 shadow-sm shrink-0 text-amber-500">
                            <TrendingDown className="w-6 h-6" />
                        </div>
                        <div className="flex-1 w-0">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1">Pipeline Bottleneck Detected</p>
                            <h3 className="text-lg font-heading font-bold text-slate-900 dark:text-slate-50">{bottleneckCount} candidates stuck at {bottleneckStage}</h3>
                            <button onClick={() => handleOpenStage(bottleneckStage)} className="mt-3 px-4 py-2 bg-slate-900 text-white dark:bg-white dark:text-slate-900 text-xs font-bold rounded-lg transition-transform hover:scale-105 active:scale-95 shadow-md">
                                Open Stage
                            </button>
                        </div>
                    </div>
                </PremiumGlassCard>
            )}
            
            <PremiumGlassCard className="!p-6" hoverLift={false}>
                <div className="flex items-start gap-4">
                     <div className="w-12 h-12 rounded-[16px] bg-indigo-100/50 dark:bg-indigo-500/10 flex items-center justify-center border border-indigo-200/50 shadow-sm shrink-0 text-indigo-500">
                         <BrainCircuit className="w-6 h-6" />
                     </div>
                     <div className="flex-1 w-0">
                         <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 mb-1">AI Automation Suggestions</p>
                         <h3 className="text-lg font-heading font-bold text-slate-900 dark:text-slate-50">Review required for {stageData['HR Validation']?.length || 0} candidates</h3>
                         <div className="mt-3 space-x-2">
                            <button onClick={() => handleOpenStage('HR Validation')} className="px-4 py-2 bg-indigo-600 text-white text-xs font-bold rounded-lg transition-transform hover:scale-105 active:scale-95 shadow-md">
                                View Action Queue
                            </button>
                            <span className="text-xs font-semibold text-slate-500 ml-2">Requires Admin Approval</span>
                         </div>
                     </div>
                </div>
            </PremiumGlassCard>
        </div>

        {/* Unique Pipeline Flow - Stage Intelligence Flow */}
        <div className="max-w-4xl mx-auto pt-8 pb-12 relative z-10 flex flex-col gap-6">
             {/* Vertical Glowing Timeline Line */}
             <div className="absolute left-[39px] md:left-[47px] top-8 bottom-8 w-[2px] bg-gradient-to-b from-transparent via-cyan-500/50 dark:via-cyan-400/30 to-transparent rounded-full shadow-[0_0_15px_rgba(34,211,238,0.4)]" />
             
             {PIPELINE_STAGES.map((stage, idx) => {
                 const apps = stageData[stage] || [];
                 const isEmpty = apps.length === 0;
                 const Icon = STAGE_ICONS[stage] || Circle;
                 const desc = STAGE_DESCRIPTIONS[stage] || "Process stage in the hiring pipeline.";
                 
                 let delayed = 0;
                 apps.forEach(app => {
                     const daysOld = Math.floor((Date.now() - new Date(app.createdAt).getTime()) / (1000 * 3600 * 24));
                     if (daysOld > 14) delayed++;
                 });
                 
                 let health = 'Clear';
                 if (!isEmpty) health = 'Active';
                 if (delayed > 0) health = 'Delayed';
                 if (stage === 'HR Validation' && apps.length > 0) health = 'Needs Action';
                 
                 const avgTime = apps.length > 0 ? "1.5 days" : "—";
                 const aiAction = GET_NEXT_ACTION(stage);
                 
                 let aiInsight = `AI insight will appear when candidates enter this stage.`;
                 if (!isEmpty) {
                     if (health === 'Needs Action') aiInsight = `${apps.length} candidates need HR validation.`;
                     else if (delayed > 0) aiInsight = `${delayed} candidates are delayed in this stage.`;
                     else aiInsight = `No active risk detected. Candidates proceeding normally.`;
                 }
                 
                 return (
                     <div key={`stage-node-${idx}`} className="relative flex gap-4 md:gap-8 group">
                         {/* Flow Node (Left Side) */}
                         <div className="relative shrink-0 flex flex-col justify-start items-center w-20 md:w-24 pt-4">
                             <div className={`w-12 h-12 md:w-14 md:h-14 rounded-full flex items-center justify-center shrink-0 border-4 z-10 transition-all duration-500 group-hover:scale-110 ${
                                 isEmpty 
                                 ? 'bg-slate-100 border-white dark:bg-slate-800 dark:border-slate-900 text-slate-400 dark:text-slate-500' 
                                 : 'bg-gradient-to-br from-indigo-500 to-violet-600 border-white dark:border-slate-900 text-white shadow-[0_0_20px_rgba(99,102,241,0.5)]'
                             }`}>
                                 <Icon className="w-5 h-5 md:w-6 md:h-6" />
                             </div>
                             {!isEmpty && (
                                 <div className="absolute top-4 w-12 h-12 md:w-14 md:h-14 rounded-full border border-indigo-400/50 animate-ping z-0 pointer-events-none" />
                             )}
                             <span className={`mt-3 text-[10px] md:text-xs font-bold uppercase tracking-widest ${isEmpty ? 'text-slate-400' : 'text-indigo-600 dark:text-indigo-400'}`}>
                                 Stage {(idx + 1).toString().padStart(2, '0')}
                             </span>
                         </div>
                         
                         {/* Card Container (Right Side) */}
                         <div className="flex-1 min-w-0 pb-2">
                             <PremiumGlassCard hoverLift={!isEmpty} onClick={() => handleOpenStage(stage)} className={`!p-0 overflow-hidden transition-all duration-300 !cursor-pointer ${isEmpty ? 'opacity-75 grayscale-[20%] hover:grayscale-0 hover:opacity-100 hover:border-indigo-300 dark:hover:border-indigo-700' : 'border-indigo-200 dark:border-indigo-500/30 hover:border-indigo-300 dark:hover:border-indigo-400/50'}`}>
                                 <div className="p-5 md:p-6 flex flex-col h-full relative z-10">
                                      {/* Top Row */}
                                      <div className="flex flex-wrap md:flex-nowrap items-start justify-between gap-3 mb-3">
                                           <div>
                                               <h3 className="text-base md:text-xl font-heading font-bold text-slate-900 dark:text-white mb-1" title={stage}>{stage}</h3>
                                               <p className="text-xs font-medium text-slate-600 dark:text-slate-400 line-clamp-2 md:line-clamp-none">{desc}</p>
                                           </div>
                                           <div className="flex items-center gap-2 shrink-0">
                                               {health === 'Clear' && <span className="px-2.5 py-1 rounded bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 text-[10px] font-bold uppercase tracking-wider">Clear</span>}
                                               {health === 'Active' && <span className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> Active</span>}
                                               {health === 'Needs Action' && <span className="px-2.5 py-1 rounded bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1"><AlertCircle className="w-3 h-3"/> Needs Action</span>}
                                               {health === 'Delayed' && <span className="px-2.5 py-1 rounded bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1"><TriangleAlert className="w-3 h-3"/> Delayed</span>}
                                           </div>
                                      </div>
                                      
                                      {/* Middle Row: AI Insight & Actions */}
                                      <div className={`p-3 md:p-4 rounded-xl mt-2 mb-5 border flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm ${isEmpty ? 'bg-slate-50/50 dark:bg-slate-800/30 border-slate-200/50 dark:border-slate-700/50' : 'bg-gradient-to-r from-indigo-50/80 to-violet-50/50 dark:from-indigo-900/20 dark:to-violet-900/10 border-indigo-100 dark:border-indigo-800/50'}`}>
                                           <div className="flex-1 w-0">
                                               <div className="flex items-center gap-1.5 mb-1.5">
                                                   <Sparkles className={`w-3.5 h-3.5 ${isEmpty ? 'text-slate-400' : 'text-indigo-500 dark:text-indigo-400'}`} />
                                                   <span className={`text-[10px] font-black uppercase tracking-widest ${isEmpty ? 'text-slate-500' : 'text-indigo-700 dark:text-indigo-300'}`}>AI Insight</span>
                                               </div>
                                               <p className={`text-[13px] font-semibold leading-tight pr-4 ${isEmpty ? 'text-slate-500 dark:text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>{aiInsight}</p>
                                           </div>
                                           <div className="flex items-center gap-4 text-xs font-bold shrink-0 md:pl-4 md:border-l border-slate-200 dark:border-slate-700/60 pt-2 md:pt-0 border-t md:border-t-0">
                                                <div className="flex flex-col items-start md:items-center">
                                                    <span className="text-slate-500 dark:text-slate-400 text-[10px] uppercase tracking-wider mb-0.5">Pending</span>
                                                    <span className="text-slate-900 dark:text-white text-sm">{apps.length}</span>
                                                </div>
                                                <div className="flex flex-col items-start md:items-center">
                                                    <span className="text-slate-500 dark:text-slate-400 text-[10px] uppercase tracking-wider mb-0.5">Delayed</span>
                                                    <span className={delayed > 0 ? "text-rose-600 dark:text-rose-400 text-sm" : "text-slate-900 dark:text-white text-sm"}>{delayed}</span>
                                                </div>
                                                <div className="flex flex-col items-start md:items-center">
                                                    <span className="text-slate-500 dark:text-slate-400 text-[10px] uppercase tracking-wider mb-0.5">Avg Time</span>
                                                    <span className="text-slate-900 dark:text-white text-sm">{avgTime}</span>
                                                </div>
                                           </div>
                                      </div>
                                      
                                      {/* Bottom Row */}
                                      <div className="mt-auto flex items-center justify-between gap-4">
                                           <div className="flex items-center gap-2 overflow-hidden flex-1">
                                                {isEmpty ? (
                                                    <span className="text-[11px] font-semibold text-slate-400">No candidates in this stage.</span>
                                                ) : (
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex gap-2 isolate">
                                                            {apps.slice(0, 3).map((a, i) => {
                                                                const profile = profiles[a.userId];
                                                                const jb = jobs[a.jobId];
                                                                return (
                                                                    <div key={i} className="flex items-center gap-2 pl-1 pr-3 py-1 bg-white/80 dark:bg-slate-800/80 rounded-full border border-slate-200 dark:border-slate-700 shadow-sm shrink-0 truncate max-w-[150px]">
                                                                        <div className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center shrink-0 border border-indigo-200 dark:border-indigo-800/50 overflow-hidden">
                                                                            <span className="text-[9px] font-bold text-indigo-700 dark:text-indigo-300">{profile?.fullName?.[0] || '?'}</span>
                                                                        </div>
                                                                        <div className="flex flex-col truncate">
                                                                            <span className="text-[10px] leading-tight font-bold text-slate-700 dark:text-slate-300 truncate">{profile?.fullName || 'Candidate'}</span>
                                                                            <span className="text-[8px] leading-tight font-semibold text-slate-500 dark:text-slate-500 truncate">{jb?.title || 'Unknown Role'}</span>
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })}
                                                        </div>
                                                        {apps.length > 3 && (
                                                            <span className="text-[11px] font-bold text-slate-500 shrink-0">+{apps.length - 3} more</span>
                                                        )}
                                                    </div>
                                                )}
                                           </div>
                                           
                                           <button onClick={(e) => { e.stopPropagation(); handleOpenStage(stage); }} className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 md:px-4 md:py-2 bg-slate-900 hover:bg-indigo-600 dark:bg-white dark:hover:bg-indigo-400 text-white dark:text-slate-900 text-[11px] md:text-xs font-bold rounded-lg transition-colors group-hover:shadow-md">
                                               View Details <ChevronRight className="w-3.5 h-3.5" />
                                           </button>
                                      </div>
                                 </div>
                             </PremiumGlassCard>
                         </div>
                     </div>
                 );
             })}
        </div>
      </div>

      {/* Stage Detail Drawer Slide-over */}
      <AnimatePresence>
         {selectedStage && (
            <>
               <motion.div 
                 initial={{ opacity: 0 }} 
                 animate={{ opacity: 1 }} 
                 exit={{ opacity: 0 }}
                 className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm z-40"
                 onClick={() => setSelectedStage(null)}
               />
               <motion.div 
                 initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
                 transition={{ type: 'spring', damping: 25, stiffness: 250 }}
                 className="fixed top-0 right-0 bottom-0 w-full max-w-[500px] bg-white dark:bg-slate-950 border-l border-slate-200 dark:border-slate-800 z-50 flex flex-col shadow-2xl"
               >
                  <div className="p-6 border-b border-slate-200 dark:border-slate-800/60 bg-slate-50/80 dark:bg-slate-900/80 flex items-start justify-between shrink-0 relative">
                      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                          <Circle className="w-48 h-48" />
                      </div>
                      <div className="relative z-10 w-full pr-8">
                          <div className="flex items-center gap-2 mb-2">
                              {selectedStage && STAGE_ICONS[selectedStage] && React.createElement(STAGE_ICONS[selectedStage] as any, { className: "w-4 h-4 text-indigo-500" })}
                              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">Stage Details</span>
                          </div>
                          <h2 className="text-xl font-heading font-bold text-slate-900 dark:text-white leading-tight mb-2">
                            {selectedStage}
                          </h2>
                          <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-3">{selectedStage ? STAGE_DESCRIPTIONS[selectedStage] : ''}</p>
                          
                          <div className="flex flex-wrap items-center gap-2 mt-2">
                              <span className="px-2 py-1 bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 rounded text-[10px] font-bold">
                                  {selectedStage ? (stageData[selectedStage]?.length || 0) : 0} Candidates
                              </span>
                              <span className="px-2 py-1 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded text-[10px] font-bold flex items-center gap-1">
                                  <Clock className="w-3 h-3" /> Avg Time: {selectedStage && stageData[selectedStage]?.length > 0 ? '1.5 days' : '—'}
                              </span>
                          </div>
                      </div>
                      <button onClick={() => setSelectedStage(null)} className="p-2 -mr-2 -mt-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors absolute top-6 right-6 z-20">
                         <X className="w-5 h-5 text-slate-500" />
                      </button>
                  </div>
                  
                  <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shrink-0 space-y-4">
                      {/* AI Insight inside drawer */}
                      {selectedStage && stageData[selectedStage]?.length > 0 && (
                          <div className="p-3 bg-gradient-to-r from-indigo-50/80 to-violet-50/50 dark:from-indigo-900/20 dark:to-violet-900/10 border border-indigo-100 dark:border-indigo-800/50 rounded-xl flex items-start gap-3">
                              <Sparkles className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" />
                              <div>
                                  <p className="text-[10px] font-black uppercase tracking-widest text-indigo-700 dark:text-indigo-400 mb-0.5">AI Insight</p>
                                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                                      {stageData[selectedStage].filter(a => Math.floor((Date.now() - new Date(a.createdAt).getTime()) / (1000 * 3600 * 24)) > 14).length > 0 
                                      ? `${stageData[selectedStage].filter(a => Math.floor((Date.now() - new Date(a.createdAt).getTime()) / (1000 * 3600 * 24)) > 14).length} candidates delayed. Admin action needed.` 
                                      : `${stageData[selectedStage].length} candidates waiting for ${GET_NEXT_ACTION(selectedStage)}.`}
                                  </p>
                              </div>
                          </div>
                      )}
                  
                      <div className="relative">
                          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                          <input 
                              type="text" 
                              placeholder={`Search within ${selectedStage}...`}
                              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 pl-9 pr-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors dark:text-white"
                          />
                      </div>
                  </div>
                  
                  <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50 dark:bg-slate-900/30 custom-scrollbar flex flex-col gap-4">
                      {stageData[selectedStage]?.length === 0 ? (
                          <div className="flex flex-col items-center justify-center p-8 text-center h-48 border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl">
                             <CheckCircle2 className="w-8 h-8 text-slate-200 dark:text-slate-700 mb-3" />
                             <p className="text-sm font-bold text-slate-500">No candidates currently in this stage.</p>
                          </div>
                      ) : (
                          stageData[selectedStage]?.map((app) => {
                              const profile = profiles[app.userId];
                              const job = jobs[app.jobId];
                              const daysOld = Math.floor((Date.now() - new Date(app.createdAt).getTime()) / (1000 * 3600 * 24));
                              const isRisk = daysOld > 14;
                              const aiAction = GET_NEXT_ACTION(selectedStage);
                              
                              return (
                                  <div key={app.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[16px] p-5 shadow-sm hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-600/50 transition-all relative overflow-hidden group">
                                      <div className="flex items-start justify-between gap-3 mb-4 relative z-10">
                                         <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-900/50 border border-indigo-100 dark:border-indigo-800 flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                                               <span className="text-sm font-bold text-indigo-700 dark:text-indigo-300">{profile?.fullName?.[0] || '?'}</span>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                               <h4 className="font-bold text-slate-900 dark:text-white text-sm truncate" title={profile?.fullName}>{profile?.fullName || 'Anonymous Candidate'}</h4>
                                               <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mt-0.5 truncate">{job?.title}</p>
                                            </div>
                                         </div>
                                         {isRisk && (
                                            <div className="px-2 py-1 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 rounded font-bold text-[10px] text-rose-600 dark:text-rose-400 flex items-center gap-1 shadow-sm shrink-0">
                                                <TriangleAlert className="w-3 h-3" /> Delayed
                                            </div>
                                         )}
                                      </div>
                                      
                                      <div className="grid grid-cols-2 gap-2 mb-4 relative z-10">
                                         <div className="px-3 py-2 bg-slate-50 dark:bg-slate-800/80 rounded-lg border border-slate-100 dark:border-slate-700/80 flex flex-col justify-center">
                                            <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400 dark:text-slate-500 mb-0.5">Resume Score</span>
                                            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{app.screeningReport ? app.screeningReport.totalScore + '%' : 'Pending'}</span>
                                         </div>
                                         <div className="px-3 py-2 bg-slate-50 dark:bg-slate-800/80 rounded-lg border border-slate-100 dark:border-slate-700/80 flex flex-col justify-center">
                                            <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400 dark:text-slate-500 mb-0.5">Role Level</span>
                                            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Standard</span>
                                         </div>
                                         <div className="px-3 py-2 bg-slate-50 dark:bg-slate-800/80 rounded-lg border border-slate-100 dark:border-slate-700/80 flex flex-col justify-center">
                                            <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400 dark:text-slate-500 mb-0.5">Time in pipeline</span>
                                            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">{daysOld} days</span>
                                         </div>
                                         <div className="px-3 py-2 bg-slate-50 dark:bg-slate-800/80 rounded-lg border border-slate-100 dark:border-slate-700/80 flex flex-col justify-center">
                                            <span className="text-[9px] uppercase tracking-wider font-bold text-slate-400 dark:text-slate-500 mb-0.5">Final Score</span>
                                            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Pending</span>
                                         </div>
                                      </div>
                                      
                                      <div className="p-3 bg-indigo-50/50 dark:bg-indigo-500/10 rounded-xl mb-4 relative z-10 border border-indigo-100/50 dark:border-indigo-500/20 flex flex-col">
                                         <p className="text-[9px] font-black uppercase tracking-widest text-indigo-500 dark:text-indigo-400 mb-1 flex items-center gap-1.5"><BrainCircuit className="w-3 h-3" /> Next Recommended Action</p>
                                         <p className="text-xs font-bold text-indigo-900 dark:text-indigo-100">{aiAction}</p>
                                      </div>
                                      
                                      <div className="flex flex-wrap gap-2 mb-4">
                                          <button className="px-3 py-1.5 text-[10px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 dark:text-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-md transition-colors border border-transparent dark:border-slate-700">Add Note</button>
                                          <button className="px-3 py-1.5 text-[10px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 dark:text-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-md transition-colors border border-transparent dark:border-slate-700">Send Reminder</button>
                                      </div>

                                      <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-slate-800/80 relative z-10">
                                         <Link to="/admin/candidates" className="text-[11px] font-bold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 flex items-center gap-1 bg-transparent px-3 py-1.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors">
                                            Open Profile <ArrowRight className="w-3 h-3" />
                                         </Link>
                                         
                                         <button 
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                const currentIdx = PIPELINE_STAGES.indexOf(MAP_DB_STAGE_TO_PIPELINE(app.stage));
                                                if (currentIdx < PIPELINE_STAGES.length - 1) {
                                                    const nxtStage = PIPELINE_STAGES[currentIdx + 1];
                                                    handleStageMove(e, app, nxtStage);
                                                }
                                            }}
                                            className="px-4 py-2 bg-slate-900 hover:bg-indigo-600 text-white dark:bg-white dark:hover:bg-indigo-400 dark:text-slate-900 text-xs font-bold rounded-lg shadow-sm transition-all active:scale-95 flex items-center gap-1.5"
                                         >
                                             Move Stage <ChevronRight className="w-3.5 h-3.5" />
                                         </button>
                                      </div>
                                  </div>
                              );
                          })
                      )}
                  </div>
               </motion.div>
            </>
         )}
      </AnimatePresence>
    </div>
  );
}
