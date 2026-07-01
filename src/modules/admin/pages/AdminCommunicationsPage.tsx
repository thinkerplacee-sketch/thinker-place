import React, { useState, useEffect } from 'react';
import { api, CommunicationThread, Communication, CandidateProfile, Job, ApplicationContext } from '../../../lib/db';
import { motion, AnimatePresence } from 'motion/react';
import {
  MessageSquareText, Mail, MessageCircle, Smartphone, Bell,
  FileText, BrainCircuit, Send, AlertTriangle, Clock, Reply,
  History, Workflow, ShieldCheck, Search, Filter, Plus, ChevronRight,
  TrendingUp, CheckCircle2, User, Users, X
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

export const AdminCommunicationsPage = () => {
    const [threads, setThreads] = useState<CommunicationThread[]>([]);
    const [communications, setCommunications] = useState<Communication[]>([]);
    const [activeTab, setActiveTab] = useState('hub');
    const [candidates, setCandidates] = useState<Record<string, CandidateProfile>>({});
    const [jobs, setJobs] = useState<Record<string, Job>>({});

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        setThreads(api.getCommunicationThreads());
        setCommunications(api.getCommunications());
        
        const cands = api.getAllCandidateProfiles().reduce((acc: any, c) => {
            acc[c.userId] = c;
            return acc;
        }, {});
        setCandidates(cands);

        const jbs = api.getJobs().reduce((acc: any, j) => {
            acc[j.id] = j;
            return acc;
        }, {});
        setJobs(jbs);
    };

    const tabs = [
        { id: 'hub', label: 'Communication Hub', icon: MessageSquareText },
        { id: 'composer', label: 'Smart Composer', icon: BrainCircuit },
        { id: 'templates', label: 'Templates & Automations', icon: Workflow },
        { id: 'delivery', label: 'Delivery & History', icon: History }
    ];

    const messagesSentCount = communications.length;
    const pendingRepliesCount = threads.filter(t => t.pendingReply).length;
    const remindersDueCount = 0; // Derived
    const deliveryFailedCount = communications.filter(c => c.status === 'Failed' || c.status === 'Bounced').length;

    const renderTabContent = () => {
        switch (activeTab) {
            case 'hub':
                return <CommunicationHubTab threads={threads} candidates={candidates} jobs={jobs} />;
            case 'composer':
                return <SmartComposerTab candidates={candidates} jobs={jobs} />;
            case 'templates':
                return <TemplatesAndAutomationsTab />;
            case 'delivery':
                return <DeliveryHistoryTab communications={communications} candidates={candidates} />;
            default:
                return null;
        }
    };

    return (
        <div className={`admin-communications-page group/admin w-full `} >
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
            {/* Header */}
            <PremiumGlassCard className="!p-8 mb-8" hoverLift={false}>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 relative z-10">
                    <div className="space-y-4 max-w-2xl">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-sm font-medium border border-indigo-200 dark:border-indigo-500/20">
                            <BrainCircuit className="w-4 h-4" />
                            <span>THINK • CREATE • IMPLEMENT</span>
                        </div>
                        <h1 className="text-4xl font-heading font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-indigo-900 to-violet-900 dark:from-white dark:via-indigo-200 dark:to-cyan-200 tracking-tight leading-tight">
                            Communication Intelligence Center
                        </h1>
                        <p className="text-lg text-slate-600 dark:text-indigo-200/70 font-medium">
                            Draft, send, track and organize recruitment communication with AI-assisted clarity and control.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <button onClick={() => setActiveTab('composer')} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition-all shadow-md shadow-indigo-200 dark:shadow-none dark:shadow-[#000000]">
                            <Plus className="w-4 h-4" /> Compose Message
                        </button>
                        <button onClick={() => setActiveTab('composer')} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-all shadow-sm">
                            <BrainCircuit className="w-4 h-4 text-indigo-500" /> AI Message Assistant
                        </button>
                    </div>
                </div>
            </PremiumGlassCard>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <KPICard title="Messages Sent" value={messagesSentCount} subtitle="Total candidate messages sent" icon={Send} color="indigo" />
                <KPICard title="Pending Replies" value={pendingRepliesCount} subtitle="Candidates yet to respond" icon={Clock} color="violet" />
                <KPICard title="Delivery Failed" value={deliveryFailedCount} subtitle="Messages needing attention" icon={AlertTriangle} color="rose" />
                <KPICard title="Interview Reminders" value={0} subtitle="Upcoming interview communication" icon={Bell} color="cyan" />
            </div>

            {/* Content Tabs */}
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
                                layoutId="activeCommTab"
                                className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 dark:bg-indigo-400"
                            />
                        )}
                    </button>
                ))}
            </div>

            <div className="min-h-[500px]">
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
                <h3 className="text-slate-500 dark:text-sky-300/70 text-sm font-medium mb-1">{title}</h3>
                <div className="text-2xl font-bold text-slate-800 dark:text-white mb-1">{value}</div>
                <p className="text-xs text-slate-400 dark:text-slate-500">{subtitle}</p>
            </div>
        </PremiumGlassCard>
    );
};

