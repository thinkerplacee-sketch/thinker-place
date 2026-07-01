import React, { useState, useEffect, useMemo } from 'react';
import { api, ApplicationContext, Job, ApplicationStage, CandidateProfile } from '../../../lib/db';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BrainCircuit, Search, Bell, Plus, FileText, CheckCircle2, User, Users, Moon, Sun,
  BarChart3, Activity, Clock, ShieldCheck, Mail, Briefcase, Zap, Calendar, Target, ListOrdered, UserPlus,
  PlayCircle, AlertCircle, AlertTriangle, ChevronRight, TrendingUp, X, Heart, PieChart, Sparkles, Filter, Settings, FileSearch, Flag, Radar, ScanSearch, ScanText, Bot, UserCheck, ClipboardCheck, BadgeCheck, CircleAlert, ShieldAlert, Layers, GitCompare, Workflow
} from 'lucide-react';

const PremiumGlassCard = ({ children, className = "", hoverLift = true, onClick }: any) => (
    <div onClick={onClick} className={`bg-white/70 dark:bg-slate-900/60 backdrop-blur-[22px] rounded-[24px] border border-slate-200/50 dark:border-sky-300/20 shadow-lg dark:shadow-[0_24px_80px_rgba(0,0,0,0.45),0_0_40px_rgba(59,130,246,0.12)] p-6 md:p-8 relative overflow-hidden transition-all duration-500 ease-out ${hoverLift ? 'hover:-translate-y-1.5 hover:shadow-xl dark:hover:border-sky-300/40 dark:hover:shadow-[0_24px_80px_rgba(0,0,0,0.6),0_0_50px_rgba(59,130,246,0.25)]' : ''} text-left group ${onClick ? 'cursor-pointer' : ''} ${className}`}>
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

export const AdminScreeningPage = () => {
    const [apps, setApps] = useState<ApplicationContext[]>([]);
    const [jobs, setJobs] = useState<Record<string, Job>>({});
    const [profiles, setProfiles] = useState<Record<string, CandidateProfile>>({});
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedApp, setSelectedApp] = useState<ApplicationContext | null>(null);

    const loadData = () => {
        setLoading(true);
        const allApps = api.getAllApplications();
        const allJobsArr = api.getJobs();
        const allJobs: Record<string, Job> = {};
        allJobsArr.forEach(j => allJobs[j.id] = j);
        
        const allProfiles: Record<string, CandidateProfile> = {};
        allApps.forEach(a => {
            const p = api.getCandidateProfile(a.userId);
            if (p) allProfiles[a.userId] = p;
        });

        setApps(allApps);
        setJobs(allJobs);
        setProfiles(allProfiles);
        setTimeout(() => setLoading(false), 500);
    };

    useEffect(() => {
        loadData();
    }, []);

    // Derived logic
    const queueApps = useMemo(() => {
      let filtered = apps.filter(a => ['Application Submitted', 'Resume Validation Pending', 'Screening in progress', 'Under HR review'].some(s => a.stage === s));
      if (searchQuery) {
        const lowerQ = searchQuery.toLowerCase();
        filtered = filtered.filter(a => {
            const profile = profiles[a.userId];
            const job = jobs[a.jobId];
            return profile?.fullName?.toLowerCase().includes(lowerQ) || job?.title?.toLowerCase().includes(lowerQ) || a.stage.toLowerCase().includes(lowerQ);
        });
      }
      return filtered;
    }, [apps, jobs, profiles, searchQuery]);

    const awaitingScreening = apps.filter(a => ['Application Submitted', 'Resume Validation Pending'].includes(a.stage)).length;
    const completedScreenings = apps.filter(a => a.stage === 'Under HR review').length;
    const pendingHR = apps.filter(a => ['Under HR review'].includes(a.stage)).length;
    
    // For demo/UI logic: low confidence usually means missing report or certain scores
    const manualReviewRequired = apps.filter(a => a.hrValidationStatus === 'Pending' && a.stage === 'Under HR review').length;
    const lowConfidenceCases = apps.filter(a => a.screeningReport?.totalScore && a.screeningReport?.totalScore < 50).length;
    const shortlistReady = apps.filter(a => a.screeningReport?.totalScore && a.screeningReport?.totalScore >= 80 && a.hrValidationStatus === 'Pending').length;

    const handleAction = (action: 'Validate' | 'Hold' | 'Reject' | 'ManualReview') => {
        if (!selectedApp) return;

        let notes = "";
        let newStage = selectedApp.stage;

        if (action === 'Validate') {
            notes = "HR validation approved.";
            newStage = "Assessment Assigned";
        } else if (action === 'Hold') {
            notes = "Candidate placed on hold.";
        } else if (action === 'Reject') {
            notes = "Candidate rejected.";
            newStage = "Offer Declined / HR Review Required"; // Or some closed state
        } else if (action === 'ManualReview') {
            notes = "Marked for standard manual review.";
        }

        api.createAuditLog({
            actor: 'Admin', actorRole: 'Admin', action: 'HR Validation Completed',
            recordType: 'Application', recordId: selectedApp.id, applicationId: selectedApp.id, previousStatus: selectedApp.stage, newStatus: newStage
        });

        const updates: Partial<ApplicationContext> = { stage: newStage as ApplicationStage };
        if (action === 'Validate') updates.hrValidationStatus = 'Approved';
        if (action === 'Reject') updates.hrValidationStatus = 'Rejected';
        
        api.updateApplication(selectedApp.id, updates);
        loadData();
        setSelectedApp(null);
    };

    if (loading) {
        return (
            <div className="flex-1 min-h-screen flex items-center justify-center p-8 bg-slate-50 dark:bg-[#030712]">
              <div className="w-12 h-12 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xl flex items-center justify-center animate-pulse">
                <div className="w-6 h-6 border-2 border-indigo-600 dark:border-indigo-400 border-t-transparent rounded-full animate-spin" />
              </div>
            </div>
        );
    }

    return (
        <div className={`admin-screening-page group/admin w-full min-h-screen`}>
            {/* Same Admin Overview background */}
            <div className="fixed inset-0 pointer-events-none z-0 dark:bg-[#030712] bg-[#f8fafc] transition-colors duration-700">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/80 dark:opacity-0 transition-opacity duration-700" />
                <div className="absolute inset-0 opacity-100 dark:opacity-0 pointer-events-none bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
                <div className="absolute inset-0 bg-gradient-to-br from-[#030712] via-[#0f172a] to-[#1e1b4b] opacity-0 dark:opacity-100 transition-opacity duration-700" />
                <div className="absolute inset-0 opacity-0 dark:opacity-100 pointer-events-none bg-[linear-gradient(to_right,#0ef_1px,transparent_1px),linear-gradient(to_bottom,#0ef_1px,transparent_1px)] bg-[size:32px_32px] opacity-[0.03]" />
                {/* Orbs */}
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-200/40 dark:bg-indigo-600/10 blur-[140px] mix-blend-multiply dark:mix-blend-screen transition-colors duration-700 animate-[pulse_12s_ease-in-out_infinite]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-violet-200/40 dark:bg-cyan-600/10 blur-[120px] mix-blend-multiply dark:mix-blend-screen transition-colors duration-700 animate-[pulse_15s_ease-in-out_infinite_2s]" />
            </div>

            <div className="max-w-[1400px] mx-auto space-y-8 relative z-10 pb-16 px-4 sm:px-6 lg:px-8 mt-6">
                
                {/* 1. Header */}
                <PremiumGlassCard className="!p-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-center gap-5">
                             <PremiumIcon icon={ScanSearch} />
                             <div>
                                 <div className="flex items-center gap-2 mb-1">
                                     <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">THINK • CREATE • IMPLEMENT</span>
                                 </div>
                                 <h1 className="text-3xl md:text-4xl font-heading font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 dark:from-white dark:via-indigo-100 dark:to-white tracking-tight">AI Screening Command Center</h1>
                                 <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">Analyse, review and validate candidate screening outcomes with AI-assisted precision.</p>
                             </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0 flex-wrap">
                             <button onClick={loadData} className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-bold rounded-xl transition-colors flex items-center gap-2 shadow-sm">
                                 <Activity className="w-4 h-4" /> Refresh Queue
                             </button>
                             <button className="px-4 py-2.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-500/10 dark:hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-sm font-bold rounded-xl transition-colors flex items-center gap-2 shadow-sm">
                                 <Sparkles className="w-4 h-4" /> AI Insights
                             </button>
                             <Link to="/admin/analytics" className="px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-bold rounded-xl transition-colors flex items-center gap-2 shadow-sm">
                                 <PieChart className="w-4 h-4" /> Screening Analytics
                             </Link>
                        </div>
                    </div>
                </PremiumGlassCard>

                {/* 2. Health Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 xl:gap-6">
                    {[
                        { label: 'Awaiting Screening', value: awaitingScreening, icon: ScanText, tone: 'indigo' },
                        { label: 'Screenings Completed', value: completedScreenings, icon: BrainCircuit, tone: 'emerald' },
                        { label: 'Pending HR Validation', value: pendingHR, icon: ShieldCheck, tone: 'amber' },
                        { label: 'Manual Review Required', value: manualReviewRequired, icon: ClipboardCheck, tone: 'rose' },
                        { label: 'Low Confidence Cases', value: lowConfidenceCases, icon: ShieldAlert, tone: 'rose' },
                        { label: 'Shortlist Ready', value: shortlistReady, icon: Target, tone: 'cyan' },
                    ].map((stat, i) => {
                        const toneMap: Record<string, { bg: string; border: string; text: string }> = {
                            indigo: { bg: 'bg-indigo-100/50 dark:bg-indigo-500/10', border: 'border-indigo-200/50 dark:border-indigo-400/20', text: 'text-indigo-600 dark:text-indigo-400' },
                            amber: { bg: 'bg-amber-100/50 dark:bg-amber-500/10', border: 'border-amber-200/50 dark:border-amber-400/20', text: 'text-amber-600 dark:text-amber-400' },
                            rose: { bg: 'bg-rose-100/50 dark:bg-rose-500/10', border: 'border-rose-200/50 dark:border-rose-400/20', text: 'text-rose-600 dark:text-rose-400' },
                            emerald: { bg: 'bg-emerald-100/50 dark:bg-emerald-500/10', border: 'border-emerald-200/50 dark:border-emerald-400/20', text: 'text-emerald-600 dark:text-emerald-400' },
                            cyan: { bg: 'bg-cyan-100/50 dark:bg-cyan-500/10', border: 'border-cyan-200/50 dark:border-cyan-400/20', text: 'text-cyan-600 dark:text-cyan-400' }
                        };
                        const colors = toneMap[stat.tone] || toneMap.indigo;
                        return (
                        <PremiumGlassCard key={i} className="!p-4 group cursor-pointer" hoverLift={true}>
                            <div className="flex flex-col h-full justify-center">
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-[14px] border flex items-center justify-center shadow-sm shrink-0 group-hover:scale-110 transition-transform duration-300 ${colors.bg} ${colors.border}`}>
                                        <stat.icon className={`w-5 h-5 ${colors.text}`} />
                                    </div>
                                    <div className="min-w-0 flex-1 flex flex-col justify-center">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-cyan-100/60 leading-tight mb-1 break-words" title={stat.label}>{stat.label}</p>
                                        <p className="text-xl font-heading font-black text-slate-900 dark:text-slate-50 leading-none">{stat.value}</p>
                                    </div>
                                </div>
                            </div>
                        </PremiumGlassCard>
                    )})}
                </div>

                {/* 3. Search & Filter & Queue Area */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                     
                     <div className="lg:col-span-3 space-y-6">
                         
                         {/* Search Bar */}
                         <PremiumGlassCard className="!p-4">
                             <div className="flex items-center gap-3">
                                  <div className="relative flex-1">
                                      <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                                      <input 
                                         value={searchQuery}
                                         onChange={e => setSearchQuery(e.target.value)}
                                         placeholder="Search by candidate name, job title, email or status..."
                                         className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/50 rounded-[14px] pl-11 pr-4 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
                                      />
                                  </div>
                                  <button className="px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-[14px] text-slate-600 dark:text-slate-300 font-bold text-sm flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-sm transition-colors shrink-0">
                                      <Filter className="w-4 h-4" /> Filters
                                  </button>
                             </div>
                             <div className="flex items-center gap-2 mt-4 px-1">
                                  <span className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500">Quick Filters:</span>
                                  <button className="px-3 py-1 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold rounded border border-indigo-100 dark:border-indigo-800/50">Needs Action</button>
                                  <button className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-bold rounded border border-slate-200 dark:border-slate-700">Shortlist Ready</button>
                                  <button className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-bold rounded border border-slate-200 dark:border-slate-700">Low Confidence</button>
                             </div>
                         </PremiumGlassCard>

                         {/* Queue Section */}
                         <div className="space-y-4">
                              <div className="flex items-center justify-between px-2">
                                  <h2 className="text-lg font-heading font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                      <ListOrdered className="w-5 h-5 text-indigo-500" /> Screening Queue
                                  </h2>
                                  <span className="text-xs font-bold text-slate-500">{queueApps.length} candidates</span>
                              </div>

                              {queueApps.length === 0 ? (
                                  <PremiumGlassCard className="!p-12 text-center flex flex-col items-center justify-center">
                                      <div className="w-16 h-16 rounded-[20px] bg-indigo-50 dark:bg-indigo-900/20 text-indigo-500 border-2 border-indigo-100 dark:border-indigo-800/30 flex items-center justify-center mb-4">
                                          <CheckCircle2 className="w-8 h-8" />
                                      </div>
                                      <h3 className="text-xl font-heading font-black text-slate-900 dark:text-white mb-2">Screening Queue is Clear</h3>
                                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400 max-w-md">There are no candidates awaiting screening or HR validation in the current queue.</p>
                                  </PremiumGlassCard>
                              ) : (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                      {queueApps.map(app => {
                                          const profile = profiles[app.userId];
                                          const job = jobs[app.jobId];
                                          const isPendingHR = app.stage === 'Under HR review';
                                          const score = app.screeningReport?.totalScore;

                                          return (
                                              <PremiumGlassCard key={app.id} onClick={() => setSelectedApp(app)} hoverLift={true} className="!p-5 border border-slate-200 dark:border-slate-700/80 hover:border-indigo-300 dark:hover:border-indigo-500/50">
                                                  <div className="flex items-start justify-between mb-3">
                                                      <div className="flex items-center gap-3">
                                                          <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 font-bold flex items-center justify-center overflow-hidden border border-indigo-200 dark:border-indigo-800 shrink-0">
                                                               {profile?.fullName?.[0] || '?'}
                                                          </div>
                                                          <div>
                                                              <h4 className="font-bold text-slate-900 dark:text-white text-sm">{profile?.fullName}</h4>
                                                              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate max-w-[150px]">{job?.title}</p>
                                                          </div>
                                                      </div>
                                                      <div className="shrink-0 flex items-center flex-col gap-1">
                                                          <span className={`px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded ${isPendingHR ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}`}>
                                                              {isPendingHR ? 'Manual Review' : 'In Progress'}
                                                          </span>
                                                          {score !== undefined && (
                                                              <span className={`text-xs font-black ${score >= 80 ? 'text-emerald-600 dark:text-emerald-400' : score < 50 ? 'text-rose-600 dark:text-rose-400' : 'text-indigo-600 dark:text-indigo-400'}`}>
                                                                  {score}% Match
                                                              </span>
                                                          )}
                                                      </div>
                                                  </div>

                                                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80">
                                                      <div className="flex items-center justify-between">
                                                          <div className="flex flex-col gap-0.5">
                                                              {app.screeningReport?.experienceSummary ? (
                                                                  <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 line-clamp-1 flex items-center gap-1"><BrainCircuit className="w-3 h-3 text-indigo-400"/> {app.screeningReport.experienceSummary}</p>
                                                              ) : (
                                                                  <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">AI analysis pending...</p>
                                                              )}
                                                          </div>
                                                          <button className="w-7 h-7 rounded-full bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 flex items-center justify-center transition-colors shrink-0">
                                                              <ChevronRight className="w-4 h-4 text-slate-400" />
                                                          </button>
                                                      </div>
                                                  </div>
                                              </PremiumGlassCard>
                                          );
                                      })}
                                  </div>
                              )}
                         </div>

                     </div>

                     {/* 4. Side Panels */}
                     <div className="lg:col-span-1 space-y-6">
                         {/* Automation Suggestions */}
                         <PremiumGlassCard className="!p-5 bg-gradient-to-br from-indigo-50/50 to-white dark:from-indigo-900/10 dark:to-slate-900 border-indigo-100 dark:border-indigo-800/30">
                              <div className="flex items-center gap-2 mb-4">
                                  <Workflow className="w-4 h-4 text-indigo-500" />
                                  <h3 className="text-sm font-heading font-black text-slate-900 dark:text-white">Smart Automations</h3>
                              </div>
                              <div className="space-y-4">
                                  <div className="flex items-start gap-3 bg-white/70 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200 dark:border-slate-700/80">
                                      <Zap className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                                      <div>
                                          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Auto-Flag Low Confidence</h4>
                                          <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">Flags profiles with AI match score &lt; 50 for priority review.</p>
                                          <div className="mt-2 flex items-center gap-2">
                                              <span className="text-[9px] uppercase font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-1.5 py-0.5 rounded">Active</span>
                                          </div>
                                      </div>
                                  </div>
                                  <div className="flex items-start gap-3 bg-white/70 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200 dark:border-slate-700/80 opacity-70 grayscale-[20%]">
                                      <Zap className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                                      <div>
                                          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Auto-Shortlist &gt; 90%</h4>
                                          <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">Directly moves highly matched profiles to Shortlist stage.</p>
                                          <div className="mt-2 flex items-center gap-2">
                                              <span className="text-[9px] uppercase font-bold text-slate-500 bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded">Requires Config</span>
                                          </div>
                                      </div>
                                  </div>
                              </div>
                         </PremiumGlassCard>

                         {/* AI Insights Panel */}
                         <PremiumGlassCard className="!p-5">
                             <div className="flex items-center gap-2 mb-4">
                                  <Sparkles className="w-4 h-4 text-violet-500" />
                                  <h3 className="text-sm font-heading font-black text-slate-900 dark:text-white">AI Queue Insights</h3>
                             </div>
                             <div className="space-y-3">
                                 {pendingHR > 0 ? (
                                   <div className="flex items-start gap-2.5">
                                       <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0 animate-pulse"/>
                                       <p className="text-xs font-semibold text-slate-600 dark:text-slate-300"><span className="font-bold text-indigo-600 dark:text-indigo-400">{pendingHR} candidates</span> are awaiting HR validation to proceed.</p>
                                   </div>
                                 ) : (
                                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 italic">No candidates awaiting validation.</p>
                                 )}
                                 
                                 {shortlistReady > 0 && (
                                   <div className="flex items-start gap-2.5">
                                       <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0"/>
                                       <p className="text-xs font-semibold text-slate-600 dark:text-slate-300"><span className="font-bold text-emerald-600 dark:text-emerald-400">{shortlistReady} profiles</span> strongly match required role skills.</p>
                                   </div>
                                 )}
                                 
                                 {lowConfidenceCases > 0 && (
                                   <div className="flex items-start gap-2.5">
                                       <div className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0"/>
                                       <p className="text-xs font-semibold text-slate-600 dark:text-slate-300"><span className="font-bold text-rose-600 dark:text-rose-400">{lowConfidenceCases} profiles</span> have low AI confidence and need manual review.</p>
                                   </div>
                                 )}
                             </div>
                         </PremiumGlassCard>
                     </div>
                </div>

            </div>

            {/* 5. Screening Detail Drawer / Candidate Workspace */}
            <AnimatePresence>
                {selectedApp && (
                    <>
                       <motion.div 
                         initial={{ opacity: 0 }} 
                         animate={{ opacity: 1 }} 
                         exit={{ opacity: 0 }}
                         onClick={() => setSelectedApp(null)}
                         className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm z-40" 
                       />
                       <motion.div 
                         initial={{ x: '100%', opacity: 0 }}
                         animate={{ x: 0, opacity: 1 }}
                         exit={{ x: '100%', opacity: 0 }}
                         transition={{ type: 'spring', damping: 25, stiffness: 250 }}
                         className="fixed top-0 right-0 bottom-0 w-full max-w-[600px] lg:max-w-[700px] bg-white dark:bg-[#0b1120] border-l border-slate-200 dark:border-slate-800 z-50 flex flex-col shadow-2xl overflow-hidden"
                       >
                           <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/30 flex items-start justify-between shrink-0 relative">
                               <div className="flex items-center gap-4 relative z-10 w-full pr-8">
                                   <div className="w-14 h-14 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border-2 border-indigo-200 dark:border-indigo-800/60 flex items-center justify-center shadow-lg text-xl font-bold shrink-0">
                                        {profiles[selectedApp.userId]?.fullName?.[0] || '?'}
                                   </div>
                                   <div>
                                       <div className="flex items-center gap-2 mb-1">
                                           <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Screening Workspace</span>
                                           <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${selectedApp.stage === 'Under HR review' ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400' : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>
                                               {selectedApp.stage === 'Under HR review' ? 'HR Validation Required' : selectedApp.stage}
                                           </span>
                                       </div>
                                       <h2 className="text-2xl font-heading font-black text-slate-900 dark:text-white leading-tight">
                                         {profiles[selectedApp.userId]?.fullName}
                                       </h2>
                                       <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                                           <Briefcase className="w-3.5 h-3.5" /> {jobs[selectedApp.jobId]?.title || 'Unknown Role'}
                                       </p>
                                   </div>
                               </div>
                               <button onClick={() => setSelectedApp(null)} className="p-2 -mr-2 -mt-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors absolute top-6 right-6 z-20">
                                  <X className="w-5 h-5 text-slate-500" />
                               </button>
                           </div>

                           <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-50/30 dark:bg-[#030712]/50 custom-scrollbar flex flex-col gap-6">
                               
                               {/* Candidate Snapshot */}
                               <div className="p-5 rounded-[20px] bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden group">
                                   <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:scale-110 transition-transform duration-500"><User className="w-32 h-32"/></div>
                                   <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2"><FileSearch className="w-4 h-4 text-indigo-500"/> Candidate Snapshot</h3>
                                   <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                       <div>
                                           <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Source</p>
                                           <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{selectedApp.source || 'Career Portal'}</p>
                                       </div>
                                       <div>
                                           <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Applied On</p>
                                           <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{new Date(selectedApp.createdAt).toLocaleDateString()}</p>
                                       </div>
                                       <div>
                                           <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Role Level</p>
                                           <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">Standard</p>
                                       </div>
                                       <div>
                                           <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Resume</p>
                                           <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 cursor-pointer hover:underline cursor-pointer"><FileText className="w-3 h-3"/> View Document</p>
                                       </div>
                                   </div>
                               </div>

                               {/* AI Report Section */}
                               <div className="flex flex-col gap-4">
                                   <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2"><BrainCircuit className="w-4 h-4 text-indigo-500"/> AI Screening Report</h3>
                                   
                                   {selectedApp.screeningReport ? (
                                       <>
                                       {/* Core Match */}
                                       <div className="p-5 rounded-[20px] bg-gradient-to-br from-indigo-50/50 to-white dark:from-indigo-900/10 dark:to-slate-900/50 border border-indigo-100 dark:border-indigo-800/50 shadow-sm flex items-center gap-6">
                                            <div className="shrink-0 flex flex-col items-center">
                                                <div className="relative w-16 h-16">
                                                    <svg className="w-16 h-16 transform -rotate-90">
                                                       <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-slate-200 dark:text-slate-800" />
                                                       <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="6" fill="transparent" strokeDasharray={175} strokeDashoffset={175 - (175 * selectedApp.screeningReport.totalScore) / 100} className={selectedApp.screeningReport.totalScore >= 80 ? 'text-emerald-500' : selectedApp.screeningReport.totalScore < 50 ? 'text-rose-500' : 'text-indigo-500'} />
                                                    </svg>
                                                    <div className="absolute inset-0 flex items-center justify-center">
                                                        <span className="text-sm font-black text-slate-900 dark:text-white">{selectedApp.screeningReport.totalScore}%</span>
                                                    </div>
                                                </div>
                                                <span className="text-[10px] font-bold uppercase text-slate-500 mt-2">JD Match</span>
                                            </div>
                                            <div className="flex-1 border-l border-indigo-100 dark:border-slate-800/80 pl-6">
                                                 <p className="text-xs font-bold text-slate-900 dark:text-white mb-1"><Layers className="w-3 h-3 inline-block mr-1 text-indigo-500"/> AI Recommendation</p>
                                                 <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{selectedApp.screeningReport.experienceSummary}</p>
                                            </div>
                                       </div>

                                       {/* JD Skills Alignment */}
                                       <div className="p-5 rounded-[20px] bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm">
                                            <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-3"><GitCompare className="w-3.5 h-3.5 inline-block mr-1 text-slate-400"/> Relevant Experience Match</p>
                                            <p className="text-sm text-slate-600 dark:text-slate-400 font-medium mb-4">{selectedApp.screeningReport.experienceSummary}</p>
                                            
                                            <div className="space-y-4">
                                                <div>
                                                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-2 flex items-center gap-1.5"><Sparkles className="w-3 h-3"/> Resume Strengths / Green Signals</p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {selectedApp.screeningReport.strengths.map((str, i) => (
                                                            <span key={i} className="px-2.5 py-1.5 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 border border-emerald-100 dark:border-emerald-800/40 rounded-lg text-[10px] font-bold flex items-center gap-1.5 leading-tight">
                                                                <CheckCircle2 className="w-3 h-3 shrink-0" /> {str}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </div>
                                                {selectedApp.screeningReport.concerns && selectedApp.screeningReport.concerns.length > 0 && (
                                                    <div>
                                                        <p className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400 mb-2 flex items-center gap-1.5"><ShieldAlert className="w-3 h-3"/> Potential Missing Areas / Red Flags</p>
                                                        <div className="flex flex-wrap gap-2">
                                                            {selectedApp.screeningReport.concerns.map((str, i) => (
                                                                <span key={i} className="px-2.5 py-1.5 bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300 border border-rose-100 dark:border-rose-800/40 rounded-lg text-[10px] font-bold flex items-center gap-1.5 leading-tight">
                                                                    <CircleAlert className="w-3 h-3 shrink-0" /> {str}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                       </div>
                                       </>
                                   ) : (
                                       <div className="p-8 rounded-[20px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center flex flex-col items-center">
                                           <Bot className="w-10 h-10 text-slate-300 dark:text-slate-600 mb-2" />
                                           <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">AI Screening Pending</h4>
                                           <p className="text-xs text-slate-500 mt-1 max-w-sm">The AI screening report has not been generated for this candidate yet. Wait for the pipeline to process.</p>
                                       </div>
                                   )}
                               </div>

                               {/* HR Validation Action Panel */}
                               <div className="p-5 md:p-6 rounded-[20px] bg-slate-900 dark:bg-slate-800 text-white shadow-xl relative overflow-hidden">
                                   <div className="absolute -right-10 -top-10 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl" />
                                   <h3 className="text-sm font-bold flex items-center gap-2 mb-4 relative z-10"><UserCheck className="w-4 h-4 text-indigo-400"/> HR Validation Decision</h3>
                                   
                                   <div className="relative z-10 space-y-4">
                                       <div className="space-y-1.5">
                                           <label className="text-xs font-bold text-slate-300">Screening Notes (Optional)</label>
                                           <textarea 
                                              placeholder="Add internal notes about this decision..."
                                              className="w-full bg-slate-800 dark:bg-slate-900/50 border border-slate-700 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 resize-none h-20"
                                           />
                                       </div>
                                       
                                       <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-2">
                                            <button onClick={() => handleAction('Validate')} className="col-span-2 md:col-span-1 px-3 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-[12px] text-xs font-bold transition-colors shadow-sm cursor-pointer border border-emerald-400">
                                                Approve & Move
                                            </button>
                                            <button onClick={() => handleAction('Hold')} className="col-span-2 md:col-span-1 px-3 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-[12px] text-xs font-bold transition-colors cursor-pointer">
                                                Put on Hold
                                            </button>
                                            <button onClick={() => handleAction('ManualReview')} className="col-span-2 md:col-span-1 px-3 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-200 rounded-[12px] text-xs font-bold transition-colors cursor-pointer">
                                                Manual Review
                                            </button>
                                            <button onClick={() => handleAction('Reject')} className="col-span-2 md:col-span-1 px-3 py-2.5 bg-slate-800 hover:bg-rose-900 border border-slate-700 text-white rounded-[12px] text-xs font-bold transition-colors cursor-pointer">
                                                Reject
                                            </button>
                                       </div>
                                   </div>
                               </div>

                           </div>
                       </motion.div>
                    </>
                )}
            </AnimatePresence>

        </div>
    );
};

export default AdminScreeningPage;
