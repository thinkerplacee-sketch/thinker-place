import React from 'react';
import { ShieldAlert, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

export const PremiumGlassCard = ({ children, className = "", hoverLift = true }: any) => (
    <div className={`bg-white/80 dark:bg-slate-900/60 backdrop-blur-[24px] rounded-[24px] border border-slate-200/60 dark:border-slate-700/50 shadow-lg dark:shadow-[0_24px_80px_rgba(0,0,0,0.45),0_0_40px_rgba(59,130,246,0.12)] p-6 md:p-8 relative overflow-hidden transition-all duration-500 ease-out ${hoverLift ? 'hover:-translate-y-1.5 hover:shadow-xl dark:hover:border-sky-300/40 dark:hover:shadow-[0_24px_80px_rgba(0,0,0,0.6),0_0_50px_rgba(59,130,246,0.25)]' : ''} text-left group ${className}`}>
        <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent dark:from-white/[0.08] dark:to-transparent opacity-0 dark:opacity-100 pointer-events-none rounded-[24px]" />
        <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/0 via-indigo-500/5 to-violet-500/0 opacity-0 group-hover:opacity-100 dark:group-hover:opacity-100 blur-xl transition-all duration-700 pointer-events-none" />
        <div className="absolute top-0 left-[-100%] w-1/2 h-full bg-gradient-to-r from-transparent via-white/20 dark:via-white/5 to-transparent skew-x-[-30deg] group-hover:left-[200%] transition-all duration-1000 ease-in-out pointer-events-none delay-100" />
        <div className="relative z-10 w-full h-full flex flex-col">{children}</div>
    </div>
);

export const PostSelectionModuleShell = ({ children }: any) => {
    return (
        <div className="admin-overview-page group/admin w-full text-slate-900 dark:text-slate-200">
            <div className="fixed inset-0 pointer-events-none z-0 dark:bg-[#030712] bg-[#f8fafc] transition-colors duration-700">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/80 dark:opacity-0 transition-opacity duration-700" />
                <div className="absolute inset-0 opacity-100 dark:opacity-0 pointer-events-none bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
                <div className="absolute inset-0 bg-gradient-to-br from-[#030712] via-[#0f172a] to-[#1e1b4b] opacity-0 dark:opacity-100 transition-opacity duration-700" />
                <div className="absolute inset-0 opacity-0 dark:opacity-100 pointer-events-none bg-[linear-gradient(to_right,#0ef_1px,transparent_1px),linear-gradient(to_bottom,#0ef_1px,transparent_1px)] bg-[size:32px_32px] opacity-[0.03]" />
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-200/40 dark:bg-indigo-600/10 blur-[140px] mix-blend-multiply dark:mix-blend-screen transition-colors duration-700 animate-[pulse_12s_ease-in-out_infinite]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-violet-200/40 dark:bg-cyan-600/10 blur-[120px] mix-blend-multiply dark:mix-blend-screen transition-colors duration-700 animate-[pulse_15s_ease-in-out_infinite_2s]" />
            </div>
            <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-32">
                {children}
            </div>
        </div>
    );
};

export const PremiumModuleHero = ({ title, subtitle, extra }: any) => (
    <div className="mb-8 relative flex flex-col lg:flex-row lg:items-center justify-between shrink-0 gap-6 border-b border-slate-200/50 dark:border-slate-800/50 pb-8">
        <div>
           <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/60 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 shadow-sm backdrop-blur-md mb-4">
              <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-widest text-slate-600 dark:text-slate-300">THINK • CREATE • IMPLEMENT</span>
           </div>
           <h1 className="text-4xl sm:text-5xl font-heading font-black tracking-tight text-slate-900 dark:text-white drop-shadow-sm mb-3">
               {title.split(' ')[0]} <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-500">{title.split(' ').slice(1).join(' ')}</span>
           </h1>
           <p className="text-lg font-medium text-slate-500 dark:text-slate-400 max-w-2xl leading-relaxed">
               {subtitle}
           </p>
        </div>
        {extra && <div className="flex flex-wrap items-center gap-3">{extra}</div>}
    </div>
);

export const PremiumMetricCard = ({ title, value, subtitle, icon: Icon, colorClass = "text-indigo-600 bg-indigo-50 border-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20" }: any) => (
    <PremiumGlassCard hoverLift={true} className="!p-5 flex flex-col justify-between h-full">
        <div className="flex justify-between items-start mb-4">
            <div className={`w-12 h-12 rounded-[16px] flex items-center justify-center shrink-0 border shadow-sm ${colorClass}`}>
                <Icon className="w-5 h-5" />
            </div>
            <div className="font-heading font-bold text-3xl text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors">{value}</div>
        </div>
        <div>
            <p className="font-bold text-xs uppercase tracking-widest text-slate-500 dark:text-slate-400 line-clamp-1 mb-1">{title}</p>
            <p className="text-xs font-medium text-slate-400 dark:text-slate-500 line-clamp-1">{subtitle}</p>
        </div>
    </PremiumGlassCard>
);

export const PremiumTabNavigation = ({ tabs, activeTab, onTabChange }: any) => (
    <div className="flex flex-wrap items-center gap-3 w-full border-b border-slate-200 dark:border-slate-800 pb-6 mb-6">
       {tabs.map((t: any) => (
           <button 
              key={t.id}
              onClick={() => onTabChange(t.id)}
              className={`px-5 py-2.5 rounded-xl font-bold text-sm transition-all shadow-sm flex items-center gap-2 ${activeTab === t.id ? 'bg-indigo-600 text-white shadow-md' : 'bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
           >
              {t.icon && <t.icon className="w-4 h-4" />}
              {t.label}
           </button>
       ))}
    </div>
);

export const PremiumQueueCard = ({ candidateName, jobTitle, subTitle, rightCol, onClick, statusIcon }: any) => (
    <div className="flex flex-col lg:flex-row lg:items-center justify-between p-5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-800/30 hover:bg-white dark:hover:bg-slate-800 transition-all cursor-pointer group shadow-sm hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-500/50 gap-6" onClick={onClick}>
        <div className="flex items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-bold flex flex-col items-center justify-center shadow-lg text-lg">
                <span className="uppercase">{candidateName.split(' ').map((p:string) => p[0]).join('').substring(0,2)}</span>
            </div>
            <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    {candidateName} {statusIcon}
                </h3>
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                    {jobTitle}
                    <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
                    {subTitle}
                </p>
            </div>
        </div>
        <div className="flex flex-wrap items-center gap-6 lg:gap-8 bg-slate-50 dark:bg-slate-800/50 p-3 lg:p-0 lg:bg-transparent rounded-xl border border-slate-100 lg:border-none dark:border-slate-700">
            {rightCol}
        </div>
    </div>
);

export const PremiumEmptyState = ({ message, icon: Icon, action, bg = 'bg-white/40 dark:bg-slate-900/40' }: any) => (
    <div className={`flex flex-col items-center justify-center p-12 text-center h-full ${bg} backdrop-blur-md rounded-[24px] border border-dashed border-slate-300 dark:border-slate-700 transition-all duration-300 hover:bg-white/60 dark:hover:bg-slate-800/60 group`}>
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-b from-white to-slate-50 dark:from-slate-800 dark:to-slate-900 shadow-sm dark:shadow-[0_4px_20px_rgba(6,182,212,0.1)] border border-slate-100 dark:border-slate-700/50 flex items-center justify-center mb-5 group-hover:-translate-y-1 transition-transform duration-300 group-hover:shadow-md relative overflow-hidden">
            <div className="absolute inset-0 bg-indigo-500/5 dark:bg-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            <Icon className="w-7 h-7 text-slate-400 dark:text-slate-500 group-hover:text-indigo-500 transition-colors relative z-10" />
        </div>
        <p className="text-slate-500 dark:text-slate-400 font-medium mb-4 max-w-sm mx-auto">{message}</p>
        {action && <div>{action}</div>}
    </div>
);

export const PremiumActionButton = ({ children, onClick, variant = 'primary', className = '' }: any) => {
    const base = "px-6 py-3 rounded-xl font-bold shadow-sm transition-all flex items-center justify-center gap-2";
    const variants: any = {
        primary: "bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg hover:shadow-indigo-500/25",
        secondary: "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700",
        danger: "bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-100 dark:bg-rose-500/10 dark:border-rose-500/20",
        success: "bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg hover:shadow-emerald-500/25"
    };
    return <button onClick={onClick} className={`${base} ${variants[variant]} ${className}`}>{children}</button>;
};

export const PremiumEvidenceCard = ({ title, statusText, statusColor = 'emerald', icon: Icon, children }: any) => (
    <div className="bg-slate-50 dark:bg-slate-800/30 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
        <div className="flex items-center justify-between mb-4">
           <h4 className="text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
               <Icon className="w-4 h-4 text-slate-400" /> {title}
           </h4>
           {statusText && <span className={`text-[10px] uppercase font-black tracking-widest px-2 py-0.5 rounded text-${statusColor}-700 bg-${statusColor}-100 dark:bg-${statusColor}-500/20 dark:text-${statusColor}-400`}>{statusText}</span>}
        </div>
        {children}
    </div>
);

export const PremiumRiskCard = ({ flags }: any) => (
    <PremiumGlassCard className="border-rose-200 dark:border-rose-500/30 bg-rose-50/50 dark:bg-rose-500/5 !p-6">
        <h3 className="text-xs font-black uppercase tracking-widest text-rose-600 dark:text-rose-400 mb-4 flex items-center gap-2"><ShieldAlert className="w-4 h-4" /> Risk Analysis</h3>
        <ul className="space-y-3">
            {flags.map((f:any, i:number) => (
                <li key={i} className="text-sm font-bold text-rose-800 dark:text-rose-300 flex flex-col gap-1">
                    <div className="flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full bg-rose-500" /> {f.title}</div>
                    {f.desc && <p className="text-xs text-rose-600/70 dark:text-rose-400/70 ml-3.5 font-medium">{f.desc}</p>}
                </li>
            ))}
        </ul>
    </PremiumGlassCard>
);

export const PremiumTimeline = ({ events }: { events: { date: string, label: string, detail?: string, isAI?: boolean }[] }) => (
    <div className="space-y-4">
        {events.map((e, idx) => (
            <div key={idx} className="flex items-start gap-4 p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm ${e.isAI ? 'bg-indigo-100 text-indigo-600 border border-indigo-200' : 'bg-slate-100 text-slate-500 border border-slate-200'}`}>
                    {e.isAI ? <ShieldAlert className="w-4 h-4" /> : <div className="w-2 h-2 rounded-full bg-slate-400" />}
                </div>
                <div>
                     <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{e.label}</p>
                     {e.detail && <p className="text-sm text-slate-500 mt-1">{e.detail}</p>}
                     <p className="text-[10px] uppercase tracking-widest text-slate-400 mt-2 font-bold">{e.date}</p>
                </div>
            </div>
        ))}
    </div>
);

export const PremiumLoadingSkeleton = () => (
    <div className="animate-pulse space-y-6">
        <div className="h-40 bg-slate-200 dark:bg-slate-800 rounded-2xl w-full"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
            <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
            <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
            <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
        </div>
    </div>
);
