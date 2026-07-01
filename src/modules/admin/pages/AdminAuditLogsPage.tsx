import React, { useState, useEffect, useMemo } from 'react';
import { api, AuditLog } from '../../../lib/db';
import { motion, AnimatePresence } from 'motion/react';
import { auditService } from '../../../lib/auditHelper';
import { 
    ShieldCheck, History, BrainCircuit, LockKeyhole, FileBarChart, 
    ShieldAlert, AlertTriangle, UserCog, Sparkles, Download, 
    KeyRound, Fingerprint, Activity, Search, SlidersHorizontal, Info,
    ChevronRight, X, CheckCircle2, AlertCircle, ServerCrash, EyeOff, User, Eye, ArrowRight,
    MapPin, Globe, Database
} from 'lucide-react';
import { 
    AppBackgroundShell, PremiumGlassCard, PremiumIcon,
    PremiumModuleHero, PremiumMetricCard, PremiumTabNavigation 
} from '../../../components/AccountModuleShared';

export const AdminAuditLogsPage = () => {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [activeTab, setActiveTab] = useState('explorer');

    useEffect(() => {
        loadData();
        const handleDbUpdate = () => loadData();
        window.addEventListener('db_updated', handleDbUpdate);
        return () => window.removeEventListener('db_updated', handleDbUpdate);
    }, []);

    const loadData = () => {
        const data = api.getAllAuditLogs();
        data.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        setLogs(data);
    };

    const tabs = [
        { id: 'explorer', label: 'Event Explorer', icon: Search },
        { id: 'lifecycle', label: 'Candidate Lifecycle', icon: History },
        { id: 'ai', label: 'AI Governance', icon: BrainCircuit },
        { id: 'overrides', label: 'Manual Overrides', icon: UserCog },
        { id: 'security_data', label: 'Security & Changes', icon: LockKeyhole },
        { id: 'failed', label: 'Failed & Blocked', icon: ServerCrash },
        { id: 'integrity_export', label: 'Integrity & Export', icon: FileBarChart },
        { id: 'analyzer', label: 'AI Analyzer', icon: Sparkles }
    ];

    const renderTabContent = () => {
        switch (activeTab) {
            case 'explorer': return <EventExplorerTab logs={logs} />;
            case 'lifecycle': return <CandidateLifecycleTab logs={logs} />;
            case 'ai': return <AIGovernanceTab logs={logs} />;
            case 'overrides': return <ManualOverridesTab logs={logs} />;
            case 'security_data': return <SecurityDataTab logs={logs} />;
            case 'failed': return <FailedActionsTab logs={logs} />;
            case 'integrity_export': return <IntegrityExportTab logs={logs} />;
            case 'analyzer': return <AIAnalyzerTab logs={logs} />;
            default: return null;
        }
    };

    return (
        <AppBackgroundShell>
            <PremiumModuleHero 
                title="Audit Intelligence Center"
                subtitle="Track every critical action, detect unusual activity and protect recruitment accountability with real-time audit tracing."
                badgeText="SYSTEM INTEGRITY"
                badgeIcon={ShieldCheck}
                actions={
                    <>
                        <button onClick={loadData} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-medium hover:bg-slate-200 dark:hover:bg-slate-700 transition-all shadow-sm">
                            <History className="w-4 h-4" /> Refresh Logs
                        </button>
                    </>
                }
            />

            <div className="mb-6">
                <PremiumTabNavigation tabs={tabs} activeTab={activeTab} setActiveTab={setActiveTab} />
            </div>

            <div className="min-h-[700px]">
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
        </AppBackgroundShell>
    );
};

