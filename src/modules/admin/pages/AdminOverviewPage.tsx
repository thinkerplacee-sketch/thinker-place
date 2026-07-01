import React, { useState, useEffect } from 'react';
import { api, ApplicationContext, Job, ApplicationStage } from '../../../lib/db';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { AppBackgroundShell } from '../../../components/AccountModuleShared';
import {
  BrainCircuit, Search, Bell, Plus, FileText, CheckCircle2, User, Users, Moon, Sun,
  BarChart3, Activity, Clock, ShieldCheck, Mail, Briefcase, Zap, Calendar, Target, ListOrdered, UserPlus,
  PlayCircle, AlertCircle, AlertTriangle, ChevronRight, TrendingUp, X, Heart, PieChart, Sparkles, Filter, Settings, FileSearch, Flag
} from 'lucide-react';


const PremiumGlassCard = ({ children, className = "", hoverLift = true }: any) => (
    <div className={`bg-white/70 dark:bg-slate-900/60 backdrop-blur-[22px] rounded-[24px] border border-slate-200/50 dark:border-sky-300/20 shadow-lg dark:shadow-[0_24px_80px_rgba(0,0,0,0.45),0_0_40px_rgba(59,130,246,0.12)] p-6 md:p-8 relative overflow-hidden transition-all duration-500 ease-out ${hoverLift ? 'hover:-translate-y-1.5 hover:shadow-xl dark:hover:border-sky-300/40 dark:hover:shadow-[0_24px_80px_rgba(0,0,0,0.6),0_0_50px_rgba(59,130,246,0.25)]' : ''} text-left group ${className}`}>
        {/* Dark mode inner highlight */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent dark:from-white/[0.08] dark:to-transparent opacity-0 dark:opacity-100 pointer-events-none rounded-[24px]" />
        
        {/* Glow effect on hover */}
        <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500/0 via-cyan-500/10 to-violet-500/0 opacity-0 group-hover:opacity-100 dark:group-hover:opacity-100 blur-xl transition-all duration-700 pointer-events-none" />
        
        {/* Shine sweep */}
        <div className="absolute top-0 left-[-100%] w-1/2 h-full bg-gradient-to-r from-transparent via-white/20 dark:via-white/5 to-transparent skew-x-[-30deg] group-hover:left-[200%] transition-all duration-1000 ease-in-out pointer-events-none delay-100" />
        
        {children}
    </div>
);

const PremiumIcon = ({ icon: Icon, className = "", color = "indigo" }: any) => {
    return (
        <div className={`relative flex items-center justify-center shrink-0 rounded-[16px] w-[52px] h-[52px] group-hover:scale-110 group-hover:-rotate-3 transition-all duration-500 ${className}`}>
            {/* Light mode base */ }
            <div className="absolute inset-0 rounded-[16px] bg-gradient-to-br from-blue-500 to-violet-600 dark:opacity-0 transition-opacity shadow-[0_4px_16px_rgba(59,130,246,0.25)]" />
            {/* Dark mode base */ }
            <div className="absolute inset-0 rounded-[16px] bg-[linear-gradient(135deg,rgba(59,130,246,0.35),rgba(139,92,246,0.35))] opacity-0 dark:opacity-100 border border-white/15 dark:shadow-[0_0_20px_rgba(56,189,248,0.25)] transition-opacity" />
            <Icon className="relative z-10 w-6 h-6 text-white" strokeWidth={2} />
        </div>
    );
};

export const AdminOverviewPage = () => {
  const [apps, setApps] = useState<ApplicationContext[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  

  useEffect(() => {
    const handleDbUpdate = () => loadData();
    window.addEventListener('db_updated', handleDbUpdate);
    loadData();
    return () => window.removeEventListener('db_updated', handleDbUpdate);
  }, []);

  const loadData = () => {
    setApps(api.getAllApplications());
    setJobs(api.getAllJobs());
    setTimeout(() => setLoading(false), 500); // Simulate network load
  };

  const activeJobs = jobs.filter(j => j.status === 'Published').length;
  const newApplications = apps.filter(a => a.stage === 'Application Submitted' || a.stage === 'Resume Validation Pending' || a.internalStage === 'New Application').length;
  const awaitingHRValidation = apps.filter(a => ['Under HR review', 'Role Check Pending', 'HR Review Pending', 'HR/Management Review Required'].includes(a.stage) || a.internalStage === 'Resume Review').length;
  const shortlisted = apps.filter(a => ['Shortlisted', 'Ready for Interview', 'Ready for Human Interview', 'Assessment Passed'].includes(a.stage) || a.internalStage === 'Shortlisted').length;
  const interviewsScheduled = apps.filter(a => ['Interview Scheduled', 'Human Interview Scheduled'].includes(a.stage) || a.internalStage === 'Interview Scheduled').length;
  const aiInterviewsCompleted = apps.filter(a => a.stage === 'Assessment Submitted' || a.internalStage === 'Assessment Submitted').length; 
  const fitnessScoresPending = apps.filter(a => a.stage === 'Human Interview Completed' || a.internalStage === 'Interview Completed').length;
  const offersAwaiting = apps.filter(a => ['Ready for Offer Generation', 'Offer Declined / HR Review Required'].includes(a.stage) || a.internalStage === 'Offer Released').length;
  const candidatesJoined = apps.filter(a => a.stage === 'Joined' || a.stage === 'Pre-Joining Pending' || a.internalStage === 'Hired').length;

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <AppBackgroundShell>
      <div className="max-w-[1400px] mx-auto space-y-8 pb-16 px-4 sm:px-6 lg:px-8 mt-6">

      <AdminCommandHero apps={apps} jobs={jobs} />

      <AICopilotBriefing apps={apps} awaitingHR={awaitingHRValidation} interviews={interviewsScheduled} offers={offersAwaiting} joined={candidatesJoined} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <RecruitmentHealthScore apps={apps} jobs={jobs} />
          <div className="lg:col-span-2">
              <AIBottleneckDetector apps={apps} />
          </div>
      </div>

      <section>
          <h2 className="text-xl font-heading font-semibold text-slate-900 dark:text-slate-50 mb-6 flex items-center gap-2 tracking-tight">
             <Activity className="w-5 h-5 text-indigo-500" /> Platform KPIs
          </h2>
          <IntelligentKPIGrid 
            activeJobs={activeJobs} totalApps={apps.length} newApplications={newApplications}
            awaitingHRValidation={awaitingHRValidation} shortlisted={shortlisted}
            interviewsScheduled={interviewsScheduled} aiInterviewsCompleted={aiInterviewsCompleted}
            fitnessScoresPending={fitnessScoresPending} offersAwaiting={offersAwaiting}
            candidatesJoined={candidatesJoined}
          />
      </section>

      <section>
          <CandidatePipelineRadar apps={apps} />
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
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
      </div>
    </div>
    </AppBackgroundShell>
  );
};

// 1. COMMAND HERO
const AdminCommandHero = ({ apps, jobs }: { apps: ApplicationContext[], jobs: Job[] }) => {
    const [searchQuery, setSearchQuery] = useState("");
    const [searchResults, setSearchResults] = useState<{type: string, text: string, link: string}[]>([]);
    const [showResults, setShowResults] = useState(false);

    useEffect(() => {
        if (!searchQuery.trim()) {
            setSearchResults([]);
            return;
        }
        const q = searchQuery.toLowerCase();
        const matchedApps = apps.filter(a => {
            const profile = api.getCandidateProfile(a.userId);
            return profile?.fullName.toLowerCase().includes(q) || a.stage.toLowerCase().includes(q);
        }).map(a => ({ 
            type: 'Candidate', 
            text: `${api.getCandidateProfile(a.userId)?.fullName || 'Unknown'} - ${a.stage}`, 
            link: '/admin/candidates' 
        }));

        const matchedJobs = jobs.filter(j => j.title.toLowerCase().includes(q) || j.department.toLowerCase().includes(q)).map(j => ({ 
            type: 'Job', text: j.title, link: '/admin/jobs' 
        }));

        setSearchResults([...matchedApps.slice(0, 4), ...matchedJobs.slice(0, 3)]);
    }, [searchQuery, apps, jobs]);

    return (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="w-full group">
            <PremiumGlassCard className="!p-8 md:!p-12 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-8" hoverLift={false}>
            <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-transparent to-white/10 pointer-events-none" />
            <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-indigo-400/10 rounded-full blur-[80px] pointer-events-none opacity-60 mix-blend-multiply" />
            <div className="absolute -top-32 -left-32 p-12 opacity-[0.04] pointer-events-none rotate-[20deg] mix-blend-multiply">
                <BrainCircuit className="w-[600px] h-[600px] text-indigo-900" />
            </div>
            
            <div className="relative z-10 max-w-2xl">
                <div className="flex flex-wrap items-center gap-3 mb-6">
                    <span className="px-3.5 py-1.5 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-indigo-100/50 text-indigo-700 text-[11px] font-bold rounded-full uppercase tracking-widest flex items-center gap-1.5 shadow-sm">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                        </span>
                        Live System Status: Optimal
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-cyan-100/60 bg-white/60 dark:bg-slate-800/60 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-slate-200 dark:border-slate-700/50 shadow-sm uppercase tracking-wider">
                        {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                    </span>
                </div>
                <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold text-transparent bg-clip-text bg-gradient-to-r from-slate-800 to-indigo-600 dark:from-white dark:to-cyan-400 tracking-tight leading-tight drop-shadow-sm">Welcome back, Admin</h1>
                <p className="text-slate-600 dark:text-slate-300 mt-4 text-lg font-medium leading-relaxed max-w-xl">
                   Recruitment Command Center. Monitor, evaluate and move candidates seamlessly across the hiring lifecycle.
                </p>
            </div>
            
            <div className="flex flex-col sm:flex-row items-center gap-4 w-full xl:w-auto relative z-20">
                <div className="relative w-full sm:w-80" onBlur={() => setTimeout(() => setShowResults(false), 200)}>
                    <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 dark:text-cyan-100/50 z-10" />
                    <input 
                       type="text" placeholder="Quick search dashboard..." 
                       value={searchQuery}
                       onChange={(e) => { setSearchQuery(e.target.value); setShowResults(true); }}
                       onFocus={() => { if(searchResults.length > 0) setShowResults(true); }}
                       className="w-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-white/80 pl-11 pr-10 py-4 rounded-2xl text-sm focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 transition-all font-semibold text-slate-900 dark:text-slate-50 shadow-sm hover:bg-white relative z-10 placeholder:text-slate-500 dark:text-cyan-100/50"
                    />
                    {searchQuery && (
                        <button onClick={() => { setSearchQuery(''); setShowResults(false); }} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 dark:text-cyan-100/50 hover:text-slate-600 dark:text-slate-300 focus:outline-none z-10">
                            <X className="w-4 h-4" />
                        </button>
                    )}
                    
                    <AnimatePresence>
                        {showResults && searchResults.length > 0 && (
                            <motion.div initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 10, scale: 0.98 }} className="absolute top-16 left-0 right-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl border border-white rounded-2xl shadow-[0_16px_40px_rgba(0,0,0,0.1)] overflow-hidden z-50 flex flex-col">
                                {searchResults.map((res, i) => (
                                    <Link to={res.link} key={i} className="flex items-center gap-3 px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-800/80 border-b border-slate-100 dark:border-slate-700/50 last:border-0 transition-colors">
                                        <span className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase min-w-[75px] text-center shadow-sm border ${res.type === 'Job' ? 'bg-blue-50/80 text-blue-700 border-blue-100' : 'bg-indigo-50/80 text-indigo-700 border-indigo-100'}`}>{res.type}</span>
                                        <span className="text-sm text-slate-900 dark:text-slate-50 font-semibold truncate">{res.text}</span>
                                    </Link>
                                ))}
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
                <div className="flex gap-3 isolate w-full sm:w-auto relative z-10">
                     
                    <Link to="/admin/jobs" className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-4 bg-indigo-600 hover:bg-indigo-500 dark:bg-cyan-600 dark:hover:bg-cyan-500 text-white font-semibold rounded-[20px] transition-all duration-300 shadow-[0_4px_20px_rgba(79,70,229,0.4)] dark:shadow-[0_4px_20px_rgba(6,182,212,0.4)] hover:shadow-[0_8px_30px_rgba(79,70,229,0.5)] dark:hover:shadow-[0_8px_30px_rgba(6,182,212,0.5)] hover:-translate-y-1 relative overflow-hidden group border border-indigo-500 dark:border-cyan-400 backdrop-blur-xl">
                        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                        <Plus className="w-5 h-5 relative z-10" />
                        <span className="relative z-10 text-sm">Create Job</span>
                    </Link>
                    <Link to="/admin/candidates" className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-4 bg-white/80 dark:bg-slate-800/80 hover:bg-white backdrop-blur-xl border border-white hover:border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-2xl transition-all shadow-sm hover:shadow-md hover:-translate-y-1">
                        <Briefcase className="w-5 h-5 text-slate-500 dark:text-cyan-100/60" />
                        <span className="text-sm">Publish Job</span>
                    </Link>
                </div>
            </div>
            </PremiumGlassCard>
        </motion.div>
    );
};

// 2. EXECUTIVE BRIEFING
const AICopilotBriefing = ({ apps, awaitingHR, interviews, offers, joined }: any) => {
    
    const insights = [];
    if (awaitingHR > 0) insights.push({ type: 'focus', title: "Today's Focus", text: `${awaitingHR} candidates need HR validation.` });
    if (interviews > 0) insights.push({ type: 'info', title: "Pipeline Health", text: `${interviews} interviews are scheduled today.` });
    if (offers > 0) insights.push({ type: 'alert', title: "Risk Alert", text: `${offers} offer(s) may need attention.` });
    if (joined > 0) insights.push({ type: 'success', title: "Priority Insight", text: `${joined} selected candidate(s) waiting for verification.` });
    
    const screeningCount = apps.filter((a: any) => a.stage === 'Screening in progress' || a.stage === 'Resume Validation Pending').length;
    if (screeningCount === 0 && apps.length > 0) insights.push({ type: 'success', title: "Priority Insight", text: "Resume screening queue is clear." });
    
    if (insights.length === 0) {
        return (
            <div className="w-full bg-white/60 dark:bg-slate-800/60 backdrop-blur-2xl rounded-3xl p-6 md:p-8 border border-white/60 shadow-[0_8px_32px_rgba(0,0,0,0.04)] relative overflow-hidden group">
                <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center shrink-0 border border-slate-100 dark:border-slate-700/50 shadow-sm transition-transform group-hover:scale-105">
                        <Sparkles className="w-6 h-6 text-indigo-400" />
                    </div>
                    <h2 className="text-xl font-heading font-semibold text-slate-900 dark:text-slate-50 tracking-tight">Executive Briefing</h2>
                </div>
                <PremiumEmptyState message="No formal briefing available yet. Insights will appear after recruitment activity begins." icon={Sparkles} />
            </div>
        );
    }

    return (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="w-full group">
        <PremiumGlassCard className="!p-6 md:!p-8" hoverLift={false}>
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-50/20 to-violet-50/20 pointer-events-none" />
            <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[60px] pointer-events-none transition-opacity duration-700 opacity-50 group-hover:opacity-100" />
            
            <div className="flex items-center gap-4 mb-8 relative z-10">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/20 border border-white/20">
                    <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div>
                     <h2 className="text-xl font-heading font-bold text-slate-900 dark:text-slate-50 tracking-tight leading-tight drop-shadow-sm">Executive Briefing</h2>
                     <p className="text-sm font-medium text-slate-500 dark:text-cyan-100/60">Intelligent priority summary for today's operations.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 relative z-10">
                {insights.slice(0, 4).map((insight, idx) => {
                    const styles = {
                        focus: 'from-amber-50/80 to-amber-100/50 border-amber-200/60 text-amber-900 dark:from-amber-950/40 dark:to-amber-900/40 dark:border-amber-700/50 dark:text-amber-200 shadow-[0_4px_12px_rgba(245,158,11,0.06)]',
                        info: 'from-blue-50/80 to-indigo-50/50 border-indigo-200/60 text-indigo-900 dark:from-blue-950/40 dark:to-indigo-900/40 dark:border-indigo-700/50 dark:text-indigo-200 shadow-[0_4px_12px_rgba(99,102,241,0.06)]',
                        alert: 'from-rose-50/80 to-rose-100/50 border-rose-200/60 text-rose-900 dark:from-rose-950/40 dark:to-rose-900/40 dark:border-rose-700/50 dark:text-rose-200 shadow-[0_4px_12px_rgba(244,63,94,0.06)]',
                        success: 'from-emerald-50/80 to-emerald-100/50 border-emerald-200/60 text-emerald-900 dark:from-emerald-950/40 dark:to-emerald-900/40 dark:border-emerald-700/50 dark:text-emerald-200 shadow-[0_4px_12px_rgba(16,185,129,0.06)]',
                    }[insight.type];

                    return (
                        <div key={idx} className={`bg-gradient-to-br ${styles} p-5 rounded-[20px] shadow-sm border transition-all duration-300 relative group/card cursor-default overflow-hidden hover:-translate-y-1 hover:shadow-md`}>
                            <div className="absolute inset-0 bg-white/40 dark:bg-slate-800/40 opacity-0 group-hover/card:opacity-100 transition-opacity duration-300" />
                            <p className="text-[10px] uppercase font-bold tracking-widest mb-2 opacity-70 relative z-10 flex items-center gap-1.5"><Sparkles className="w-3 h-3" /> {insight.title}</p>
                            <p className="text-sm font-semibold leading-relaxed relative z-10">{insight.text}</p>
                        </div>
                    );
                })}
            </div>
        </PremiumGlassCard>
        </motion.div>
    );
};

// 3. RECRUITMENT HEALTH SCORE
const RecruitmentHealthScore = ({ apps, jobs }: any) => {
    let score = 100;
    const reasons: string[] = [];
    
    const pendingHR = apps.filter((a: any) => ['Under HR review', 'Role Check Pending', 'HR Review Pending', 'HR/Management Review Required'].includes(a.stage)).length;
    if (pendingHR > 5) { score -= 15; reasons.push("High volume of pending HR validations."); }
    
    const pendingOffers = apps.filter((a: any) => ['Ready for Offer Generation'].includes(a.stage)).length;
    if (pendingOffers > 2) { score -= 10; reasons.push("Offers awaiting generation."); }
    
    const pendingAssessments = apps.filter((a: any) => a.stage === 'Assessment Submitted').length;
    if (pendingAssessments > 5) { score -= 10; reasons.push("Assessments pending review."); }

    let status = 'Excellent';
    let color = 'text-emerald-500';
    let bg = 'bg-emerald-50 border-emerald-200';
    let suggest = "Pipeline is flowing healthily.";

    if (score < 90) { status = 'Stable'; color = 'text-blue-500'; bg = 'bg-blue-50 border-blue-200'; suggest = "Slight delays detected."; }
    if (score < 80) { status = 'Needs Attention'; color = 'text-amber-500'; bg = 'bg-amber-50 border-amber-200'; suggest = "Address pending validations."; }
    if (score < 60) { status = 'Critical'; color = 'text-rose-500'; bg = 'bg-rose-50 border-rose-200'; suggest = "Immediate action needed on bottlenecks."; }

    if (apps.length === 0) {
        return (
            <PremiumGlassCard>
                <div className="flex items-center gap-2 mb-4">
                    <Heart className="w-5 h-5 text-indigo-500" />
                    <h2 className="text-lg font-heading font-semibold text-slate-900 dark:text-slate-50">Operational Health</h2>
                </div>
                <PremiumEmptyState message="Recruitment Health Score will appear when enough activity is available." icon={Heart} />
            </PremiumGlassCard>
        );
    }

    return (
        <PremiumGlassCard className="flex flex-col justify-between">
            <div className="flex items-center justify-between mb-6">
                 <div className="flex items-center gap-2">
                    <Heart className="w-5 h-5 text-indigo-500" />
                    <h2 className="text-lg font-heading font-bold text-slate-900 dark:text-slate-50 tracking-tight">Operational Health</h2>
                 </div>
                 <StatusBadge status={status} color={color} bg={bg} />
            </div>
            
            <div className="flex flex-col items-center justify-center py-6 relative">
                <div className="absolute inset-0 bg-gradient-to-t from-slate-50/50 to-transparent pointer-events-none rounded-full blur-3xl opacity-50" />
                <div className="relative flex items-center justify-center group">
                    <svg className="w-36 h-36 transform -rotate-90">
                        <circle cx="72" cy="72" r="64" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-100" />
                        <circle cx="72" cy="72" r="64" stroke="currentColor" strokeWidth="12" fill="transparent"
                                strokeDasharray={402} strokeDashoffset={402 - (score / 100) * 402}
                                className={`${color} drop-shadow-lg transition-all duration-1000 ease-out group-hover:opacity-80`} />
                    </svg>
                    <div className="absolute flex flex-col items-center justify-center">
                        <span className={`text-4xl font-heading font-bold text-slate-900 dark:text-slate-50 tracking-tighter ${color}`}>{score}</span>
                        <span className={`text-[10px] uppercase font-bold tracking-widest mt-0.5 ${color} opacity-80`}>Score</span>
                    </div>
                </div>
            </div>

            <div className="mt-6 bg-slate-50 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-5 border border-slate-100 dark:border-slate-700/50 shadow-sm relative overflow-hidden">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-indigo-400 to-indigo-600 rounded-l-2xl" />
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-cyan-100/50 mb-1.5 ml-2">Primary Driver</p>
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 leading-snug ml-2">{reasons[0] || "All systems operating normally."}</p>
                <p className="text-[11px] font-semibold text-slate-500 dark:text-cyan-100/60 mt-3 ml-2 flex items-center gap-1.5 bg-white w-fit px-2 py-1 rounded shadow-sm border border-slate-100 dark:border-slate-700/50"><Zap className="w-3.5 h-3.5 text-amber-500"/> {suggest}</p>
            </div>
        </PremiumGlassCard>
    );
};

// 4. INTELLIGENT KPI GRID
const IntelligentKPIGrid = (params: any) => {
    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
             <KPIStatCard title="Active Roles" value={params.activeJobs} icon={Briefcase} color="indigo" path="/admin/jobs" />
             <KPIStatCard title="Total Applications" value={params.totalApps} icon={Users} color="blue" path="/admin/candidates" />
             <KPIStatCard title="New Candidates" value={params.newApplications} icon={Sparkles} color="emerald" path="/admin/candidates" />
             <KPIStatCard title="HR Review Required" value={params.awaitingHRValidation} icon={Clock} color="amber" path="/admin/candidates" />
             
             <KPIStatCard title="Shortlisted" value={params.shortlisted} icon={Target} color="violet" path="/admin/candidates" />
             <KPIStatCard title="Interviews Scheduled" value={params.interviewsScheduled} icon={Calendar} color="blue" path="/admin/interviews" />
             <KPIStatCard title="Automated Reviews" value={params.aiInterviewsCompleted} icon={PlayCircle} color="indigo" path="/admin/ai-interviews" />
             
             <KPIStatCard title="Decisions Pending" value={params.fitnessScoresPending} icon={BarChart3} color="amber" path="/admin/decisions" />
             <KPIStatCard title="Offers Pending" value={params.offersAwaiting} icon={FileText} color="rose" path="/admin/offers" />
             <KPIStatCard title="Successful Hires" value={params.candidatesJoined} icon={CheckCircle2} color="emerald" path="/admin/verification" />
        </div>
    );
};

const KPIStatCard = ({ title, value, icon: Icon, color, path }: any) => {
     const colors = {
        indigo: 'text-white bg-gradient-to-br from-indigo-500 to-indigo-700 border-indigo-300/30 shadow-[0_0_15px_rgba(99,102,241,0.3)]',
        blue: 'text-white bg-gradient-to-br from-blue-500 to-cyan-600 border-blue-300/30 shadow-[0_0_15px_rgba(59,130,246,0.3)]',
        emerald: 'text-white bg-gradient-to-br from-emerald-400 to-teal-600 border-emerald-300/30 shadow-[0_0_15px_rgba(16,185,129,0.3)]',
        amber: 'text-white bg-gradient-to-br from-amber-400 to-orange-500 border-amber-300/30 shadow-[0_0_15px_rgba(245,158,11,0.3)]',
        violet: 'text-white bg-gradient-to-br from-violet-500 to-fuchsia-600 border-violet-300/30 shadow-[0_0_15px_rgba(139,92,246,0.3)]',
        rose: 'text-white bg-gradient-to-br from-rose-400 to-red-600 border-rose-300/30 shadow-[0_0_15px_rgba(244,63,94,0.3)]',
     }[color as string] || 'text-white bg-gradient-to-br from-slate-500 to-slate-700 border-slate-300/30 shadow-[0_0_15px_rgba(100,116,139,0.3)]';

     return (
         <Link to={path} className="block group h-full">
            <PremiumGlassCard className="h-full !p-5" hoverLift={false}>
                <div className="flex flex-col h-full justify-between">
                <div className="flex justify-between items-start mb-4">
                    <div className={`w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0 border shadow-sm group-hover/kpi:scale-110 shadow-md group-hover/kpi:shadow-lg transition-all duration-300 ease-out ${colors}`}>
                        <Icon className="w-5 h-5" />
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover/kpi:text-indigo-500 group-hover/kpi:translate-x-1.5 transition-all duration-500 ease-out" />
                </div>
                <div>
                    <p className="text-3xl font-heading font-bold text-slate-900 dark:text-slate-50 tracking-tight group-hover/kpi:text-indigo-950 transition-colors duration-500">{value}</p>
                    <p className="text-[11px] font-bold text-slate-500 dark:text-cyan-100/60 uppercase tracking-wider mt-1.5 line-clamp-2 md:line-clamp-1">{title}</p>
                </div>
                </div>
            </PremiumGlassCard>
         </Link>
     );
};

// 5. PIPELINE EFFICIENCY
const AIBottleneckDetector = ({ apps }: any) => {
    const bottlenecks = [];
    
    const hrVal = apps.filter((a: any) => ['Under HR review', 'Role Check Pending', 'HR Review Pending', 'HR/Management Review Required'].includes(a.stage));
    if (hrVal.length >= 3) bottlenecks.push({ name: 'HR Review Overload', count: hrVal.length, severity: 'High', action: 'Review Candidates', path: '/admin/candidates' });
    
    const scores = apps.filter((a: any) => a.stage === 'Assessment Submitted');
    if (scores.length >= 3) bottlenecks.push({ name: 'Pending Assessments', count: scores.length, severity: 'Medium', action: 'Process Decisions', path: '/admin/decisions' });

    const offers = apps.filter((a: any) => a.stage === 'Offer Sent');
    if (offers.length >= 2) bottlenecks.push({ name: 'Unanswered Offers', count: offers.length, severity: 'Medium', action: 'Follow Up Offers', path: '/admin/offers' });

    return (
        <PremiumGlassCard className="h-full flex flex-col">
            <div className="mb-6 relative z-10">
                <div className="flex items-center gap-2 mb-1.5 opacity-80">
                    <Filter className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">Pipeline Analytics</span>
                </div>
                <h2 className="text-xl font-heading font-bold text-slate-900 dark:text-slate-50 tracking-tight drop-shadow-sm">Pipeline Efficiency</h2>
            </div>
            
            <div className="flex-1">
                {bottlenecks.length === 0 ? (
                    <PremiumEmptyState message="Your recruitment pipeline is clear. No operational bottlenecks detected." icon={CheckCircle2} />
                ) : (
                    <div className="space-y-4">
                        {bottlenecks.map((b, i) => (
                            <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 group hover:border-indigo-100 transition-colors">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center border border-slate-200 dark:border-slate-700 shadow-sm shrink-0">
                                        <AlertTriangle className={`w-5 h-5 ${b.severity === 'High' ? 'text-rose-500' : 'text-amber-500'}`} />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-50">{b.name}</h3>
                                        <p className="text-xs font-semibold text-slate-500 dark:text-cyan-100/60 mt-0.5">{b.count} candidates affected</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <PriorityBadge level={b.severity} />
                                    <Link to={b.path} className="px-3 py-1.5 bg-white border border-slate-200 dark:border-slate-700 text-xs font-bold text-indigo-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors shadow-sm">
                                        {b.action}
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </PremiumGlassCard>
    );
};

// 6. CANDIDATE PIPELINE RADAR
const CandidatePipelineRadar = ({ apps }: { apps: ApplicationContext[] }) => {
    const pipelineStages = [
        { label: 'Application', matcher: ['Application Submitted', 'Resume Validation Pending'] },
        { label: 'Auto Screen', matcher: ['Screening in progress', 'Assessment Assigned'] },
        { label: 'HR Val', matcher: ['Under HR review', 'Role Check Pending', 'HR Review Pending', 'HR/Management Review Required'] },
        { label: 'Shortlist', matcher: ['Shortlisted', 'Ready for Interview', 'Ready for Human Interview'] },
        { label: 'Interview', matcher: ['Interview Scheduled', 'Human Interview Scheduled'] },
        { label: 'Fitness', matcher: ['Assessment Submitted', 'Human Interview Completed'] },
        { label: 'Offer', matcher: ['Ready for Offer Generation', 'Offer Sent', 'Offer Declined / HR Review Required'] },
        { label: 'Pre-Join', matcher: ['Pre-Joining Pending'] },
        { label: 'Joined', matcher: ['Joined'] }
    ];

    return (
         <PremiumGlassCard className="overflow-x-auto custom-scrollbar">
             <div className="flex items-center justify-between mb-8 min-w-[800px]">
                 <div className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-indigo-500" />
                    <h2 className="text-lg font-heading font-bold text-slate-900 dark:text-slate-50 tracking-tight">Candidate Pipeline Radar</h2>
                 </div>
             </div>
             
             {apps.length === 0 ? (
                 <PremiumEmptyState message="No candidates are currently active in the pipeline." icon={Target} />
             ) : (
                <div className="flex items-center justify-between relative mt-4 px-4 sm:px-8 min-w-[800px] pb-4">
                    <div className="absolute top-6 left-12 right-12 h-1 bg-slate-200 dark:bg-slate-700/50 -translate-y-1/2 z-0 rounded-full overflow-hidden">
                        <div className="absolute inset-y-0 left-0 w-full bg-gradient-to-r from-transparent via-indigo-400/30 to-transparent animate-[shimmer_2s_infinite]" />
                    </div>
                    
                    {pipelineStages.map((p, i) => {
                        const count = apps.filter(a => p.matcher.includes(a.stage) || (a.internalStage && p.matcher.includes(a.internalStage))).length;
                        const hasData = count > 0;
                        return (
                            <Link to="/admin/candidates" key={i} className="relative z-10 flex flex-col items-center group cursor-pointer w-20">
                                <div className="absolute -top-12 opacity-0 group-hover:opacity-100 transition-all duration-300 transform group-hover:-translate-y-1 z-20">
                                    <span className="bg-indigo-900 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg whitespace-nowrap shadow-[0_8px_16px_rgba(49,46,129,0.2)]">
                                        View {count} {count === 1 ? 'Candidate' : 'Candidates'}
                                    </span>
                                    <div className="w-2 h-2 bg-indigo-900 rotate-45 mx-auto -mt-1" />
                                </div>
                                <div className={`w-12 h-12 rounded-[14px] flex items-center justify-center font-heading font-bold text-slate-900 dark:text-slate-50 text-lg shadow-sm border-2 transition-all duration-300 group-hover:-translate-y-1 relative ${hasData ? 'bg-white border-indigo-500 text-indigo-600 shadow-[0_0_15px_rgba(99,102,241,0.2)] group-hover:shadow-[0_0_20px_rgba(99,102,241,0.4)]' : 'bg-slate-50 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-cyan-100/50'}`}>
                                    {hasData && <div className="absolute inset-0 bg-indigo-500/10 rounded-[12px] blur-md pointer-events-none" />}
                                    <span className="relative z-10">{count}</span>
                                </div>
                                <p className={`mt-4 text-[10px] font-bold uppercase tracking-wider text-center transition-colors ${hasData ? 'text-indigo-900' : 'text-slate-500 dark:text-cyan-100/50 group-hover:text-slate-600 dark:text-slate-300'}`}>
                                    {p.label}
                                </p>
                            </Link>
                        );
                    })}
                </div>
             )}
         </PremiumGlassCard>
    );
};

// 7. PRIORITY ACTIONS
const AIActionQueue = ({ awaitingHR, pendingScores, pendingOffers }: any) => {
    const actions = [];
    if (awaitingHR > 0) actions.push({ title: "Review preliminary reports", desc: `${awaitingHR} candidates need validation.`, priority: 'High', path: '/admin/candidates' });
    if (pendingScores > 0) actions.push({ title: "Approve fitness scores", desc: `${pendingScores} assessments are pending.`, priority: 'High', path: '/admin/decisions' });
    if (pendingOffers > 0) actions.push({ title: "Approve compensation", desc: `${pendingOffers} offers pending.`, priority: 'Medium', path: '/admin/offers' });

    return (
        <PremiumGlassCard className="h-full flex flex-col">
             <div className="mb-6 relative z-10">
                <div className="flex items-center gap-2 mb-1.5 opacity-80">
                    <ListOrdered className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">Operations</span>
                </div>
                <h2 className="text-xl font-heading font-bold text-slate-900 dark:text-slate-50 tracking-tight drop-shadow-sm">Priority Actions</h2>
            </div>
             <div className="flex-1">
                 {actions.length === 0 ? (
                     <PremiumEmptyState message="All clear! No pending actions require your attention." icon={CheckCircle2} />
                 ) : (
                     <div className="space-y-3">
                         {actions.map((act, i) => (
                             <Link to={act.path} key={i} className="block p-4 rounded-2xl border border-slate-100 dark:border-slate-700/50 bg-white/40 dark:bg-slate-800/40 hover:bg-white/80 dark:bg-slate-800/80 shadow-sm hover:shadow-md transition-all duration-300 group relative overflow-hidden backdrop-blur-sm">
                                 <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-indigo-500 to-violet-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300 shadow-[0_0_8px_rgba(99,102,241,0.5)]" />
                                 <div className="flex justify-between items-start mb-2 relative z-10">
                                     <h3 className="font-bold text-sm text-slate-900 dark:text-slate-50 group-hover:text-indigo-700 transition-colors pr-2 drop-shadow-sm">{act.title}</h3>
                                     <PriorityBadge level={act.priority} />
                                 </div>
                                 <p className="text-[13px] font-medium text-slate-500 dark:text-cyan-100/60 leading-relaxed relative z-10">{act.desc}</p>
                             </Link>
                         ))}
                     </div>
                 )}
             </div>
         </PremiumGlassCard>
    );
};

// 8. TODAY'S MISSION CONTROL
const TodayMissionControl = ({ apps, interviews }: any) => {
    const hasItems = interviews > 0; 
    return (
        <PremiumGlassCard className="h-full flex flex-col">
             <div className="mb-6 relative z-10">
                <div className="flex items-center gap-2 mb-1.5 opacity-80">
                    <Calendar className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">Operations</span>
                </div>
                <h2 className="text-xl font-heading font-bold text-slate-900 dark:text-slate-50 tracking-tight drop-shadow-sm">Strategy Overview</h2>
            </div>
             <div className="flex-1">
                 {hasItems ? (
                     <div className="space-y-3 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
                         {interviews > 0 && (
                             <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active mt-2">
                                 <div className="flex items-center justify-center w-12 h-12 rounded-full border-[3px] border-white bg-indigo-50 text-indigo-600 shadow-sm shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                                     <Clock className="w-5 h-5" />
                                 </div>
                                 <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] p-5 rounded-2xl border border-slate-100 dark:border-slate-700/50 bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm shadow-sm group-hover:shadow group-hover:bg-white transition-all duration-300">
                                     <div className="flex items-center justify-between space-x-2 mb-2">
                                         <div className="font-bold text-slate-900 dark:text-slate-50 text-sm">Interviews Scheduled</div>
                                     </div>
                                     <div className="text-xs font-bold text-indigo-600 bg-indigo-50/50 border border-indigo-100/50 px-2 py-1 rounded w-fit">{interviews} sessions today</div>
                                 </div>
                             </div>
                         )}
                     </div>
                 ) : (
                     <PremiumEmptyState message="Nothing urgent today. Your recruitment workspace is clear." icon={CheckCircle2} />
                 )}
             </div>
        </PremiumGlassCard>
    );
};

// 9. AI-HUMAN GOVERNANCE PANEL
const GovernancePanel = () => {
    return (
        <PremiumGlassCard className="h-full flex flex-col justify-between">
            <div className="mb-6 relative z-10">
                <div className="flex items-center gap-2 mb-1.5 opacity-80">
                    <ShieldCheck className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">Governance</span>
                </div>
                <h2 className="text-xl font-heading font-bold text-slate-900 dark:text-slate-50 tracking-tight drop-shadow-sm">Evaluation Protocol</h2>
            </div>
            
            <div className="grid grid-cols-2 gap-3 mb-5 relative z-10 w-full flex-1">
                <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100/50 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow group cursor-default">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-emerald-600 mb-2">System Reports</p>
                    <p className="text-3xl font-heading font-bold text-slate-900 dark:text-slate-50 text-emerald-900 drop-shadow-sm group-hover:scale-105 transition-transform origin-left">0</p>
                </div>
                <div className="bg-amber-50/50 p-4 rounded-2xl border border-amber-100/50 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow group cursor-default">
                    <p className="text-[10px] uppercase font-bold tracking-wider text-amber-600 mb-2">Manual Reviews</p>
                    <p className="text-3xl font-heading font-bold text-slate-900 dark:text-slate-50 text-amber-900 drop-shadow-sm group-hover:scale-105 transition-transform origin-left">0</p>
                </div>
            </div>
            
            <div className="mt-auto bg-slate-50 dark:bg-slate-800/80 p-5 rounded-2xl border border-slate-100 dark:border-slate-700/50 relative z-10 shadow-sm">
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-indigo-400 to-indigo-600 rounded-l-2xl" />
                <p className="text-[11px] font-medium leading-relaxed text-slate-500 dark:text-cyan-100/60 ml-1">
                    <span className="font-bold text-slate-900 dark:text-slate-50 block mb-1">Policy Protocol Active</span> 
                    The platform supports evaluation securely. Final hiring decisions remain fully with ThinkerPlace HR.
                </p>
            </div>
        </PremiumGlassCard>
    );
};

// 10. LIVE ACTIVITY STREAM
const ActivityStream = ({ apps, jobs }: { apps: ApplicationContext[], jobs: Job[] }) => {
    const feed = apps.slice(-5).reverse().map(a => {
        const profile = api.getCandidateProfile(a.userId);
        const name = profile ? profile.fullName : 'Candidate';
        const job = jobs.find(j => j.id === a.jobId);
        return {
            id: a.id, name, action: a.stage,
            time: new Date(a.timeline?.[a.timeline.length-1]?.timestamp || a.createdAt).toLocaleDateString(),
            role: job ? job.title : "Role Application"
        };
    });

    return (
        <PremiumGlassCard>
             <div className="mb-6 relative z-10">
                <div className="flex items-center gap-2 mb-1.5 opacity-80">
                    <Activity className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">Insights</span>
                </div>
                <h2 className="text-xl font-heading font-bold text-slate-900 dark:text-slate-50 tracking-tight drop-shadow-sm">Live Activity Stream</h2>
            </div>
             {feed.length === 0 ? (
                 <PremiumEmptyState message="No recent recruitment activity yet." icon={ListOrdered} />
             ) : (
                 <div className="space-y-5">
                     {feed.map((item, i) => (
                         <div key={i} className="flex gap-4 relative group">
                             {i !== feed.length - 1 && <div className="absolute left-5 top-12 bottom-[-20px] w-[2px] bg-indigo-50/50" />}
                             <div className="w-11 h-11 rounded-[16px] bg-slate-50 dark:bg-slate-800 shadow-sm border border-slate-100 dark:border-slate-700/50 text-slate-500 dark:text-cyan-100/50 flex items-center justify-center shrink-0 z-10 group-hover:bg-indigo-50 group-hover:text-indigo-500 group-hover:border-indigo-200 transition-all duration-300">
                                 <div className="w-2.5 h-2.5 rounded-full bg-current group-hover:scale-110 transition-transform" />
                             </div>
                             <div className="pt-2 pb-1 flex-1">
                                 <p className="text-sm font-medium text-slate-700 dark:text-slate-300 leading-snug">
                                     <span className="font-bold text-slate-900 dark:text-slate-50 drop-shadow-sm">{item.name}</span> status updated to <span className="text-indigo-600 font-semibold bg-indigo-50/50 px-1 py-0.5 rounded">{item.action}</span>
                                 </p>
                                 <div className="flex items-center gap-2 mt-2">
                                     <span className="text-[10px] font-bold text-slate-500 dark:text-cyan-100/50 uppercase tracking-widest bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700/50 px-2 py-0.5 rounded-md shadow-sm">{item.role}</span>
                                     <span className="text-[10px] font-semibold text-slate-500 dark:text-cyan-100/50 uppercase tracking-wider">{item.time}</span>
                                 </div>
                             </div>
                         </div>
                     ))}
                 </div>
             )}
        </PremiumGlassCard>
    );
};

// 11. SOURCE INTELLIGENCE PANEL
const SourceIntelligencePanel = ({ apps }: { apps: ApplicationContext[] }) => {
    const sources: Record<string, number> = {};
    apps.forEach(a => { if (a.source) sources[a.source] = (sources[a.source] || 0) + 1; });
    const hasSources = Object.keys(sources).length > 0;

    return (
        <PremiumGlassCard className="h-full flex flex-col">
            <div className="mb-6 relative z-10">
                <div className="flex items-center gap-2 mb-1.5 opacity-80">
                    <PieChart className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">Pipeline Analytics</span>
                </div>
                <h2 className="text-xl font-heading font-bold text-slate-900 dark:text-slate-50 tracking-tight drop-shadow-sm">Source Intelligence</h2>
            </div>
            <div className="flex-1">
                {!hasSources ? (
                    <PremiumEmptyState message="Source intelligence will appear after candidates apply." icon={PieChart} />
                ) : (
                    <div className="space-y-3">
                    {Object.entries(sources).slice(0,4).map(([source, count], i) => (
                        <div key={i} className="flex justify-between items-center text-sm p-4 bg-white/40 dark:bg-slate-800/40 backdrop-blur-sm rounded-[14px] border border-slate-200 dark:border-slate-700/50 shadow-sm hover:shadow-md hover:bg-white/60 dark:bg-slate-800/60 transition-all duration-300 group">
                            <span className="font-bold text-slate-700 dark:text-slate-300 group-hover:text-indigo-700 transition-colors">{source}</span>
                            <span className="bg-white text-indigo-700 px-3 py-1 rounded-lg text-xs font-bold shadow-sm border border-slate-100 dark:border-slate-700/50">{count}</span>
                        </div>
                    ))}
                </div>
            )}
            </div>
        </PremiumGlassCard>
    );
};

// 12. SMART FUNNEL
const SmartFunnel = ({ apps }: { apps: ApplicationContext[] }) => {
    const total = apps.length;
    const stages = [
        { label: 'Applications', count: total },
        { label: 'Screened', count: apps.filter(a => ['Shortlisted', 'Interview Scheduled', 'Ready for Offer Generation', 'Joined'].some(s => a.stage.includes(s) || a.stage === 'Joined')).length },
        { label: 'Selected', count: apps.filter(a => ['Ready for Offer Generation', 'Offer Sent', 'Joined'].some(s => a.stage.includes(s) || a.stage === 'Joined')).length },
        { label: 'Joined', count: apps.filter(a => a.stage === 'Joined').length },
    ];

    return (
        <PremiumGlassCard className="h-full flex flex-col">
             <div className="mb-6 relative z-10">
                <div className="flex items-center gap-2 mb-1.5 opacity-80">
                    <BarChart3 className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">Pipeline Analytics</span>
                </div>
                <h2 className="text-xl font-heading font-bold text-slate-900 dark:text-slate-50 tracking-tight drop-shadow-sm">Smart Funnel</h2>
            </div>
             <div className="flex-1">
                 {total === 0 ? (
                     <PremiumEmptyState message="No applications to display in funnel." icon={BarChart3} />
                 ) : (
                     <div className="space-y-6">
                     {stages.map((s, i) => {
                         const pct = total > 0 ? Math.round((s.count / total) * 100) : 0;
                         return (
                             <div key={i} className="relative group">
                                 <div className="flex justify-between items-end mb-2 px-1">
                                     <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-cyan-100/60 group-hover:text-indigo-700 transition-colors relative z-10">{s.label}</span>
                                     <span className="text-sm font-bold text-slate-900 dark:text-slate-50">{s.count} <span className="text-indigo-500 font-semibold ml-1 bg-indigo-50 px-1.5 py-0.5 rounded">{pct}%</span></span>
                                 </div>
                                 <div className="h-3.5 bg-slate-100 dark:bg-slate-800/80 rounded-full overflow-hidden shadow-inner border border-slate-200 dark:border-slate-700/50 relative">
                                     <div className="absolute inset-y-0 left-0 bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(99,102,241,0.5)] group-hover:brightness-110" style={{ width: `${pct}%` }} />
                                 </div>
                             </div>
                         );
                     })}
                 </div>
             )}
             </div>
         </PremiumGlassCard>
    );
};

// 13. PREDICTIVE RISK PANEL
const PredictiveRiskPanel = ({ apps }: any) => {
    const risks = [];
    const inactiveApps = apps.filter((a: any) => new Date().getTime() - new Date(a.timeline?.[a.timeline.length-1]?.timestamp || a.createdAt).getTime() > 10 * 24 * 60 * 60 * 1000);
    if (inactiveApps.length > 0) {
        risks.push({ title: "Candidate Drop-off Risk", count: inactiveApps.length, severity: "High", action: "Pipeline inactive for >10 days" });
    }

    return (
        <PremiumGlassCard>
             <div className="mb-6 relative z-10">
                <div className="flex items-center gap-2 mb-1.5 opacity-80">
                    <Flag className="w-3.5 h-3.5 text-indigo-500 dark:text-cyan-400" />
                    <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600 dark:text-cyan-400">Governance</span>
                </div>
                <h2 className="text-xl font-heading font-bold text-slate-900 dark:text-slate-50 tracking-tight drop-shadow-sm">Predictive Risk Panel</h2>
            </div>
             <div className="flex-1">
                 {risks.length === 0 ? (
                     <PremiumEmptyState message="No active recruitment risks detected. Pipeline operating smoothly." icon={Flag} />
                 ) : (
                     <div className="space-y-3">
                         {risks.map((r, i) => (
                             <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 backdrop-blur-sm border border-rose-100 hover:border-rose-200 transition-colors shadow-sm group">
                                 <div className="flex items-center gap-4">
                                     <div className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur-sm border border-white/30 flex items-center justify-center border border-rose-100 shadow-sm group-hover:scale-105 transition-transform">
                                         <AlertTriangle className="w-5 h-5 text-rose-500" />
                                     </div>
                                     <div>
                                         <h3 className="text-sm font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">{r.title} <span className="flex h-2 w-2 relative"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span></span></h3>
                                         <p className="text-xs font-semibold text-slate-500 dark:text-cyan-100/60 mt-0.5">{r.count} candidates affected</p>
                                     </div>
                                 </div>
                                 <div className="text-right">
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-rose-600 mb-1">{r.severity} Risk</p>
                                    <p className="text-xs font-semibold text-slate-500 dark:text-cyan-100/60 bg-white px-2 py-1 rounded shadow-sm border border-slate-100 dark:border-slate-700/50">{r.action}</p>
                                 </div>
                             </div>
                         ))}
                     </div>
                 )}
             </div>
         </PremiumGlassCard>
    );
};


// 15. ADVANCED EMPTY STATES & PREMIUM COMPONENTS
const GlassCard = ({ children, className = "" }: any) => (
    <div className={`bg-white/70 dark:bg-slate-900/40 backdrop-blur-xl rounded-[24px] border border-slate-200 dark:border-slate-700/50 dark:border-cyan-500/20 p-6 md:p-8 shadow-lg dark:shadow-[0_8px_32px_rgba(6,182,212,0.04)] relative overflow-hidden transition-all duration-500 ease-out hover:-translate-y-1 hover:shadow-xl dark:hover:border-cyan-500/40 dark:hover:shadow-[0_8px_30px_rgba(6,182,212,0.1)] group ${className}`}>
        <div className="absolute inset-0 bg-gradient-to-br from-white/60 via-transparent to-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
        <div className="absolute -top-32 -right-32 w-64 h-64 bg-indigo-500/5 rounded-full blur-[60px] pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity duration-500 mix-blend-multiply" />
        <div className="relative z-10 w-full h-full flex flex-col">
            {children}
        </div>
    </div>
);

const PremiumEmptyState = ({ message, icon: Icon }: any) => (
    <div className="flex flex-col items-center justify-center p-10 text-center bg-white/40 dark:bg-slate-900/40 backdrop-blur-md rounded-[24px] border border-slate-200 dark:border-slate-700/50 dark:border-slate-800 border-dashed transition-all duration-300 hover:bg-white/60 dark:hover:bg-slate-800/60 hover:shadow-sm hover:border-slate-300/50 dark:hover:border-cyan-500/30 group">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-b from-white to-slate-50 dark:from-slate-800 dark:to-slate-900 shadow-sm dark:shadow-[0_4px_20px_rgba(6,182,212,0.1)] border border-slate-100 dark:border-slate-700/50 dark:border-slate-700 flex items-center justify-center mb-5 group-hover:-translate-y-1 transition-transform duration-300 group-hover:shadow-md relative overflow-hidden">
            <div className="absolute inset-0 bg-indigo-500/5 dark:bg-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            <Icon className="w-7 h-7 text-slate-300 dark:text-slate-500 group-hover:text-indigo-500 dark:group-hover:text-cyan-400 transition-colors relative z-10" />
        </div>
        <p className="text-[13px] font-semibold text-slate-500 dark:text-cyan-100/60 leading-relaxed max-w-[260px] tracking-tight">{message}</p>
    </div>
);

const PriorityBadge = ({ level }: { level: string }) => {
    const colors = {
        High: 'bg-rose-50 text-rose-700 border-rose-200 shadow-[0_2px_4px_rgba(244,63,94,0.1)]',
        Medium: 'bg-amber-50 text-amber-700 border-amber-200 shadow-[0_2px_4px_rgba(245,158,11,0.1)]',
        Low: 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-[0_2px_4px_rgba(99,102,241,0.1)]'
    }[level] || 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 shadow-sm';

    return <span className={`px-2.5 py-1 rounded-[10px] text-[10px] font-bold uppercase tracking-widest border transition-colors ${colors}`}>{level}</span>;
};

const StatusBadge = ({ status, color, bg }: { status: string, color: string, bg: string }) => {
    return <span className={`px-3 py-1.5 rounded-[12px] text-xs font-bold uppercase tracking-wider border shadow-sm transition-all ${bg} ${color}`}>{status}</span>;
};

const DashboardSkeleton = () => (
    <div className="max-w-[1400px] mx-auto space-y-8 p-8 animate-pulse">
        <div className="h-64 bg-slate-200 dark:bg-slate-700 rounded-3xl w-full" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="h-40 bg-slate-200 dark:bg-slate-700 rounded-3xl" />
            <div className="h-40 bg-slate-200 dark:bg-slate-700 rounded-3xl" />
            <div className="h-40 bg-slate-200 dark:bg-slate-700 rounded-3xl" />
            <div className="h-40 bg-slate-200 dark:bg-slate-700 rounded-3xl" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 h-96 bg-slate-200 dark:bg-slate-700 rounded-3xl" />
            <div className="h-96 bg-slate-200 dark:bg-slate-700 rounded-3xl" />
        </div>
    </div>
);