const CommunicationHubTab = ({ threads, candidates, jobs }: any) => {
    return (
        <div className="space-y-6">
            {/* Search and Filters */}
            <PremiumGlassCard className="p-4">
                <div className="flex flex-col md:flex-row gap-4 mb-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input 
                            type="text" 
                            placeholder="Search by candidate, job, subject..." 
                            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                    </div>
                    <div className="flex flex-wrap gap-3">
                        <select className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 outline-none">
                            <option value="">Channel (All)</option>
                            <option value="Email">Email</option>
                            <option value="WhatsApp">WhatsApp</option>
                            <option value="SMS">SMS</option>
                        </select>
                        <select className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 outline-none">
                            <option value="">Status (All)</option>
                            <option value="Sent">Sent</option>
                            <option value="Pending Reply">Pending Reply</option>
                            <option value="Failed">Failed</option>
                        </select>
                        <button className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition">
                            <Filter className="w-4 h-4" /> More Filters
                        </button>
                    </div>
                </div>
            </PremiumGlassCard>

            {threads.length === 0 ? (
                <PremiumGlassCard className="flex flex-col items-center justify-center p-12 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center mb-4">
                        <MessageSquareText className="w-8 h-8 text-indigo-500" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800 dark:text-white mb-2">No Communication Threads</h3>
                    <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                        There are no communication threads matching your filters. Try adjusting your search criteria or compose a new message.
                    </p>
                </PremiumGlassCard>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {threads.map((t: any) => (
                        <PremiumGlassCard key={t.id} className="p-5 flex flex-col gap-4 cursor-pointer hover:border-indigo-300 dark:hover:border-indigo-500">
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-100 to-violet-100 dark:from-indigo-500/20 dark:to-violet-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold border border-indigo-200 dark:border-indigo-500/30">
                                        {candidates[t.candidateId]?.fullName?.charAt(0) || '?'}
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-slate-800 dark:text-white text-sm line-clamp-1">{candidates[t.candidateId]?.fullName || 'Unknown Candidate'}</h4>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">{jobs[t.jobId]?.title || 'Unknown Job'} • {t.currentStage}</p>
                                    </div>
                                </div>
                                {t.pendingReply && (
                                    <span className="shrink-0 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-bold border border-amber-200 dark:border-amber-500/20 whitespace-nowrap">
                                        Pending Reply
                                    </span>
                                )}
                            </div>
                            
                            <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 text-sm text-slate-600 dark:text-slate-300 mt-2 border border-slate-100 dark:border-slate-700 relative overflow-hidden group">
                                <div className="line-clamp-2 italic opacity-80 relative z-10">"{t.lastMessagePreview || 'No message preview'}"</div>
                            </div>
                            
                            <div className="flex items-center justify-between text-xs mt-auto pt-2 border-t border-slate-100 dark:border-slate-800">
                                <span className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                                    <Clock className="w-3.5 h-3.5" /> 
                                    {t.lastMessageAt ? new Date(t.lastMessageAt).toLocaleDateString() : 'Never'}
                                </span>
                                <button className="text-indigo-600 dark:text-indigo-400 font-medium flex items-center gap-1.5 hover:underline">
                                    Open Thread <ChevronRight className="w-3 h-3" />
                                </button>
                            </div>
                        </PremiumGlassCard>
                    ))}
                </div>
            )}
        </div>
    );
};

