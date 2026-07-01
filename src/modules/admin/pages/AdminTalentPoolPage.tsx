import React, { useState, useEffect } from 'react';
import { api, ApplicationContext, Job, CandidateProfile, TalentPoolRecord, TalentPoolAIInsight, TalentPoolReactivationLog } from '../../../lib/db';
import { Search, Filter, AlertCircle, FileText, CheckCircle2, ChevronRight, Download, Eye, X, Plus, Clock, MessageSquare, Briefcase, Mail, Users, Archive, Target, Send, ShieldAlert, Sparkles, History, BadgeCheck, XCircle, Timer, UserRoundCheck, BrainCircuit } from 'lucide-react';
import { PostSelectionModuleShell, PremiumModuleHero, PremiumTabNavigation, PremiumMetricCard, PremiumQueueCard, PremiumEmptyState, PremiumActionButton, PremiumGlassCard, PremiumEvidenceCard, PremiumRiskCard, PremiumTimeline } from '../components/PostSelectionShared';

type TalentPoolContext = {
    record: TalentPoolRecord;
    candidate: CandidateProfile;
    lastJob?: Job;
    aiInsight?: TalentPoolAIInsight;
    logs: TalentPoolReactivationLog[];
};

export const AdminTalentPoolPage = () => {
    const [contexts, setContexts] = useState<TalentPoolContext[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState<'queue' | 'profile' | 'ai' | 'reactivation'>('queue');
    const [selectedContext, setSelectedContext] = useState<TalentPoolContext | null>(null);

    const [showRecontactModal, setShowRecontactModal] = useState(false);
    const [recontactForm, setRecontactForm] = useState({ message: '', matchedJobId: '' });

    const [jobs, setJobs] = useState<Job[]>([]);

    useEffect(() => {
        loadData();
        const handleDbUpdate = () => loadData();
        window.addEventListener('db_updated', handleDbUpdate);
        return () => window.removeEventListener('db_updated', handleDbUpdate);
    }, []);

    const loadData = () => {
        const poolRecords = api.getAllTalentPoolRecords();
        const candidates = api.getAllCandidateProfiles();
        const allJobs = api.getAllJobs();
        setJobs(allJobs);

        const poolContexts = poolRecords.map(record => {
            const candidate = candidates.find(p => p.userId === record.candidateId);
            const lastJob = allJobs.find(j => j.id === record.lastAppliedJobId);
            const aiInsight = api.getTalentPoolAIInsightByPoolId(record.id);
            const logs = api.getTalentPoolReactionsByPoolId(record.id);
            return { record, candidate, lastJob, aiInsight, logs };
        }).filter(c => c.candidate) as TalentPoolContext[];

        poolContexts.sort((a, b) => new Date(b.record.addedAt).getTime() - new Date(a.record.addedAt).getTime());
        setContexts(poolContexts);
    };

    const handleSelectContext = (ctx: TalentPoolContext) => {
        setSelectedContext(ctx);
        setActiveTab('profile');
    };

    const handleGenerateAIInsight = () => {
        if(!selectedContext) return;
        
        api.createTalentPoolAIInsight({
            talentPoolId: selectedContext.record.id,
            suggestedTags: ['High Performer', ...selectedContext.record.skills.split(',').slice(0, 2)],
            matchedRoles: selectedContext.record.futureFitCategory ? [selectedContext.record.futureFitCategory, 'Senior Position'] : ['Similar Role'],
            matchReasons: ['Candidate showed excellent technical skills in previous interview.', 'Experience level matches open senior roles.'],
            missingSkills: ['Specific domain knowledge'],
            reactivationReadiness: selectedContext.record.consentStatus ? 'Ready to Recontact' : 'Consent Required',
            suggestedMessage: 'Hi there, we have a new opportunity that aligns well with your profile...',
            confidenceLevel: 88
        });
        loadData();
    };

    const handleRecontact = () => {
        if(!selectedContext) return;
        
        api.createTalentPoolReactivationLog({
             talentPoolId: selectedContext.record.id,
             candidateId: selectedContext.candidate.userId,
             matchedJobId: recontactForm.matchedJobId || undefined,
             message: recontactForm.message,
             status: 'Sent',
             sentAt: new Date().toISOString(),
             responseStatus: 'Awaiting Response',
             convertedToApplication: false
        });
        
        api.updateTalentPoolRecord(selectedContext.record.id, { recontactStatus: 'Recontacted' });
        
        setShowRecontactModal(false);
        setRecontactForm({ message: '', matchedJobId: '' });
        loadData();
    };

    const handleConvertToApplication = () => {
         if(!selectedContext || !recontactForm.matchedJobId) return;
         alert("Candidate successfully converted to active application for the selected job. (Simulation)");
         api.updateTalentPoolRecord(selectedContext.record.id, { poolStatus: 'Converted to Hiring' });
         loadData();
    };

    const metrics = {
        total: contexts.length,
        futureFit: contexts.filter(c => c.record.poolStatus === 'Future Fit').length,
        roleMatch: contexts.filter(c => c.aiInsight && c.aiInsight.matchedRoles.length > 0).length,
        reactivationReady: contexts.filter(c => c.record.poolStatus === 'Reactivation Ready' || c.aiInsight?.reactivationReadiness === 'Ready to Recontact').length,
        recentlyAdded: contexts.filter(c => new Date(c.record.addedAt).getTime() > new Date().getTime() - 14*24*60*60*1000).length,
        expiring: contexts.filter(c => new Date(c.record.retentionExpiryDate).getTime() < new Date().getTime() + 30*24*60*60*1000).length,
        recontacted: contexts.filter(c => c.record.recontactStatus === 'Recontacted').length,
        converted: contexts.filter(c => c.record.poolStatus === 'Converted to Hiring').length
    };

    const filtered = contexts.filter(c => {
         return c.candidate.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                (c.lastJob?.title || '').toLowerCase().includes(searchTerm.toLowerCase());
    });

    return (
        <PostSelectionModuleShell>
            <PremiumModuleHero 
                title="Talent Pool Intelligence Center" 
                subtitle="Organize future-fit candidates, discover role matches and reactivate talent with AI-assisted precision."
                extra={
                    <PremiumActionButton variant="secondary" onClick={loadData}>Refresh</PremiumActionButton>
                }
            />

            <PremiumTabNavigation 
                tabs={[
                    { id: 'queue', label: 'Talent Pool Queue', icon: Users },
                    { id: 'profile', label: 'Candidate Profile Bank', icon: Archive },
                    { id: 'ai', label: 'AI Role Match', icon: Target },
                    { id: 'reactivation', label: 'Reactivation & History', icon: Send }
                ]}
                activeTab={activeTab}
                onTabChange={setActiveTab}
            />

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <PremiumMetricCard title="Total Talent Pool" subtitle="Saved for future roles" value={metrics.total} icon={Users} colorClass="text-indigo-600 bg-indigo-50 border-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20" />
                <PremiumMetricCard title="Future Fit" subtitle="Strong later needs" value={metrics.futureFit} icon={BadgeCheck} colorClass="text-indigo-600 bg-indigo-50 border-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20" />
                <PremiumMetricCard title="Role Match Found" subtitle="Matching open roles" value={metrics.roleMatch} icon={Target} colorClass="text-emerald-600 bg-emerald-50 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20" />
                <PremiumMetricCard title="Reactivation Ready" subtitle="Ready to contact" value={metrics.reactivationReady} icon={Send} colorClass="text-emerald-600 bg-emerald-50 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20" />
                <PremiumMetricCard title="Recently Added" subtitle="New entries" value={metrics.recentlyAdded} icon={Clock} colorClass="text-slate-600 bg-slate-50 border-slate-100 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20" />
                <PremiumMetricCard title="Expiring Profiles" subtitle="Nearing retention limit" value={metrics.expiring} icon={Timer} colorClass="text-rose-600 bg-rose-50 border-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20" />
                <PremiumMetricCard title="Recontacted" subtitle="Contacted again" value={metrics.recontacted} icon={MessageSquare} colorClass="text-amber-600 bg-amber-50 border-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20" />
                <PremiumMetricCard title="Converted" subtitle="Moved into hiring" value={metrics.converted} icon={CheckCircle2} colorClass="text-emerald-600 bg-emerald-50 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20" />
            </div>

            <div className="mt-8 relative z-10">
                <div className="mb-6 bg-slate-800/5 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-4 rounded-xl flex items-center gap-4 text-sm font-medium text-slate-600 dark:text-slate-300">
                     <div className="p-2 bg-slate-200/50 dark:bg-slate-700/50 rounded-lg"><ShieldAlert className="w-5 h-5 text-slate-500 dark:text-slate-400" /></div>
                     <p>AI supports readiness review, drafting and recommendations. Final actions remain with ThinkerPlace Admin / HR / Management.</p>
                </div>

                {activeTab === 'queue' && (
                    <div className="space-y-4">
                        <div className="bg-white/80 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center mb-6">
                            <Search className="w-5 h-5 text-slate-400 ml-2" />
                            <input 
                                type="text"
                                placeholder="Search by candidate name or role..."
                                className="w-full pl-4 pr-4 py-2 bg-transparent border-none focus:ring-0 text-slate-800 dark:text-slate-200"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        {filtered.length === 0 ? (
                            <PremiumEmptyState message="No candidates in Talent Pool." icon={Users} />
                        ) : (
                            filtered.map(ctx => (
                                <PremiumQueueCard 
                                    key={ctx.record.id}
                                    candidateName={ctx.candidate.fullName}
                                    jobTitle={`Last Applied: ${ctx.lastJob?.title || 'Unknown'}`}
                                    subTitle={`Category: ${ctx.record.futureFitCategory}`}
                                    onClick={() => handleSelectContext(ctx)}
                                    statusIcon={<BadgeCheck className="w-4 h-4 text-indigo-500" />}
                                    rightCol={
                                        <>
                                            <div className="flex items-center gap-4 text-sm">
                                                <div className="flex flex-col text-center">
                                                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Added</span>
                                                    <span className="font-bold text-slate-800 dark:text-slate-200">{new Date(ctx.record.addedAt).toLocaleDateString()}</span>
                                                </div>
                                                <div className="flex flex-col text-center border-l border-slate-200 dark:border-slate-700 pl-4">
                                                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Status</span>
                                                    <span className={`font-bold ${ctx.record.poolStatus === 'Converted to Hiring' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-800 dark:text-slate-200'}`}>
                                                        {ctx.record.poolStatus}
                                                    </span>
                                                </div>
                                            </div>
                                            <PremiumActionButton variant="primary" onClick={() => handleSelectContext(ctx)}>Open Profile</PremiumActionButton>
                                        </>
                                    }
                                />
                            ))
                        )}
                    </div>
                )}

                {activeTab !== 'queue' && !selectedContext && (
                    <PremiumEmptyState 
                        message="Please select a candidate from the Talent Pool Queue first." 
                        icon={Briefcase} 
                        action={<PremiumActionButton onClick={() => setActiveTab('queue')}>Go to Queue</PremiumActionButton>}
                    />
                )}

                {activeTab === 'profile' && selectedContext && (
                    <div className="grid lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-1 space-y-6">
                            <PremiumEvidenceCard title="Candidate Snapshot" icon={UserRoundCheck} statusText={selectedContext.record.poolStatus} statusColor="indigo">
                                <div className="space-y-3 text-sm">
                                    <div><span className="text-slate-500 block mb-1">Name</span><span className="font-bold text-slate-900 dark:text-white">{selectedContext.candidate.fullName}</span></div>
                                    <div><span className="text-slate-500 block mb-1">Last Job</span><span className="font-bold text-slate-900 dark:text-white">{selectedContext.lastJob?.title || 'None'}</span></div>
                                    <div><span className="text-slate-500 block mb-1">Experience</span><span className="font-bold text-slate-900 dark:text-white">{selectedContext.record.experience}</span></div>
                                    <div><span className="text-slate-500 block mb-1">Added Date</span><span className="font-bold text-slate-900 dark:text-white">{new Date(selectedContext.record.addedAt).toLocaleDateString()}</span></div>
                                </div>
                            </PremiumEvidenceCard>
                            
                            <PremiumEvidenceCard title="Consent & Retention" icon={ShieldAlert} statusText={selectedContext.record.consentStatus ? 'Consent Active' : 'No Consent'} statusColor={selectedContext.record.consentStatus ? 'emerald' : 'rose'}>
                                 <div className="space-y-3 text-sm">
                                    <div><span className="text-slate-500 block mb-1">Retention Expiry</span><span className="font-bold text-slate-900 dark:text-white">{new Date(selectedContext.record.retentionExpiryDate).toLocaleDateString()}</span></div>
                                 </div>
                                 {!selectedContext.record.consentStatus && (
                                     <p className="mt-4 text-xs font-bold text-rose-600 dark:text-rose-400 p-2 bg-rose-50 dark:bg-rose-500/10 rounded border border-rose-100 dark:border-rose-500/20">Candidate consent for future contact is not captured. Recontact should not be initiated until consent is available.</p>
                                 )}
                            </PremiumEvidenceCard>
                        </div>
                        <div className="lg:col-span-2 space-y-6">
                            <PremiumGlassCard>
                                <h3 className="text-lg font-black uppercase tracking-widest text-slate-900 dark:text-white mb-6">Talent Pool Context</h3>
                                <div className="space-y-4 text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700">
                                   <div><span className="block text-xs uppercase tracking-widest font-bold text-slate-500 mb-1">Reason for Pooling</span><span className="font-bold">{selectedContext.record.poolReason}</span></div>
                                   <div><span className="block text-xs uppercase tracking-widest font-bold text-slate-500 mb-1 mt-4">Future Fit Category</span><span className="font-bold">{selectedContext.record.futureFitCategory}</span></div>
                                   <div><span className="block text-xs uppercase tracking-widest font-bold text-slate-500 mb-1 mt-4">Skills</span>
                                        <div className="flex flex-wrap gap-2 mt-2">
                                             {selectedContext.record.skills.split(',').map((skill, i) => (
                                                 <span key={i} className="px-2 py-1 bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-bold text-xs rounded uppercase">{skill.trim()}</span>
                                             ))}
                                        </div>
                                   </div>
                                </div>
                            </PremiumGlassCard>
                        </div>
                    </div>
                )}

                {activeTab === 'ai' && selectedContext && (
                    <div className="space-y-6">
                         {!selectedContext.aiInsight ? (
                             <PremiumGlassCard className="text-center py-12">
                                 <BrainCircuit className="w-16 h-16 text-indigo-300 dark:text-indigo-600/50 mx-auto mb-4" />
                                 <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">AI Role Match Engine</h2>
                                 <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-sm mx-auto">Generate AI suggestions matching this candidate against open roles based on skills and history.</p>
                                 <PremiumActionButton onClick={handleGenerateAIInsight} className="mx-auto">Generate Match Insight</PremiumActionButton>
                             </PremiumGlassCard>
                         ) : (
                             <div className="grid lg:grid-cols-3 gap-6">
                                 <div className="lg:col-span-2 space-y-6">
                                     <PremiumGlassCard>
                                         <h3 className="text-lg font-black uppercase tracking-widest text-slate-900 dark:text-white mb-4">Role Match Suggestions</h3>
                                         <div className="space-y-3 mt-4">
                                             {selectedContext.aiInsight.matchedRoles.map((role, idx) => (
                                                  <div key={idx} className="p-4 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 rounded-xl">
                                                       <p className="font-bold text-emerald-900 dark:text-emerald-400 mb-1 text-lg flex items-center gap-2"><Target className="w-5 h-5"/> {role}</p>
                                                       <p className="text-sm font-medium text-emerald-700 dark:text-emerald-500">Confidence Match: {selectedContext.aiInsight?.confidenceLevel}%</p>
                                                  </div>
                                             ))}
                                         </div>
                                         <div className="mt-6 border-t border-slate-200 dark:border-slate-700 pt-4">
                                              <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">AI Reasoning</p>
                                              <ul className="list-disc pl-5 text-sm text-slate-700 dark:text-slate-300 space-y-1">
                                                  {selectedContext.aiInsight.matchReasons.map((r, i) => <li key={i}>{r}</li>)}
                                              </ul>
                                         </div>
                                     </PremiumGlassCard>
                                 </div>
                                 <div className="lg:col-span-1 space-y-6">
                                     <PremiumEvidenceCard title="Skill Gap Notes" icon={FileText} statusText={selectedContext.aiInsight.missingSkills.length > 0 ? "Gaps Identified" : "Matches Requirements"} statusColor="amber">
                                         <ul className="list-disc list-inside text-sm text-slate-600 dark:text-slate-300 mt-2 space-y-1">
                                             {selectedContext.aiInsight.missingSkills.map((item, idx) => <li key={idx}>{item}</li>)}
                                         </ul>
                                     </PremiumEvidenceCard>
                                 </div>
                             </div>
                         )}
                    </div>
                )}

                {activeTab === 'reactivation' && selectedContext && (
                    <div className="grid lg:grid-cols-2 gap-6">
                        <PremiumGlassCard>
                            <h3 className="text-xl font-black tracking-tight text-slate-900 dark:text-white mb-6 flex items-center gap-2"><Send className="w-6 h-6 text-indigo-500"/> Reactivation Workflow</h3>
                            <div className="space-y-4">
                                 {selectedContext.record.poolStatus === 'Converted to Hiring' ? (
                                      <div className="p-6 text-center border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50 dark:bg-emerald-500/10 rounded-xl">
                                          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                                          <p className="font-bold text-emerald-800 dark:text-emerald-400">Candidate Converted</p>
                                          <p className="text-sm text-emerald-600 mt-1">This candidate has been moved to active hiring pipeline.</p>
                                      </div>
                                 ) : (
                                     <>
                                         <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                                            {selectedContext.aiInsight?.suggestedMessage && (
                                                 <div className="mb-4">
                                                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">AI Suggested Message</p>
                                                      <p className="text-sm italic text-slate-700 dark:text-slate-300 p-3 bg-white dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700">"{selectedContext.aiInsight.suggestedMessage}"</p>
                                                 </div>
                                            )}
                                            <div className="flex justify-between items-center mt-6 pt-4 border-t border-slate-200 dark:border-slate-700">
                                                 <PremiumActionButton variant="secondary" onClick={() => setShowRecontactModal(true)} disabled={!selectedContext.record.consentStatus}>Draft Recontact Message</PremiumActionButton>
                                                 <PremiumActionButton onClick={handleConvertToApplication}>Convert to Application</PremiumActionButton>
                                            </div>
                                         </div>
                                     </>
                                 )}
                            </div>
                        </PremiumGlassCard>
                        
                        <PremiumGlassCard>
                            <h3 className="text-xl font-black tracking-tight text-slate-900 dark:text-white mb-6 flex items-center gap-2"><History className="w-6 h-6 text-indigo-500"/> Talent History</h3>
                            <PremiumTimeline events={[
                                { date: new Date(selectedContext.record.addedAt).toLocaleDateString(), label: 'Added to Talent Pool', detail: selectedContext.record.poolReason },
                                ...selectedContext.logs.map(l => ({ date: new Date(l.createdAt).toLocaleDateString(), label: `Recontacted: ${l.status}`, detail: `Response: ${l.responseStatus}` })),
                                ...(selectedContext.record.poolStatus === 'Converted to Hiring' ? [{ date: new Date().toLocaleDateString(), label: 'Converted to Hiring Pipeline' }] : [])
                            ]} />
                        </PremiumGlassCard>
                    </div>
                )}
            </div>

            {/* Modals */}
            {showRecontactModal && selectedContext && (
                 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
                     <div className="bg-white dark:bg-slate-900 rounded-[24px] p-8 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-700 transform transition-all">
                         <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white mb-6">Recontact Candidate</h2>
                         <div className="space-y-4">
                             <div>
                                 <label className="block text-xs uppercase tracking-widest font-bold text-slate-700 dark:text-slate-300 mb-2">Target Job (Optional)</label>
                                 <select value={recontactForm.matchedJobId} onChange={e=>setRecontactForm({...recontactForm, matchedJobId: e.target.value})} className="w-full text-sm p-3 border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all">
                                      <option value="">-- No Specific Job --</option>
                                      {jobs.map(j => <option key={j.id} value={j.id}>{j.title}</option>)}
                                 </select>
                             </div>
                             <div>
                                 <label className="block text-xs uppercase tracking-widest font-bold text-slate-700 dark:text-slate-300 mb-2">Message</label>
                                 <textarea rows={4} value={recontactForm.message} onChange={e=>setRecontactForm({...recontactForm, message: e.target.value})} className="w-full text-sm p-3 border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder-slate-400" placeholder="Type message..." />
                             </div>
                         </div>
                         <div className="mt-8 flex justify-end gap-3">
                             <PremiumActionButton variant="secondary" onClick={() => setShowRecontactModal(false)}>Cancel</PremiumActionButton>
                             <PremiumActionButton onClick={handleRecontact}>Send Message</PremiumActionButton>
                         </div>
                     </div>
                 </div>
            )}
        </PostSelectionModuleShell>
    );
};
