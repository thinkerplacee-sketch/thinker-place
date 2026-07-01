import React, { useState, useEffect, useMemo } from 'react';
import { api, ApplicationContext, Job, ApplicationStage, CandidateProfile, SeniorAssessment, AssessmentStatus } from '../../../lib/db';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BrainCircuit, Search, Bell, Plus, FileText, CheckCircle2, User, Users, Moon, Sun,
  BarChart3, Activity, Clock, ShieldCheck, Mail, Briefcase, Zap, Calendar, Target, ListOrdered, UserPlus,
  PlayCircle, AlertCircle, AlertTriangle, ChevronRight, TrendingUp, X, Heart, PieChart, Sparkles, Filter, Settings, FileSearch, Flag, Radar, ScanSearch, ScanText, Bot, UserCheck, ClipboardCheck, BadgeCheck, CircleAlert, ShieldAlert, Layers, GitCompare, Workflow, Gauge, ListChecks, XCircle, Send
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
            <div className="absolute inset-0 rounded-[16px] bg-gradient-to-br from-blue-500 to-violet-600 dark:opacity-0 transition-opacity shadow-[0_4px_16px_rgba(59,130,246,0.25)]" />
            <div className="absolute inset-0 rounded-[16px] bg-[linear-gradient(135deg,rgba(59,130,246,0.35),rgba(139,92,246,0.35))] opacity-0 dark:opacity-100 border border-white/15 dark:shadow-[0_0_20px_rgba(56,189,248,0.25)] transition-opacity" />
            <Icon className="relative z-10 w-6 h-6 text-white" strokeWidth={2} />
        </div>
    );
};