const SmartComposerTab = ({ candidates, jobs }: any) => {
    return (
        <div className="flex flex-col lg:flex-row gap-6">
            <PremiumGlassCard className="flex-1">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
                    <Mail className="w-5 h-5 text-indigo-500" /> Compose Message
                </h3>
                <div className="space-y-5">
                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Candidate & Context</label>
                        <select className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none">
                            <option value="">Select Candidate...</option>
                            {Object.values(candidates).map((c: any) => (
                                <option key={c.userId} value={c.userId}>{c.fullName}</option>
                            ))}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Channel</label>
                            <select className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none">
                                <option value="Email">Email</option>
                                <option value="WhatsApp">WhatsApp</option>
                                <option value="SMS">SMS</option>
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Message Type</label>
                            <select className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none">
                                <option value="Application Update">Application Update</option>
                                <option value="Interview Reminder">Interview Reminder</option>
                                <option value="Verification Request">Verification Request</option>
                                <option value="Offer Communication">Offer Communication</option>
                            </select>
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Subject</label>
                        <input type="text" placeholder="Message Subject" className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none" />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">Message Body</label>
                        <textarea rows={8} placeholder="Type your message here..." className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none resize-none"></textarea>
                    </div>
                </div>
            </PremiumGlassCard>

            <PremiumGlassCard className="lg:w-[400px]">
                <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-800/50 rounded-xl p-5 border border-slate-100 dark:border-slate-700">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-500 to-cyan-500 flex items-center justify-center">
                            <BrainCircuit className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-800 dark:text-white text-sm">AI Copilot</h4>
                            <p className="text-xs text-sky-600 dark:text-sky-400 font-medium tracking-wide uppercase">Communication Assistant</p>
                        </div>
                    </div>

                    <div className="space-y-3 flex-1">
                        <button className="w-full flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-300 shadow-sm transition">
                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Draft Message</span>
                            <BrainCircuit className="w-4 h-4 text-indigo-500" />
                        </button>
                        <button className="w-full flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-300 shadow-sm transition">
                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Improve Tone</span>
                            <TrendingUp className="w-4 h-4 text-indigo-500" />
                        </button>
                        <button className="w-full flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-300 shadow-sm transition">
                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Make it Shorter</span>
                            <MessageSquareText className="w-4 h-4 text-indigo-500" />
                        </button>
                        <button className="w-full flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-indigo-300 shadow-sm transition">
                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Check Data Exposure</span>
                            <ShieldCheck className="w-4 h-4 text-indigo-500" />
                        </button>
                    </div>

                    <div className="pt-6 border-t border-slate-200 dark:border-slate-700 mt-6 space-y-3">
                        <button className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium shadow-md shadow-indigo-200 dark:shadow-none flex items-center justify-center gap-2">
                            <Send className="w-4 h-4" /> Send Message
                        </button>
                        <button className="w-full py-3 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 rounded-xl font-medium flex items-center justify-center gap-2">
                            <Clock className="w-4 h-4" /> Schedule
                        </button>
                    </div>
                </div>
            </PremiumGlassCard>
        </div>
    );
};

const TemplatesAndAutomationsTab = () => {
    return (
        <PremiumGlassCard>
            <div className="mb-6 flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white">Communication Templates</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Manage reusable message formats</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-medium shadow-md transition">
                    <Plus className="w-4 h-4" /> New Template
                </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <TemplateCard title="Interview Reminder" category="Interviews" updated="2 hours ago" />
                <TemplateCard title="Offer Release Email" category="Offers" updated="1 day ago" />
                <TemplateCard title="Document Request" category="Verification" updated="3 days ago" />
                <TemplateCard title="Talent Pool Reactivation" category="Talent Pool" updated="1 week ago" />
            </div>

            <div className="mt-12 mb-6">
                <h3 className="text-lg font-bold text-slate-800 dark:text-white">Suggested Automations</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">Admin-controlled triggered communication</p>
            </div>

            <div className="space-y-4">
                <AutomationRow name="Send assessment reminder before deadline" trigger="24 hours before expiration" status="Active" requiresApproval={false} />
                <AutomationRow name="Send interview reminder" trigger="1 hour before interview" status="Active" requiresApproval={true} />
                <AutomationRow name="Talent pool reactivation" trigger="90 days inactive & Role matches" status="Disabled" requiresApproval={true} />
            </div>
        </PremiumGlassCard>
    );
};

