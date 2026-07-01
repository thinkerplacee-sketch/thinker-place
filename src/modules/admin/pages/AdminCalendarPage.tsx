import React, { useState, useEffect } from 'react';
import { api, InterviewSchedule, Job, CandidateProfile, ApplicationContext } from '../../../lib/db';
import { motion } from 'motion/react';
import { EventCreatorDrawer } from './AdminCalendarCreator';
import {
  CalendarDays, ChevronLeft, ChevronRight, Clock, Video, Phone, Users, MapPin, Search, Filter, 
  Bot, Sparkles, RefreshCw, CalendarPlus, Bell, ShieldAlert, FileClock, UserCheck, BellRing, AlertTriangle, PlayCircle
} from 'lucide-react';

const PremiumGlassCard = ({ children, className = "", hoverLift = true, onClick }: any) => (
    <div onClick={onClick} className={`bg-white/70 dark:bg-slate-900/60 backdrop-blur-[22px] rounded-[24px] border border-slate-200/50 dark:border-sky-300/20 shadow-lg dark:shadow-[0_24px_80px_rgba(0,0,0,0.45),0_0_40px_rgba(59,130,246,0.12)] p-6 md:p-8 relative overflow-hidden transition-all duration-500 ease-out ${hoverLift ? 'hover:-translate-y-1.5 hover:shadow-xl dark:hover:border-sky-300/40 dark:hover:shadow-[0_24px_80px_rgba(0,0,0,0.6),0_0_50px_rgba(59,130,246,0.25)]' : ''} text-left group ${className} ${onClick ? 'cursor-pointer' : ''}`}>
        <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent dark:from-white/[0.08] dark:to-transparent opacity-0 dark:opacity-100 pointer-events-none rounded-[24px]" />
        <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500/0 via-cyan-500/10 to-violet-500/0 opacity-0 group-hover:opacity-100 blur-xl transition-all duration-700 pointer-events-none" />
        <div className="absolute top-0 left-[-100%] w-1/2 h-full bg-gradient-to-r from-transparent via-white/20 dark:via-white/5 to-transparent skew-x-[-30deg] group-hover:left-[200%] transition-all duration-1000 ease-in-out pointer-events-none delay-100" />
        {children}
    </div>
);

const DashboardSkeleton = () => (
    <div className="max-w-[1400px] mx-auto space-y-8 p-8 animate-pulse relative z-10">
        <div className="h-40 bg-slate-200/50 dark:bg-slate-700/50 rounded-3xl w-full" />
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-8 gap-4">
            {[...ArrayInstance(8)].map((_,i)=><div key={i} className="h-32 bg-slate-200/50 dark:bg-slate-700/50 rounded-3xl" />)}
        </div>
        <div className="h-96 bg-slate-200/50 dark:bg-slate-700/50 rounded-3xl w-full" />
    </div>
);
const ArrayInstance = (n: number) => Array.from(Array(n));

