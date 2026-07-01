import React from 'react';
import { motion } from 'motion/react';

export const PremiumGlassCard = ({ children, className = "", hoverLift = true, onClick }: any) => (
    <div onClick={onClick} className={`bg-white/70 dark:bg-slate-900/60 backdrop-blur-[22px] rounded-[24px] border border-slate-200/50 dark:border-sky-300/20 shadow-lg dark:shadow-[0_24px_80px_rgba(0,0,0,0.45),0_0_40px_rgba(59,130,246,0.12)] p-6 md:p-8 relative overflow-hidden transition-all duration-500 ease-out flex flex-col ${hoverLift ? 'hover:-translate-y-1.5 hover:shadow-xl dark:hover:border-sky-300/40 dark:hover:shadow-[0_24px_80px_rgba(0,0,0,0.6),0_0_50px_rgba(59,130,246,0.25)]' : ''} text-left group ${className}`}>
        <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent dark:from-white/[0.08] dark:to-transparent opacity-0 dark:opacity-100 pointer-events-none rounded-[24px]" />
        <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500/0 via-cyan-500/10 to-violet-500/0 opacity-0 group-hover:opacity-100 dark:group-hover:opacity-100 blur-xl transition-all duration-700 pointer-events-none" />
        <div className="absolute top-0 left-[-100%] w-1/2 h-full bg-gradient-to-r from-transparent via-white/20 dark:via-white/5 to-transparent skew-x-[-30deg] group-hover:left-[200%] transition-all duration-1000 ease-in-out pointer-events-none delay-100" />
        <div className="relative z-10 flex-1 flex flex-col h-full">{children}</div>
    </div>
);

export const PremiumIcon = ({ icon: Icon, className = "", color = "indigo" }: any) => {
    return (
        <div className={`relative flex items-center justify-center shrink-0 rounded-[16px] w-[52px] h-[52px] group-hover:scale-110 group-hover:-rotate-3 transition-all duration-500 ${className}`}>
             <div className="absolute inset-0 rounded-[16px] bg-gradient-to-br from-blue-500 to-violet-600 dark:opacity-0 transition-opacity shadow-[0_4px_16px_rgba(59,130,246,0.25)]" />
             <div className="absolute inset-0 rounded-[16px] bg-[linear-gradient(135deg,rgba(59,130,246,0.35),rgba(139,92,246,0.35))] opacity-0 dark:opacity-100 border border-white/15 dark:shadow-[0_0_20px_rgba(56,189,248,0.25)] transition-opacity" />
             <Icon className="relative z-10 w-6 h-6 text-white" strokeWidth={2} />
        </div>
    );
};

export const AppBackgroundShell = ({ children }: any) => (
    <div className={`account-module-page group/admin w-full min-h-screen relative`} >
        <div className="fixed inset-0 pointer-events-none z-0 dark:bg-[#030712] bg-[#f8fafc] transition-colors duration-700">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/80 dark:opacity-0 transition-opacity duration-700" />
            <div className="absolute inset-0 opacity-100 dark:opacity-0 pointer-events-none bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
            <div className="absolute inset-0 bg-gradient-to-br from-[#030712] via-[#0f172a] to-[#1e1b4b] opacity-0 dark:opacity-100 transition-opacity duration-700" />
            <div className="absolute inset-0 opacity-0 dark:opacity-100 pointer-events-none bg-[linear-gradient(to_right,#0ef_1px,transparent_1px),linear-gradient(to_bottom,#0ef_1px,transparent_1px)] bg-[size:32px_32px] opacity-[0.03]" />
            <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-200/40 dark:bg-indigo-600/10 blur-[140px] mix-blend-multiply dark:mix-blend-screen transition-colors duration-700 animate-[pulse_12s_ease-in-out_infinite]" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-violet-200/40 dark:bg-cyan-600/10 blur-[120px] mix-blend-multiply dark:mix-blend-screen transition-colors duration-700 animate-[pulse_15s_ease-in-out_infinite_2s]" />
        </div>
        <div className="max-w-[1400px] mx-auto space-y-8 relative z-10 pb-16 px-4 sm:px-6 lg:px-8 mt-6">
            {children}
        </div>
    </div>
);

export const PremiumModuleHero = ({ title, subtitle, badgeText, badgeIcon: BadgeIcon, actions }: any) => (
    <PremiumGlassCard className="!p-8 mb-8" hoverLift={false}>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 relative z-10">
            <div className="space-y-4 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-sm font-medium border border-indigo-200 dark:border-indigo-500/20">
                    <BadgeIcon className="w-4 h-4" />
                    <span>{badgeText}</span>
                </div>
                <h1 className="text-4xl font-heading font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 via-indigo-900 to-violet-900 dark:from-white dark:via-indigo-200 dark:to-cyan-200 tracking-tight leading-tight">
                    {title}
                </h1>
                <p className="text-lg text-slate-600 dark:text-indigo-200/70 font-medium">
                    {subtitle}
                </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
                {actions}
            </div>
        </div>
    </PremiumGlassCard>
);

export const PremiumMetricCard = ({ title, value, subtitle, icon, color = 'indigo' }: any) => (
    <PremiumGlassCard className="p-5 flex items-start gap-4" hoverLift={false}>
        <PremiumIcon icon={icon} color={color} className="w-12 h-12" />
        <div>
            <h3 className="text-slate-500 dark:text-sky-300/70 text-sm font-medium mb-1 line-clamp-1">{title}</h3>
            <div className="text-2xl font-bold text-slate-800 dark:text-white mb-1">{value}</div>
            <p className="text-xs text-slate-400 dark:text-slate-500 line-clamp-1">{subtitle}</p>
        </div>
    </PremiumGlassCard>
);

export const PremiumTabNavigation = ({ tabs, activeTab, setActiveTab }: any) => (
    <div className="flex flex-col sm:flex-row gap-2 border-b border-slate-200 dark:border-slate-800 pb-px overflow-x-auto no-scrollbar">
        {tabs.map((tab: any) => (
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
                        layoutId="accountTab"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 dark:bg-indigo-400"
                    />
                )}
            </button>
        ))}
    </div>
);

export const PremiumEmptyState = ({ icon: Icon, title, description, action }: any) => (
    <div className="text-center py-20 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md rounded-[24px] border border-slate-200/50 dark:border-slate-800 flex flex-col items-center">
        <Icon className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
        <h4 className="text-lg font-bold text-slate-800 dark:text-white mb-2">{title}</h4>
        <p className="text-slate-500 max-w-sm mb-4">{description}</p>
        {action}
    </div>
);