const TemplateCard = ({ title, category, updated }: any) => (
    <div className="p-5 border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 rounded-2xl hover:border-indigo-300 dark:hover:border-indigo-500 transition cursor-pointer group">
        <div className="flex justify-between items-start mb-3">
            <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                <FileText className="w-5 h-5 text-indigo-500" />
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-1 bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-md">
                {category}
            </span>
        </div>
        <h4 className="font-bold text-slate-800 dark:text-white text-sm mb-1">{title}</h4>
        <p className="text-xs text-slate-500 dark:text-slate-400">Updated {updated}</p>
        
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-700 flex justify-between items-center opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">Edit Template</span>
            <ChevronRight className="w-4 h-4 text-indigo-500" />
        </div>
    </div>
);

const AutomationRow = ({ name, trigger, status, requiresApproval }: any) => (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl gap-4">
        <div>
            <div className="flex items-center gap-2 mb-1">
                <h4 className="font-semibold text-slate-800 dark:text-white text-sm">{name}</h4>
                {requiresApproval && (
                    <span className="px-2 py-0.5 rounded border border-amber-200 dark:border-amber-500/20 bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-bold">
                        Requires Approval
                    </span>
                )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium flex items-center gap-1.5">
                <Workflow className="w-3.5 h-3.5" /> Trigger: {trigger}
            </p>
        </div>
        <div className="flex items-center gap-3">
            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${status === 'Active' ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/20' : 'bg-slate-50 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700'}`}>
                {status}
            </span>
            <button className="px-3 py-1.5 text-sm font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition">
                Configure
            </button>
        </div>
    </div>
);

const DeliveryHistoryTab = ({ communications, candidates }: any) => {
    return (
        <PremiumGlassCard>
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Delivery & History</h3>
            
            {communications.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12">
                    <History className="w-12 h-12 text-slate-300 dark:text-slate-600 mb-4" />
                    <p className="text-slate-500 dark:text-slate-400 font-medium">No communication history found.</p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-medium">
                                <th className="pb-3 px-4 font-medium uppercase tracking-wider text-[11px]">Candidate</th>
                                <th className="pb-3 px-4 font-medium uppercase tracking-wider text-[11px]">Type / Subject</th>
                                <th className="pb-3 px-4 font-medium uppercase tracking-wider text-[11px]">Channel</th>
                                <th className="pb-3 px-4 font-medium uppercase tracking-wider text-[11px]">Status</th>
                                <th className="pb-3 px-4 font-medium uppercase tracking-wider text-[11px]">Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {communications.map((c: any) => (
                                <tr key={c.id} className="border-b border-slate-100 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                                    <td className="py-3 px-4 text-slate-800 dark:text-slate-200 font-medium">
                                        {candidates[c.candidateId]?.fullName || 'Unknown'}
                                    </td>
                                    <td className="py-3 px-4">
                                        <div className="text-slate-800 dark:text-slate-200 font-medium line-clamp-1">{c.subject || c.messageType}</div>
                                    </td>
                                    <td className="py-3 px-4 text-slate-500 flex items-center gap-1.5">
                                        {c.channel}
                                    </td>
                                    <td className="py-3 px-4">
                                        <span className={`px-2 py-1 rounded text-xs font-bold border ${c.status === 'Failed' || c.status === 'Bounced' ? 'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20' : c.status === 'Sent' || c.status === 'Delivered' || c.status === 'Read' ? 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20' : 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'}`}>
                                            {c.status}
                                        </span>
                                    </td>
                                    <td className="py-3 px-4 text-slate-500 text-xs">
                                        {new Date(c.createdAt).toLocaleDateString()} {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </PremiumGlassCard>
    );
};
