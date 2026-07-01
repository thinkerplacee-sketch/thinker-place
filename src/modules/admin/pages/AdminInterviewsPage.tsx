import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { api, InterviewSchedule, ApplicationContext, Job, CandidateProfile } from '../../../lib/db';
import { Link, useNavigate } from 'react-router-dom';
import {
  BrainCircuit, Search, Bell, Plus, FileText, CheckCircle2, Users,
  Clock, ShieldCheck, Mail, Briefcase, Zap, Calendar, Target, ListOrdered,
  PlayCircle, AlertCircle, AlertTriangle, ChevronRight, TrendingUp, X, Heart, PieChart, Sparkles, Filter, Settings, FileSearch, Flag, Camera, Mic, Video, VideoOff, MicOff, HardDrive, DownloadCloud, Activity, Database, Bot, CalendarClock, BellRing, UserCheck, CloudUpload, Captions
} from 'lucide-react';

import { LiveVideoRoom } from '../../../components/LiveVideoRoom';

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

export const AdminInterviewsPage = () => {
    const [interviews, setInterviews] = useState<InterviewSchedule[]>([]);
    const [stats, setStats] = useState({ scheduledToday: 0, scheduledThisWeek: 0, confirmationPending: 0, rescheduleReq: 0, completed: 0, noShows: 0 });
    
    const [applications, setApplications] = useState<(ApplicationContext & { job: Job; profile: CandidateProfile })[]>([]);
    const [jobsData, setJobsData] = useState<Job[]>([]);
    const [transcriptsData, setTranscriptsData] = useState<any>({});
    const [summariesData, setSummariesData] = useState<any>({});
    
    // UI states
    const [isCreatorOpen, setIsCreatorOpen] = useState(false);
    const [isRoomOpen, setIsRoomOpen] = useState<{isOpen: boolean, intv: any | null}>({ isOpen: false, intv: null });
    const [isLiveRoomOpen, setIsLiveRoomOpen] = useState<{isOpen: boolean, intv: any | null}>({ isOpen: false, intv: null });
    const [isTranscriptOpen, setIsTranscriptOpen] = useState<{isOpen: boolean, intv: any | null}>({ isOpen: false, intv: null });
    const [isStorageSettingsOpen, setIsStorageSettingsOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('Schedule');
    const [searchQuery, setSearchQuery] = useState('');
    const [quickFilter, setQuickFilter] = useState<string | null>(null);
    
    const tabs = ['Schedule', 'Live Interview Rooms', 'AI Video Interview', 'Recordings & Transcripts', 'HR Review'];

    useEffect(() => {
        loadData();
        const handleDbUpdate = () => loadData();
        window.addEventListener('db_updated', handleDbUpdate);
        return () => window.removeEventListener('db_updated', handleDbUpdate);
    }, []);

    const loadData = () => {
        const allInts = api.getAllInterviews();
        setInterviews(allInts);

        const dbRaw = localStorage.getItem('hiresync_enterprise_db_v2');
        const dbParsed = dbRaw ? JSON.parse(dbRaw) : {};
        setTranscriptsData(dbParsed.interviewTranscripts || {});
        setSummariesData(dbParsed.interviewSummaries || {});

        const allApps = api.getAllApplications();
        const profiles = dbParsed.candidateProfiles || {};
        const allJobs = Object.values(dbParsed.jobs || {}) as Job[];
        setJobsData(allJobs);
        
        const validApps = allApps.filter(a => ['Shortlisted', 'Assessment Passed', 'Assessment Not Applicable', 'Ready for Interview', 'Interview Scheduled'].includes(a.stage)).map(a => {
            const job = allJobs.find(j => j.id === a.jobId);
            const profile = profiles[a.userId];
            return { ...a, job: job!, profile: profile! };
        }).filter(a => a.job && a.profile);
        
        setApplications(validApps);
        
        let today = 0, week = 0, pending = 0, resch = 0, completed = 0, noShows = 0;
        const now = new Date();
        
        allInts.forEach(int => {
           if (int.status === 'Completed') completed++;
           if (int.status === 'Candidate Confirmation Pending') pending++;
           if (int.status === 'Reschedule Requested') resch++;
           if (int.status === 'Candidate No-Show' || int.status === 'Interviewer No-Show') noShows++;
           
           if (int.scheduledDate) {
             if (new Date(int.scheduledDate).toDateString() === now.toDateString()) today++;
             const intDate = new Date(int.scheduledDate);
             const diffTime = Math.abs(intDate.valueOf() - now.valueOf());
             if (diffTime < 7 * 24 * 60 * 60 * 1000) week++;
           }
        });
        setStats({ scheduledToday: today, scheduledThisWeek: week, confirmationPending: pending, rescheduleReq: resch, completed, noShows });
        setTimeout(() => setLoading(false), 300);
    };

    const getDBProfiles = () => {
        const data = localStorage.getItem('hiresync_enterprise_db_v2');
        return data ? JSON.parse(data).candidateProfiles || {} : {};
    };
    const getDBJobs = () => {
        const data = localStorage.getItem('hiresync_enterprise_db_v2');
        return data ? JSON.parse(data).jobs || {} : {};
    };

    if (loading) {
       return <DashboardSkeleton />;
    }

    const filteredInterviews = interviews.filter(intv => {
        let isValidTab = false;
        if (activeTab === 'Schedule') isValidTab = true;
        else if (activeTab === 'Live Interview Rooms') isValidTab = intv.status === 'Confirmed' && intv.interviewType === 'HR Live Video Interview';
        else if (activeTab === 'AI Video Interview') isValidTab = intv.status === 'Scheduled' || intv.interviewType === 'AI Video Interview';
        else if (activeTab === 'Recordings & Transcripts') isValidTab = intv.status === 'Completed';
        else if (activeTab === 'HR Review') isValidTab = intv.status === 'Completed' && summariesData[intv.id];

        if (!isValidTab) return false;

        if (quickFilter) {
            if (quickFilter === 'Today') {
                if (new Date(intv.scheduledAt).toDateString() !== new Date().toDateString()) return false;
            } else if (quickFilter === 'ConfirmationPending') {
                if (intv.status !== 'Candidate Confirmation Pending') return false;
            } else if (quickFilter === 'AIReady') {
                if (intv.status !== 'Scheduled') return false;
            } else if (quickFilter === 'Uploaded') {
                if (intv.status !== 'Completed') return false;
            } else if (quickFilter === 'TranscriptPending') {
                if (intv.status !== 'Completed' || transcriptsData[intv.id]) return false;
            } else if (quickFilter === 'SummaryPending') {
                if (intv.status !== 'Completed' || summariesData[intv.id]) return false;
            } else if (quickFilter === 'HRReviewPending') {
                if (intv.status !== 'Completed' || !summariesData[intv.id]) return false;
            }
        }

        if (searchQuery.trim() !== '') {
            const app = applications.find(a => a.id === intv.applicationId);
            const searchStr = `${app?.profile?.fullName || ''} ${jobsData.find(j => j.id === app?.jobId)?.title || ''}`.toLowerCase();
            if (!searchStr.includes(searchQuery.toLowerCase())) return false;
        }

        return true;
    });

    return (
        <div className="admin-overview-page group/admin w-full min-h-screen relative overflow-hidden">
            {/* Same background setup as Admin Overview */}
            <div className="fixed inset-0 pointer-events-none z-0 dark:bg-[#030712] bg-[#f8fafc] transition-colors duration-700">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/80 dark:opacity-0 transition-opacity duration-700" />
                <div className="absolute inset-0 opacity-100 dark:opacity-0 pointer-events-none bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />

                <div className="absolute inset-0 bg-gradient-to-br from-[#030712] via-[#0f172a] to-[#1e1b4b] opacity-0 dark:opacity-100 transition-opacity duration-700" />
                <div className="absolute inset-0 opacity-0 dark:opacity-100 pointer-events-none bg-[linear-gradient(to_right,#0ef_1px,transparent_1px),linear-gradient(to_bottom,#0ef_1px,transparent_1px)] bg-[size:32px_32px] opacity-[0.03]" />
                
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-200/40 dark:bg-indigo-600/10 blur-[140px] mix-blend-multiply dark:mix-blend-screen transition-colors duration-700 animate-[pulse_12s_ease-in-out_infinite]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-violet-200/40 dark:bg-cyan-600/10 blur-[120px] mix-blend-multiply dark:mix-blend-screen transition-colors duration-700 animate-[pulse_15s_ease-in-out_infinite_2s]" />
            </div>

            <div className="max-w-[1400px] h-full overflow-y-auto mx-auto space-y-8 relative z-10 pb-16 px-4 sm:px-6 lg:px-8 pt-6">
                
                {/* 1. Interview Overview Header */}
                <PremiumGlassCard className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-l-4 border-l-indigo-500">
                    <div className="flex gap-6 items-center">
                        <PremiumIcon icon={Video} />
                        <div>
                            <div className="inline-flex items-center gap-2 mb-2">
                                <span className="bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-500/30">
                                    THINK • CREATE • IMPLEMENT
                                </span>
                            </div>
                            <h1 className="text-3xl font-bold font-display text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-indigo-900 dark:from-white dark:to-indigo-200 tracking-tight">Interview Intelligence Center</h1>
                            <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mt-1 max-w-xl">
                                Schedule, record, analyse and review candidate interviews with AI-assisted precision.
                            </p>
                        </div>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-3">
                        <button onClick={() => setIsStorageSettingsOpen(true)} className="px-4 py-2 bg-white/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-sm font-bold shadow-sm transition-all flex items-center gap-2 border border-slate-200 dark:border-slate-700">
                           <HardDrive className="w-4 h-4 text-slate-500 dark:text-slate-400" /> Recording Settings
                        </button>
                        <button onClick={() => setActiveTab('AI Interview')} className="px-4 py-2 bg-white/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-sm font-bold shadow-sm transition-all flex items-center gap-2 border border-slate-200 dark:border-slate-700">
                           <PlayCircle className="w-4 h-4 text-slate-500 dark:text-slate-400" /> Open AI Queue
                        </button>
                        <button onClick={() => loadData()} className="p-2.5 bg-white/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl transition-all border border-slate-200 dark:border-slate-700">
                           <Activity className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                        </button>
                        <button onClick={() => setIsCreatorOpen(true)} className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl text-sm font-bold shadow-md shadow-indigo-500/25 transition-all flex items-center gap-2">
                            <Calendar className="w-4 h-4" /> Schedule Interview
                        </button>
                    </div>
                </PremiumGlassCard>

                {/* 2. Top Metric Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        { 
                            label: 'Scheduled Interviews', subtitle: 'Total interviews planned', count: interviews.length, 
                            icon: CalendarClock, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-100 dark:bg-indigo-500/20',
                            border: 'border-indigo-200 dark:border-indigo-500/30',
                            tab: 'Schedule', filter: null 
                        },
                        { 
                            label: 'Today’s Interviews', subtitle: 'Interviews scheduled today', count: stats.scheduledToday, 
                            icon: Clock, color: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-100 dark:bg-violet-500/20',
                            border: 'border-violet-200 dark:border-violet-500/30',
                            tab: 'Schedule', filter: 'Today' 
                        },
                        { 
                            label: 'Awaiting Confirmation', subtitle: 'Candidates yet to confirm', count: stats.confirmationPending, 
                            icon: BellRing, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-100 dark:bg-amber-500/20',
                            border: 'border-amber-200 dark:border-amber-500/30',
                            tab: 'Schedule', filter: 'ConfirmationPending' 
                        },
                        { 
                            label: 'AI Interview Ready', subtitle: 'Ready for AI interview round', count: interviews.filter(i => i.status === 'Scheduled').length, 
                            icon: Sparkles, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-100 dark:bg-blue-500/20',
                            border: 'border-blue-200 dark:border-blue-500/30',
                            tab: 'AI Interview', filter: 'AIReady' 
                        },
                        { 
                            label: 'Recordings Uploaded', subtitle: 'Videos saved successfully', count: stats.completed, 
                            icon: CloudUpload, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-100 dark:bg-emerald-500/20',
                            border: 'border-emerald-200 dark:border-emerald-500/30',
                            tab: 'Recordings & Transcripts', filter: 'Uploaded' 
                        },
                        { 
                            label: 'Transcripts Pending', subtitle: 'Recordings awaiting transcript', count: interviews.filter(i => i.status === 'Completed' && !transcriptsData[i.id]).length, 
                            icon: Captions, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-100 dark:bg-amber-500/20',
                            border: 'border-amber-200 dark:border-amber-500/30',
                            tab: 'Recordings & Transcripts', filter: 'TranscriptPending' 
                        },
                        { 
                            label: 'Summaries Pending', subtitle: 'AI summaries awaiting generation', count: interviews.filter(i => i.status === 'Completed' && !summariesData[i.id]).length, 
                            icon: FileSearch, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-100 dark:bg-amber-500/20',
                            border: 'border-amber-200 dark:border-amber-500/30',
                            tab: 'Recordings & Transcripts', filter: 'SummaryPending' 
                        },
                        { 
                            label: 'HR Review Pending', subtitle: 'Interviews awaiting HR review', count: interviews.filter(i => i.status === 'Completed' && summariesData[i.id]).length, 
                            icon: UserCheck, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-100 dark:bg-emerald-500/20',
                            border: 'border-emerald-200 dark:border-emerald-500/30',
                            tab: 'HR Review', filter: 'HRReviewPending' 
                        },
                    ].map((h, i) => {
                        const Icon = h.icon;
                        return (
                            <PremiumGlassCard 
                                key={i} 
                                className="!p-5 cursor-pointer hover:border-indigo-300 dark:hover:border-indigo-500/50 group flex flex-col justify-between" 
                                onClick={() => { setActiveTab(h.tab); setQuickFilter(h.filter); }}
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${h.bg} ${h.color} border ${h.border} shadow-sm group-hover:scale-110 transition-transform duration-300`}>
                                        <Icon className="w-6 h-6" />
                                    </div>
                                    <div className="flex flex-col items-end">
                                        <p className="text-3xl font-black text-slate-900 dark:text-white leading-none">{h.count}</p>
                                        <p className="text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest">Live count</p>
                                    </div>
                                </div>
                                <div>
                                    <p className="text-[14px] font-bold text-slate-800 dark:text-slate-200">{h.label}</p>
                                    <p className="text-[12px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">{h.subtitle}</p>
                                </div>
                            </PremiumGlassCard>
                        );
                    })}
                </div>

                {/* Tabs UI */}
                <div className="flex bg-slate-200/50 dark:bg-slate-800/50 p-1.5 rounded-2xl overflow-x-auto hidden-scrollbar snap-x">
                    {tabs.map(tab => (
                        <button
                            key={tab}
                            onClick={() => { setActiveTab(tab); setQuickFilter(null); }}
                            className={`px-6 py-2.5 rounded-xl font-bold text-sm whitespace-nowrap transition-all duration-300 snap-center ${activeTab === tab ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-800/50'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* 3. Search and Filter Bar */}
                <PremiumGlassCard className="!p-4" hoverLift={false}>
                    <div className="flex flex-col md:flex-row gap-4 items-center">
                        <div className="relative flex-1 w-full">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={`Search ${activeTab.toLowerCase()} queue...`} className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-white transition-all" />
                        </div>
                        <div className="flex gap-2 w-full md:w-auto">
                            {quickFilter && (
                                <button onClick={() => setQuickFilter(null)} className="whitespace-nowrap px-4 py-2 bg-indigo-50 dark:bg-indigo-500/20 border border-indigo-200 dark:border-indigo-500/30 rounded-xl text-sm font-bold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/30 transition-colors flex items-center gap-2">
                                    Clear Filter
                                </button>
                            )}
                            <button className="whitespace-nowrap px-4 py-2 bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center gap-2">
                                <Filter className="w-4 h-4" /> Filters
                            </button>
                        </div>
                    </div>
                </PremiumGlassCard>

                {/* 4. Tab Content */}
                <div className="space-y-4">
                    {filteredInterviews.length === 0 ? (
                        <PremiumGlassCard className="flex flex-col items-center justify-center p-12 text-center text-slate-500 dark:text-slate-400">
                            <Search className="w-12 h-12 mb-4 opacity-50 text-indigo-400" />
                            <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Queue Empty</h4>
                            <p className="text-sm font-medium">No candidates are currently in the {activeTab} queue.</p>
                        </PremiumGlassCard>
                    ) : (
                        <div className="grid grid-cols-1 gap-4">
                            {filteredInterviews
                                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                                .map(intv => {
                                    const app = applications.find(a => a.id === intv.applicationId);
                                    if (!app) return null;
                                    
                                    return (
                                        <PremiumGlassCard key={intv.id} className="!p-0 overflow-hidden">
                                            <div className="p-6 flex flex-col md:flex-row gap-6 md:items-center relative z-10">
                                                <div className="flex items-center gap-4 flex-[2]">
                                                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-100 to-violet-100 dark:from-indigo-900/50 dark:to-violet-900/50 border border-indigo-200 dark:border-indigo-700/50 flex items-center justify-center text-indigo-700 dark:text-indigo-300 font-bold shrink-0 shadow-sm text-lg">
                                                        {app.profile?.fullName?.charAt(0) || '?'}
                                                    </div>
                                                    <div>
                                                        <h4 className="font-bold text-slate-900 dark:text-white text-base leading-tight flex items-center gap-2 mb-1">
                                                            {app.profile?.fullName}
                                                            {intv.status === 'Completed' && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                                                        </h4>
                                                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{app.job?.title}</p>
                                                        <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wide">
                                                            <div className="flex items-center gap-1"><Video className="w-3 h-3 text-indigo-500" /> {intv.interviewType}</div>
                                                            <div className="flex items-center gap-1">
                                                                <Calendar className="w-3 h-3 text-emerald-500" /> {intv.scheduledDate ? new Date(intv.scheduledDate).toLocaleDateString() : 'Unscheduled'}
                                                            </div>
                                                            {intv.startTime && <div className="flex items-center gap-1"><Clock className="w-3 h-3 text-amber-500" /> {intv.startTime}</div>}
                                                        </div>
                                                    </div>
                                                </div>
                                                
                                                <div className="flex flex-col gap-3 flex-[1.5] min-w-[220px]">
                                                    <div className="flex justify-between items-center text-xs">
                                                        <span className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">Status</span>
                                                        <StatusBadge status={intv.status} />
                                                    </div>
                                                    {activeTab === 'Schedule' && (
                                                        <>
                                                        <div className="flex justify-between items-center text-xs">
                                                            <span className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">Confirmation</span>
                                                            <span className="text-slate-700 dark:text-slate-300 font-bold">{intv.status === 'Candidate Confirmation Pending' ? 'Pending' : 'Confirmed'}</span>
                                                        </div>
                                                        <div className="flex justify-between items-center text-xs">
                                                            <span className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">Readiness</span>
                                                            <span className="text-slate-700 dark:text-slate-300 font-bold">{intv.status === 'Scheduled' ? 'Pending' : (intv.status === 'Completed' ? 'Passed' : 'Pending')}</span>
                                                        </div>
                                                        </>
                                                    )}
                                                    {activeTab === 'AI Interview' && (
                                                        <>
                                                        <div className="flex justify-between items-center text-xs">
                                                            <span className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">Question Set</span>
                                                            <span className="text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1"><BrainCircuit className="w-3 h-3 text-indigo-500" /> Auto-Generated</span>
                                                        </div>
                                                        <div className="flex justify-between items-center text-xs">
                                                            <span className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">Recording</span>
                                                            <span className="text-slate-700 dark:text-slate-300 font-bold font-mono text-[11px]">00:00:00</span>
                                                        </div>
                                                        </>
                                                    )}
                                                    {activeTab === 'Recordings & Transcripts' && (
                                                        <>
                                                        <div className="flex justify-between items-center text-xs">
                                                            <span className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">Drive Upload</span>
                                                            <span className="text-emerald-500 font-bold">Uploaded (Saver)</span>
                                                        </div>
                                                        <div className="flex justify-between items-center text-xs">
                                                            <span className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">Transcript</span>
                                                            <span className={transcriptsData[intv.id] ? "text-slate-700 dark:text-slate-300 font-bold" : "text-amber-500 font-bold"}>{transcriptsData[intv.id] ? 'Generated' : 'Pending'}</span>
                                                        </div>
                                                        <div className="flex justify-between items-center text-xs">
                                                            <span className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">Summary</span>
                                                            <span className={summariesData[intv.id] ? "text-slate-700 dark:text-slate-300 font-bold" : "text-amber-500 font-bold"}>{summariesData[intv.id] ? 'Generated' : 'Pending'}</span>
                                                        </div>
                                                        </>
                                                    )}
                                                    {activeTab === 'HR Review' && (
                                                        <>
                                                        <div className="flex justify-between items-center text-xs">
                                                            <span className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">AI Eval Status</span>
                                                            <span className="text-emerald-500 font-bold flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Completed</span>
                                                        </div>
                                                        <div className="flex justify-between items-center text-xs">
                                                            <span className="text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest">HR Review</span>
                                                            <span className="text-amber-500 font-bold">Pending Review</span>
                                                        </div>
                                                        </>
                                                    )}
                                                </div>

                                                <div className="flex flex-row md:flex-col items-center justify-center md:items-stretch gap-2 md:border-l md:border-slate-200 md:dark:border-slate-700 md:pl-6 flex-[1]">
                                                    {activeTab === 'Schedule' && (
                                                        <>
                                                        <button className="w-full px-4 py-2 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20 rounded-xl text-xs font-bold hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors whitespace-nowrap">Reschedule</button>
                                                        <button className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap">Send Reminder</button>
                                                        </>
                                                    )}
                                                    {activeTab === 'Live Interview Rooms' && (
                                                        <>
                                                        <button className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap flex items-center justify-center gap-2"><Mail className="w-4 h-4"/> Share Link</button>
                                                        <button onClick={() => setIsLiveRoomOpen({isOpen: true, intv: { ...intv, app }})} className="w-full px-4 py-2 bg-emerald-600 dark:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md hover:bg-emerald-700 dark:hover:bg-emerald-600 transition-colors whitespace-nowrap flex items-center justify-center gap-2">
                                                            <Video className="w-4 h-4" /> Join Call
                                                        </button>
                                                        </>
                                                    )}
                                                    {activeTab === 'AI Video Interview' && (
                                                        <>
                                                        <button className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap">Generate Questions</button>
                                                        <button className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-xl text-xs font-bold whitespace-nowrap flex items-center justify-center gap-2 cursor-default">
                                                            Awaiting Candidate
                                                        </button>
                                                        </>
                                                    )}
                                                    {activeTab === 'Recordings & Transcripts' && (
                                                        <>
                                                        <button className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap flex items-center justify-center gap-2"><PlayCircle className="w-4 h-4"/> View Recording</button>
                                                        <button onClick={() => setIsTranscriptOpen({isOpen: true, intv: { ...intv, app }})} className="w-full px-4 py-2 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20 rounded-xl text-xs font-bold hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors whitespace-nowrap flex items-center justify-center gap-2">
                                                            <FileText className="w-4 h-4" /> {transcriptsData[intv.id] ? 'View' : 'Generate'} Transcript
                                                        </button>
                                                        </>
                                                    )}
                                                    {activeTab === 'HR Review' && (
                                                        <>
                                                        <button onClick={() => setIsTranscriptOpen({isOpen: true, intv: { ...intv, app }})} className="w-full px-4 py-2 bg-indigo-600 dark:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-colors whitespace-nowrap flex items-center justify-center gap-2">
                                                            <ShieldCheck className="w-4 h-4" /> Open HR Review
                                                        </button>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </PremiumGlassCard>
                                    );
                                })}
                        </div>
                    )}
                </div>
            </div>

            {/* Live Video Interview Room Modal */}
            <AnimatePresence>
                {isLiveRoomOpen.isOpen && isLiveRoomOpen.intv && (
                    <LiveVideoRoom 
                        interviewId={isLiveRoomOpen.intv.id} 
                        userId="hr-admin" 
                        userName="HR Admin" 
                        isHost={true} 
                        onClose={() => setIsLiveRoomOpen({isOpen: false, intv: null})} 
                    />
                )}
            </AnimatePresence>
            
            {/* Transcript and Summary Workspace */}
            <AnimatePresence>
                {isTranscriptOpen.isOpen && isTranscriptOpen.intv && (
                    <TranscriptWorkspace 
                        interview={isTranscriptOpen.intv} 
                        onClose={() => setIsTranscriptOpen({isOpen: false, intv: null})} 
                    />
                )}
            </AnimatePresence>

            {/* Schedule Creator Modal limits to basic fields keeping unchanged function */}
            <AnimatePresence>
                {isCreatorOpen && (
                    <InterviewCreatorDrawer 
                        onClose={() => { setIsCreatorOpen(false); loadData(); }} 
                        applications={applications}
                    />
                )}
            </AnimatePresence>
            
            {/* Storage Settings */}
            <AnimatePresence>
                {isStorageSettingsOpen && (
                   <StorageOptimizationSettings onClose={() => setIsStorageSettingsOpen(false)} />
                )}
            </AnimatePresence>
        </div>
    );
};

/* ========================================= */
/* MODALS & WORKSPACES                      */
/* ========================================= */

// 8. TRANSCRIPT & SUMMARY
function TranscriptWorkspace({ interview, onClose }: any) {
    const app = interview.app;
    
    // Load data specific to this interview
    const [transcript, setTranscript] = useState<any>(null);
    const [summary, setSummary] = useState<any>(null);

    useEffect(() => {
        const dbRaw = localStorage.getItem('hiresync_enterprise_db_v2');
        if (dbRaw) {
            const dbParsed = JSON.parse(dbRaw);
            const t = Object.values(dbParsed.interviewTranscripts || {}).find((x: any) => x.interviewId === interview.id);
            const s = Object.values(dbParsed.interviewSummaries || {}).find((x: any) => x.interviewId === interview.id);
            if (t) setTranscript(t);
            if (s) setSummary(s);
        }
    }, [interview.id]);

    const handleRetry = async () => {
        if (!transcript?.googleDriveFileId && !interview.googleDriveFileId && !interview.recordingUrl) {
            alert("Recording file is not available. Transcript cannot be generated.");
            return;
        }
        
        try {
            const res = await fetch("/api/interview/generate-transcript-summary", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                      interviewId: interview.id,
                      candidateName: app.profile?.fullName,
                      jobDescription: app.job?.description,
                      googleDriveFileId: transcript?.googleDriveFileId || interview.id
                  })
              });
            const resData = await res.json();
            if (resData.status === "success" && resData.data) {
                alert("Successfully explicitly regenerated transcript and summary.");
                // Update local storage directly for instantaneous update
                const dbRaw = localStorage.getItem('hiresync_enterprise_db_v2');
                if (dbRaw) {
                    const dbParsed = JSON.parse(dbRaw);
                    const tId = transcript?.id || `trk-${Date.now()}`;
                    const sId = summary?.id || `sum-${Date.now()}`;
                    
                    dbParsed.interviewTranscripts[tId] = {
                         id: tId,
                         transcriptStatus: 'Generated',
                         googleDriveFileId: transcript?.googleDriveFileId || interview.id,
                         interviewId: interview.id,
                         fullTranscript: resData.data.fullTranscript,
                         questionWiseTranscript: resData.data.questionWiseTranscript || []
                    };
                    dbParsed.interviewSummaries[sId] = {
                         id: sId,
                         interviewId: interview.id,
                         ...resData.data.summary,
                         summaryStatus: 'Generated'
                    };
                    localStorage.setItem('hiresync_enterprise_db_v2', JSON.stringify(dbParsed));
                    setTranscript(dbParsed.interviewTranscripts[tId]);
                    setSummary(dbParsed.interviewSummaries[sId]);
                }
            } else {
                alert("Generation failed");
            }
        } catch (e) {
            alert("Failed to regenerate.");
        }
    };
    
    return (
        <div className="fixed inset-0 z-[60] flex justify-end">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm z-40" onClick={onClose} />
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="w-full max-w-[1200px] h-full bg-slate-50 dark:bg-[#0f172a] shadow-2xl z-50 flex flex-col relative border-l border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="px-8 py-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between shrink-0">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <span className="bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400 text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded">AI Summary & Transcript Workspace</span>
                        </div>
                        <h2 className="text-2xl font-bold font-display text-slate-900 dark:text-white">Interview Review: {app.profile?.fullName}</h2>
                        <p className="text-sm text-slate-500 font-medium mt-1">{app.job?.title} • {new Date(interview.scheduledDate || Date.now()).toLocaleDateString()}</p>
                    </div>
                    <button onClick={onClose} className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition-colors text-slate-500">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                
                <div className="flex-1 flex overflow-hidden">
                    {/* Transcript Section - Left Column */}
                    <div className="w-1/2 min-w-[500px] border-r border-slate-200 dark:border-slate-800 flex flex-col bg-white dark:bg-slate-900 overflow-hidden">
                         <div className="p-6 border-b border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-800/30">
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2 uppercase tracking-widest text-[11px]"><FileText className="w-4 h-4"/> Live Transcript</h3>
                                <div className="flex gap-2">
                                    <button className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors">Copy</button>
                                    <button className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors">Download</button>
                                    <button onClick={handleRetry} className="bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100 text-indigo-600 dark:text-indigo-400 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors">Regenerate</button>
                                </div>
                            </div>
                            <div className="relative mb-3">
                               <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                               <input type="text" placeholder="Search transcript or jump to question..." className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm focus:ring-2 disabled focus:ring-indigo-500 focus:outline-none" />
                            </div>
                            <div className="flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-slate-400">
                                <span>Views:</span>
                                <button className="text-indigo-600 dark:text-indigo-400">Full Text</button>
                                <button className="hover:text-slate-600 dark:hover:text-slate-300">Question-wise</button>
                                <button className="hover:text-slate-600 dark:hover:text-slate-300">Timestamps</button>
                            </div>
                         </div>
                         <div className="flex-1 overflow-y-auto p-6 space-y-6">
                             {!transcript ? (
                                 <div className="text-center p-8 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                                     <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">Transcript not generated for this interview yet.</p>
                                     <button onClick={handleRetry} className="mt-4 px-4 py-2 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold rounded-xl text-xs uppercase tracking-widest border border-indigo-100 dark:border-indigo-500/20">Fetch from Drive & Transcribe</button>
                                 </div>
                             ) : transcript.fullTranscript ? (
                                <>
                                    {transcript.fullTranscript.includes('[inaudible]') && (
                                        <div className="p-4 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-800 dark:text-amber-400 rounded-xl text-xs font-bold uppercase tracking-widest flex items-center gap-2 mb-4">
                                            <AlertTriangle className="w-4 h-4" />
                                            <span>Some parts of the recording were unclear and may appear as [inaudible].</span>
                                        </div>
                                    )}
                                    <div className="space-y-4 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed bg-slate-50 dark:bg-slate-800/30 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/50">
                                        {transcript.fullTranscript}
                                    </div>
                                    
                                    {transcript.questionWiseTranscript && transcript.questionWiseTranscript.length > 0 && (
                                        <div className="mt-8 space-y-4">
                                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4"><ListOrdered className="w-4 h-4"/> Question-wise Breakdown</h4>
                                            {transcript.questionWiseTranscript.map((qw: any, i: number) => (
                                                <div key={i} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-5 rounded-2xl">
                                                    <div className="flex justify-between items-start mb-3">
                                                        <h5 className="font-bold text-slate-800 dark:text-white text-sm">Q{qw.questionNumber}: {qw.questionText}</h5>
                                                        <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-100 dark:bg-slate-900 px-2 py-1 rounded">{qw.answerStartTime} - {qw.answerEndTime}</span>
                                                    </div>
                                                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400 leading-relaxed">{qw.candidateAnswer}</p>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                    <div className="pt-4">
                                        <button className="w-full py-3 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-dashed border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400 font-bold rounded-xl text-xs transition-colors flex justify-center items-center gap-2 uppercase tracking-widest"><Plus className="w-4 h-4"/> Add Manual Transcript Note</button>
                                    </div>
                                </>
                             ) : transcript.errorMessage ? (
                                <div className="p-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 rounded-xl text-sm font-medium">
                                    Transcript generation failed. Please retry or add manual transcript notes.
                                </div>
                             ) : null}
                         </div>
                    </div>

                    {/* AI Summary Section - Right Column */}
                    <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-slate-50 dark:bg-slate-900/50">
                         {summary ? (
                             <>
                                <PremiumGlassCard className="!p-6 border-l-4 border-l-indigo-500">
                                    <div className="flex gap-3 justify-between items-start mb-4">
                                        <h3 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2">
                                            <BrainCircuit className="w-4 h-4 text-indigo-500" /> AI Interview Summary
                                        </h3>
                                        <div className="flex gap-2 items-center">
                                            {summary.manualReviewRequired && <span className="bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400 text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full flex gap-1 items-center"><Flag className="w-3 h-3"/> Review Flagged</span>}
                                            <span className="bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full">Confidence: {summary.aiConfidenceLevel || 'High'}</span>
                                        </div>
                                    </div>
                                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed bg-white/50 dark:bg-slate-800/50 p-4 rounded-xl">
                                        {summary.overallSummary || "No overall summary generated."}
                                    </p>
                                </PremiumGlassCard>

                                <div className="grid grid-cols-2 gap-4">
                                    <PremiumGlassCard className="!p-5">
                                        <h4 className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-3 flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> Key Strengths</h4>
                                        <ul className="list-disc pl-4 text-sm font-medium text-slate-700 dark:text-slate-300 space-y-2">
                                            {summary.strengths?.map((s: string, i: number) => <li key={i}>{s}</li>)}
                                        </ul>
                                    </PremiumGlassCard>
                                    <PremiumGlassCard className="!p-5 border-l-2 border-amber-500">
                                        <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-3 flex items-center gap-1"><AlertCircle className="w-3 h-3"/> Key Concerns</h4>
                                        <ul className="list-disc pl-4 text-sm font-medium text-slate-700 dark:text-slate-300 space-y-2">
                                            {summary.concerns?.map((c: string, i: number) => <li key={i}>{c}</li>)}
                                        </ul>
                                    </PremiumGlassCard>
                                </div>
                                
                                <div className="space-y-4">
                                    <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700">
                                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Communication Quality</h4>
                                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{summary.communicationNotes}</p>
                                    </div>
                                    <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700">
                                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Technical Fit</h4>
                                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{summary.technicalFitNotes}</p>
                                    </div>
                                    <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700">
                                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Behavioral Fit</h4>
                                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{summary.behavioralNotes}</p>
                                    </div>
                                    <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700">
                                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Problem Solving</h4>
                                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{summary.problemSolvingNotes}</p>
                                    </div>
                                    <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700">
                                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Role Alignment</h4>
                                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{summary.roleAlignmentSummary}</p>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <PremiumGlassCard className="!p-5">
                                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1"><AlertCircle className="w-3 h-3"/> Missing Answers</h4>
                                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{summary.missingAnswers || 'None noted.'}</p>
                                    </PremiumGlassCard>
                                    <PremiumGlassCard className="!p-5">
                                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1"><Sparkles className="w-3 h-3"/> Important Moments</h4>
                                        <ul className="list-disc pl-4 text-sm font-medium text-slate-700 dark:text-slate-300 space-y-2">
                                            {summary.importantMoments?.map((m: string, i: number) => <li key={i}>{m}</li>)}
                                        </ul>
                                    </PremiumGlassCard>
                                </div>

                                <PremiumGlassCard className="!p-6 border-l-4 border-slate-500">
                                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Recommended Follow-up Questions for HR</h4>
                                    <div className="space-y-3 mb-4">
                                        {summary.followUpQuestions?.map((q: string, i: number) => (
                                            <div key={i} className="flex gap-3 items-start bg-white/50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700/50">
                                                <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold flex flex-shrink-0 items-center justify-center">{i + 1}</div>
                                                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{q}</p>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex gap-3 pt-4 border-t border-slate-100 dark:border-slate-700/50">
                                        <button onClick={handleRetry} className="bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 px-4 py-2 rounded-xl text-xs font-bold transition-colors">Regenerate Summary</button>
                                        <button className="bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20 hover:bg-indigo-100 px-4 py-2 rounded-xl text-xs font-bold transition-colors">Add HR Notes</button>
                                    </div>
                                </PremiumGlassCard>
                             </>
                         ) : (
                             <div className="flex items-center justify-center h-full">
                                <div className="text-center p-8 max-w-sm">
                                    <Activity className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                                    <p className="text-slate-500 dark:text-slate-400 font-medium text-sm">Summary not available. Wait for transcript generation.</p>
                                </div>
                             </div>
                         )}
                    </div>
                </div>
                
                <div className="px-8 py-6 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex gap-4 justify-end shrink-0 shadow-[0_-10px_20px_rgba(0,0,0,0.02)]">
                    <button onClick={onClose} className="px-6 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors">Close Workspace</button>
                </div>
            </motion.div>
        </div>
    );
}

// 7. STORAGE SETTINGS
function StorageOptimizationSettings({ onClose }: any) {
    const isDriveConfigured = !!(import.meta.env.VITE_GOOGLE_CLIENT_ID && import.meta.env.VITE_GOOGLE_DRIVE_FOLDER_ID);
    
    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={onClose} />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden">
                 <div className="p-8 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between items-center relative z-10">
                     <div className="flex items-center gap-4">
                         <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800/50"><HardDrive className="w-6 h-6"/></div>
                         <div>
                             <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white leading-tight">Recording Settings</h3>
                             <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">Manage video formats & Cloud Storage</p>
                         </div>
                     </div>
                     <button onClick={onClose} className="w-10 h-10 flex items-center justify-center bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-full text-slate-400 transition-colors"><X className="w-5 h-5"/></button>
                 </div>
                 
                 <div className="p-8 space-y-8 bg-slate-50 dark:bg-slate-900/50 text-sm h-[500px] overflow-y-auto">
                     
                     {/* Google Drive Status */}
                     <div className="space-y-4">
                         <label className="font-black text-slate-400 text-[10px] uppercase tracking-widest pl-2">Storage Provider</label>
                         
                         <div className="p-5 bg-white dark:bg-slate-800 border-2 border-indigo-500/50 dark:border-indigo-500/50 rounded-2xl shadow-sm">
                             <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-3">
                                   <Database className="w-5 h-5 text-indigo-500" />
                                   <p className="font-bold text-slate-900 dark:text-white text-base">Google Drive</p>
                                </div>
                                <div className={`px-2.5 py-1 rounded text-[10px] font-black uppercase tracking-wider ${isDriveConfigured ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                   {isDriveConfigured ? 'Connected' : 'Drive Not Connected'}
                                </div>
                             </div>
                             
                             {!isDriveConfigured && (
                                <div className="p-3 bg-amber-50 dark:bg-amber-500/10 rounded-xl border border-amber-200 dark:border-amber-500/20 text-xs text-amber-800 dark:text-amber-400 font-medium">
                                    Google Drive recording storage is not configured yet. Configure Drive API credentials to enable automatic video uploads.
                                </div>
                             )}
                             
                             <div className="mt-4 space-y-3">
                                 <div>
                                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 block">Drive Folder ID</label>
                                    <input type="text" value={import.meta.env.VITE_GOOGLE_DRIVE_FOLDER_ID || ''} disabled className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-500 focus:outline-none" placeholder="Not configured" />
                                 </div>
                                 <button className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/20 px-3 py-1.5 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-500/30 transition-colors">Test Connection</button>
                             </div>
                         </div>
                     </div>
                     
                     <div className="space-y-4">
                         <label className="font-black text-slate-400 text-[10px] uppercase tracking-widest pl-2">Recording Quality Default</label>
                         
                         <label className="flex items-start gap-4 p-5 bg-white dark:bg-slate-800 border-2 border-indigo-500/50 dark:border-indigo-500/50 rounded-2xl cursor-pointer shadow-sm relative overflow-hidden transition-all">
                             <div className="absolute top-0 right-0 px-3 py-1 bg-indigo-500 text-white text-[10px] font-bold uppercase tracking-widest rounded-bl-xl">Mode Active</div>
                             <input type="radio" name="rec_quality" className="mt-1.5 w-4 h-4 text-indigo-600 focus:ring-indigo-500" defaultChecked />
                             <div>
                                 <p className="font-bold text-slate-900 dark:text-white text-base">Storage Saver 480p</p>
                                 <p className="text-slate-500 dark:text-slate-400 text-xs font-medium mt-1.5 leading-relaxed">480p recording, lower bitrate. Best for reducing storage footprint. Prioritizes audio clarity for AI transcript generation.</p>
                             </div>
                         </label>
                         
                         <label className="flex items-start gap-4 p-5 bg-white dark:bg-slate-800 border-2 border-transparent hover:border-slate-200 dark:hover:border-slate-700 rounded-2xl cursor-pointer shadow-sm transition-all relative overflow-hidden">
                             <input type="radio" name="rec_quality" className="mt-1.5 w-4 h-4 text-indigo-600 focus:ring-indigo-500" />
                             <div>
                                 <p className="font-bold text-slate-900 dark:text-white text-base">High Quality Mode <span className="ml-2 text-[10px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full uppercase tracking-widest relative -top-0.5">Storage Intensive</span></p>
                                 <p className="text-slate-500 dark:text-slate-400 text-xs font-medium mt-1.5 leading-relaxed">High quality recording will use more Google Drive storage.</p>
                             </div>
                         </label>
                     </div>
                     
                     <div className="space-y-4">
                         <label className="font-black text-slate-400 text-[10px] uppercase tracking-widest pl-2">Upload & Retention Settings</label>
                         
                         <div className="grid grid-cols-2 gap-4">
                             <div>
                                 <label className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 block">Max Duration</label>
                                 <select className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-200">
                                    <option>60 Minutes</option>
                                    <option>30 Minutes</option>
                                 </select>
                             </div>
                             <div>
                                 <label className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 block">Storage Warning Threshold</label>
                                 <select className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-200">
                                    <option>80% Used</option>
                                    <option>90% Used</option>
                                 </select>
                             </div>
                         </div>
                         
                         <div className="flex items-center justify-between p-5 bg-white dark:bg-slate-800 rounded-2xl shadow-sm mt-4">
                             <div>
                                 <p className="font-bold text-slate-900 dark:text-white">Chunk Upload Enabled</p>
                                 <p className="text-slate-500 text-xs font-medium mt-1 max-w-[250px]">Upload recordings in chunks to support resumable uploads for large files.</p>
                             </div>
                             <div className="relative inline-block w-12 h-6 rounded-full bg-emerald-500 transition-colors ease-in-out duration-200 cursor-pointer">
                                 <span className="absolute left-[26px] top-1 bg-white w-4 h-4 rounded-full transition-transform duration-200 ease-in-out shadow-sm" />
                             </div>
                         </div>
                         
                         <div className="flex items-center justify-between p-5 bg-white dark:bg-slate-800 rounded-2xl shadow-sm">
                             <div>
                                 <p className="font-bold text-slate-900 dark:text-white">Transcript-First Policy</p>
                                 <p className="text-slate-500 text-xs font-medium mt-1 max-w-[250px]">Store AI transcript and summary as primary review record. Limit unnecessary video reproduction.</p>
                             </div>
                             <div className="relative inline-block w-12 h-6 rounded-full bg-emerald-500 transition-colors ease-in-out duration-200 cursor-pointer">
                                 <span className="absolute left-[26px] top-1 bg-white w-4 h-4 rounded-full transition-transform duration-200 ease-in-out shadow-sm" />
                             </div>
                         </div>
                     </div>
                     

                 </div>
                 
                 <div className="p-6 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-end">
                     <button onClick={onClose} className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-sm transition-all shadow-lg shadow-indigo-500/25">Save Configuration</button>
                 </div>
            </motion.div>
        </div>
    )
}

function StatusBadge({ status }: { status: string }) {
  let style = "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700";
  if (status === 'Confirmed' || status === 'Completed') style = "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30";
  if (status === 'Pending' || status === 'Candidate Confirmation Pending') style = "bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/30";
  if (status === 'Reschedule Requested' || status === 'Rescheduled') style = "bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/30";
  if (status === 'Cancelled' || status.includes('No-Show')) style = "bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-500/30";
  
  return (
    <span className={`px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider border ${style}`}>
      {status}
    </span>
  );
}

function InterviewCreatorDrawer({ onClose, applications }: any) {
  const [form, setForm] = useState({
    applicationId: '',
    interviewType: 'AI Video Interview' as any,
    interviewRound: 'Round 1',
    interviewMode: 'Google Meet' as any,
    scheduledDate: '',
    startTime: '',
    endTime: '',
    timezone: 'UTC',
    interviewerName: '',
    interviewerEmail: '',
    meetingLink: '',
    location: '',
    instructions: '',
    internalNotes: '',
  });

  const handleSubmit = (e: React.FormEvent, asDraft: boolean = false) => {
    e.preventDefault();
    if (!form.applicationId) return alert("Select an application");
    
    const app = applications.find((a:any) => a.id === form.applicationId);

    api.createInterview({
      ...form,
      jobId: app.jobId,
      candidateId: app.userId,
      status: asDraft ? 'Slot Selection Pending' : 'Scheduled',
      createdBy: 'admin',
      candidateConfirmationStatus: 'Pending'
    });
    
    api.updateApplicationStage(app.id, 'Interview Scheduled');
    onClose();
  };

  return (
    <>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40" />
      <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="fixed top-0 right-0 bottom-0 w-full max-w-2xl bg-white dark:bg-[#0f172a] shadow-[0_0_80px_rgba(0,0,0,0.5)] z-50 flex flex-col border-l border-slate-200 dark:border-slate-800">
         <div className="px-8 py-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900">
           <div>
             <h2 className="text-2xl font-bold font-display text-slate-900 dark:text-white">Schedule Interview</h2>
             <p className="text-sm font-medium text-slate-500 mt-1">Configure a new AI or Manual interview assignment.</p>
           </div>
           <button onClick={onClose} className="w-10 h-10 flex items-center justify-center bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-full text-slate-400 transition-colors">
             <X className="w-5 h-5" />
           </button>
         </div>

         <div className="flex-1 overflow-y-auto p-8 bg-slate-50 dark:bg-[#0f172a]">
           <form id="interview-form" className="space-y-8">
              
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 pl-1">Target Application</label>
                <select value={form.applicationId} onChange={e => setForm({...form, applicationId: e.target.value})} className="w-full px-5 py-4 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-all shadow-sm" required>
                  <option value="">Choose a shortlisted candidate...</option>
                  {applications.map((app: any) => (
                    <option key={app.id} value={app.id}>{app.profile?.fullName} - {app.job?.title}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 pl-1">Format</label>
                  <select value={form.interviewType} onChange={e => setForm({...form, interviewType: e.target.value as any})} className="w-full px-5 py-4 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-all shadow-sm">
                    <option value="AI Video Interview">AI Video Interview</option>
                    <option value="HR Interview">HR Interview</option>
                    <option value="Technical Interview">Technical Interview</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 pl-1">Stage</label>
                  <select value={form.interviewRound} onChange={e => setForm({...form, interviewRound: e.target.value})} className="w-full px-5 py-4 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-all shadow-sm">
                    <option value="Round 1">Round 1</option>
                    <option value="Round 2">Round 2</option>
                    <option value="Final Stage">Final Stage</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-6">
                <div className="col-span-3">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 pl-1">Scheduled Date</label>
                  <input type="date" value={form.scheduledDate} onChange={e => setForm({...form, scheduledDate: e.target.value})} className="w-full px-5 py-4 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-all shadow-sm [color-scheme:light] dark:[color-scheme:dark]" />
                </div>
              </div>
           </form>
         </div>

         <div className="px-8 py-6 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-end gap-4 z-10 shadow-[0_-10px_20px_rgba(0,0,0,0.02)]">
           <button type="button" onClick={onClose} className="px-6 py-3.5 text-slate-600 dark:text-slate-400 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors">Cancel</button>
           <button type="button" onClick={(e) => handleSubmit(e, false)} className="px-8 py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/25 transition-all">Schedule & Notify Sequence</button>
         </div>
      </motion.div>
    </>
  );
}

const DashboardSkeleton = () => (
    <div className="max-w-[1400px] mx-auto space-y-8 p-8 animate-pulse">
        <div className="h-40 bg-slate-200 dark:bg-slate-700 rounded-3xl w-full" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="h-32 bg-slate-200 dark:bg-slate-700 rounded-3xl" />
            <div className="h-32 bg-slate-200 dark:bg-slate-700 rounded-3xl" />
            <div className="h-32 bg-slate-200 dark:bg-slate-700 rounded-3xl" />
            <div className="h-32 bg-slate-200 dark:bg-slate-700 rounded-3xl" />
        </div>
        <div className="h-96 bg-slate-200 dark:bg-slate-700 rounded-3xl w-full" />
    </div>
);

export default AdminInterviewsPage;