export function AdminCalendarPage() {
  const [interviews, setInterviews] = useState<InterviewSchedule[]>([]);
  const [applications, setApplications] = useState<(ApplicationContext & { job: Job; profile: CandidateProfile })[]>([]);
  const [jobsData, setJobsData] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentWeekTop, setCurrentWeekTop] = useState(new Date());
  
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('Week View');
  const [isEventDrawerOpen, setIsEventDrawerOpen] = useState<{isOpen: boolean, event: any}>({ isOpen: false, event: null });
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);

  useEffect(() => {
    loadData();
    const handleDbUpdate = () => loadData();
    window.addEventListener('db_updated', handleDbUpdate);
    return () => window.removeEventListener('db_updated', handleDbUpdate);
  }, []);

  const loadData = () => {
    setLoading(true);
    setInterviews(api.getAllInterviews());
    
    // Hacks to get DB profiles easily
    const data = JSON.parse(localStorage.getItem('hiresync_enterprise_db_v2') || '{}');
    const profiles = data.candidateProfiles || {};
    const jobsList = data.jobs || {};
    
    setJobsData(Object.values(jobsList));

    const validApps = api.getAllApplications().map(a => {
      const job = jobsList[a.jobId];
      const profile = profiles[a.userId];
      return { ...a, job, profile };
    }).filter(a => a.job && a.profile);
    
    setApplications(validApps);
    setTimeout(() => setLoading(false), 500);
  };

  const nextWeek = () => {
    const next = new Date(currentWeekTop);
    next.setDate(next.getDate() + 7);
    setCurrentWeekTop(next);
  };

  const prevWeek = () => {
    const prev = new Date(currentWeekTop);
    prev.setDate(prev.getDate() - 7);
    setCurrentWeekTop(prev);
  };
  
  const today = () => setCurrentWeekTop(new Date());

  const getDaysInWeek = (date: Date) => {
    const start = new Date(date);
    start.setDate(start.getDate() - start.getDay()); // Sunday
    start.setHours(0,0,0,0);
    const days = [];
    for (let i = 0; i < 7; i++) {
       const d = new Date(start);
       d.setDate(start.getDate() + i);
       days.push(d);
    }
    return days;
  };
  const days = getDaysInWeek(currentWeekTop);

  const getDayInterviews = (d: Date) => {
    return interviews.filter(i => {
       if (!i.scheduledDate) return false;
       return new Date(i.scheduledDate).toDateString() === d.toDateString();
    }).sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));
  };

  if (loading) {
     return (
        <div className="admin-overview-page group/admin w-full min-h-screen relative overflow-hidden bg-[#f8fafc] dark:bg-[#030712]">
            <DashboardSkeleton />
        </div>
     );
  }

  // Calculate stats
  const scheduledInterviews = interviews.filter(i => i.status === 'Scheduled');
  const interviewsToday = interviews.filter(i => new Date(i.scheduledDate).toDateString() === new Date().toDateString());
  const confirmPending = interviews.filter(i => i.status === 'Candidate Confirmation Pending');
  const rescheduled = interviews.filter(i => i.status === 'Reschedule Requested');

  return (
    <div className="admin-overview-page group/admin w-full min-h-screen relative overflow-y-auto">
      {/* Background Magic */}
      <div className="fixed inset-0 pointer-events-none z-0 dark:bg-[#030712] bg-[#f8fafc] transition-colors duration-700">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/80 dark:opacity-0 transition-opacity duration-700" />
        <div className="absolute inset-0 opacity-100 dark:opacity-0 pointer-events-none bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
        
        <div className="absolute inset-0 bg-gradient-to-br from-[#030712] via-[#0f172a] to-[#1e1b4b] opacity-0 dark:opacity-100 transition-opacity duration-700" />
        <div className="absolute inset-0 opacity-0 dark:opacity-100 pointer-events-none bg-[linear-gradient(to_right,#0ef_1px,transparent_1px),linear-gradient(to_bottom,#0ef_1px,transparent_1px)] bg-[size:32px_32px] opacity-[0.03]" />
        
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-200/40 dark:bg-indigo-600/10 blur-[140px] mix-blend-multiply dark:mix-blend-screen transition-colors duration-700 animate-[pulse_12s_ease-in-out_infinite]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-violet-200/40 dark:bg-cyan-600/10 blur-[120px] mix-blend-multiply dark:mix-blend-screen transition-colors duration-700 animate-[pulse_15s_ease-in-out_infinite_2s]" />
      </div>

      <div className="max-w-[1400px] mx-auto space-y-6 relative z-10 pb-16 px-4 sm:px-6 lg:px-8 mt-6">
          
        {/* 1. Header Card */}
        <PremiumGlassCard className="!p-8">
            <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-6">
                <div>
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-500/10 to-violet-500/10 dark:from-indigo-400/20 dark:to-violet-400/20 border border-indigo-200/50 dark:border-indigo-500/30">
                            <CalendarDays className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
                            THINK • CREATE • IMPLEMENT
                        </span>
                    </div>
                    <h1 className="text-3xl font-bold font-display text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-indigo-900 dark:from-white dark:to-indigo-200 tracking-tight">Recruitment Calendar Intelligence</h1>
                    <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mt-1 max-w-xl">
                        Plan interviews, deadlines and hiring actions with AI-assisted scheduling clarity.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <button onClick={today} className="px-5 py-2.5 bg-white/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-sm font-bold shadow-sm transition-all flex items-center gap-2 border border-slate-200 dark:border-slate-700">
                        <Clock className="w-4 h-4 text-slate-500" /> Today
                    </button>
                    <button className="px-5 py-2.5 bg-white/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-sm font-bold shadow-sm transition-all flex items-center gap-2 border border-slate-200 dark:border-slate-700">
                        <CalendarPlus className="w-4 h-4 text-emerald-500" /> Sync Calendar
                    </button>
                    <button className="px-5 py-2.5 bg-white/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-sm font-bold shadow-sm transition-all flex items-center gap-2 border border-slate-200 dark:border-slate-700">
                        <Bot className="w-4 h-4 text-violet-500" /> AI Schedule Assistant
                    </button>
                    <button onClick={() => loadData()} className="p-3 bg-white/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl transition-all border border-slate-200 dark:border-slate-700">
                        <RefreshCw className="w-4 h-4" />
                    </button>
                    <button onClick={() => setIsCreatorOpen(true)} className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl text-sm font-bold shadow-md shadow-indigo-500/25 transition-all flex items-center gap-2">
                        <CalendarDays className="w-4 h-4" /> Create Event
                    </button>
                </div>
            </div>
        </PremiumGlassCard>

        {/* 2. Calendar Health Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            {[
                { label: 'Interviews Today', count: interviewsToday.length, icon: Clock, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-100 dark:bg-indigo-500/20' },
                { label: 'Upcoming Intv', count: scheduledInterviews.length, icon: CalendarDays, color: 'text-cyan-600 dark:text-cyan-400', bg: 'bg-cyan-100 dark:bg-cyan-500/20' },
                { label: 'Assess Deadlines', count: 0, icon: AlertTriangle, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-100 dark:bg-amber-500/20' },
                { label: 'Offer Deadlines', count: 0, icon: FileClock, color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-100 dark:bg-rose-500/20' },
                { label: 'Joining Dates', count: 0, icon: UserCheck, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-100 dark:bg-emerald-500/20' },
                { label: 'Pending Confirm', count: confirmPending.length, icon: BellRing, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-100 dark:bg-amber-500/20' },
                { label: 'Reschedule Req', count: rescheduled.length, icon: RefreshCw, color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-100 dark:bg-rose-500/20' },
                { label: 'Overdue Actions', count: 0, icon: ShieldAlert, color: 'text-red-600 dark:text-red-400', bg: 'bg-red-100 dark:bg-red-500/20' }
            ].map((kp, idx) => (
                <PremiumGlassCard key={idx} className="!p-4 flex flex-col justify-center items-center text-center cursor-pointer hover:border-indigo-300 transition-colors" hoverLift={false}>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${kp.bg} ${kp.color} mb-2`}>
                        <kp.icon className="w-4 h-4" />
                    </div>
                    <p className={`text-2xl font-black ${kp.color} leading-none`}>{kp.count}</p>
                    <p className="text-[10px] uppercase tracking-widest font-bold text-slate-500 dark:text-slate-400 mt-2 leading-tight">{kp.label}</p>
                    <p className="text-[9px] font-medium text-slate-400 mt-0.5">Live count</p>
                </PremiumGlassCard>
            ))}
        </div>

        {/* Search & Tabs */}
        <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            {/* View Tabs */}
            <div className="flex bg-slate-200/50 dark:bg-slate-800/50 p-1.5 rounded-2xl overflow-x-auto hidden-scrollbar w-full lg:w-auto">
                {['Day View', 'Week View', 'Month View', 'Agenda View'].map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-6 py-2.5 rounded-xl font-bold text-sm whitespace-nowrap transition-all duration-300 ${activeTab === tab ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-800/50'}`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            <PremiumGlassCard className="!p-2 w-full lg:w-[400px]" hoverLift={false}>
                <div className="flex gap-2 items-center">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search candidate, job, event type..." className="w-full pl-10 pr-4 py-2 bg-transparent dark:bg-transparent border-none text-sm font-medium focus:outline-none dark:text-white transition-all placeholder:text-slate-400" />
                    </div>
                    <div className="h-6 w-px bg-slate-200 dark:bg-slate-700" />
                    <button className="px-3 py-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-2">
                        <Filter className="w-4 h-4" />
                    </button>
                </div>
            </PremiumGlassCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            
            {/* 3. Smart Calendar View (Main Left) */}
            <div className="lg:col-span-3 space-y-6">
                <PremiumGlassCard className="!p-0 overflow-hidden flex flex-col min-h-[700px]">
                    <div className="p-4 md:p-6 border-b border-slate-200/50 dark:border-slate-700/50 bg-white/50 dark:bg-slate-800/20 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex gap-2">
                           <button onClick={today} className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 text-slate-700 dark:text-slate-200 rounded-xl text-sm font-bold transition-colors">Today</button>
                           <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl flex items-center p-1 shadow-sm">
                             <button onClick={prevWeek} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-500 dark:text-slate-400 transition-colors"><ChevronLeft className="w-4 h-4" /></button>
                             <span className="px-4 text-sm font-bold text-slate-900 dark:text-white">
                                 {days[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} 
                                 <span className="mx-2 text-slate-300 dark:text-slate-600">-</span>
                                 {days[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric'})}
                             </span>
                             <button onClick={nextWeek} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg text-slate-500 dark:text-slate-400 transition-colors"><ChevronRight className="w-4 h-4" /></button>
                           </div>
                        </div>
                        <div className="flex items-center gap-4 text-xs font-bold text-slate-500 dark:text-slate-400">
                            <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-emerald-500" /> Confirmed</span>
                            <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-amber-500" /> Pending</span>
                            <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-indigo-500" /> Reschedules</span>
                        </div>
                    </div>
                    
                    <div className="flex-1 overflow-x-auto">
                        <div className="min-w-[800px] h-full grid grid-cols-7 divide-x divide-slate-100 dark:divide-slate-800/50">
                            {days.map((d, i) => {
                                let dayInts = getDayInterviews(d);
                                if (searchQuery.trim()) {
                                    dayInts = dayInts.filter(intv => {
                                        const app = applications.find(a => a.id === intv.applicationId);
                                        const searchStr = `${app?.profile?.fullName || ''} ${app?.job?.title || ''}`.toLowerCase();
                                        return searchStr.includes(searchQuery.toLowerCase());
                                    });
                                }
                                const isToday = d.toDateString() === new Date().toDateString();
                                return (
                                <div key={i} className="flex flex-col h-full bg-white/30 dark:bg-slate-900/20">
                                    <div className={`p-4 text-center border-b border-slate-100 dark:border-slate-800/50 ${isToday ? 'bg-indigo-50/50 dark:bg-indigo-500/10' : ''}`}>
                                        <p className={`text-[11px] font-black uppercase tracking-widest ${isToday ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'}`}>{d.toLocaleDateString('en-US', { weekday: 'short' })}</p>
                                        <p className={`text-2xl font-black mt-1 ${isToday ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-900 dark:text-white'}`}>{d.getDate()}</p>
                                    </div>
                                    <div className={`flex-1 p-2 space-y-2 min-h-[400px] ${isToday ? 'bg-indigo-50/10 dark:bg-indigo-500/5' : ''}`}>
                                        {dayInts.length === 0 ? (
                                            <div className="h-full flex flex-col items-center justify-center opacity-40">
                                                <CalendarDays className="w-6 h-6 text-slate-300 dark:text-slate-600 mb-2" />
                                                <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">No Events</p>
                                            </div>
                                        ) : (
                                            dayInts.map(intv => {
                                                const app = applications.find(a => a.id === intv.applicationId);
                                                if (!app) return null;
                                                
                                                let statusColor = "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200";
                                                let badgeMark = "bg-slate-400";
                                                
                                                if(intv.status === 'Confirmed' || intv.status === 'Completed') {
                                                    statusColor = "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20 text-emerald-800 dark:text-emerald-300";
                                                    badgeMark = "bg-emerald-500";
                                                }
                                                if(intv.status === 'Candidate Confirmation Pending') {
                                                    statusColor = "bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20 text-amber-800 dark:text-amber-300";
                                                    badgeMark = "bg-amber-500";
                                                }
                                                if(intv.status === 'Reschedule Requested') {
                                                    statusColor = "bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/20 text-rose-800 dark:text-rose-300";
                                                    badgeMark = "bg-rose-500";
                                                }

                                                return (
                                                    <div 
                                                        key={intv.id} 
                                                        onClick={() => setIsEventDrawerOpen({isOpen: true, event: {...intv, app}})}
                                                        className={`p-3 rounded-xl border cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all relative overflow-hidden group/event ${statusColor}`}
                                                    >
                                                        <div className="absolute top-0 left-0 w-1 h-full bg-transparent group-hover/event:bg-indigo-400 transition-colors" />
                                                        <div className="flex items-center gap-1.5 mb-1.5">
                                                            <div className={`w-1.5 h-1.5 rounded-full ${badgeMark}`} />
                                                            <p className="text-[10px] font-black uppercase tracking-wider opacity-80">{intv.startTime} - {intv.endTime}</p>
                                                        </div>
                                                        <p className="text-xs font-bold leading-snug line-clamp-1">{app.profile?.fullName}</p>
                                                        <p className="text-[10px] font-medium opacity-80 mt-0.5 line-clamp-1 truncate">{app.job?.title}</p>
                                                        
                                                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-black/5 dark:border-white/5">
                                                            <div className="flex items-center gap-1 text-[10px] font-bold opacity-70">
                                                                {intv.interviewMode === 'In Person' ? <MapPin className="w-3 h-3" /> : intv.interviewMode === 'Phone Call' ? <Phone className="w-3 h-3" /> : <Video className="w-3 h-3" />}
                                                                <span className="truncate max-w-[80px]">{intv.interviewType}</span>
                                                            </div>
                                                            {intv.status === 'Candidate Confirmation Pending' && <BellRing className="w-3 h-3 opacity-60" />}
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        )}
                                    </div>
                                </div>
                                );
                            })}
                        </div>
                    </div>
                </PremiumGlassCard>
            </div>

            {/* Right Side Panels */}
            <div className="space-y-6">
                
                {/* 4. AI Schedule Assistant */}
                <PremiumGlassCard className="!p-5 border-l-4 !border-l-indigo-500">
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest flex items-center gap-2 mb-4">
                        <Bot className="w-4 h-4 text-indigo-500" /> AI Schedule Assistant
                    </h3>
                    
                    {confirmPending.length > 0 ? (
                        <div className="space-y-3">
                            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-800 dark:text-amber-300 text-sm font-medium">
                                <div className="flex items-start gap-2">
                                    <BellRing className="w-4 h-4 mt-0.5 shrink-0" />
                                    <div>
                                        <p className="font-bold">Confirmation Follow-up</p>
                                        <p className="text-xs mt-1 opacity-80 leading-relaxed">{confirmPending.length} candidates haven't confirmed their interview slots. Automated reminders are suggested.</p>
                                        <button className="mt-2 px-3 py-1.5 bg-amber-100 dark:bg-amber-500/20 hover:bg-amber-200 dark:hover:bg-amber-500/30 rounded-lg text-xs font-bold transition-colors">Review Candidates</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center p-4">
                            <Sparkles className="w-6 h-6 text-indigo-300 dark:text-indigo-700 mx-auto mb-2" />
                            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest leading-loose">AI scheduling insights will appear after recruitment events are active.</p>
                        </div>
                    )}
                </PremiumGlassCard>

                {/* 5. Today's Hiring Agenda */}
                <PremiumGlassCard className="!p-5">
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest flex items-center gap-2 mb-4">
                        <Clock className="w-4 h-4 text-emerald-500" /> Today's Agenda
                    </h3>
                    
                    {interviewsToday.length === 0 ? (
                        <div className="text-center p-4">
                            <CalendarDays className="w-6 h-6 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                            <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest leading-loose">Nothing urgent today. Your hiring calendar is clear.</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {interviewsToday.map(intv => {
                                const app = applications.find(a => a.id === intv.applicationId);
                                if (!app) return null;
                                return (
                                    <div key={intv.id} className="p-3 border border-slate-200 dark:border-slate-700/50 rounded-xl bg-slate-50 dark:bg-slate-800/50 flex gap-3 items-center group/ag cursor-pointer hover:border-indigo-300 transition-colors" onClick={() => setIsEventDrawerOpen({isOpen: true, event: {...intv, app}})}>
                                        <div className="w-12 text-center shrink-0">
                                            <p className="text-[10px] font-black text-slate-400 uppercase">{intv.startTime?.split(' ')[0]}</p>
                                            <p className="text-[10px] font-bold text-slate-600 dark:text-slate-400">{intv.startTime?.split(' ')[1]}</p>
                                        </div>
                                        <div className="flex-1 min-w-0 border-l border-slate-200 dark:border-slate-700 pl-3">
                                            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{app.profile?.fullName}</p>
                                            <p className="text-[10px] uppercase font-bold text-slate-500 mt-0.5 truncate">{intv.interviewType}</p>
                                        </div>
                                        <PlayCircle className="w-4 h-4 text-indigo-500 opacity-0 group-hover/ag:opacity-100 transition-opacity" />
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </PremiumGlassCard>

                {/* 6. Upcoming Deadlines */}
                <PremiumGlassCard className="!p-5">
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest flex items-center gap-2 mb-4">
                        <AlertTriangle className="w-4 h-4 text-rose-500" /> Upcoming Deadlines
                    </h3>
                    <div className="text-center p-4">
                        <ShieldAlert className="w-6 h-6 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-widest leading-loose">No urgent assessment, offer, or joining deadlines detected.</p>
                    </div>
                </PremiumGlassCard>

                {/* 10. Google Calendar Integration */}
                <PremiumGlassCard className="!p-5">
                    <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-widest flex items-center gap-2 mb-4">
                        <CalendarPlus className="w-4 h-4 text-sky-500" /> Integration Settings
                    </h3>
                    <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/50">
                        <p className="text-xs font-medium text-slate-600 dark:text-slate-400 leading-relaxed mb-3">
                            Google Calendar integration is not configured yet. Configure Calendar API credentials to enable auto-sync for recruitment events.
                        </p>
                        <button className="w-full px-4 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg text-xs font-bold hover:bg-slate-50 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 transition-colors">
                            Configure Integration
                        </button>
                    </div>
                </PremiumGlassCard>
            </div>
        </div>

      </div>

      {/* Draft Event Drawer */}
      {isEventDrawerOpen.isOpen && isEventDrawerOpen.event && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsEventDrawerOpen({isOpen: false, event: null})} />
          <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="relative w-full max-w-md bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col border-l border-slate-200 dark:border-slate-800 z-10">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-start bg-slate-50/50 dark:bg-slate-800/20">
               <div>
                  <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">{isEventDrawerOpen.event.interviewType}</h2>
                  <p className="text-sm font-medium text-slate-500 mt-1">{isEventDrawerOpen.event.app?.job?.title}</p>
               </div>
               <button onClick={() => setIsEventDrawerOpen({isOpen: false, event: null})} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full text-slate-500 transition-colors">
                 <X className="w-5 h-5" />
               </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
               
               <div>
                   <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Event Details</p>
                   <div className="space-y-4">
                       <div className="flex gap-4 items-center">
                           <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center border border-indigo-100 dark:border-indigo-500/20 shrink-0">
                               <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                           </div>
                           <div>
                               <p className="text-sm font-bold text-slate-900 dark:text-white">{isEventDrawerOpen.event.app?.profile?.fullName}</p>
                               <p className="text-xs text-slate-500">Candidate</p>
                           </div>
                       </div>
                       <div className="flex gap-4 items-center">
                           <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700 shrink-0">
                               <Clock className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                           </div>
                           <div>
                               <p className="text-sm font-bold text-slate-900 dark:text-white">
                                   {new Date(isEventDrawerOpen.event.scheduledDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric'})}
                               </p>
                               <p className="text-xs text-slate-500">{isEventDrawerOpen.event.startTime} - {isEventDrawerOpen.event.endTime} ({(isEventDrawerOpen.event.durationMinutes || 0)} min)</p>
                           </div>
                       </div>
                       <div className="flex gap-4 items-center">
                           <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center border border-emerald-100 dark:border-emerald-500/20 shrink-0">
                               <Video className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                           </div>
                           <div>
                               <p className="text-sm font-bold text-slate-900 dark:text-white">Meeting Mode</p>
                               <p className="text-xs text-slate-500">{isEventDrawerOpen.event.interviewMode}</p>
                           </div>
                       </div>
                   </div>
               </div>

               <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Confirmation Status</span>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${isEventDrawerOpen.event.status === 'Confirmed' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'}`}>
                            {isEventDrawerOpen.event.status}
                        </span>
                    </div>
                    <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Google Calendar Sync</span>
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300 flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400"></span> Not Synced
                        </span>
                    </div>
               </div>

               <div>
                   <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Admin Actions</p>
                   <div className="grid grid-cols-2 gap-3">
                       <button className="px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-colors">Edit Event</button>
                       <button className="px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-colors">Reschedule</button>
                       <button className="px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-bold hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-colors text-indigo-600 dark:text-indigo-400">Send Reminder</button>
                       <button className="px-4 py-3 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 rounded-xl text-sm font-bold hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-colors text-rose-600 dark:text-rose-400">Cancel Event</button>
                   </div>
                   <button className="w-full mt-3 px-4 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl text-sm font-bold shadow-md hover:opacity-90 transition-opacity">
                       Open Interview Room
                   </button>
               </div>

            </div>
          </motion.div>
        </div>
      )}
      
      {/* 8. Event Scheduling Panel */}
      <EventCreatorDrawer 
         isOpen={isCreatorOpen} 
         onClose={() => setIsCreatorOpen(false)} 
         applications={applications} 
         existingInterviews={interviews}
      />

    </div>
  );
}

// X icon helper
const X = (props: any) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
);