export const AdminAssessmentsPage = () => {
    const [apps, setApps] = useState<ApplicationContext[]>([]);
    const [jobs, setJobs] = useState<Record<string, Job>>({});
    const [profiles, setProfiles] = useState<Record<string, CandidateProfile>>({});
    const [assessments, setAssessments] = useState<SeniorAssessment[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedAssoc, setSelectedAssoc] = useState<{app: ApplicationContext, asm: SeniorAssessment} | null>(null);
    const [targetApp, setTargetApp] = useState<ApplicationContext | null>(null);

    const [viewMode, setViewMode] = useState<'queue' | 'templates' | 'create'>('queue');
    const [creationMode, setCreationMode] = useState<'manual' | 'ai' | 'upload'>('ai');
    
    const [aiPrompt, setAiPrompt] = useState("");
    const [draftQuestions, setDraftQuestions] = useState<any[]>([{
        id: '1',
        text: '',
        skill: '',
        rubric: '',
        expectedAnswer: ''
    }]);
    const [isGeneratingDraft, setIsGeneratingDraft] = useState(false);

    const handleSaveDraft = () => {
        if (targetApp) {
            api.createAssessment({
                applicationId: targetApp.id,
                durationMinutes: 60,
                deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
                questions: draftQuestions.map((q: any) => ({
                    id: q.id || crypto.randomUUID(),
                    type: 'Scenario-based',
                    text: q.text,
                    criteriaMapping: q.skill ? q.skill.split(',').map((s: string) => s.trim()) : []
                })),
                answers: {}
            });
            alert('Assessment assigned successfully to ' + (profiles[targetApp.userId]?.fullName || 'Candidate') + '!');
            setTargetApp(null);
        } else {
            alert('Assessment draft saved as template.');
        }
        loadData();
        setViewMode('queue');
    };

    const handleGenerateDraft = async () => {
        if (!aiPrompt.trim()) return;
        setIsGeneratingDraft(true);
        try {
            const response = await fetch('/api/assessment/generate-draft', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt: aiPrompt })
            });
            const data = await response.json();
            if (data.status === 'success' && data.data) {
                setDraftQuestions(data.data);
                setCreationMode('manual');
            } else {
                console.error("Failed to generate draft:", data.error);
                alert("Failed to generate draft. Check console for details.");
            }
        } catch (error) {
            console.error("Error calling generate draft API", error);
            alert("Error generating draft.");
        } finally {
            setIsGeneratingDraft(false);
        }
    };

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

        const allAssessments = api.getAllAssessments();

        setApps(allApps);
        setJobs(allJobs);
        setProfiles(allProfiles);
        setAssessments(allAssessments);
        setTimeout(() => setLoading(false), 500);
    };

    useEffect(() => {
        loadData();
        window.addEventListener('db_updated', loadData);
        return () => window.removeEventListener('db_updated', loadData);
    }, []);

    // Derived Logic
    const activeAssessmentsCount = assessments.length;
    const assignedAssessmentsCount = assessments.filter(a => a.status === 'Assigned').length;
    const pendingSubmissionsCount = assessments.filter(a => a.status === 'In Progress').length;
    const submittedForReviewCount = assessments.filter(a => a.status === 'Submitted' || a.status === 'Under Review').length;
    const aiEvaluatedCount = assessments.filter(a => !!a.aiEvaluation).length;
    const manualReviewRequiredCount = assessments.filter(a => a.aiEvaluation?.recommendation === 'Review' || !a.aiEvaluation || a.adminValidation?.status === 'Manual Review').length;
    const passedCount = assessments.filter(a => a.status === 'Passed' || a.adminValidation?.status === 'Approved').length;
    const failedCount = assessments.filter(a => a.status === 'Failed' || a.adminValidation?.status === 'Rejected').length;

    const assignedQueue = useMemo(() => {
        let items = Object.values(apps).map((app: ApplicationContext) => {
            const asm = assessments.find(a => a.applicationId === app.id);
            return { app, asm };
        }).filter(item => item.asm !== undefined) as {app: ApplicationContext, asm: SeniorAssessment}[];
        
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            items = items.filter(({app, asm}) => {
                const profile = profiles[app.userId];
                const job = jobs[app.jobId];
                return profile?.fullName?.toLowerCase().includes(q) || job?.title?.toLowerCase().includes(q) || asm.id.toLowerCase().includes(q) || asm.status.toLowerCase().includes(q);
            });
        }
        return items;
    }, [apps, assessments, jobs, profiles, searchQuery]);

    const pendingQueue = useMemo(() => {
        let items = Object.values(apps).filter((app: ApplicationContext) => {
            const isShortlisted = app.stage === 'Shortlisted' || app.internalStage === 'Shortlisted';
            const hasAssessment = assessments.some(a => a.applicationId === app.id);
            return isShortlisted && !hasAssessment;
        });
        
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            items = items.filter((app) => {
                const profile = profiles[app.userId];
                const job = jobs[app.jobId];
                return profile?.fullName?.toLowerCase().includes(q) || job?.title?.toLowerCase().includes(q);
            });
        }
        return items;
    }, [apps, assessments, jobs, profiles, searchQuery]);

    const handleValidationAction = (action: 'Approved' | 'Manual Review' | 'Rejected' | 'Hold') => {
        if (!selectedAssoc) return;
        const { app, asm } = selectedAssoc;

        api.updateAssessment(asm.id, {
            adminValidation: {
                status: action,
                notes: 'Validation updated by Admin'
            },
            status: action === 'Approved' ? 'Passed' : action === 'Rejected' ? 'Failed' : asm.status
        });
        
        // Also update app stage
        if (action === 'Approved') {
            api.updateApplicationStage(app.id, 'Assessment Passed');
        } else if (action === 'Rejected') {
            api.updateApplicationStage(app.id, 'Assessment Failed');
        } else if (action === 'Manual Review') {
            api.updateApplicationStage(app.id, 'Assessment Under Review');
        }
        
        loadData();
        setSelectedAssoc(null);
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
        <div className="admin-assessments-page group/admin w-full min-h-screen relative">
            <div className="fixed inset-0 pointer-events-none z-0 dark:bg-[#030712] bg-[#f8fafc] transition-colors duration-700">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/80 dark:opacity-0 transition-opacity duration-700" />
                <div className="absolute inset-0 opacity-100 dark:opacity-0 pointer-events-none bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
                <div className="absolute inset-0 bg-gradient-to-br from-[#030712] via-[#0f172a] to-[#1e1b4b] opacity-0 dark:opacity-100 transition-opacity duration-700" />
                <div className="absolute inset-0 opacity-0 dark:opacity-100 pointer-events-none bg-[linear-gradient(to_right,#0ef_1px,transparent_1px),linear-gradient(to_bottom,#0ef_1px,transparent_1px)] bg-[size:32px_32px] opacity-[0.03]" />
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-200/40 dark:bg-indigo-600/10 blur-[140px] mix-blend-multiply dark:mix-blend-screen transition-colors duration-700 animate-[pulse_12s_ease-in-out_infinite]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-violet-200/40 dark:bg-cyan-600/10 blur-[120px] mix-blend-multiply dark:mix-blend-screen transition-colors duration-700 animate-[pulse_15s_ease-in-out_infinite_2s]" />
            </div>

            <div className="max-w-[1400px] mx-auto space-y-8 relative z-10 pb-16 px-4 sm:px-6 lg:px-8 mt-6">
                
                {/* 1. Header */}
                <PremiumGlassCard className="!p-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-center gap-5">
                             <PremiumIcon icon={ClipboardCheck} />
                             <div>
                                 <div className="flex items-center gap-2 mb-1">
                                     <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">THINK • CREATE • IMPLEMENT</span>
                                 </div>
                                 <h1 className="text-3xl md:text-4xl font-heading font-black text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-indigo-900 to-slate-900 dark:from-white dark:via-indigo-100 dark:to-white tracking-tight">AI Assessment Intelligence Center</h1>
                                 <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1 max-w-2xl">Design, assign, monitor and evaluate candidate assessments with AI-assisted precision.</p>
                             </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0 flex-wrap">
                             <button onClick={() => { setTargetApp(null); setViewMode('create'); }} className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-sm font-bold rounded-xl transition-colors flex items-center gap-2 shadow-sm">
                                 <Plus className="w-4 h-4" /> Create Assessment
                             </button>
                             <button onClick={() => setViewMode('templates')} className="px-4 py-2.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-500/10 dark:hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 text-sm font-bold rounded-xl transition-colors flex items-center gap-2 shadow-sm">
                                 <Layers className="w-4 h-4" /> Assessment Bank
                             </button>
                             <button onClick={() => setViewMode('queue')} className="px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-bold rounded-xl transition-colors flex items-center gap-2 shadow-sm">
                                 <ListOrdered className="w-4 h-4" /> Review Queue
                             </button>
                             <button onClick={loadData} className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-sm font-bold rounded-xl transition-colors flex items-center gap-2 shadow-sm">
                                 <Activity className="w-4 h-4" />
                             </button>
                        </div>
                    </div>
                </PremiumGlassCard>

                {/* 2. Health Strip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
                    {[
                        { label: 'Active', value: activeAssessmentsCount, icon: ClipboardCheck, tone: 'indigo' },
                        { label: 'Assigned', value: assignedAssessmentsCount, icon: Send, tone: 'violet' },
                        { label: 'In Progress', value: pendingSubmissionsCount, icon: Clock, tone: 'amber' },
                        { label: 'Submitted', value: submittedForReviewCount, icon: FileText, tone: 'cyan' },
                        { label: 'AI Evaluated', value: aiEvaluatedCount, icon: BrainCircuit, tone: 'emerald' },
                        { label: 'Manual Review', value: manualReviewRequiredCount, icon: UserCheck, tone: 'rose' },
                        { label: 'Passed', value: passedCount, icon: BadgeCheck, tone: 'emerald' },
                        { label: 'Failed', value: failedCount, icon: XCircle, tone: 'rose' },
                    ].map((stat, i) => {
                        const toneMap: Record<string, { bg: string; border: string; text: string }> = {
                            indigo: { bg: 'bg-indigo-100/50 dark:bg-indigo-500/10', border: 'border-indigo-200/50 dark:border-indigo-400/20', text: 'text-indigo-600 dark:text-indigo-400' },
                            amber: { bg: 'bg-amber-100/50 dark:bg-amber-500/10', border: 'border-amber-200/50 dark:border-amber-400/20', text: 'text-amber-600 dark:text-amber-400' },
                            rose: { bg: 'bg-rose-100/50 dark:bg-rose-500/10', border: 'border-rose-200/50 dark:border-rose-400/20', text: 'text-rose-600 dark:text-rose-400' },
                            emerald: { bg: 'bg-emerald-100/50 dark:bg-emerald-500/10', border: 'border-emerald-200/50 dark:border-emerald-400/20', text: 'text-emerald-600 dark:text-emerald-400' },
                            cyan: { bg: 'bg-cyan-100/50 dark:bg-cyan-500/10', border: 'border-cyan-200/50 dark:border-cyan-400/20', text: 'text-cyan-600 dark:text-cyan-400' },
                            violet: { bg: 'bg-violet-100/50 dark:bg-violet-500/10', border: 'border-violet-200/50 dark:border-violet-400/20', text: 'text-violet-600 dark:text-violet-400' }
                        };
                        const colors = toneMap[stat.tone] || toneMap.indigo;
                        return (
                        <PremiumGlassCard key={i} className="!p-3.5 group cursor-pointer" hoverLift={true}>
                            <div className="flex flex-col h-full justify-center text-center items-center">
                                <div className={`w-8 h-8 rounded-[12px] border flex items-center justify-center shadow-sm shrink-0 mb-2 group-hover:scale-110 transition-transform duration-300 ${colors.bg} ${colors.border}`}>
                                    <stat.icon className={`w-4 h-4 ${colors.text}`} />
                                </div>
                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 leading-tight mb-1">{stat.label}</p>
                                <p className="text-xl font-heading font-black text-slate-900 dark:text-slate-50 leading-none">{stat.value}</p>
                            </div>
                        </PremiumGlassCard>
                    )})}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                    <div className="lg:col-span-3 space-y-6">
                        
                        {viewMode === 'queue' && (
                            <>
                                {/* 3. Search & Filter Area */}
                                <PremiumGlassCard className="!p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="relative flex-1">
                                            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                                            <input 
                                                value={searchQuery}
                                                onChange={e => setSearchQuery(e.target.value)}
                                                placeholder="Search by candidate name, job title, assessment ID..."
                                                className="w-full bg-slate-50/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700/50 rounded-[14px] pl-11 pr-4 py-3 text-sm font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
                                            />
                                        </div>
                                        <button className="px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-[14px] text-slate-600 dark:text-slate-300 font-bold text-sm flex items-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-sm transition-colors shrink-0">
                                            <Filter className="w-4 h-4" /> Filters
                                        </button>
                                    </div>
                                    <div className="flex items-center gap-2 mt-4 px-1">
                                        <span className="text-[10px] font-bold uppercase text-slate-400 dark:text-slate-500">Quick Filters:</span>
                                        <button className="px-3 py-1 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold rounded border border-indigo-100 dark:border-indigo-800/50">Needs Review</button>
                                        <button className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-bold rounded border border-slate-200 dark:border-slate-700">AI Evaluated</button>
                                        <button className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-xs font-bold rounded border border-slate-200 dark:border-slate-700">Submitted</button>
                                    </div>
                                </PremiumGlassCard>
                                {/* 6. Pending Assignment Queue */}
                                {pendingQueue.length > 0 && (
                                    <div className="space-y-4 mb-8">
                                        <div className="flex items-center justify-between px-2">
                                            <h2 className="text-lg font-heading font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                                <ListOrdered className="w-5 h-5 text-amber-500" /> Pending Assignment
                                            </h2>
                                            <span className="text-xs font-bold text-slate-500">{pendingQueue.length} candidates</span>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {pendingQueue.map((app) => {
                                                const profile = profiles[app.userId];
                                                const job = jobs[app.jobId];

                                                return (
                                                    <PremiumGlassCard key={app.id} hoverLift={true} className="!p-5 border border-slate-200 dark:border-slate-700/80 hover:border-amber-300 dark:hover:border-amber-500/50 cursor-pointer">
                                                        <div className="flex items-start justify-between mb-3">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 font-bold flex items-center justify-center overflow-hidden border border-amber-200 dark:border-amber-800 shrink-0">
                                                                    {profile?.avatarUrl ? <img src={profile.avatarUrl} className="w-full h-full object-cover" /> : profile?.fullName?.[0] || '?'}
                                                                </div>
                                                                <div>
                                                                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">{profile?.fullName}</h4>
                                                                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate max-w-[150px]">{job?.title}</p>
                                                                </div>
                                                            </div>
                                                            <div className="shrink-0 flex items-center flex-col gap-1">
                                                                <span className="px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400">
                                                                    Needs Assessment
                                                                </span>
                                                            </div>
                                                        </div>

                                                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80">
                                                            <div className="flex justify-between items-center text-xs">
                                                                <span className="font-semibold text-slate-500 dark:text-slate-400">Shortlisted</span>
                                                                <button onClick={(e) => { e.stopPropagation(); setTargetApp(app); setViewMode('create'); }} className="px-3 py-1.5 bg-indigo-50 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-500/10 dark:hover:bg-indigo-500/20 dark:text-indigo-400 rounded-lg font-bold flex items-center gap-1 transition-colors">
                                                                    Assign <ChevronRight className="w-3 h-3"/>
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </PremiumGlassCard>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                                
                                {/* 7. Assigned Assessments Queue */}
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between px-2">
                                        <h2 className="text-lg font-heading font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                            <ListOrdered className="w-5 h-5 text-indigo-500" /> Assigned Queue
                                        </h2>
                                        <span className="text-xs font-bold text-slate-500">{assignedQueue.length} items</span>
                                    </div>

                                    {assignedQueue.length === 0 ? (
                                        <PremiumGlassCard className="!p-12 text-center flex flex-col items-center justify-center">
                                            <div className="w-16 h-16 rounded-[20px] bg-indigo-50 dark:bg-indigo-900/20 text-indigo-500 border-2 border-indigo-100 dark:border-indigo-800/30 flex items-center justify-center mb-4">
                                                <ClipboardCheck className="w-8 h-8" />
                                            </div>
                                            <h3 className="text-xl font-heading font-black text-slate-900 dark:text-white mb-2">No Assigned Assessments</h3>
                                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400 max-w-md mx-auto">There are no candidates currently assigned an assessment.</p>
                                        </PremiumGlassCard>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {assignedQueue.map(({app, asm}) => {
                                                const profile = profiles[app.userId];
                                                const job = jobs[app.jobId];

                                                return (
                                                    <PremiumGlassCard key={asm.id} onClick={() => setSelectedAssoc({app, asm})} hoverLift={true} className="!p-5 border border-slate-200 dark:border-slate-700/80 hover:border-indigo-300 dark:hover:border-indigo-500/50 cursor-pointer">
                                                        <div className="flex items-start justify-between mb-3">
                                                            <div className="flex items-center gap-3">
                                                                <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 font-bold flex items-center justify-center overflow-hidden border border-indigo-200 dark:border-indigo-800 shrink-0">
                                                                    {profile?.avatarUrl ? <img src={profile.avatarUrl} className="w-full h-full object-cover" /> : profile?.fullName?.[0] || '?'}
                                                                </div>
                                                                <div>
                                                                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">{profile?.fullName}</h4>
                                                                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 truncate max-w-[150px]">{job?.title}</p>
                                                                </div>
                                                            </div>
                                                            <div className="shrink-0 flex items-center flex-col gap-1">
                                                                <span className={`px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded ${asm.status === 'Submitted' || asm.status === 'Under Review' ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400' : asm.status === 'Passed' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400' : asm.status === 'Failed' ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}`}>
                                                                    {asm.status}
                                                                </span>
                                                                {asm.aiEvaluation && (
                                                                    <span className="flex items-center gap-1 text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                                                                        <BrainCircuit className="w-3 h-3" /> AI Evaluated
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>

                                                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80">
                                                            <div className="flex justify-between items-center text-xs">
                                                                <span className="font-semibold text-slate-500 dark:text-slate-400">ID: {asm.id.split('-')[0]}</span>
                                                                <span className="font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-0.5">View Results <ChevronRight className="w-3 h-3"/></span>
                                                            </div>
                                                        </div>
                                                    </PremiumGlassCard>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                        
                        {viewMode === 'templates' && (
                             <div className="space-y-4">
                                 <div className="flex items-center justify-between px-2">
                                        <h2 className="text-lg font-heading font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                            <Layers className="w-5 h-5 text-indigo-500" /> Assessment Bank
                                        </h2>
                                 </div>
                                 <PremiumGlassCard className="!p-12 text-center flex flex-col items-center justify-center">
                                      <div className="w-16 h-16 rounded-[20px] bg-slate-50 dark:bg-slate-800/50 text-slate-400 border-2 border-slate-200 dark:border-slate-700/50 flex items-center justify-center mb-4">
                                          <Layers className="w-8 h-8" />
                                      </div>
                                      <h3 className="text-xl font-heading font-black text-slate-900 dark:text-white mb-2">No Saved Templates</h3>
                                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400 max-w-md mx-auto">Create an assessment to save it as a template in your Assessment Bank.</p>
                                      <button onClick={() => setViewMode('create')} className="mt-6 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold shadow-sm transition-colors">Create Now</button>
                                 </PremiumGlassCard>
                             </div>
                        )}

                        {/* 4 & 5. Workspace Context Placeholder */}
                        {viewMode === 'create' && (
                             <div className="space-y-6">
                                 <div className="flex items-center justify-between px-2">
                                     <h2 className="text-xl font-heading font-bold text-slate-900 dark:text-white">Create Assessment</h2>
                                     <div className="flex p-1 bg-slate-200 dark:bg-slate-800 rounded-lg">
                                         <button onClick={() => setCreationMode('ai')} className={`px-4 py-1.5 rounded-md text-xs font-bold transition-colors ${creationMode === 'ai' ? 'bg-white dark:bg-slate-600 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}>AI Builder</button>
                                         <button onClick={() => setCreationMode('manual')} className={`px-4 py-1.5 rounded-md text-xs font-bold transition-colors ${creationMode === 'manual' ? 'bg-white dark:bg-slate-600 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}>Manual Setup</button>
                                         <button onClick={() => setCreationMode('upload')} className={`px-4 py-1.5 rounded-md text-xs font-bold transition-colors ${creationMode === 'upload' ? 'bg-white dark:bg-slate-600 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}>Upload File</button>
                                     </div>
                                 </div>

                                 <PremiumGlassCard className="!p-6 space-y-6">
                                    <div className="space-y-4">
                                        <div>
                                            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-2 block">Assessment Details</label>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                 <div>
                                                     <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Title</label>
                                                     <input type="text" placeholder="e.g. Senior Frontend Assessment" className="mt-1 w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500" />
                                                 </div>
                                                 <div>
                                                     <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Target Role</label>
                                                     <select className="mt-1 w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500">
                                                         {(Object.values(jobs) as any[]).map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
                                                     </select>
                                                 </div>
                                            </div>
                                        </div>
                                        
                                        {creationMode === 'ai' ? (
                                            <div className="p-5 border border-indigo-200 dark:border-indigo-800 bg-indigo-50/50 dark:bg-indigo-900/10 rounded-2xl relative overflow-hidden">
                                                <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none"><Sparkles className="w-32 h-32" /></div>
                                                <div className="relative z-10 flex flex-col gap-4">
                                                    <h3 className="font-bold text-indigo-900 dark:text-indigo-100 flex items-center gap-2"><BrainCircuit className="w-5 h-5 text-indigo-500" /> AI Assessment Architect</h3>
                                                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400">Provide a brief context or set of skills, and AI will generate questions, expected answers, and evaluation rubrics automatically.</p>
                                                    <textarea value={aiPrompt} onChange={e => setAiPrompt(e.target.value)} placeholder="e.g. Create a 3-question scenario-based assessment for a React developer focusing on state management, hooks, and performance optimization." className="w-full bg-white dark:bg-slate-900/80 border border-indigo-100 dark:border-indigo-800 rounded-xl px-4 py-3 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 h-24 resize-none" />
                                                    <div className="flex justify-end">
                                                        <button onClick={handleGenerateDraft} disabled={isGeneratingDraft} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-sm font-bold shadow-sm transition-colors flex items-center gap-2">
                                                            {isGeneratingDraft ? 'Generating...' : 'Generate Draft'} <Zap className="w-4 h-4"/>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ) : creationMode === 'upload' ? (
                                            <div className="p-8 border-2 border-dashed border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/30 dark:bg-indigo-900/10 rounded-2xl flex flex-col items-center justify-center text-center relative hover:bg-indigo-50/60 dark:hover:bg-indigo-900/20 transition-colors">
                                                <label className="absolute inset-0 w-full h-full cursor-pointer z-10 flex items-center justify-center opacity-0">
                                                    <input type="file" className="hidden" accept=".pdf,.doc,.docx,.csv,.xlsx" />
                                                </label>
                                                <div className="w-16 h-16 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center mb-4 text-indigo-600 dark:text-indigo-400 shadow-sm relative z-0">
                                                    <FileText className="w-8 h-8" />
                                                </div>
                                                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-2 relative z-0">Drag & Drop or Click to Upload</h3>
                                                <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm relative z-0">Upload an existing assessment file (PDF, DOCX, CSV).</p>
                                                <div className="mt-6 flex items-center gap-2 relative z-0">
                                                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-100 dark:bg-indigo-900/60 dark:text-indigo-400 px-2 py-1 rounded">AI Auto-Extract</span>
                                                    <span className="text-xs text-slate-500">will parse questions from the document automatically</span>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="space-y-6">
                                                <div>
                                                     <div className="flex justify-between items-end mb-1">
                                                         <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Assessment Instructions</label>
                                                         <button className="text-[10px] uppercase font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:text-indigo-700 bg-indigo-50 dark:bg-indigo-500/10 px-2 py-0.5 rounded transition-colors"><Sparkles className="w-3 h-3"/> AI Improve Instructions</button>
                                                     </div>
                                                     <textarea placeholder="Write instructions for the candidate..." className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 h-20 resize-none" />
                                                </div>
                                                
                                                {draftQuestions.map((q, index) => (
                                                    <div key={q.id || index} className="border border-slate-200 dark:border-slate-700 rounded-xl p-4 bg-white dark:bg-slate-900/60 shadow-sm relative group mb-4">
                                                        <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                            <button className="text-[10px] uppercase font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:text-indigo-700 bg-indigo-50 dark:bg-indigo-500/10 px-2 py-1 rounded transition-colors"><BrainCircuit className="w-3 h-3"/> AI Suggest Difficulty</button>
                                                        </div>
                                                        <div className="flex justify-between items-center mb-3">
                                                             <h4 className="text-sm font-bold text-slate-900 dark:text-white">Question {index + 1}</h4>
                                                        </div>
                                                        
                                                        <div className="space-y-4">
                                                            <div>
                                                                <div className="flex justify-between items-end mb-1">
                                                                    <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Question Text</label>
                                                                    <div className="flex gap-2">
                                                                        <button className="text-[10px] uppercase font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:text-indigo-700 bg-indigo-50 dark:bg-indigo-500/10 px-2 py-0.5 rounded transition-colors"><Sparkles className="w-3 h-3"/> AI Improve Question</button>
                                                                        <button className="text-[10px] uppercase font-bold text-violet-600 dark:text-violet-400 flex items-center gap-1 hover:text-violet-700 bg-violet-50 dark:bg-violet-500/10 px-2 py-0.5 rounded transition-colors"><BrainCircuit className="w-3 h-3"/> AI Generate Scenario</button>
                                                                        <button className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 hover:text-emerald-700 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded transition-colors"><ShieldCheck className="w-3 h-3"/> AI Check Bias</button>
                                                                    </div>
                                                                </div>
                                                                <textarea value={q.text} onChange={e => { const n = [...draftQuestions]; n[index].text = e.target.value; setDraftQuestions(n); }} placeholder="Enter question..." className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 h-16 resize-none" />
                                                            </div>
                                                            
                                                            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                                                                <div>
                                                                    <div className="flex justify-between items-end mb-1">
                                                                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Skill Mapping</label>
                                                                        <button className="text-[10px] uppercase font-bold text-cyan-600 dark:text-cyan-400 flex items-center gap-1 hover:text-cyan-700 bg-cyan-50 dark:bg-cyan-500/10 px-2 py-0.5 rounded transition-colors"><Target className="w-3 h-3"/> AI Map Skill</button>
                                                                    </div>
                                                                    <input type="text" value={q.skill} onChange={e => { const n = [...draftQuestions]; n[index].skill = e.target.value; setDraftQuestions(n); }} placeholder="e.g. React, Algorithms..." className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500" />
                                                                </div>
                                                                <div>
                                                                    <div className="flex justify-between items-end mb-1">
                                                                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Evaluation Rubric</label>
                                                                        <button className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1 hover:text-emerald-700 bg-emerald-50 dark:bg-emerald-500/10 px-2 py-0.5 rounded transition-colors"><ListChecks className="w-3 h-3"/> AI Suggest Rubric</button>
                                                                    </div>
                                                                    <textarea value={q.rubric} onChange={e => { const n = [...draftQuestions]; n[index].rubric = e.target.value; setDraftQuestions(n); }} placeholder="e.g. 10pts for performance, 5pts for readability..." className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 h-16 resize-none" />
                                                                </div>
                                                                <div>
                                                                    <div className="flex justify-between items-end mb-1">
                                                                        <label className="text-xs font-semibold text-slate-600 dark:text-slate-400">Expected Answer</label>
                                                                        <button className="text-[10px] uppercase font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1 hover:text-amber-700 bg-amber-50 dark:bg-amber-500/10 px-2 py-0.5 rounded transition-colors"><Zap className="w-3 h-3"/> AI Generate Answer</button>
                                                                    </div>
                                                                    <textarea value={q.expectedAnswer} onChange={e => { const n = [...draftQuestions]; n[index].expectedAnswer = e.target.value; setDraftQuestions(n); }} placeholder="Guidelines for the expected answer..." className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 h-16 resize-none" />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}

                                                <button className="w-full py-3 bg-slate-50 border border-dashed hover:bg-slate-100 border-slate-300 dark:bg-slate-900/50 dark:border-slate-700 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-xl text-sm font-bold shadow-sm transition-colors flex items-center justify-center gap-2"><Plus className="w-4 h-4"/> Add Question</button>
                                            </div>
                                        )}
                                    </div>
                                    <div className="flex items-center justify-between pt-6 border-t border-slate-200 dark:border-slate-800/80">
                                         <button onClick={() => { setTargetApp(null); setViewMode('queue'); }} className="text-sm font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">Cancel</button>
                                         <button onClick={handleSaveDraft} className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 rounded-xl text-sm font-bold shadow-sm transition-colors">
                                             {targetApp ? 'Assign Assessment' : 'Save as Draft'}
                                         </button>
                                    </div>
                                 </PremiumGlassCard>
                             </div>
                        )}
                    </div>

                    {/* Side Panels */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* 11. Automation Suggestions */}
                        <PremiumGlassCard className="!p-5 bg-gradient-to-br from-indigo-50/50 to-white dark:from-indigo-900/10 dark:to-slate-900 border-indigo-100 dark:border-indigo-800/30">
                            <div className="flex items-center gap-2 mb-4">
                                <Workflow className="w-4 h-4 text-indigo-500" />
                                <h3 className="text-sm font-heading font-black text-slate-900 dark:text-white">Smart Automations</h3>
                            </div>
                            <div className="space-y-4">
                                <div className="flex items-start gap-3 bg-white/70 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200 dark:border-slate-700/80">
                                    <Zap className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                                    <div>
                                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Auto AI-Evaluation</h4>
                                        <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">Automatically evaluates responses immediately after submission.</p>
                                        <div className="mt-2 flex items-center gap-2">
                                            <span className="text-[9px] uppercase font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/10 px-1.5 py-0.5 rounded">Active</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3 bg-white/70 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-200 dark:border-slate-700/80 opacity-70 grayscale-[20%]">
                                    <Zap className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                                    <div>
                                        <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Auto-Pass Candidate &gt; 85%</h4>
                                        <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">Automatically moves candidate to Interview stage if AI score is high.</p>
                                        <div className="mt-2 flex items-center gap-2">
                                            <span className="text-[9px] uppercase font-bold text-slate-500 bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded">Requires Config</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </PremiumGlassCard>

                        {/* 10. Analytics */}
                        <PremiumGlassCard className="!p-5">
                            <div className="flex items-center gap-2 mb-4">
                                <BarChart3 className="w-4 h-4 text-violet-500" />
                                <h3 className="text-sm font-heading font-black text-slate-900 dark:text-white">Assessment Analytics</h3>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <div className="flex justify-between items-end mb-1">
                                        <span className="text-xs font-bold text-slate-600 dark:text-slate-400">Completion Rate</span>
                                        <span className="text-sm font-black text-slate-900 dark:text-white">
                                            {activeAssessmentsCount > 0 ? Math.round(((submittedForReviewCount + passedCount + failedCount) / activeAssessmentsCount) * 100) : 0}%
                                        </span>
                                    </div>
                                    <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                        <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${activeAssessmentsCount > 0 ? Math.round(((submittedForReviewCount + passedCount + failedCount) / activeAssessmentsCount) * 100) : 0}%` }} />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                     <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/50">
                                         <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Avg Score</p>
                                         <p className="text-lg font-black text-slate-900 dark:text-white">
                                             {assessments.filter(a => a.aiEvaluation).length > 0 
                                              ? Math.round(assessments.filter(a => a.aiEvaluation).reduce((s, a) => s + (a.aiEvaluation?.totalScore || 0), 0) / assessments.filter(a => a.aiEvaluation).length) 
                                              : '--'}%
                                         </p>
                                     </div>
                                     <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/50">
                                         <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Pass Rate</p>
                                         <p className="text-lg font-black text-emerald-600 dark:text-emerald-400">
                                            {passedCount + failedCount > 0 ? Math.round((passedCount / (passedCount + failedCount)) * 100) : '--'}%
                                         </p>
                                     </div>
                                </div>
                            </div>
                        </PremiumGlassCard>
                        
                        {/* 8. AI Governance Panel */}
                        <PremiumGlassCard className="!p-5 border-indigo-200 dark:border-indigo-800/40">
                             <div className="flex items-center gap-2 mb-4">
                                <ShieldCheck className="w-4 h-4 text-indigo-500" />
                                <h3 className="text-sm font-heading font-black text-indigo-900 dark:text-indigo-100">Quality & Governance</h3>
                             </div>
                             <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400 leading-snug mb-3">
                                 AI supports assessment creation and evaluation. Final validation remains with ThinkerPlace HR.
                             </p>
                             <div className="flex items-center justify-between py-2 border-t border-slate-100 dark:border-slate-700/50">
                                 <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Bias Warnings</span>
                                 <span className="text-xs font-bold text-emerald-600">0 Detected</span>
                             </div>
                             <div className="flex items-center justify-between py-2 border-t border-slate-100 dark:border-slate-700/50">
                                 <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Manual Review Req.</span>
                                 <span className="text-xs font-bold text-rose-600 dark:text-rose-400">{manualReviewRequiredCount}</span>
                             </div>
                        </PremiumGlassCard>
                    </div>
                </div>
            </div>

            {/* 12. Candidate Assessment Result Workspace */}
            <AnimatePresence>
                {selectedAssoc && (
                    <>
                       <motion.div 
                         initial={{ opacity: 0 }} 
                         animate={{ opacity: 1 }} 
                         exit={{ opacity: 0 }}
                         onClick={() => setSelectedAssoc(null)}
                         className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm z-40" 
                       />
                       <motion.div 
                         initial={{ x: '100%', opacity: 0 }}
                         animate={{ x: 0, opacity: 1 }}
                         exit={{ x: '100%', opacity: 0 }}
                         transition={{ type: 'spring', damping: 25, stiffness: 250 }}
                         className="fixed top-0 right-0 bottom-0 w-full max-w-[800px] bg-white dark:bg-[#0b1120] border-l border-slate-200 dark:border-slate-800 z-50 flex flex-col shadow-2xl overflow-hidden"
                       >
                           <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/30 flex items-start justify-between shrink-0 relative">
                               <div className="flex items-center gap-4 relative z-10 w-full pr-8">
                                   <div className="w-14 h-14 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border-2 border-indigo-200 dark:border-indigo-800/60 flex items-center justify-center shadow-lg text-xl font-bold shrink-0">
                                        {profiles[selectedAssoc.app.userId]?.avatarUrl ? <img src={profiles[selectedAssoc.app.userId]?.avatarUrl} className="w-full h-full object-cover rounded-full" /> : profiles[selectedAssoc.app.userId]?.fullName?.[0] || '?'}
                                   </div>
                                   <div>
                                       <div className="flex items-center gap-2 mb-1">
                                           <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Assessment Result</span>
                                           <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300`}>
                                               {selectedAssoc.asm.status}
                                           </span>
                                       </div>
                                       <h2 className="text-xl font-heading font-black text-slate-900 dark:text-white leading-tight">
                                         {profiles[selectedAssoc.app.userId]?.fullName}
                                       </h2>
                                       <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 flex items-center gap-1.5 mt-1">
                                           <Briefcase className="w-3.5 h-3.5" /> {jobs[selectedAssoc.app.jobId]?.title || 'Unknown Role'}
                                       </p>
                                   </div>
                               </div>
                               <button onClick={() => setSelectedAssoc(null)} className="p-2 -mr-2 -mt-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors absolute top-6 right-6 z-20">
                                  <X className="w-5 h-5 text-slate-500" />
                               </button>
                           </div>

                           <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-50/30 dark:bg-[#030712]/50 custom-scrollbar flex flex-col gap-6">
                               
                               {!selectedAssoc.asm.aiEvaluation && (
                                   <div className="p-8 rounded-[20px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center flex flex-col items-center">
                                       <Bot className="w-10 h-10 text-slate-300 dark:text-slate-600 mb-2" />
                                       <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">Evaluation Pending</h4>
                                       <p className="text-xs text-slate-500 mt-1 max-w-sm">The assessment is either incomplete or the AI evaluation has not yet been processed.</p>
                                   </div>
                               )}

                               {selectedAssoc.asm.aiEvaluation && (
                                   <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                       {/* Left Column: AI Breakdown */}
                                       <div className="space-y-6">
                                           <div className="p-5 rounded-[20px] bg-gradient-to-br from-indigo-50/50 to-white dark:from-indigo-900/10 dark:to-slate-900/50 border border-indigo-100 dark:border-indigo-800/50 shadow-sm flex items-center gap-6 relative overflow-hidden">
                                               <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none"><Gauge className="w-32 h-32"/></div>
                                               <div className="shrink-0 flex flex-col items-center relative z-10">
                                                   <div className="relative w-20 h-20">
                                                       <svg className="w-20 h-20 transform -rotate-90">
                                                          <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-slate-200 dark:text-slate-800" />
                                                          <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="6" fill="transparent" strokeDasharray={226} strokeDashoffset={226 - (226 * selectedAssoc.asm.aiEvaluation.totalScore) / 100} className={selectedAssoc.asm.aiEvaluation.totalScore >= 80 ? 'text-emerald-500' : selectedAssoc.asm.aiEvaluation.totalScore < 50 ? 'text-rose-500' : 'text-indigo-500'} />
                                                       </svg>
                                                       <div className="absolute inset-0 flex items-center justify-center">
                                                           <span className="text-lg font-black text-slate-900 dark:text-white">{selectedAssoc.asm.aiEvaluation.totalScore}%</span>
                                                       </div>
                                                   </div>
                                                   <span className="text-[10px] font-bold uppercase text-slate-500 mt-2">Combined Score</span>
                                               </div>
                                               <div className="flex-1 relative z-10">
                                                    <p className="text-xs font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-1.5"><BrainCircuit className="w-3.5 h-3.5 text-indigo-500"/> AI Recommendation</p>
                                                    <span className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-wider inline-flex items-center gap-1 border ${selectedAssoc.asm.aiEvaluation.recommendation === 'Pass' ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-800/50' : selectedAssoc.asm.aiEvaluation.recommendation === 'Fail' ? 'bg-rose-50 text-rose-700 border-rose-200 dark:border-rose-800/50 dark:bg-rose-500/10 dark:text-rose-400' : 'bg-amber-50 text-amber-700 border-amber-200 dark:border-amber-800/50 dark:bg-amber-500/10 dark:text-amber-400'}`}>
                                                        {selectedAssoc.asm.aiEvaluation.recommendation === 'Review' ? 'Needs Review' : selectedAssoc.asm.aiEvaluation.recommendation}
                                                    </span>
                                                    <p className="text-[11px] font-medium text-slate-500 mt-2">Confidence Level: <span className="font-bold text-slate-700 dark:text-slate-300">{selectedAssoc.asm.aiEvaluation.confidenceLevel}</span></p>
                                               </div>
                                           </div>

                                           <div className="p-5 rounded-[20px] bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                                               <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2"><ListChecks className="w-4 h-4 text-slate-400"/> Key Strengths</h3>
                                               <ul className="space-y-2">
                                                   {selectedAssoc.asm.aiEvaluation.strengths.slice(0,3).map((str, i) => (
                                                        <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                                                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                                                            <span>{str}</span>
                                                        </li>
                                                   ))}
                                               </ul>
                                               
                                               <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2 pt-2"><AlertTriangle className="w-4 h-4 text-rose-400"/> Weaknesses / Gaps</h3>
                                               <ul className="space-y-2">
                                                   {selectedAssoc.asm.aiEvaluation.weaknesses.slice(0,3).map((str, i) => (
                                                        <li key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-400">
                                                            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                                                            <span>{str}</span>
                                                        </li>
                                                   ))}
                                               </ul>
                                           </div>
                                       </div>

                                       <div className="space-y-6">
                                           {/* Responses Preview */}
                                           <div className="p-5 rounded-[20px] bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm overflow-y-auto max-h-[350px] custom-scrollbar space-y-6">
                                                <h3 className="text-sm font-bold text-slate-900 dark:text-white sticky top-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm pb-2">Candidate Responses</h3>
                                                {selectedAssoc.asm.questions.map((q, i) => (
                                                    <div key={q.id} className="pb-4 border-b border-slate-100 dark:border-slate-800/80 last:border-0">
                                                        <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Q{i+1}: {q.text}</p>
                                                        <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-100 dark:border-slate-700/50">
                                                            <p className="text-xs text-slate-600 dark:text-slate-400 font-medium">"{selectedAssoc.asm.answers[q.id] || 'No answer provided'}"</p>
                                                        </div>
                                                    </div>
                                                ))}
                                           </div>

                                           {/* Decision Panel */}
                                           <div className="p-5 rounded-[20px] bg-slate-900 dark:bg-slate-800 text-white shadow-xl relative overflow-hidden">
                                               <h3 className="text-sm font-bold flex items-center gap-2 mb-4 relative z-10"><UserCheck className="w-4 h-4 text-indigo-400"/> Internal Evaluation Result</h3>
                                               <div className="relative z-10 space-y-4">
                                                   <div className="grid grid-cols-2 md:grid-cols-4 gap-2 pt-2">
                                                        <button onClick={() => handleValidationAction('Approved')} className="col-span-2 md:col-span-2 px-3 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-[12px] text-xs font-bold transition-colors shadow-sm cursor-pointer border border-emerald-400">
                                                            Pass Assessment
                                                        </button>
                                                        <button onClick={() => handleValidationAction('Manual Review')} className="col-span-2 md:col-span-1 px-3 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-200 rounded-[12px] text-xs font-bold transition-colors cursor-pointer">
                                                            Review
                                                        </button>
                                                        <button onClick={() => handleValidationAction('Rejected')} className="col-span-2 md:col-span-1 px-3 py-2.5 bg-slate-800 hover:bg-rose-900 border border-slate-700 text-white rounded-[12px] text-xs font-bold transition-colors cursor-pointer">
                                                            Fail
                                                        </button>
                                                   </div>
                                               </div>
                                           </div>
                                       </div>
                                   </div>
                               )}
                           </div>
                       </motion.div>
                    </>
                )}
            </AnimatePresence>

        </div>
    );
};

export default AdminAssessmentsPage;
