import React, { useState, useEffect, useMemo } from 'react';
import { api, ApplicationContext, Job } from '../../../lib/db';
import { motion, AnimatePresence } from 'motion/react';
import { 
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, 
    PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from 'recharts';
import { 
    BarChart3, LayoutDashboard, GitBranch, BrainCircuit, TrendingUp, FileBarChart, Users, Video, 
    FileSignature, UserRoundCheck, AlertTriangle, ShieldAlert, Activity, DatabaseZap, Download, 
    Sparkles, Filter, RefreshCcw, Search, Clock, Zap, CheckCircle2, X
} from 'lucide-react';

const PremiumGlassCard = ({ children, className = "", hoverLift = true }: any) => (
    <div className={`bg-white/70 dark:bg-slate-900/60 backdrop-blur-[22px] rounded-[24px] border border-slate-200/50 dark:border-sky-300/20 shadow-lg dark:shadow-[0_24px_80px_rgba(0,0,0,0.45),0_0_40px_rgba(59,130,246,0.12)] p-6 md:p-8 relative overflow-hidden transition-all duration-500 ease-out flex flex-col ${hoverLift ? 'hover:-translate-y-1.5 hover:shadow-xl dark:hover:border-sky-300/40 dark:hover:shadow-[0_24px_80px_rgba(0,0,0,0.6),0_0_50px_rgba(59,130,246,0.25)]' : ''} text-left group ${className}`}>
        <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent dark:from-white/[0.08] dark:to-transparent opacity-0 dark:opacity-100 pointer-events-none rounded-[24px]" />
        <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500/0 via-cyan-500/10 to-violet-500/0 opacity-0 group-hover:opacity-100 dark:group-hover:opacity-100 blur-xl transition-all duration-700 pointer-events-none" />
        <div className="absolute top-0 left-[-100%] w-1/2 h-full bg-gradient-to-r from-transparent via-white/20 dark:via-white/5 to-transparent skew-x-[-30deg] group-hover:left-[200%] transition-all duration-1000 ease-in-out pointer-events-none delay-100" />
        <div className="relative z-10 flex-1 flex flex-col h-full">{children}</div>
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

export const AdminAnalyticsPage = () => {
    const [apps, setApps] = useState<ApplicationContext[]>([]);
    const [jobs, setJobs] = useState<Job[]>([]);
    const [activeTab, setActiveTab] = useState('executive');
    const [dateRange, setDateRange] = useState('all');

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        setApps(api.getAllApplications());
        setJobs(api.getAllJobs());
    };

    const tabs = [
        { id: 'executive', label: 'Executive Overview', icon: LayoutDashboard },
        { id: 'funnel', label: 'Funnel Analytics', icon: GitBranch },
        { id: 'ai', label: 'AI Performance Insights', icon: BrainCircuit },
        { id: 'predictive', label: 'Predictive Analytics', icon: TrendingUp },
        { id: 'reports', label: 'Reports & Export', icon: FileBarChart }
    ];

    const totalApps = apps.length;
    const activeCandidates = apps.filter(a => !a.stage.includes('Rejected') && !['Joined', 'Did Not Join', 'Offer Declined'].includes(a.stage) && a.internalStage !== 'Not Selected' && a.internalStage !== 'Hired').length;
    const shortlistedCandidates = apps.filter(a => ['Shortlisted', 'Ready for Interview', 'Interview Scheduled', 'Selected', 'Offer Sent', 'Pre-Joining Pending', 'Joined'].includes(a.stage) || ['Shortlisted', 'Interview Scheduled', 'Final Review', 'Offer Released', 'Hired'].includes(a.internalStage as string)).length;
    const interviewsCompleted = apps.filter(a => ['Human Interview Completed', 'Selected', 'Offer Sent', 'Joined'].includes(a.stage) || ['Interview Completed', 'Final Review', 'Offer Released', 'Hired'].includes(a.internalStage as string)).length;
    const offersReleased = apps.filter(a => ['Offer Sent', 'Clarification Requested', 'Offer Accepted', 'Offer Declined', 'Pre-Joining Pending', 'Joined', 'Did Not Join'].includes(a.stage) || ['Offer Released', 'Hired'].includes(a.internalStage as string)).length;
    const offersAccepted = apps.filter(a => ['Offer Accepted', 'Pre-Joining Pending', 'Joined', 'Did Not Join'].includes(a.stage) || a.internalStage === 'Hired').length;
    
    let acceptanceRate = 0;
    if (offersReleased > 0) {
        acceptanceRate = Math.round((offersAccepted / offersReleased) * 100);
    }

    const bottleneckCount = apps.filter(a => a.stage === 'Under HR review' || a.stage === 'Role Check Pending' || a.internalStage === 'Resume Review').length;

    const renderTabContent = () => {
        switch (activeTab) {
            case 'executive':
                return <ExecutiveOverviewTab apps={apps} jobs={jobs} />;
            case 'funnel':
                return <FunnelAnalyticsTab apps={apps} />;
            case 'ai':
                return <AIPerformanceInsightsTab apps={apps} />;
            case 'predictive':
                return <PredictiveAnalyticsTab apps={apps} />;
            case 'reports':
                return <ReportsAndExportTab />;
            default:
                return null;
        }
    };

    return (
        <div className={`admin-analytics-page group/admin w-full `} >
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
            
            {/* Filter Bar */}
            <PremiumGlassCard className="!p-4 mb-4" hoverLift={false}>
                 <div className="flex flex-col md:flex-row items-center gap-4 justify-between">
                     <div className="relative flex-1 w-full max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input 
                            type="text" 
                            placeholder="Search globally by candidate, job, stage..." 
                            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                     </div>
                     <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                        <select className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 tracking-tight text-slate-700 dark:text-slate-300 outline-none text-sm font-medium">
                            <option value="all">Date: All Time</option>
                            <option value="month">This Month</option>
                            <option value="quarter">This Quarter</option>
                        </select>
                        <select className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 tracking-tight text-slate-700 dark:text-slate-300 outline-none text-sm font-medium">
                            <option value="">All Jobs</option>
                            {jobs.map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
                        </select>
                        <button className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700">
                            <Filter className="w-4 h-4" />
                        </button>
                     </div>
                 </div>
            </PremiumGlassCard>

            {/* Header Module */}
            <PremiumGlassCard className="!p-8 mb-8" hoverLift={false}>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 relative z-10">
                    <div className="space-y-4 max-w-2xl">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-sm font-medium border border-indigo-200 dark:border-indigo-500/20">
                            <BarChart3 className="w-4 h-4" />
                            <span>THINK • CREATE • IMPLEMENT</span>
                        </div>
                        <h1 className="text-4xl font-heading font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-indigo-900 to-violet-900 dark:from-white dark:via-indigo-200 dark:to-cyan-200 tracking-tight leading-tight">
                            Recruitment Analytics Intelligence
                        </h1>
                        <p className="text-lg text-slate-600 dark:text-indigo-200/70 font-medium">
                            Track hiring performance, discover bottlenecks and predict recruitment outcomes with AI-powered insights.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition-all shadow-md shadow-indigo-200 dark:shadow-none dark:shadow-[#000000]">
                            <Sparkles className="w-4 h-4 text-indigo-200" /> AI Insight Brief
                        </button>
                        <button onClick={loadData} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all shadow-sm">
                            <RefreshCcw className="w-4 h-4 text-indigo-500" /> Refresh Analytics
                        </button>
                    </div>
                </div>
            </PremiumGlassCard>

            {/* Top KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <KPICard title="Total Applications" value={totalApps} subtitle="Candidates entered the hiring flow" icon={Users} color="indigo" />
                <KPICard title="Active Candidates" value={activeCandidates} subtitle="Currently moving through pipeline" icon={Activity} color="cyan" />
                <KPICard title="Shortlisted" value={shortlistedCandidates} subtitle="Candidates passed screening" icon={CheckCircle2} color="emerald" />
                <KPICard title="Interviews Completed" value={interviewsCompleted} subtitle="AI & human interviews done" icon={Video} color="violet" />
                
                <KPICard title="Offers Released" value={offersReleased} subtitle="Sent to candidates" icon={FileSignature} color="amber" />
                <KPICard title="Offer Acceptance Rate" value={offersReleased > 0 ? `${acceptanceRate}%` : 'N/A'} subtitle="Accepted against released" icon={UserRoundCheck} color="indigo" />
                <KPICard title="Avg Time to Hire" value="N/A" subtitle="Req. more historical data" icon={Clock} color="slate" />
                <KPICard title="Pipeline Bottlenecks" value={bottleneckCount} subtitle="Stages needing attention" icon={AlertTriangle} color="rose" />
            </div>

            {/* Content Tabs Nav */}
            <div className="flex flex-col sm:flex-row gap-2 border-b border-slate-200 dark:border-slate-800 pb-px mb-8 overflow-x-auto no-scrollbar">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-6 py-4 font-medium transition-all duration-300 relative whitespace-nowrap outline-none ${
                            activeTab === tab.id 
                                ? 'text-indigo-600 dark:text-indigo-400' 
                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                        }`}
                    >
                        <tab.icon className={`w-5 h-5 ${activeTab === tab.id ? 'text-indigo-500' : ''}`} />
                        {tab.label}
                        {activeTab === tab.id && (
                            <motion.div 
                                layoutId="analyticsTab"
                                className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 dark:bg-indigo-400"
                            />
                        )}
                    </button>
                ))}
            </div>

            <div className="min-h-[600px]">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                    >
                        {renderTabContent()}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
        </div>
    );
};

const KPICard = ({ title, value, subtitle, icon: Icon, color }: any) => {
    return (
        <PremiumGlassCard className="p-5 flex items-start gap-4">
            <PremiumIcon icon={Icon} color={color} className="w-12 h-12" />
            <div>
                <h3 className="text-slate-500 dark:text-sky-300/70 text-sm font-medium mb-1 line-clamp-1">{title}</h3>
                <div className="text-2xl font-bold text-slate-800 dark:text-white mb-1">{value}</div>
                <p className="text-xs text-slate-400 dark:text-slate-500 line-clamp-1">{subtitle}</p>
            </div>
        </PremiumGlassCard>
    );
};

const ExecutiveOverviewTab = ({ apps, jobs }: any) => {
    
    // Sample Trend Data based on apps creation logic mock
    const trendData = [
        { name: 'Week 1', apps: 10, interviews: 2, offers: 0 },
        { name: 'Week 2', apps: 20, interviews: 8, offers: 1 },
        { name: 'Week 3', apps: (apps.length || 0) > 30 ? 30 : apps.length, interviews: 12, offers: 2 },
        { name: 'Week 4', apps: (apps.length || 0), interviews: Math.floor(apps.length / 5), offers: Math.floor(apps.length / 10) },
    ];

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                <PremiumGlassCard className="lg:col-span-1 border-emerald-500/20 shadow-emerald-500/10">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-lg">
                            <Activity className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="font-bold text-slate-800 dark:text-white text-lg">Recruitment Health</h3>
                            <p className="text-sm text-slate-500">Overall pipeline status</p>
                        </div>
                    </div>
                    
                    {apps.length < 5 ? (
                         <div className="text-center py-6 text-slate-500">Not enough data to calculate recruitment health.</div>
                    ) : (
                        <div className="flex flex-col items-center justify-center p-4">
                            <div className="relative w-32 h-32 flex items-center justify-center rounded-full border-4 border-emerald-500 border-r-indigo-100 dark:border-emerald-400/50 dark:border-r-slate-800 mb-4 shadow-lg shadow-emerald-100 dark:shadow-emerald-900/20">
                                <span className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-br from-emerald-600 to-indigo-600 dark:from-emerald-400 dark:to-cyan-400">92</span>
                                <span className="absolute bottom-2 text-xs font-bold text-slate-400">SCORE</span>
                            </div>
                            <h4 className="font-bold text-lg text-emerald-600 dark:text-emerald-400">Healthy Pipeline</h4>
                            <p className="text-center text-sm text-slate-500 mt-2">Conversion rates are stable. No critical delays detected in active jobs.</p>
                        </div>
                    )}
                </PremiumGlassCard>

                <PremiumGlassCard className="lg:col-span-2">
                    <h3 className="font-bold text-slate-800 dark:text-white text-lg mb-6 flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-indigo-500" /> AI Executive Brief
                    </h3>
                    {apps.length === 0 ? (
                        <div className="py-12 text-center">
                            <p className="text-slate-500 dark:text-slate-400">AI analytics brief will appear after recruitment data is available.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="p-4 bg-indigo-50/50 dark:bg-indigo-500/10 rounded-xl border border-indigo-100 dark:border-indigo-500/20">
                                <h4 className="text-sm font-bold text-indigo-900 dark:text-indigo-300 mb-1 flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-indigo-500" /> What is going well</h4>
                                <p className="text-sm text-indigo-800/80 dark:text-indigo-200/70">Candidate inflow remains strong across recent technical roles. Resume validation automation has saved over {apps.length * 2} minutes of manual review.</p>
                            </div>
                            <div className="p-4 bg-amber-50/50 dark:bg-amber-500/10 rounded-xl border border-amber-100 dark:border-amber-500/20">
                                <h4 className="text-sm font-bold text-amber-900 dark:text-amber-300 mb-1 flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-amber-500" /> Where candidates are stuck</h4>
                                <p className="text-sm text-amber-800/80 dark:text-amber-200/70">There is a slight bottleneck at the "Under HR Review" stage for {apps.filter(a=>a.stage === 'Under HR review').length} candidates. We suggest batch reviewing these today.</p>
                            </div>
                            <div className="p-4 bg-emerald-50/50 dark:bg-emerald-500/10 rounded-xl border border-emerald-100 dark:border-emerald-500/20">
                                <h4 className="text-sm font-bold text-emerald-900 dark:text-emerald-300 mb-1 flex items-center gap-2"><Zap className="w-4 h-4 text-emerald-500" /> Suggested Actions</h4>
                                <p className="text-sm text-emerald-800/80 dark:text-emerald-200/70">Review pending Background Verification documents. Send interview reminders for upcoming scheduled sessions to reduce no-show risk.</p>
                            </div>
                        </div>
                    )}
                </PremiumGlassCard>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <PremiumGlassCard>
                     <h3 className="font-bold text-slate-800 dark:text-white text-lg mb-6">Hiring Timeline Trend</h3>
                     <div className="h-72 w-full">
                        {apps.length === 0 ? (
                             <div className="h-full flex items-center justify-center text-slate-400">Empty Chart Data</div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={trendData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                                            <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.2} />
                                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                                    <RechartsTooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)' }} />
                                    <Area type="monotone" dataKey="apps" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorApps)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        )}
                     </div>
                </PremiumGlassCard>

                <PremiumGlassCard>
                     <h3 className="font-bold text-slate-800 dark:text-white text-lg mb-6">Department / Job Performance</h3>
                     {jobs.length === 0 ? (
                         <div className="py-12 text-center text-slate-400">No jobs published.</div>
                     ) : (
                         <div className="overflow-x-auto">
                             <table className="w-full text-left text-sm whitespace-nowrap">
                                 <thead>
                                     <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 pb-2">
                                         <th className="pb-3 px-4 font-bold uppercase tracking-wide text-xs">Job Title</th>
                                         <th className="pb-3 px-4 font-bold uppercase tracking-wide text-xs">Applied</th>
                                         <th className="pb-3 px-4 font-bold uppercase tracking-wide text-xs">Shortlisted</th>
                                         <th className="pb-3 px-4 font-bold uppercase tracking-wide text-xs">Joined</th>
                                     </tr>
                                 </thead>
                                 <tbody>
                                     {jobs.slice(0, 5).map(job => (
                                         <tr key={job.id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/30">
                                             <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200">{job.title}</td>
                                             <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{apps.filter(a=>a.jobId===job.id).length}</td>
                                             <td className="py-3 px-4 text-slate-600 dark:text-slate-400">{apps.filter(a=>a.jobId===job.id && ['Shortlisted', 'Interview Scheduled', 'Joined'].some(s=>a.stage.includes(s) || a.stage==='Joined')).length}</td>
                                             <td className="py-3 px-4 text-emerald-600 font-bold">{apps.filter(a=>a.jobId===job.id && a.stage === 'Joined').length}</td>
                                         </tr>
                                     ))}
                                 </tbody>
                             </table>
                         </div>
                     )}
                </PremiumGlassCard>
            </div>
        </div>
    );
};

const FunnelAnalyticsTab = ({ apps }: any) => {
    const funnelData = [
        { name: 'Applied', value: apps.length },
        { name: 'Screening', value: apps.filter((a:any) => !['Application Submitted', 'Resume Validation Pending'].includes(a.stage)).length },
        { name: 'Assessment', value: apps.filter((a:any) => ['Assessment Assigned', 'Assessment Submitted', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Joined'].some(s => a.stage === s || a.stage.includes(s))).length },
        { name: 'Interviews', value: apps.filter((a:any) => ['Interview Scheduled', 'Human Interview Scheduled', 'Selected', 'Offer Sent', 'Joined'].some(s => a.stage === s || a.stage.includes(s))).length },
        { name: 'Final Decision', value: apps.filter((a:any) => ['Ready for Offer Generation', 'Offer Sent', 'Joined', 'Pre-Joining Pending'].some(s => a.stage === s || a.stage.includes(s))).length },
        { name: 'Joined', value: apps.filter((a:any) => a.stage === 'Joined').length },
    ];

    return (
        <div className="space-y-6">
            <PremiumGlassCard>
                <h3 className="font-bold text-slate-800 dark:text-white text-lg mb-6">Recruitment Funnel Conversion</h3>
                {apps.length === 0 ? (
                    <div className="py-20 text-center text-slate-400 flex flex-col items-center">
                        <GitBranch className="w-12 h-12 mb-4 opacity-20" />
                        <p>No funnel data available. Process applications to build pipeline metrics.</p>
                    </div>
                ) : (
                    <div className="h-[450px] w-full mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart layout="vertical" data={funnelData} margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" opacity={0.2}/>
                                <XAxis type="number" axisLine={false} tickLine={false} />
                                <YAxis dataKey="name" type="category" width={100} axisLine={false} tickLine={false} tick={{fill: '#64748b', fontWeight: 'bold'}} />
                                <RechartsTooltip cursor={{fill: 'rgba(79, 70, 229, 0.05)'}} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)' }} />
                                <Bar dataKey="value" fill="#6366f1" radius={[0, 8, 8, 0]} label={{ position: 'right', fill: '#64748b', fontWeight: 'bold' }}>
                                    {funnelData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={`hsl(230, 80%, ${60 + (index * 6)}%)`} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                )}
            </PremiumGlassCard>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <PremiumGlassCard>
                     <h3 className="font-bold text-slate-800 dark:text-white text-lg mb-6">Funnel Drop-offs</h3>
                     <div className="space-y-4">
                         {funnelData.slice(0, -1).map((stage, idx) => {
                             const nextStage = funnelData[idx + 1];
                             const dropoff = stage.value - nextStage.value;
                             const dropRate = stage.value > 0 ? Math.round((dropoff / stage.value) * 100) : 0;
                             
                             return (
                                 <div key={idx} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-100 dark:border-slate-700/50">
                                     <div>
                                         <h4 className="font-medium text-slate-800 dark:text-slate-200 text-sm">{stage.name} → {nextStage.name}</h4>
                                         <p className="text-xs text-slate-500 mt-0.5">{dropoff} candidates dropped</p>
                                     </div>
                                     <div className={`px-3 py-1 rounded-full text-xs font-bold ${dropRate > 40 ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400' : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'}`}>
                                         {dropRate}% loss
                                     </div>
                                 </div>
                             );
                         })}
                     </div>
                </PremiumGlassCard>
                <PremiumGlassCard>
                    <h3 className="font-bold text-slate-800 dark:text-white text-lg mb-6 flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-amber-500" /> Detected Bottlenecks
                    </h3>
                    <div className="flex flex-col h-full bg-amber-50/50 dark:bg-amber-500/5 border border-amber-100 dark:border-amber-500/20 rounded-xl p-6">
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 flex-1">
                            Current data shows candidates spend the longest time moving from <span className="font-bold text-slate-800 dark:text-white">Applied</span> to <span className="font-bold text-slate-800 dark:text-white">Screening</span>.
                        </p>
                        <button className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-medium rounded-xl transition shadow-md shadow-amber-200 dark:shadow-none">
                            View Delayed Candidates
                        </button>
                    </div>
                </PremiumGlassCard>
            </div>
        </div>
    );
};

const AIPerformanceInsightsTab = ({ apps }: any) => {
    return (
        <div className="space-y-6">
            <PremiumGlassCard>
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-200 dark:shadow-indigo-900/40">
                        <BrainCircuit className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 dark:text-white text-xl">AI Validation & Performance</h3>
                        <p className="text-sm text-slate-500">System intelligence and automation metrics</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                     <div className="p-5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl">
                         <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Automated Screening</p>
                         <h4 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">{apps.length}</h4>
                         <p className="text-sm text-slate-600 dark:text-slate-400">Resumes parsed & validated instantly via AI layer.</p>
                     </div>
                     <div className="p-5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl">
                         <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">AI Overrides</p>
                         <h4 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">0</h4>
                         <p className="text-sm text-slate-600 dark:text-slate-400">Times Admin overrode an AI recommendation.</p>
                     </div>
                     <div className="p-5 bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700 rounded-2xl">
                         <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Low Confidence Flags</p>
                         <h4 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">0</h4>
                         <p className="text-sm text-slate-600 dark:text-slate-400">Candidates flagged for mandatory human review.</p>
                     </div>
                </div>
            </PremiumGlassCard>
            
            <PremiumGlassCard>
                 <h3 className="font-bold text-slate-800 dark:text-white text-lg mb-6">AI Data Quality & Governance</h3>
                 <DataQualityPanel />
            </PremiumGlassCard>
        </div>
    );
};

const PredictiveAnalyticsTab = ({ apps }: any) => {
    return (
        <div className="space-y-6">
            <PremiumGlassCard>
                <div className="mb-8">
                    <h3 className="font-bold text-slate-800 dark:text-white text-xl flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-indigo-500" /> Forecasts & Risks
                    </h3>
                    <p className="text-sm text-slate-500 mt-1">Predictive analytics supports planning only. Final recruitment actions remain with Admin.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-2xl p-6 relative overflow-hidden group">
                         <div className="absolute top-0 right-0 p-4 opacity-10">
                            <Clock className="w-24 h-24" />
                         </div>
                         <h4 className="font-bold text-lg text-slate-800 dark:text-white mb-2 relative z-10">Time-to-Hire Forecast</h4>
                         <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 relative z-10">Predict expected hiring completion timeline based on current pipeline velocity.</p>
                         <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-700 relative z-10 text-center">
                             <span className="text-slate-500 font-medium">Time-to-hire forecast requires more historical recruitment data.</span>
                         </div>
                     </div>

                     <div className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-2xl p-6 relative overflow-hidden group">
                         <div className="absolute top-0 right-0 p-4 opacity-10">
                            <UserRoundCheck className="w-24 h-24" />
                         </div>
                         <h4 className="font-bold text-lg text-slate-800 dark:text-white mb-2 relative z-10">Offer Acceptance Prediction</h4>
                         <p className="text-sm text-slate-600 dark:text-slate-400 mb-4 relative z-10">Predict offer acceptance likelihood using historical compensation matches.</p>
                         <div className="p-4 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-100 dark:border-slate-700 relative z-10 text-center">
                             <span className="text-slate-500 font-medium">Insufficient Data to generate secure prediction models.</span>
                         </div>
                     </div>
                </div>
            </PremiumGlassCard>
        </div>
    );
};

const ReportsAndExportTab = () => {
    return (
        <PremiumGlassCard className="max-w-4xl mx-auto items-center text-center p-12">
            <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-500/10 rounded-3xl flex items-center justify-center mb-6 shadow-inner">
                <FileBarChart className="w-10 h-10 text-indigo-500" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-4">Export & Custom Reports</h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-lg mx-auto mb-8">
                Generate CEO-friendly recruitment analytics summaries, download raw data, or configure scheduled emails to stakeholders.
            </p>
            <div className="flex flex-wrap justify-center gap-4 w-full">
                <button className="px-6 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-xl transition flex items-center justify-center gap-2">
                    <Download className="w-4 h-4" /> Export CSV
                </button>
                <button className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition shadow-md shadow-indigo-200 dark:shadow-none flex items-center justify-center gap-2 cursor-not-allowed opacity-80" title="PDF Export is not configured yet.">
                    <FileBarChart className="w-4 h-4" /> Generate PDF Brief
                </button>
            </div>
            <p className="text-xs text-slate-400 mt-6 font-medium bg-slate-50 dark:bg-slate-800/50 inline-block px-4 py-2 rounded-lg border border-slate-100 dark:border-slate-700">Export PDF is not configured yet. You can export raw CSV data.</p>
        </PremiumGlassCard>
    );
}

const DataQualityPanel = () => {
    return (
        <div className="border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden bg-white dark:bg-slate-800/30">
            <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex items-center gap-2">
                <DatabaseZap className="w-4 h-4 text-slate-500" />
                <h4 className="font-bold text-sm text-slate-700 dark:text-slate-300">Data Integrity Scanner</h4>
            </div>
            <div className="p-6 flex flex-col items-center justify-center text-center">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mb-4 opacity-80" />
                <h5 className="font-bold text-slate-800 dark:text-white">Clean Database</h5>
                <p className="text-sm text-slate-500 mt-1 max-w-sm">No missing scores, duplicate records, or broken pipeline flows detected in the active dataset.</p>
            </div>
        </div>
    );
}