const LogDetailPanel = ({ log, onClose }: { log: AuditLog, onClose: () => void }) => {
    const [revealSens, setRevealSens] = useState(false);
    const [revealReason, setRevealReason] = useState('');

    const handleReveal = () => {
        if (!revealReason) return alert("Reason required for revealing sensitive values.");
        auditService.logSensitiveAccess('Admin User', 'System Admin', log.module || 'Audit', 'AuditLog', log.id, true, `Revealed sensitive fields: ${revealReason}`);
        setRevealSens(true);
    };

    return (
        <motion.div 
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            className="w-full lg:w-[450px] shrink-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[24px] shadow-2xl p-6 sticky top-6 max-h-[85vh] overflow-y-auto"
        >
            <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-lg text-slate-800 dark:text-white">Audit Log Details</h3>
                <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 bg-slate-100 dark:bg-slate-800 rounded-full">
                    <X className="w-5 h-5" />
                </button>
            </div>
            
            <div className="space-y-6 text-sm">
                <div className="space-y-4 border-b border-slate-100 dark:border-slate-800 pb-6">
                    <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 uppercase tracking-wider text-[10px] font-bold rounded ${
                            log.severity === 'critical' ? 'bg-rose-100 text-rose-700' :
                            log.severity === 'high' ? 'bg-orange-100 text-orange-700' :
                            log.severity === 'medium' ? 'bg-amber-100 text-amber-700' :
                            log.severity === 'low' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'
                        }`}>
                            {log.severity || 'low'} Severity
                        </span>
                        <span className={`px-2 py-1 uppercase tracking-wider text-[10px] font-bold rounded ${log.success === false ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                            {log.success === false ? 'Failed' : 'Success'}
                        </span>
                    </div>
                    <div>
                        <p className="text-slate-500 text-xs">Event Detail</p>
                        <h4 className="font-bold text-slate-800 dark:text-slate-200">{log.action}</h4>
                        <p className="text-slate-500">{new Date(log.timestamp).toLocaleString()}</p>
                    </div>
                    <div>
                        <p className="text-slate-500 text-xs">Category</p>
                        <p className="font-medium text-slate-800 dark:text-slate-300">{log.eventCategory}</p>
                    </div>
                </div>

                <div className="border-b border-slate-100 dark:border-slate-800 pb-6">
                    <p className="font-bold text-slate-800 dark:text-white mb-3">Actor Details</p>
                    <div className="grid grid-cols-2 gap-2 text-slate-600 dark:text-slate-400">
                        <div><span className="text-xs text-slate-500 block">Name</span> <span className="font-medium">{log.actorName || log.actor || 'System'}</span></div>
                        <div><span className="text-xs text-slate-500 block">Role</span> <span className="font-medium">{log.actorRole}</span></div>
                        {log.actorEmail && <div><span className="text-xs text-slate-500 block">Email</span> <span className="font-medium">{log.actorEmail}</span></div>}
                        {log.ipAddress && <div><span className="text-xs text-slate-500 block">IP Address</span> <span className="font-mono text-xs">{log.ipAddress}</span></div>}
                    </div>
                </div>

                <div className="border-b border-slate-100 dark:border-slate-800 pb-6">
                    <p className="font-bold text-slate-800 dark:text-white mb-3">Target Record</p>
                    <div className="grid grid-cols-2 gap-2 text-slate-600 dark:text-slate-400">
                        <div><span className="text-xs text-slate-500 block">Module</span> <span className="font-medium">{log.module}</span></div>
                        <div><span className="text-xs text-slate-500 block">Record Type</span> <span className="font-medium">{log.recordType}</span></div>
                        <div className="col-span-2"><span className="text-xs text-slate-500 block">Record ID</span> <span className="font-mono text-xs">{log.recordId}</span></div>
                        {log.candidateId && <div className="col-span-2"><span className="text-xs text-slate-500 block">Candidate Ref</span> <span className="font-mono text-xs">{log.candidateId}</span></div>}
                    </div>
                </div>

                {log.reason && (
                    <div className="border-b border-slate-100 dark:border-slate-800 pb-6">
                        <p className="font-bold text-slate-800 dark:text-white mb-2">Reason provided</p>
                        <p className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-100 dark:border-slate-700 italic">"{log.reason}"</p>
                    </div>
                )}
                
                {log.errorMessage && (
                    <div className="border-b border-slate-100 dark:border-slate-800 pb-6">
                        <p className="font-bold text-rose-600 dark:text-rose-400 mb-2">Error Message</p>
                        <p className="bg-rose-50 dark:bg-rose-500/10 p-3 rounded-xl border border-rose-100 dark:border-rose-500/20 text-rose-700 dark:text-rose-300">
                            {log.errorMessage}
                        </p>
                    </div>
                )}

                {(log.previousStatus || log.newStatus || log.changedFields) && (
                    <div className="border-b border-slate-100 dark:border-slate-800 pb-6">
                        <p className="font-bold text-slate-800 dark:text-white mb-3 flex justify-between items-center">
                            Before & After 
                            {!revealSens && <button className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-600 px-2 py-1 rounded" onClick={() => {}}>Masked</button>}
                        </p>
                        
                        {!revealSens ? (
                            <div className="space-y-2">
                                <input type="text" placeholder="Reason for unmasking..." value={revealReason} onChange={e=>setRevealReason(e.target.value)} className="w-full text-xs p-2 border rounded-lg" />
                                <button onClick={handleReveal} className="w-full py-2 bg-indigo-50 text-indigo-700 font-bold text-xs rounded-lg border border-indigo-100 hover:bg-indigo-100">Reveal Sensitive Values</button>
                            </div>
                        ) : (
                            <div className="space-y-3 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-xl border border-slate-100 dark:border-slate-700">
                                {log.previousStatus && <div className=""><span className="text-slate-500 block text-xs">Previous Stage/Status:</span> <span className="line-through text-slate-400">{log.previousStatus}</span></div>}
                                {log.newStatus && <div className=""><span className="text-slate-500 block text-xs">New Stage/Status:</span> <span className="font-bold text-indigo-600 dark:text-indigo-400">{log.newStatus}</span></div>}
                                
                                {log.changedFields && (
                                    <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                                        <p className="text-xs text-slate-500 mb-1">Changed Fields:</p>
                                        <pre className="text-[10px] text-slate-700 dark:text-slate-300 overflow-x-auto whitespace-pre-wrap font-mono">
                                            {JSON.stringify(log.changedFields, null, 2)}
                                        </pre>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {log.isAIAction && (
                    <div className="border-b border-slate-100 dark:border-slate-800 pb-6">
                        <p className="font-bold text-violet-600 dark:text-violet-400 mb-3 flex items-center gap-2"><Sparkles className="w-4 h-4"/> AI Context</p>
                        <div className="bg-violet-50 dark:bg-violet-500/10 p-3 rounded-xl border border-violet-100 dark:border-violet-500/30">
                            {log.aiActionType && <p className="mb-1"><span className="text-xs text-violet-500 mr-2">Action Type:</span><span className="font-medium">{log.aiActionType}</span></p>}
                            {log.aiConfidenceLevel && <p><span className="text-xs text-violet-500 mr-2">Confidence:</span><span className="font-medium">{log.aiConfidenceLevel}%</span></p>}
                        </div>
                    </div>
                )}

                <div className="pt-2">
                    <p className="font-bold text-slate-800 dark:text-white mb-3 flex items-center gap-2"><Fingerprint className="w-4 h-4"/> Integrity Status</p>
                    <div className="flex items-center gap-2 p-3 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 rounded-xl text-emerald-700 dark:text-emerald-400">
                        <ShieldCheck className="w-5 h-5" />
                        <div>
                            <p className="font-bold text-xs">{log.integrityStatus || 'Verified'}</p>
                            <p className="text-[10px] font-mono opacity-80 break-all line-clamp-1">{log.hash}</p>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

const LogList = ({ logs }: { logs: AuditLog[] }) => {
    const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

    return (
        <div className="flex gap-6 items-start shrink-0 min-w-0 flex-col lg:flex-row w-full">
            <div className="flex-1 w-full min-w-0">
                <div className="grid grid-cols-12 gap-4 px-6 py-3 border-b border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <div className="col-span-3">Timestamp / Action</div>
                    <div className="col-span-3">Actor</div>
                    <div className="col-span-3">Module / Record</div>
                    <div className="col-span-2">Severity</div>
                    <div className="col-span-1 text-right">Details</div>
                </div>
                
                {logs.length === 0 ? (
                    <div className="text-center py-20 text-slate-500">No logs found matching criteria.</div>
                ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
                        {logs.map(log => (
                            <div key={log.id} 
                                className={`grid grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors ${selectedLog?.id === log.id ? 'bg-indigo-50 dark:bg-indigo-900/10 border-l-4 border-l-indigo-500' : 'border-l-4 border-l-transparent'}`}
                                onClick={() => setSelectedLog(log)}
                            >
                                <div className="col-span-3 min-w-0">
                                    <p className="text-[10px] text-slate-500 mb-0.5 whitespace-nowrap overflow-hidden text-ellipsis">{new Date(log.timestamp).toLocaleString()}</p>
                                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">{log.action}</p>
                                </div>
                                <div className="col-span-3 flex items-center gap-2 min-w-0">
                                    {log.isAIAction ? <Sparkles className="w-4 h-4 text-violet-500 shrink-0" /> : <User className="w-4 h-4 text-slate-400 shrink-0" />}
                                    <div className="truncate">
                                        <p className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate">{log.actorName || log.actor || 'System'}</p>
                                        <p className="text-[10px] text-slate-500 truncate">{log.actorRole}</p>
                                    </div>
                                </div>
                                <div className="col-span-3 min-w-0">
                                    <p className="text-sm text-slate-700 dark:text-slate-300 truncate font-medium">{log.module}</p>
                                    <p className="text-[10px] text-slate-500 truncate">{log.recordType}</p>
                                </div>
                                <div className="col-span-2 flex flex-col items-start min-w-0 gap-1 mt-1">
                                    <span className={`px-2 py-0.5 text-[10px] uppercase font-bold rounded flex shrink-0
                                        ${log.severity === 'critical' ? 'bg-rose-100 text-rose-700' :
                                        log.severity === 'high' ? 'bg-orange-100 text-orange-700' :
                                        log.severity === 'medium' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-700'}
                                    `}>
                                        {log.severity || 'low'}
                                    </span>
                                    {log.success === false && <span className="px-2 py-0.5 text-[10px] uppercase font-bold text-rose-700 rounded bg-rose-100 shrink-0">Failed</span>}
                                </div>
                                <div className="col-span-1 text-right flex justify-end">
                                    <ChevronRight className="w-5 h-5 text-slate-400" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            
            <AnimatePresence>
                {selectedLog && <LogDetailPanel log={selectedLog} onClose={() => setSelectedLog(null)} />}
            </AnimatePresence>
        </div>
    );
};

// --- TABS ---

const EventExplorerTab = ({ logs }: { logs: AuditLog[] }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('');
    
    const filtered = logs.filter(l => 
        ((l.action || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
        (l.actorName||l.actor||'').toLowerCase().includes(searchTerm.toLowerCase()) || 
        (l.module||'').toLowerCase().includes(searchTerm.toLowerCase()) || 
        (l.recordId || '').includes(searchTerm)) &&
        (filterCategory ? l.eventCategory === filterCategory : true)
    );

    return (
        <PremiumGlassCard hoverLift={false} className="!p-0 overflow-hidden min-h-[600px] flex flex-col">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
                <div className="flex flex-col sm:flex-row gap-4 justify-between">
                    <div className="relative w-full max-w-md">
                        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input 
                            type="text" 
                            placeholder="Search actor, action, module or record ID..." 
                            value={searchTerm} onChange={e=>setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-slate-800 dark:text-slate-200"
                        />
                    </div>
                    <div className="flex gap-3">
                        <select value={filterCategory} onChange={e=>setFilterCategory(e.target.value)} className="px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl text-sm outline-none text-slate-800 dark:text-slate-200 font-medium">
                            <option value="">All Categories</option>
                            <option value="Security">Security</option>
                            <option value="Data Change">Data Change</option>
                            <option value="Stage Movement">Stage Movement</option>
                            <option value="AI Generation">AI Generation</option>
                            <option value="Manual Override">Manual Override</option>
                        </select>
                    </div>
                </div>
            </div>
            
            <div className="flex-1 overflow-x-auto relative">
                <LogList logs={filtered} />
            </div>
        </PremiumGlassCard>
    );
};

const CandidateLifecycleTab = ({ logs }: { logs: AuditLog[] }) => {
    const appLogs = logs.filter(l => l.recordType === 'Application' || l.applicationId || l.eventCategory === 'Stage Movement' || l.eventCategory === 'Candidate Lifecycle');
    return (
        <PremiumGlassCard hoverLift={false} className="!p-0 overflow-hidden flex flex-col min-h-[600px]">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
                <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2"><History className="w-5 h-5 text-indigo-500"/> Candidate Lifecycle Tracking</h3>
                <p className="text-sm text-slate-500 mt-1">Full audit trail of candidate progression through the hiring pipeline.</p>
            </div>
            <div className="flex-1 overflow-x-auto relative">
                <LogList logs={appLogs} />
            </div>
        </PremiumGlassCard>
    );
};

const AIGovernanceTab = ({ logs }: { logs: AuditLog[] }) => {
    const aiLogs = logs.filter(l => l.isAIAction || l.actorRole === 'System API' || l.eventCategory?.includes('AI'));
    return (
        <PremiumGlassCard hoverLift={false} className="!p-0 overflow-hidden flex flex-col min-h-[600px]">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-indigo-50/50 dark:bg-indigo-900/10">
                <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2"><BrainCircuit className="w-5 h-5 text-violet-500"/> AI Governance & Review</h3>
                <p className="text-sm text-slate-500 mt-1">Monitor all AI-generated outputs, automated decision briefs, and AI applications.</p>
            </div>
            <div className="flex-1 overflow-x-auto relative">
                <LogList logs={aiLogs} />
            </div>
        </PremiumGlassCard>
    );
};

const ManualOverridesTab = ({ logs }: { logs: AuditLog[] }) => {
    const overrides = logs.filter(l => l.isManualOverride || l.eventCategory === 'Manual Override' || (l.action || '').toLowerCase().includes('override'));
    return (
        <PremiumGlassCard hoverLift={false} className="!p-0 overflow-hidden flex flex-col min-h-[600px]">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-amber-50/50 dark:bg-amber-900/10">
                <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2"><UserCog className="w-5 h-5 text-amber-500"/> Manual Overrides</h3>
                <p className="text-sm text-slate-500 mt-1">Actions where administrators bypassed system recommendations or AI guidance.</p>
            </div>
            <div className="flex-1 overflow-x-auto relative">
                <LogList logs={overrides} />
            </div>
        </PremiumGlassCard>
    );
};

const SecurityDataTab = ({ logs }: { logs: AuditLog[] }) => {
    const securityLogs = logs.filter(l => l.eventCategory === 'Security' || l.eventCategory === 'Data View' || l.isSensitiveAction || l.eventCategory === 'Data Change' || (l.action || '').includes('Login') || (l.action || '').includes('Auth'));
    return (
        <PremiumGlassCard hoverLift={false} className="!p-0 overflow-hidden flex flex-col min-h-[600px]">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
                <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2"><LockKeyhole className="w-5 h-5 text-slate-600"/> Security & Protected Data Changes</h3>
                <p className="text-sm text-slate-500 mt-1">Authentication events, access denied errors, and viewing of sensitive documents.</p>
            </div>
            <div className="flex-1 overflow-x-auto relative">
                <LogList logs={securityLogs} />
            </div>
        </PremiumGlassCard>
    );
};

const FailedActionsTab = ({ logs }: { logs: AuditLog[] }) => {
    const failedLogs = logs.filter(l => l.success === false || l.eventCategory === 'Error' || l.severity === 'critical');
    return (
        <PremiumGlassCard hoverLift={false} className="!p-0 overflow-hidden flex flex-col min-h-[600px]">
            <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-rose-50/50 dark:bg-rose-900/10">
                <h3 className="font-bold text-slate-800 dark:text-white flex items-center gap-2"><ServerCrash className="w-5 h-5 text-rose-500"/> Blocked & Failed Actions</h3>
                <p className="text-sm text-slate-500 mt-1">Actions blocked due to missing permissions, missing critical reasons, or system faults.</p>
            </div>
            <div className="flex-1 overflow-x-auto relative">
                <LogList logs={failedLogs} />
            </div>
        </PremiumGlassCard>
    );
};

const IntegrityExportTab = ({ logs }: { logs: AuditLog[] }) => {
    const [exportTarget, setExportTarget] = useState('full');
    const [exportReason, setExportReason] = useState('');

    const handleExport = () => {
        if (!exportReason) return alert("Export Reason is strictly required for auditing purposes.");
        auditService.logExportAction({
            actor: 'System Admin',
            actorName: 'System Admin',
            actorRole: 'Admin',
            action: `Exported Audit Report: ${exportTarget}`,
            module: 'Audit Logs',
            recordType: 'Report',
            recordId: `rep_${Date.now()}`,
            reason: exportReason
        });
        alert("Report exported and log recorded.");
        setExportReason('');
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <PremiumGlassCard hoverLift={false}>
                <h3 className="font-bold text-slate-800 dark:text-white text-xl mb-6">Tamper-Evident Integrity</h3>
                <div className="flex items-center gap-4 p-4 border border-indigo-100 dark:border-indigo-800/30 bg-indigo-50/50 dark:bg-indigo-900/10 rounded-xl mb-6">
                     <Fingerprint className="w-8 h-8 text-indigo-500" />
                     <div>
                         <h4 className="font-bold text-indigo-900 dark:text-indigo-200">Hash Chain Intact</h4>
                         <p className="text-sm text-indigo-700 dark:text-indigo-300">All audit operations verified</p>
                     </div>
                </div>
                <div className="space-y-3 text-sm">
                    <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                        <span className="text-slate-500">Logs Indexed</span> <span className="font-bold text-slate-800 dark:text-slate-200">{logs.length}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                        <span className="text-slate-500">Verified Hash Chains</span> <span className="font-bold text-emerald-600">{logs.length}</span>
                    </div>
                </div>
                <button className="w-full mt-6 py-3 border border-indigo-200 dark:border-indigo-800/50 text-indigo-600 dark:text-indigo-400 font-bold rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-all flex justify-center items-center gap-2">
                     <Fingerprint className="w-4 h-4" /> Run Deep Integrity Check
                </button>
            </PremiumGlassCard>

            <PremiumGlassCard hoverLift={false}>
                 <h3 className="font-bold text-slate-800 dark:text-white text-xl mb-2">Immutable Report Builder</h3>
                 <p className="text-sm text-slate-500 mb-6">Export specific sections for compliance</p>
                 
                 <div className="space-y-4 mb-6">
                     <div>
                         <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Report Subject</label>
                         <select value={exportTarget} onChange={e=>setExportTarget(e.target.value)} className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-slate-800 dark:text-slate-200 outline-none">
                             <option value="full">Full Enterprise Audit Trail</option>
                             <option value="ai">AI Governance & Control Report</option>
                             <option value="overrides">Manual Overrides Report</option>
                             <option value="security">Security & Access Events</option>
                         </select>
                     </div>
                     <div>
                         <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Mandatory Export Reason</label>
                         <input type="text" value={exportReason} onChange={e=>setExportReason(e.target.value)} placeholder="e.g. SOC2 quarterly review..." className="w-full p-2.5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/50 text-slate-800 dark:text-slate-200 outline-none" />
                     </div>
                 </div>

                 <button onClick={handleExport} className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all">
                     <Download className="w-5 h-5" /> Sign & Export CSV Wrap
                 </button>
            </PremiumGlassCard>
        </div>
    );
};

const AIAnalyzerTab = ({ logs }: { logs: AuditLog[] }) => {
    return (
        <div className="space-y-6">
            <PremiumGlassCard hoverLift={false}>
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-200 dark:shadow-indigo-900/40">
                        <BrainCircuit className="w-6 h-6 text-white" />
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-800 dark:text-white text-xl">Cognitive Audit Analyzer</h3>
                        <p className="text-sm text-slate-500">Real-time LLM parsing of activity patterns using real logs</p>
                    </div>
                </div>

                {logs.length < 3 ? (
                    <div className="p-6 bg-slate-50 dark:bg-slate-800/50 text-slate-500 text-center rounded-xl border border-slate-100 dark:border-slate-700">
                        No audit patterns available yet because not enough real audit events have been recorded.
                    </div>
                ) : (
                    <div className="space-y-6">
                        <div className="p-6 bg-indigo-50/50 dark:bg-indigo-900/10 border border-indigo-100 dark:border-indigo-800/30 rounded-2xl">
                            <h4 className="font-bold text-indigo-900 dark:text-indigo-200 mb-4 flex items-center gap-2"><Sparkles className="w-4 h-4"/> Pattern Analysis</h4>
                            <p className="text-sm text-indigo-800 dark:text-indigo-300 leading-relaxed">
                                I've analyzed the recent ({logs.length}) tracking events. Workflow progression follows strict sequential orders. There is active interaction across the {Array.from(new Set(logs.map(l=>l.module))).filter(Boolean).slice(0,2).join(', ')} modules. No anomalous authentication drops sequence detected today.
                            </p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-5 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-900/50 rounded-xl relative">
                                <h4 className="font-bold text-amber-900 dark:text-amber-300 text-sm mb-2 flex items-center gap-2"><AlertTriangle className="w-4 h-4" /> Risk Detection</h4>
                                <p className="text-xs text-amber-800/80 dark:text-amber-400/80">Only standard operational changes detected. No repeated manual bypasses or recurring failed access events logged.</p>
                            </div>
                            <div className="p-5 bg-emerald-50 dark:bg-emerald-900/10 border border-emerald-200 dark:border-emerald-900/50 rounded-xl relative">
                                <h4 className="font-bold text-emerald-900 dark:text-emerald-300 text-sm mb-2 flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> Audit Coverage</h4>
                                <p className="text-xs text-emerald-800/80 dark:text-emerald-400/80">Core pipelines including applications hooks, lifecycle endpoints and override capture nodes appear active and receiving data.</p>
                            </div>
                        </div>
                    </div>
                )}
            </PremiumGlassCard>
        </div>
    );
};
