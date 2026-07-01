import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, UserCheck, BriefcaseBusiness, BadgeCheck, XCircle, PauseCircle, Users, ClipboardCheck, BrainCircuit, FileSearch, History, ShieldCheck, Search, Filter, RefreshCw, FileText, CheckCircle2, ChevronRight, AlertTriangle, ArrowRight, Route, MessageSquareText, Clock } from 'lucide-react';
import { api, ApplicationContext, Job, CandidateProfile, HRFinalReview, HumanInterviewRound, HumanInterviewFeedback, ManagementDecision, ScreeningReport, FitnessEvaluation } from '../../../lib/db';
import { useAuth } from '../../../hooks/useAuth';
import { PostSelectionModuleShell, PremiumGlassCard, PremiumEmptyState } from '../components/PostSelectionShared';

type EnrichedApp = ApplicationContext & {
    job: Job;
    candidate: CandidateProfile;
    hrReview?: HRFinalReview;
    decision?: ManagementDecision;
    fitness?: FitnessEvaluation;
    screeningReport?: ScreeningReport;
};

export function AdminDecisionsPage() {
  const { profile: sysUser } = useAuth();
  
  const [applications, setApplications] = useState<EnrichedApp[]>([]);
  const [humanInterviews, setHumanInterviews] = useState<(HumanInterviewRound & { feedback?: HumanInterviewFeedback })[]>([]);
  
  const [activeTab, setActiveTab] = useState<'Queue' | 'Evidence' | 'Decision' | 'History'>('Queue');
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);

  const [aiBrief, setAiBrief] = useState<any>(null);
  const [isGeneratingBrief, setIsGeneratingBrief] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');

  // Forms
  const [hrForm, setHrForm] = useState<Partial<HRFinalReview>>({ hrRecommendation: 'Recommend Selection', hrComments: '' });
  const [mgrForm, setMgrForm] = useState<Partial<ManagementDecision>>({ decisionOutcome: 'Selected', decisionReason: '', candidateFacingMessage: '' });
  const [confirmDecision, setConfirmDecision] = useState(false);
  
  // Modals
  const [showFairnessChecklist, setShowFairnessChecklist] = useState(false);

  // Load Data
  const loadData = () => {
    const allApps = api.getAllApplications();
    const allJobs = JSON.parse(localStorage.getItem('hiresync_enterprise_db_v2') || '{}').jobs || {};
    const allCands = JSON.parse(localStorage.getItem('hiresync_enterprise_db_v2') || '{}').candidateProfiles || {};
    const hrReviews = JSON.parse(localStorage.getItem('hiresync_enterprise_db_v2') || '{}').hrFinalReviews || {};
    const decs = JSON.parse(localStorage.getItem('hiresync_enterprise_db_v2') || '{}').managementDecisions || {};
    const fits = JSON.parse(localStorage.getItem('hiresync_enterprise_db_v2') || '{}').fitnessEvaluations || {};
    const screens = JSON.parse(localStorage.getItem('hiresync_enterprise_db_v2') || '{}').screeningReports || {};

    const enriched = allApps.map(a => {
       const rev = Object.values(hrReviews).find((r: any) => r.applicationId === a.id);
       const d = Object.values(decs).find((x: any) => x.applicationId === a.id);
       const fit = Object.values(fits).find((x: any) => x.applicationId === a.id);
       const scr = Object.values(screens).find((x: any) => x.applicationId === a.id);
       return { ...a, job: allJobs[a.jobId], candidate: allCands[a.userId], hrReview: rev as HRFinalReview, decision: d as ManagementDecision, fitness: fit as FitnessEvaluation, screeningReport: scr as ScreeningReport };
    }).filter(a => a.job && a.candidate);

    setApplications(enriched);
  };

  useEffect(() => {
    loadData();
    window.addEventListener('db_updated', loadData);
    return () => window.removeEventListener('db_updated', loadData);
  }, []);

  const selectedApp = useMemo(() => applications.find(a => a.id === selectedAppId), [applications, selectedAppId]);

  useEffect(() => {
     if(selectedApp) {
        const rnds = api.getHumanInterviewRoundsByApplication(selectedApp.id);
        const fbDB = JSON.parse(localStorage.getItem('hiresync_enterprise_db_v2') || '{}').humanInterviewFeedback || {};
        const enrichedRnds = rnds.map(r => ({
           ...r,
           feedback: Object.values(fbDB).find((f: any) => f.humanInterviewRoundId === r.id) as HumanInterviewFeedback
        }));
        setHumanInterviews(enrichedRnds);

        if(selectedApp.hrReview) setHrForm(selectedApp.hrReview);
        else setHrForm({ hrRecommendation: 'Recommend Selection', hrComments: '' });

        if(selectedApp.decision) setMgrForm(selectedApp.decision);
        else setMgrForm({ decisionOutcome: 'Selected', decisionReason: '', candidateFacingMessage: '' });
        
        setConfirmDecision(false);
        setAiBrief(null);
     }
  }, [selectedAppId, applications.length]);

  // Actions
  const handleGenerateAiBrief = () => {
      setIsGeneratingBrief(true);
      setTimeout(() => {
          setAiBrief({
              evidenceSummary: `Candidate (${selectedApp?.candidate?.firstName} ${selectedApp?.candidate?.lastName}) demonstrates strong alignment with the ${selectedApp?.job?.title} requirements. The resume score is solid and the AI interview validated technical knowledge.`,
              strengths: selectedApp?.screeningReport?.strengths || ['Good communication', 'Relevant experience'],
              concerns: selectedApp?.screeningReport?.concerns || ['Notice period is slightly long'],
              missingEvidence: humanInterviews.length === 0 ? ['No human interview feedback recorded'] : [],
              aiHumanVariance: 'No significant variance detected between AI assessment and human notes.',
              roleFitExplanation: 'Strong fit for purely technical tasks, but might need targeted support on cross-functional leadership responsibilities.',
              decisionRisks: ['Relocation confirmation pending', 'Notice period could delay joining'],
              suggestedCandidateMessage: `Dear ${selectedApp?.candidate?.firstName}, Thank you for completing the interview process for the ${selectedApp?.job?.title} role. We are pleased to inform you that we would like to proceed with your application. Our team will reach out shortly regarding the next steps.`
          });
          setIsGeneratingBrief(false);
      }, 1500);
  };

  const handleGenerateMessage = () => {
      if(!mgrForm.decisionOutcome) return;
      let msg = '';
      if(mgrForm.decisionOutcome === 'Selected') {
          msg = `Dear ${selectedApp?.candidate?.firstName},\n\nWe are pleased to offer you the position of ${selectedApp?.job?.title}. We were impressed with your background and interview performance.`;
      } else if(mgrForm.decisionOutcome === 'Rejected') {
          msg = `Dear ${selectedApp?.candidate?.firstName},\n\nThank you for taking the time to interview for the ${selectedApp?.job?.title} role. While we were impressed with your background, we have decided to move forward with another candidate who more closely aligns with our current needs.`;
      } else if(mgrForm.decisionOutcome === 'On Hold') {
          msg = `Dear ${selectedApp?.candidate?.firstName},\n\nThank you for your time. Your application for ${selectedApp?.job?.title} is currently on hold as we review our upcoming requirements.`;
      } else if(mgrForm.decisionOutcome === 'Move to Talent Pool') {
          msg = `Dear ${selectedApp?.candidate?.firstName},\n\nWhile we aren't proceeding with the ${selectedApp?.job?.title} role, we would love to keep you in our Talent Pool for future opportunities.`;
      } else {
          msg = `Dear ${selectedApp?.candidate?.firstName},\n\nWe would like to invite you for an additional discussion for the ${selectedApp?.job?.title} role.`;
      }
      setMgrForm({...mgrForm, candidateFacingMessage: msg});
  };

  const handleSaveHrReview = () => {
      if(!selectedApp) return;
      api.saveHRFinalReview({
          ...hrForm,
          applicationId: selectedApp.id,
          candidateId: selectedApp.candidate.id,
          jobId: selectedApp.job.id,
          reviewedBy: sysUser?.name || 'Admin',
          reviewedAt: new Date().toISOString()
      } as any);
      api.updateApplicationStage(selectedApp.id, 'Management Decision Pending');
      
      api.createAuditLog({
          actor: sysUser?.name || 'Admin',
          actorRole: 'Admin',
          action: 'Recorded HR Recommendation',
          recordType: 'Application',
          recordId: selectedApp.id,
          reason: 'HR Review completed'
      } as any);

      window.dispatchEvent(new Event('db_updated'));
      setTimeout(() => loadData(), 100);
  };

  const handleSaveDecision = () => {
      if(!selectedApp || !confirmDecision || !mgrForm.decisionReason || !mgrForm.candidateFacingMessage) return;
      
      api.saveManagementDecision({
          ...mgrForm,
          applicationId: selectedApp.id,
          candidateId: selectedApp.candidate.id,
          jobId: selectedApp.job.id,
          approvedBy: sysUser?.name || 'Admin',
          approvedAt: new Date().toISOString(),
          decisionMakerName: sysUser?.name || 'Management',
          decisionMakerDesignation: 'Management'
      } as any);

      let newStage = selectedApp.stage;
      if (mgrForm.decisionOutcome === 'Selected') newStage = 'Selected';
      else if (mgrForm.decisionOutcome === 'Rejected') newStage = 'Rejected';
      else if (mgrForm.decisionOutcome === 'On Hold') newStage = 'On Hold';
      else if (mgrForm.decisionOutcome === 'Additional Round Required') newStage = 'Additional Round Required';
      else if (mgrForm.decisionOutcome === 'Move to Talent Pool') {
          newStage = 'Talent Pool';
          api.createTalentPoolRecord({
             candidateId: selectedApp.candidate.userId || selectedApp.candidate.id,
             applicationId: selectedApp.id,
             lastAppliedJobId: selectedApp.job.id,
             poolReason: mgrForm.decisionReason,
             futureFitCategory: selectedApp.job.department || 'General',
             skills: selectedApp.candidate.skills?.join(', ') || 'Various',
             experience: selectedApp.candidate.experience || 'Not Specified',
             source: selectedApp.candidate.source || 'Application',
             poolStatus: 'Active',
             consentStatus: true,
             contactPermissionStatus: 'Allowed',
             retentionExpiryDate: new Date(new Date().getTime() + 180 * 24 * 60 * 60 * 1000).toISOString(),
             recontactStatus: 'Ready to Recontact',
             addedBy: sysUser?.name || 'Admin'
          } as any);
      }
      else newStage = 'Management Decision Completed' as any;

      api.updateApplicationStage(selectedApp.id, newStage as any);
      
      api.createAuditLog({
          actor: sysUser?.name || 'Admin',
          actorRole: 'Admin',
          action: `Final Decision Recorded: ${mgrForm.decisionOutcome}`,
          recordType: 'Application',
          recordId: selectedApp.id,
          reason: mgrForm.decisionReason
      } as any);

      window.dispatchEvent(new Event('db_updated'));
      setShowFairnessChecklist(false);
      setActiveTab('History');
      setTimeout(() => loadData(), 100);
  };

  const handleSelectCandidate = (appId: string) => {
      setSelectedAppId(appId);
      setActiveTab('Evidence');
  };

  // Metrics
  const queueApps = applications.filter(a => ['HR Review Pending', 'Management Decision Pending', 'Ready for Human Interview', 'Human Interview Completed', 'Management Decision Completed'].includes(a.stage));
  const historyApps = applications.filter(a => ['Selected', 'Rejected', 'On Hold', 'Talent Pool'].includes(a.stage));
  
  const awaitingFinal = queueApps.length;
  const hrPending = queueApps.filter(a => a.stage === 'HR Review Pending').length;
  const mgmtPending = queueApps.filter(a => a.stage === 'Management Decision Pending').length;
  const manualReview = queueApps.filter(a => !a.fitness?.finalFitnessScore || !a.screeningReport?.totalScore).length;

  const totalSelected = historyApps.filter(a => a.stage === 'Selected').length;
  const totalRejected = historyApps.filter(a => a.stage === 'Rejected').length;
  const totalOnHold = historyApps.filter(a => a.stage === 'On Hold').length;
  const totalTalentPool = historyApps.filter(a => a.stage === 'Talent Pool').length;

  const filteredQueue = queueApps.filter(a => 
      a.candidate.firstName.toLowerCase().includes(searchQuery.toLowerCase()) || 
      a.candidate.lastName.toLowerCase().includes(searchQuery.toLowerCase()) || 
      a.job.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <PostSelectionModuleShell>
        <div className="w-full text-slate-900 dark:text-slate-200">
            {/* Header */}
            <div className="mb-8 relative flex flex-col lg:flex-row lg:items-center justify-between shrink-0 gap-6">
                <div>
                   <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/60 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 shadow-sm backdrop-blur-md mb-4">
                      <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                      <span className="text-xs font-bold uppercase tracking-widest text-slate-600 dark:text-slate-300">THINK • CREATE • IMPLEMENT</span>
                   </div>
                   <h1 className="text-4xl sm:text-5xl font-heading font-black tracking-tight text-slate-900 dark:text-white drop-shadow-sm mb-3">
                       Talent Decision <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-500">Intelligence</span>
                   </h1>
                   <p className="text-lg font-medium text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
                       Review complete candidate evidence, compare evaluation signals and record final human hiring decisions with confidence.
                   </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                   {['Queue', 'Evidence', 'Decision', 'History'].map(t => (
                       <button 
                          key={t}
                          onClick={() => setActiveTab(t as any)}
                          className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm flex items-center gap-2 ${activeTab === t ? 'bg-indigo-600 text-white shadow-md' : 'bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
                       >
                          {t === 'Queue' && <ShieldAlert className="w-4 h-4" />}
                          {t === 'Evidence' && <FileSearch className="w-4 h-4" />}
                          {t === 'Decision' && <UserCheck className="w-4 h-4" />}
                          {t === 'History' && <History className="w-4 h-4" />}
                          {t === 'Queue' ? 'Decision Queue' : t === 'Evidence' ? 'Evidence Review' : t === 'Decision' ? 'Decision Console' : 'Decision History'}
                       </button>
                   ))}
                   <button onClick={loadData} className="px-3 py-2.5 bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors shadow-sm">
                      <RefreshCw className="w-4 h-4" />
                   </button>
                </div>
            </div>

            {/* TAB CONTENT */}
            <div className="flex-1 pb-12">
               
               <AnimatePresence mode="wait">
                  
                  {activeTab === 'Queue' && (
                     <motion.div key="queue" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-8">
                         {/* Intelligence Cards */}
                         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                            <PremiumGlassCard>
                               <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 rounded-[16px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 flex items-center justify-center border border-slate-200 dark:border-slate-700"><ClipboardCheck className="w-5 h-5" /></div>
                                  <div><p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Awaiting Decision</p><p className="text-3xl font-heading font-black">{awaitingFinal}</p></div>
                               </div>
                               <p className="text-xs font-medium text-slate-400 mt-4">Candidates ready for decision</p>
                            </PremiumGlassCard>
                            <PremiumGlassCard>
                               <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 rounded-[16px] bg-amber-50 dark:bg-amber-500/10 text-amber-600 flex items-center justify-center border border-amber-100 dark:border-amber-500/20"><UserCheck className="w-5 h-5" /></div>
                                  <div><p className="text-xs font-bold text-slate-500 uppercase tracking-widest">HR Review Pending</p><p className="text-3xl font-heading font-black">{hrPending}</p></div>
                               </div>
                               <p className="text-xs font-medium text-slate-400 mt-4">Waiting for HR validation</p>
                            </PremiumGlassCard>
                            <PremiumGlassCard>
                               <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 rounded-[16px] bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 flex items-center justify-center border border-indigo-100 dark:border-indigo-500/20"><BriefcaseBusiness className="w-5 h-5" /></div>
                                  <div><p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Mgmt Pending</p><p className="text-3xl font-heading font-black">{mgmtPending}</p></div>
                               </div>
                               <p className="text-xs font-medium text-slate-400 mt-4">Requires management approval</p>
                            </PremiumGlassCard>
                            <PremiumGlassCard className="border-rose-200 dark:border-rose-500/30 bg-rose-50/30 dark:bg-rose-500/5">
                               <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 rounded-[16px] bg-rose-100 dark:bg-rose-500/20 text-rose-600 flex items-center justify-center border border-rose-200 dark:border-rose-500/30"><AlertTriangle className="w-5 h-5" /></div>
                                  <div><p className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-widest">Manual Review</p><p className="text-3xl font-heading font-black text-rose-700 dark:text-rose-300">{manualReview}</p></div>
                               </div>
                               <p className="text-xs font-medium text-rose-500 mt-4">Needs human attention</p>
                            </PremiumGlassCard>
                            
                            <PremiumGlassCard>
                               <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 rounded-[16px] bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 flex items-center justify-center border border-emerald-100 dark:border-emerald-500/20"><BadgeCheck className="w-5 h-5" /></div>
                                  <div><p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Selected</p><p className="text-3xl font-heading font-black">{totalSelected}</p></div>
                               </div>
                               <p className="text-xs font-medium text-slate-400 mt-4">Approved for next step</p>
                            </PremiumGlassCard>
                            <PremiumGlassCard>
                               <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 rounded-[16px] bg-slate-100 dark:bg-slate-800 text-slate-600 flex items-center justify-center border border-slate-200 dark:border-slate-700"><XCircle className="w-5 h-5" /></div>
                                  <div><p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Rejected</p><p className="text-3xl font-heading font-black">{totalRejected}</p></div>
                               </div>
                               <p className="text-xs font-medium text-slate-400 mt-4">Closed after review</p>
                            </PremiumGlassCard>
                            <PremiumGlassCard>
                               <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 rounded-[16px] bg-violet-50 dark:bg-violet-500/10 text-violet-600 flex items-center justify-center border border-violet-100 dark:border-violet-500/20"><PauseCircle className="w-5 h-5" /></div>
                                  <div><p className="text-xs font-bold text-slate-500 uppercase tracking-widest">On Hold</p><p className="text-3xl font-heading font-black">{totalOnHold}</p></div>
                               </div>
                               <p className="text-xs font-medium text-slate-400 mt-4">Paused for later decision</p>
                            </PremiumGlassCard>
                            <PremiumGlassCard>
                               <div className="flex items-center gap-4">
                                  <div className="w-12 h-12 rounded-[16px] bg-cyan-50 dark:bg-cyan-500/10 text-cyan-600 flex items-center justify-center border border-cyan-100 dark:border-cyan-500/20"><Users className="w-5 h-5" /></div>
                                  <div><p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Talent Pool</p><p className="text-3xl font-heading font-black">{totalTalentPool}</p></div>
                               </div>
                               <p className="text-xs font-medium text-slate-400 mt-4">Saved for future roles</p>
                            </PremiumGlassCard>
                         </div>

                         {/* Queue List */}
                         <PremiumGlassCard>
                             <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                 <div>
                                     <h2 className="text-xl font-heading font-bold mb-1">Decision Queue</h2>
                                     <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Candidates requiring HR or Management final approval.</p>
                                 </div>
                                 <div className="flex flex-wrap items-center gap-3">
                                     <div className="flex bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-1 shadow-sm">
                                         <input type="text" placeholder="Search candidate..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="bg-transparent text-sm font-medium px-3 outline-none w-48 dark:text-white" />
                                         <button className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"><Search className="w-4 h-4" /></button>
                                     </div>
                                     <button className="px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl text-sm font-bold shadow-sm flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors">
                                        <Filter className="w-4 h-4" /> Filters
                                     </button>
                                 </div>
                             </div>

                             {filteredQueue.length === 0 ? (
                                 <PremiumEmptyState message="No candidates awaiting final decision in the queue." icon={ClipboardCheck} />
                             ) : (
                                 <div className="space-y-4">
                                     {filteredQueue.map(app => (
                                         <div key={app.id} className="flex flex-col lg:flex-row lg:items-center justify-between p-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-800/30 hover:bg-white dark:hover:bg-slate-800 transition-all cursor-pointer group shadow-sm hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-500/50 gap-6" onClick={() => handleSelectCandidate(app.id)}>
                                              <div className="flex items-center gap-5">
                                                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-bold flex flex-col items-center justify-center shadow-lg text-lg">
                                                      <span className="uppercase">{app.candidate.firstName[0]}{app.candidate.lastName[0]}</span>
                                                  </div>
                                                  <div>
                                                      <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                                          {app.candidate.firstName} {app.candidate.lastName}
                                                          {!app.fitness?.finalFitnessScore && <span className="px-2 py-0.5 bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400 rounded text-[10px] uppercase font-black tracking-widest">Manual Review</span>}
                                                      </h3>
                                                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                                                         {app.job.title}
                                                         <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
                                                         {app.job.department}
                                                      </p>
                                                  </div>
                                              </div>
                                              
                                              <div className="flex flex-wrap items-center gap-6 lg:gap-8 bg-slate-50 dark:bg-slate-800/50 p-3 lg:p-0 lg:bg-transparent rounded-xl border border-slate-100 lg:border-none dark:border-slate-700">
                                                  <div className="text-center">
                                                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-1">Resume</p>
                                                      <p className="text-sm font-bold text-slate-700 dark:text-slate-300">{app.screeningReport?.totalScore ? `${app.screeningReport?.totalScore}%` : 'Pending'}</p>
                                                  </div>
                                                  <div className="text-center">
                                                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-1">AI Intv</p>
                                                      <p className="text-sm font-bold text-slate-700 dark:text-slate-300">{app.fitness?.aiInterviewScore ? `${app.fitness?.aiInterviewScore}%` : 'Pending'}</p>
                                                  </div>
                                                  <div className="text-center w-28">
                                                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-1">Fitness</p>
                                                      <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${typeof app.fitness?.fitnessCategory === 'string' && app.fitness.fitnessCategory.includes('Excellent') ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-400' : 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-300'}`}>
                                                          {app.fitness?.finalFitnessScore ? `${app.fitness.finalFitnessScore}%` : 'Pending'}
                                                      </span>
                                                  </div>
                                                  <div className="text-left w-48">
                                                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-1">Status</p>
                                                      <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5"><ShieldAlert className="w-3.5 h-3.5" /> {app.stage}</p>
                                                  </div>
                                                  <button className="px-5 py-2.5 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-500 dark:hover:text-white rounded-xl text-xs font-bold shadow-sm transition-colors flex items-center gap-2 border border-indigo-100 dark:border-indigo-500/20">
                                                      Open Evidence <ChevronRight className="w-3.5 h-3.5" />
                                                  </button>
                                              </div>
                                         </div>
                                     ))}
                                 </div>
                             )}
                         </PremiumGlassCard>
                     </motion.div>
                  )}

                  {activeTab === 'Evidence' && (
                     <motion.div key="evidence" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                          {!selectedApp ? (
                              <PremiumGlassCard className="h-96">
                                  <PremiumEmptyState message="Select a candidate from the Decision Queue to view the Evidence Matrix." icon={FileSearch} action={<button onClick={() => setActiveTab('Queue')} className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg hover:bg-indigo-700 transition-colors">Go to Decision Queue</button>} />
                              </PremiumGlassCard>
                          ) : (
                              <div className="space-y-6">
                                  
                                  {/* Snapshot Header */}
                                  <PremiumGlassCard>
                                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                          <div className="flex items-center gap-6">
                                              <div className="w-20 h-20 rounded-[24px] bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-bold flex flex-col items-center justify-center shadow-xl shadow-indigo-500/20 border-2 border-white/20 text-2xl">
                                                  {selectedApp.candidate.firstName[0]}{selectedApp.candidate.lastName[0]}
                                              </div>
                                              <div>
                                                  <h2 className="text-3xl font-heading font-black text-slate-900 dark:text-white flex items-center gap-3">
                                                      {selectedApp.candidate.firstName} {selectedApp.candidate.lastName}
                                                      <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-bold uppercase tracking-widest border border-slate-200 dark:border-slate-700 shadow-sm">{selectedApp.stage}</span>
                                                  </h2>
                                                  <div className="flex items-center gap-3 text-sm font-medium text-slate-500 dark:text-slate-400 mt-2">
                                                      <span className="flex items-center gap-1.5"><BriefcaseBusiness className="w-4 h-4"/> {selectedApp.job.title}</span>
                                                      <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
                                                      <span>Applied: {new Date(selectedApp.createdAt).toLocaleDateString()}</span>
                                                  </div>
                                              </div>
                                          </div>
                                          <div className="flex items-center gap-3">
                                              <button onClick={() => setActiveTab('Decision')} className="px-6 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-sm font-bold shadow-xl hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors flex items-center gap-2 group">
                                                  Decision Console <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                              </button>
                                          </div>
                                      </div>
                                  </PremiumGlassCard>

                                  <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                                      {/* Left Col - Scores */}
                                      <div className="space-y-6 lg:col-span-1">
                                          <PremiumGlassCard className="p-6">
                                              <div className="flex items-center justify-between mb-6">
                                                  <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 block">Final Fitness Score Panel</h3>
                                                  <ShieldAlert className="w-4 h-4 text-indigo-500" />
                                              </div>
                                              <div className="space-y-4">
                                                  <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 flex justify-between items-center group hover:border-indigo-300 transition-colors shadow-sm">
                                                      <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Resume Match</span>
                                                      <span className="text-sm font-black text-slate-900 dark:text-white">{selectedApp.screeningReport?.totalScore ? `${selectedApp.screeningReport?.totalScore}%` : 'Pending'}</span>
                                                  </div>
                                                  <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 flex justify-between items-center group hover:border-indigo-300 transition-colors shadow-sm">
                                                      <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Assessment</span>
                                                      <span className="text-sm font-black text-slate-900 dark:text-white">{selectedApp.fitness?.assessmentApplicability === 'Applicable' ? (selectedApp.fitness.assessmentScore ? selectedApp.fitness.assessmentScore+'%' : 'Pending') : 'N/A'}</span>
                                                  </div>
                                                  <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 flex justify-between items-center group hover:border-indigo-300 transition-colors shadow-sm">
                                                      <span className="text-sm font-bold text-slate-700 dark:text-slate-300">AI Interview</span>
                                                      <span className="text-sm font-black text-slate-900 dark:text-white">{selectedApp.fitness?.aiInterviewScore ? `${selectedApp.fitness?.aiInterviewScore}%` : 'Pending'}</span>
                                                  </div>
                                                  <div className="p-6 bg-gradient-to-br from-indigo-600 to-violet-600 border border-indigo-500 rounded-xl flex flex-col justify-center items-center shadow-xl text-white relative overflow-hidden group">
                                                      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />
                                                      <p className="text-[10px] font-black uppercase tracking-widest text-indigo-200 mb-1 z-10">Final Fitness</p>
                                                      <p className="text-4xl font-heading font-black z-10 tracking-tight">{selectedApp.fitness?.finalFitnessScore ? `${selectedApp.fitness?.finalFitnessScore}%` : 'Pend'}</p>
                                                      <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-xs font-bold mt-3 z-10 border border-white/20 shadow-sm">{selectedApp.fitness?.fitnessCategory || 'Pending'}</span>
                                                  </div>
                                                  <p className="text-[10px] font-medium text-slate-400 text-center uppercase tracking-widest mt-2">Calculated using approved ARMS scoring model</p>
                                              </div>
                                          </PremiumGlassCard>
                                          
                                          {(!selectedApp.screeningReport || !selectedApp.fitness?.aiInterviewScore || humanInterviews.length === 0) && (
                                              <PremiumGlassCard className="border-amber-200 dark:border-amber-500/30 bg-amber-50/50 dark:bg-amber-500/5">
                                                  <h3 className="text-xs font-black uppercase tracking-widest text-amber-600 dark:text-amber-500 mb-4 flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Missing Evidence</h3>
                                                  <ul className="space-y-3">
                                                      {!selectedApp.screeningReport && <li className="text-sm font-bold text-amber-800 dark:text-amber-400 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Resume Screening</li>}
                                                      {!selectedApp.fitness?.aiInterviewScore && <li className="text-sm font-bold text-amber-800 dark:text-amber-400 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> AI Interview Score</li>}
                                                      {humanInterviews.length === 0 && <li className="text-sm font-bold text-amber-800 dark:text-amber-400 flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-amber-500" /> Human Interview</li>}
                                                  </ul>
                                              </PremiumGlassCard>
                                          )}
                                      </div>

                                      {/* Right Col - Details */}
                                      <div className="lg:col-span-3 space-y-6">
                                          <PremiumGlassCard>
                                              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 border-b border-slate-100 dark:border-slate-800/60 pb-4 gap-4">
                                                  <div className="flex items-center gap-3">
                                                      <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100"><FileText className="w-5 h-5" /></div>
                                                      <div>
                                                          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Resume Screening Evidence</h3>
                                                          <p className="text-xs font-medium text-slate-500">AI screening summary and validation status</p>
                                                      </div>
                                                  </div>
                                                  <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-widest rounded-lg flex items-center gap-1 w-max"><CheckCircle2 className="w-3 h-3"/> Validated</span>
                                              </div>
                                              
                                              {!selectedApp.screeningReport ? (
                                                  <div className="p-8 text-center border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
                                                      <p className="text-sm font-bold text-slate-500">Screening report is not available.</p>
                                                  </div>
                                              ) : (
                                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                                      <div className="bg-slate-50 dark:bg-slate-800/30 p-5 rounded-2xl border border-slate-200 dark:border-slate-700">
                                                          <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-500" /> Strengths & Signals</h4>
                                                          <ul className="space-y-3">
                                                              {selectedApp.screeningReport.strengths && selectedApp.screeningReport.strengths.length > 0 ? selectedApp.screeningReport.strengths.map((s,i) => (
                                                                  <li key={i} className="flex item-start gap-3 text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-2"/> {s}</li>
                                                              )) : <li className="text-sm text-slate-500 italic">No strong signals recorded.</li>}
                                                          </ul>
                                                      </div>
                                                      <div className="bg-slate-50 dark:bg-slate-800/30 p-5 rounded-2xl border border-slate-200 dark:border-slate-700">
                                                          <h4 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-amber-500" /> Concerns & Red Flags</h4>
                                                          <ul className="space-y-3">
                                                              {selectedApp.screeningReport.concerns && selectedApp.screeningReport.concerns.length > 0 ? selectedApp.screeningReport.concerns.map((s,i) => (
                                                                  <li key={i} className="flex item-start gap-3 text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed"><span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-2"/> {s}</li>
                                                              )) : <li className="text-sm text-slate-500 italic">No concerns recorded.</li>}
                                                          </ul>
                                                      </div>
                                                  </div>
                                              )}
                                          </PremiumGlassCard>

                                          <PremiumGlassCard>
                                              <div className="flex items-center justify-between mb-6 border-b border-slate-100 dark:border-slate-800/60 pb-4">
                                                  <div className="flex items-center gap-3">
                                                      <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center border border-violet-100"><BrainCircuit className="w-5 h-5" /></div>
                                                      <div>
                                                          <h3 className="text-lg font-bold text-slate-900 dark:text-white">AI Interview Evidence</h3>
                                                          <p className="text-xs font-medium text-slate-500">In-depth technical and communication evaluation</p>
                                                      </div>
                                                  </div>
                                              </div>
                                              {!selectedApp.fitness?.aiInterviewScore ? (
                                                  <div className="p-8 text-center border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
                                                      <p className="text-sm font-bold text-slate-500">AI Interview evidence pending or not required.</p>
                                                  </div>
                                              ) : (
                                                  <div className="bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-700 rounded-2xl p-6 relative overflow-hidden shadow-sm">
                                                      <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500" />
                                                      <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-4 leading-relaxed">AI Interview evaluation generated strong signals regarding technical ability and communication. The candidate answered job-specific questions comprehensively and demonstrated a clear understanding of core concepts.</p>
                                                      <div className="flex flex-wrap items-center gap-3 mt-4">
                                                          <span className="px-3 py-1.5 bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300 rounded-lg font-bold text-xs uppercase tracking-widest flex items-center gap-2"><CheckCircle2 className="w-4 h-4"/> Technical Fit: Strong</span>
                                                          <span className="px-3 py-1.5 bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 rounded-lg font-bold text-xs uppercase tracking-widest flex items-center gap-2"><CheckCircle2 className="w-4 h-4"/> Communication: Excellent</span>
                                                          <span className="px-3 py-1.5 bg-white border border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-600 dark:text-slate-300 rounded-lg font-bold text-xs uppercase tracking-widest">Transcript Available</span>
                                                      </div>
                                                  </div>
                                              )}
                                          </PremiumGlassCard>

                                          <PremiumGlassCard>
                                              <div className="flex items-center justify-between mb-6 border-b border-slate-100 dark:border-slate-800/60 pb-4">
                                                  <div className="flex items-center gap-3">
                                                      <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100"><Users className="w-5 h-5" /></div>
                                                      <div>
                                                          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Human Interview Evidence</h3>
                                                          <p className="text-xs font-medium text-slate-500">Subjective human review and recommendations</p>
                                                      </div>
                                                  </div>
                                              </div>
                                              {humanInterviews.length > 0 ? (
                                                  <div className="space-y-4">
                                                      {humanInterviews.map((rnd, i) => (
                                                          <div key={i} className="p-6 bg-slate-50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-700 rounded-2xl hover:border-slate-300 dark:hover:border-slate-600 transition-colors shadow-sm relative overflow-hidden">
                                                              {rnd.feedback?.interviewerRecommendation.includes('Hire') && <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500" />}
                                                              {rnd.feedback?.interviewerRecommendation.includes('No Hire') && <div className="absolute top-0 left-0 w-1 h-full bg-rose-500" />}
                                                              
                                                              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-4">
                                                                  <div>
                                                                     <h4 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">{rnd.roundType}</h4>
                                                                     <p className="text-xs font-medium text-slate-500 mt-1">Interviewer: {rnd.interviewerName} • Date: {new Date(rnd.scheduledDate).toLocaleDateString()}</p>
                                                                  </div>
                                                                  <div className="flex flex-col items-start sm:items-end">
                                                                     <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Status</span>
                                                                     <span className="text-xs font-bold uppercase tracking-widest px-3 py-1 bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300 rounded-lg">{rnd.status}</span>
                                                                  </div>
                                                              </div>

                                                              {rnd.feedback ? (
                                                                  <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700">
                                                                      <p className="text-sm text-slate-700 dark:text-slate-300 font-medium mb-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 leading-relaxed shadow-sm italic">"{rnd.feedback.interviewerComments}"</p>
                                                                      <div className="flex flex-wrap items-center gap-3">
                                                                          <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">RECOMMENDATION:</span>
                                                                          <span className={`px-3 py-1.5 rounded-md text-xs font-bold uppercase tracking-widest ${rnd.feedback.interviewerRecommendation.includes('Hire') ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-400' : 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-400'}`}>
                                                                              {rnd.feedback.interviewerRecommendation}
                                                                          </span>
                                                                      </div>
                                                                  </div>
                                                              ) : (
                                                                  <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 flex items-center gap-2">
                                                                      <Clock className="w-4 h-4 text-amber-500" />
                                                                      <p className="text-sm text-slate-500 dark:text-slate-400 italic">Feedback pending submission from interviewer.</p>
                                                                  </div>
                                                              )}
                                                          </div>
                                                      ))}
                                                  </div>
                                              ) : (
                                                  <div className="p-8 text-center border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
                                                      <p className="text-sm font-bold text-slate-500">No human interviews recorded.</p>
                                                  </div>
                                              )}
                                          </PremiumGlassCard>

                                      </div>
                                  </div>

                              </div>
                          )}
                     </motion.div>
                  )}

                  {activeTab === 'Decision' && (
                     <motion.div key="decision" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                          {!selectedApp ? (
                              <PremiumGlassCard className="h-96">
                                  <PremiumEmptyState message="Select a candidate from the queue to start the decision process." icon={UserCheck} action={<button onClick={() => setActiveTab('Queue')} className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold shadow-lg hover:bg-indigo-700 transition-colors">Go to Decision Queue</button>}/>
                              </PremiumGlassCard>
                          ) : (
                              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                                  
                                  {/* Left: AI Support Details */}
                                  <div className="lg:col-span-7 space-y-6">
                                      <PremiumGlassCard className="relative overflow-hidden group">
                                          <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/10 blur-3xl opacity-50 transition-opacity group-hover:opacity-100" />
                                          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 relative z-10 gap-4 border-b border-slate-100 dark:border-slate-800/60 pb-4">
                                              <div className="flex items-center gap-4">
                                                  <div className="w-12 h-12 rounded-[16px] bg-violet-100 dark:bg-violet-500/20 text-violet-600 dark:text-violet-400 flex items-center justify-center border border-violet-200 dark:border-violet-500/30 shadow-[0_0_15px_rgba(139,92,246,0.2)]"><BrainCircuit className="w-6 h-6"/></div>
                                                  <div>
                                                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">AI Decision Brief</h3>
                                                      <p className="text-xs font-medium text-slate-500 uppercase tracking-widest mt-1">Generated Evidence Summary</p>
                                                  </div>
                                              </div>
                                              {!aiBrief && (
                                                  <button onClick={handleGenerateAiBrief} disabled={isGeneratingBrief} className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-bold shadow-lg shadow-violet-600/20 transition-all disabled:opacity-50 flex items-center gap-2">
                                                      {isGeneratingBrief ? <RefreshCw className="w-4 h-4 animate-spin" /> : <BrainCircuit className="w-4 h-4" />}
                                                      {isGeneratingBrief ? 'Analyzing...' : 'Generate Brief'}
                                                  </button>
                                              )}
                                          </div>

                                          {!aiBrief && !isGeneratingBrief ? (
                                              <div className="bg-slate-50 dark:bg-slate-800/30 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl p-8 text-center shadow-sm">
                                                  <BrainCircuit className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
                                                  <p className="text-sm font-bold text-slate-600 dark:text-slate-400 mb-2">AI Brief Not Generated</p>
                                                  <p className="text-xs font-medium text-slate-500">Generate an AI brief to check score consistency and summarize all evidence across screening, assessment, and interviews.</p>
                                              </div>
                                          ) : isGeneratingBrief ? (
                                              <div className="space-y-4 animate-pulse p-6 bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-700 rounded-2xl">
                                                  <div className="flex items-center gap-3 mb-4">
                                                     <div className="w-6 h-6 rounded-full bg-violet-200 dark:bg-violet-500/30 shrink-0"></div>
                                                     <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/3"></div>
                                                  </div>
                                                  <div className="space-y-2">
                                                     <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-full"></div>
                                                     <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-5/6"></div>
                                                     <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-4/6"></div>
                                                  </div>
                                              </div>
                                          ) : (
                                              <div className="space-y-6 relative z-10">
                                                  <div className="bg-white dark:bg-[#0B1121] p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm leading-relaxed text-sm font-medium text-slate-700 dark:text-slate-300">
                                                      <strong className="text-slate-900 dark:text-white block mb-2 font-bold text-base flex items-center gap-2"><FileSearch className="w-4 h-4 text-indigo-500"/> Overall Evidence Summary</strong>
                                                      {aiBrief.evidenceSummary}
                                                  </div>
                                                  
                                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                      <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
                                                          <strong className="text-xs font-black uppercase tracking-widest text-slate-500 block mb-3 flex items-center gap-1.5"><RefreshCw className="w-3.5 h-3.5"/> AI-Human Variance</strong>
                                                          <p className="text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed">{aiBrief.aiHumanVariance}</p>
                                                      </div>
                                                      <div className="p-4 bg-indigo-50 dark:bg-indigo-500/10 rounded-xl border border-indigo-100 dark:border-indigo-500/20 shadow-sm">
                                                          <strong className="text-xs font-black uppercase tracking-widest text-indigo-600 dark:text-indigo-400 block mb-3 flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5"/> Strategy Alignment</strong>
                                                          <p className="text-sm font-medium text-indigo-900 dark:text-indigo-300 leading-relaxed">{aiBrief.roleFitExplanation}</p>
                                                      </div>
                                                  </div>

                                                  {(aiBrief.missingEvidence?.length > 0 || aiBrief.decisionRisks?.length > 0) && (
                                                      <div className="mt-4 border-t border-slate-100 dark:border-slate-800 pt-6">
                                                          <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2"><ShieldAlert className="w-4 h-4 text-amber-500" /> Decision Risk Scanner</h4>
                                                          <div className="space-y-3">
                                                              {aiBrief.missingEvidence?.map((m: string, i: number) => (
                                                                  <div key={`m-${i}`} className="p-3 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 rounded-xl flex items-start gap-3 shadow-sm">
                                                                      <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                                                                      <div>
                                                                          <p className="text-xs font-bold uppercase tracking-widest text-amber-800 dark:text-amber-400 mb-0.5">Missing Evidence</p>
                                                                          <p className="text-sm font-medium text-amber-900 dark:text-amber-200">{m}</p>
                                                                      </div>
                                                                  </div>
                                                              ))}
                                                              {aiBrief.decisionRisks?.map((r: string, i: number) => (
                                                                  <div key={`r-${i}`} className="p-3 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 rounded-xl flex items-start gap-3 shadow-sm">
                                                                      <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                                                                      <div>
                                                                          <p className="text-xs font-bold uppercase tracking-widest text-rose-800 dark:text-rose-400 mb-0.5">Risk Flag</p>
                                                                          <p className="text-sm font-medium text-rose-900 dark:text-rose-200">{r}</p>
                                                                      </div>
                                                                  </div>
                                                              ))}
                                                          </div>
                                                      </div>
                                                  )}

                                              </div>
                                          )}

                                          <div className="mt-8 p-5 bg-slate-900 dark:bg-black rounded-2xl flex flex-col sm:flex-row sm:items-center gap-4 shadow-xl border border-slate-800 relative z-10">
                                              <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center shrink-0 border border-slate-700">
                                                  <ShieldCheck className="w-5 h-5 text-indigo-400" />
                                              </div>
                                              <div>
                                                  <p className="text-xs font-black uppercase tracking-widest text-slate-500 mb-1">Governance Standard Enforced</p>
                                                  <p className="text-sm font-medium text-slate-300 leading-relaxed">
                                                      AI supports decision review only. Final hiring decisions must strictly remain with <strong className="text-white">ThinkerPlace HR and Management</strong>. Human approval is required.
                                                  </p>
                                              </div>
                                          </div>
                                      </PremiumGlassCard>
                                  </div>

                                  {/* Right: Human Decision Form */}
                                  <div className="lg:col-span-5 space-y-6">
                                      <PremiumGlassCard>
                                          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800/60">
                                              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100"><UserCheck className="w-4 h-4" /></div>
                                              <div>
                                                 <h3 className="text-base font-bold text-slate-900 dark:text-white">HR Final Review</h3>
                                              </div>
                                          </div>
                                          
                                          {selectedApp.hrReview ? (
                                              <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 p-5 rounded-2xl shadow-sm">
                                                  <div className="flex items-center gap-2 mb-3">
                                                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                                                      <span className="text-sm font-bold text-emerald-900 dark:text-emerald-300 uppercase tracking-widest">HR Review Completed</span>
                                                  </div>
                                                  <p className="text-lg font-bold text-emerald-800 dark:text-emerald-200 mb-3">{selectedApp.hrReview.hrRecommendation}</p>
                                                  <div className="bg-white dark:bg-[#0B1121] p-4 rounded-xl border border-emerald-100 dark:border-emerald-500/20">
                                                      <strong className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">HR Notes</strong>
                                                      <p className="text-sm font-medium text-slate-700 dark:text-slate-300 italic">"{selectedApp.hrReview.hrComments}"</p>
                                                  </div>
                                              </div>
                                          ) : (
                                              <div className="space-y-5">
                                                  <div>
                                                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">HR Recommendation</label>
                                                      <select className="w-full border border-slate-200 dark:border-slate-700 rounded-xl p-3.5 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500/20 shadow-sm" value={hrForm.hrRecommendation} onChange={e => setHrForm({...hrForm, hrRecommendation: e.target.value as any})}>
                                                          <option>Recommend Selection</option>
                                                          <option>Recommend Rejection</option>
                                                          <option>Recommend Hold</option>
                                                          <option>Recommend Additional Round</option>
                                                          <option>Recommend Talent Pool</option>
                                                      </select>
                                                  </div>
                                                  <div>
                                                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 block">Internal HR Comments</label>
                                                      <textarea className="w-full h-28 border border-slate-200 dark:border-slate-700 rounded-xl p-4 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500/20 shadow-sm leading-relaxed" placeholder="Summarize HR findings, validation notes, and final recommendation logic..." value={hrForm.hrComments} onChange={e => setHrForm({...hrForm, hrComments: e.target.value})}></textarea>
                                                  </div>
                                                  <div className="pt-2">
                                                      <button onClick={handleSaveHrReview} disabled={!hrForm.hrComments} className="px-5 py-3.5 bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-600 hover:text-white dark:bg-indigo-500/20 dark:border-indigo-500/30 dark:text-indigo-300 dark:hover:bg-indigo-500 dark:hover:text-white hover:shadow-md rounded-xl text-sm font-bold transition-all w-full flex justify-center items-center gap-2 disabled:opacity-50">
                                                          <CheckCircle2 className="w-4 h-4"/> Submit HR Recommendation
                                                      </button>
                                                  </div>
                                              </div>
                                          )}
                                      </PremiumGlassCard>

                                      <PremiumGlassCard className="border-indigo-200 dark:border-indigo-500/30 shadow-[0_8px_30px_rgba(79,70,229,0.06)] relative overflow-hidden bg-white/90 dark:bg-[#12192b]/95">
                                          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-violet-500" />
                                          <div className="flex items-center justify-between gap-2 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800/60 mt-1">
                                              <div className="flex items-center gap-3">
                                                  <div className="w-8 h-8 rounded-lg bg-indigo-500 text-white flex items-center justify-center shadow-lg shadow-indigo-500/30"><BriefcaseBusiness className="w-4 h-4" /></div>
                                                  <h3 className="text-xl font-heading font-black text-slate-900 dark:text-white tracking-tight">Management Decision</h3>
                                              </div>
                                              {selectedApp.decision && <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-black uppercase tracking-widest rounded flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> Locked</span>}
                                          </div>
                                          
                                          {selectedApp.decision ? (
                                              <div className="bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/20 p-6 rounded-2xl shadow-sm">
                                                  <p className="text-[10px] font-black uppercase tracking-widest text-indigo-500 mb-2">Final Outcome</p>
                                                  <p className="text-3xl font-bold text-indigo-900 dark:text-indigo-300 mb-5 font-heading tracking-tight">{selectedApp.decision.decisionOutcome}</p>
                                                  
                                                  <div className="space-y-4">
                                                      <div className="bg-white dark:bg-[#0B1121] p-4 rounded-xl border border-indigo-100 dark:border-indigo-500/20 shadow-sm">
                                                          <strong className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-1">Decision Reason</strong>
                                                          <p className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed">{selectedApp.decision.decisionReason}</p>
                                                      </div>
                                                      {selectedApp.decision.candidateFacingMessage && (
                                                          <div className="bg-white dark:bg-[#0B1121] p-4 rounded-xl border border-indigo-100 dark:border-indigo-500/20 shadow-sm relative overflow-hidden group">
                                                              <div className="absolute top-0 left-0 w-1 h-full bg-slate-200 dark:bg-slate-700" />
                                                              <strong className="text-[10px] font-black uppercase tracking-widest text-slate-400 block mb-2 flex items-center gap-1.5"><MessageSquareText className="w-3 h-3"/> Sent Message</strong>
                                                              <p className="text-xs font-medium text-slate-600 dark:text-slate-400 italic leading-relaxed whitespace-pre-wrap">"{selectedApp.decision.candidateFacingMessage}"</p>
                                                          </div>
                                                      )}
                                                      <div className="flex items-center gap-4 mt-2">
                                                          <p className="text-xs font-bold text-slate-500">Owner: {selectedApp.decision.decisionMakerName}</p>
                                                          <span className="text-xs font-medium text-slate-400">•</span>
                                                          <p className="text-xs font-medium text-slate-400">{new Date(selectedApp.decision.approvedAt).toLocaleDateString()}</p>
                                                      </div>
                                                  </div>
                                              </div>
                                          ) : (
                                              <div className="space-y-6">
                                                  <div>
                                                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest mb-3 block">Official Decision Outcome</label>
                                                      <div className="grid grid-cols-2 gap-2 sm:gap-3">
                                                          {['Selected', 'Rejected', 'On Hold', 'Move to Talent Pool', 'Additional Round Required'].map(opt => (
                                                              <div 
                                                                  key={opt}
                                                                  onClick={() => setMgrForm({...mgrForm, decisionOutcome: opt as any})}
                                                                  className={`p-3.5 rounded-xl border text-sm font-bold text-center cursor-pointer transition-all ${mgrForm.decisionOutcome === opt ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-600/20 scale-[1.02]' : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-500 hover:bg-white dark:hover:bg-slate-800'}`}
                                                              >
                                                                  {opt}
                                                              </div>
                                                          ))}
                                                      </div>
                                                  </div>

                                                  <div>
                                                      <label className="text-xs font-black text-slate-500 uppercase tracking-widest mb-2 block">Management Reason</label>
                                                      <textarea className="w-full h-24 border border-slate-200 dark:border-slate-700 rounded-xl p-4 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-900 focus:ring-2 focus:ring-indigo-500/20 shadow-sm leading-relaxed" placeholder="Provide clear justification for final decision..." value={mgrForm.decisionReason} onChange={e => setMgrForm({...mgrForm, decisionReason: e.target.value})}></textarea>
                                                  </div>

                                                  <div className="bg-slate-50 dark:bg-slate-800/50 p-4 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-700">
                                                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                                                          <h4 className="text-xs font-black text-slate-900 dark:text-white uppercase tracking-widest flex items-center gap-2"><MessageSquareText className="w-4 h-4 text-violet-500"/> Candidate Message</h4>
                                                          <button onClick={handleGenerateMessage} className="px-3 py-1.5 bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-colors hover:bg-violet-200 dark:hover:bg-violet-500/30 flex items-center gap-1.5"><BrainCircuit className="w-3 h-3"/> AI Draft Draft</button>
                                                      </div>
                                                      <textarea className="w-full h-32 border border-slate-200 dark:border-slate-700 rounded-xl p-4 text-xs font-medium text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-violet-500/20 shadow-sm leading-relaxed" placeholder="Draft candidate-facing message. Ensure professional wording. No internal scores." value={mgrForm.candidateFacingMessage} onChange={e => setMgrForm({...mgrForm, candidateFacingMessage: e.target.value})}></textarea>
                                                  </div>

                                                  {mgrForm.decisionOutcome === 'Selected' && (
                                                      <div className="p-4 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 rounded-xl flex items-center justify-between shadow-sm">
                                                          <div className="flex items-center gap-3">
                                                              <Route className="w-5 h-5 text-emerald-600" />
                                                              <div>
                                                                  <p className="text-xs font-black uppercase tracking-widest text-emerald-800 dark:text-emerald-400">Next Step Suggestion</p>
                                                                  <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200">Start Background Verification</p>
                                                              </div>
                                                          </div>
                                                      </div>
                                                  )}

                                                  {!showFairnessChecklist ? (
                                                      <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800">
                                                          <button onClick={() => setShowFairnessChecklist(true)} disabled={!mgrForm.decisionReason || !mgrForm.candidateFacingMessage} className="px-6 py-4 bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 shadow-xl rounded-xl text-base font-bold transition-all w-full flex justify-center items-center gap-2 disabled:opacity-50">
                                                              Review & Record Decision
                                                          </button>
                                                      </div>
                                                  ) : (
                                                      <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                                                          <div className="p-4 bg-indigo-50 dark:bg-indigo-500/10 rounded-xl border border-indigo-200 dark:border-indigo-500/20">
                                                              <h4 className="text-xs font-black text-indigo-900 dark:text-indigo-300 uppercase tracking-widest mb-3 flex items-center gap-2"><ShieldCheck className="w-4 h-4" /> Pre-Save Checklist</h4>
                                                              <div className="space-y-3">
                                                                  <label className="flex items-start gap-3 cursor-pointer group">
                                                                      <input type="checkbox" checked={confirmDecision} onChange={e => setConfirmDecision(e.target.checked)} className="mt-0.5 w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600" />
                                                                      <span className="text-xs font-medium text-indigo-800 dark:text-indigo-200 leading-relaxed group-hover:text-indigo-900">I confirm this decision is based on job-relevant evidence, without bias toward protected personal attributes. Human review is completed.</span>
                                                                  </label>
                                                              </div>
                                                          </div>
                                                          <div className="flex gap-3">
                                                              <button onClick={() => setShowFairnessChecklist(false)} className="px-5 py-3.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold flex-1 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">Cancel</button>
                                                              <button onClick={handleSaveDecision} disabled={!confirmDecision} className="px-5 py-3.5 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/30 hover:bg-indigo-700 transition-all flex-[2] flex justify-center items-center gap-2 disabled:opacity-50">
                                                                  <CheckCircle2 className="w-5 h-5"/> Confirm & Lock Decision
                                                              </button>
                                                          </div>
                                                      </div>
                                                  )}
                                              </div>
                                          )}
                                      </PremiumGlassCard>
                                  </div>
                              </div>
                          )}
                     </motion.div>
                  )}

                  {activeTab === 'History' && (
                     <motion.div key="history" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                         
                         <PremiumGlassCard>
                             <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                 <div>
                                     <h2 className="text-xl font-heading font-bold mb-1">Decision History</h2>
                                     <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Complete audit log of final decisions.</p>
                                 </div>
                                 <div className="flex flex-wrap items-center gap-3">
                                     <button className="px-4 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl text-sm font-bold shadow-sm flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors">
                                        <Filter className="w-4 h-4" /> Filter Records
                                     </button>
                                 </div>
                             </div>

                             {historyApps.length === 0 ? (
                                 <PremiumEmptyState message="No recorded decisions in the system." icon={History} />
                             ) : (
                                 <div className="overflow-x-auto">
                                     <table className="w-full text-left border-collapse">
                                         <thead>
                                             <tr className="border-b border-slate-200 dark:border-slate-700/60">
                                                 <th className="pb-4 pt-2 px-4 text-xs font-black uppercase tracking-widest text-slate-400 whitespace-nowrap">Candidate</th>
                                                 <th className="pb-4 pt-2 px-4 text-xs font-black uppercase tracking-widest text-slate-400 whitespace-nowrap">Job Role</th>
                                                 <th className="pb-4 pt-2 px-4 text-xs font-black uppercase tracking-widest text-slate-400 whitespace-nowrap">Decision</th>
                                                 <th className="pb-4 pt-2 px-4 text-xs font-black uppercase tracking-widest text-slate-400 whitespace-nowrap">Owner</th>
                                                 <th className="pb-4 pt-2 px-4 text-xs font-black uppercase tracking-widest text-slate-400 whitespace-nowrap text-right">Date</th>
                                             </tr>
                                         </thead>
                                         <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                                             {historyApps.map(app => (
                                                 <tr key={app.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group cursor-pointer" onClick={() => handleSelectCandidate(app.id)}>
                                                     <td className="py-4 px-4 whitespace-nowrap">
                                                         <div className="flex items-center gap-3">
                                                             <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex flex-col items-center justify-center text-xs font-bold text-slate-700 dark:text-slate-300 group-hover:bg-indigo-100 group-hover:text-indigo-700 transition-colors">
                                                                 {app.candidate.firstName?.[0] || 'C'}{app.candidate.lastName?.[0] || ''}
                                                             </div>
                                                             <span className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{app.candidate.firstName || 'Unknown'} {app.candidate.lastName || 'Candidate'}</span>
                                                         </div>
                                                     </td>
                                                     <td className="py-4 px-4 whitespace-nowrap">
                                                         <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{app.job.title}</span>
                                                     </td>
                                                     <td className="py-4 px-4 whitespace-nowrap">
                                                         <span className={`px-2.5 py-1 rounded border text-[10px] font-black uppercase tracking-widest ${
                                                             app.stage === 'Selected' ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20' : 
                                                             app.stage === 'Rejected' ? 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700' :
                                                             app.stage === 'On Hold' ? 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/10 dark:text-violet-400 dark:border-violet-500/20' :
                                                             'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-500/10 dark:text-cyan-400 dark:border-cyan-500/20'
                                                         }`}>
                                                             {app.stage}
                                                         </span>
                                                     </td>
                                                     <td className="py-4 px-4 whitespace-nowrap text-sm font-medium text-slate-500">
                                                         {app.decision?.decisionMakerName || 'System'}
                                                     </td>
                                                     <td className="py-4 px-4 whitespace-nowrap text-sm font-medium text-slate-500 text-right">
                                                         {new Date(app.decision?.approvedAt || app.updatedAt).toLocaleDateString()}
                                                     </td>
                                                 </tr>
                                             ))}
                                         </tbody>
                                     </table>
                                 </div>
                             )}
                         </PremiumGlassCard>

                     </motion.div>
                  )}

               </AnimatePresence>
            </div>
            
        </div>
    </PostSelectionModuleShell>
  );
}

export default AdminDecisionsPage;
