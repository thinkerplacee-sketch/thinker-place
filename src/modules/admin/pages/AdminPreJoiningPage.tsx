import React, { useState, useEffect } from 'react';
import { api, ApplicationContext, Job, CandidateProfile, PreJoiningChecklist, PreJoiningChecklistItem, PreJoiningDocument, PreJoiningQuery, JoiningConfirmation, OnboardingHandover, JoiningOutcome, Offer, PreJoiningAIInsight } from '../../../lib/db';
import { Search, Filter, AlertCircle, FileText, CheckCircle2, ChevronRight, Download, Eye, X, Plus, Clock, MessageSquare, Briefcase, Mail, UserRoundCheck, ClipboardCheck, CalendarClock, Route, ShieldAlert, BrainCircuit, Users, Timer, CheckCircle, Send, BadgeCheck, XCircle } from 'lucide-react';
import { PostSelectionModuleShell, PremiumModuleHero, PremiumTabNavigation, PremiumMetricCard, PremiumQueueCard, PremiumEmptyState, PremiumActionButton, PremiumGlassCard, PremiumEvidenceCard, PremiumRiskCard, PremiumTimeline } from '../components/PostSelectionShared';

type PreJoiningContext = {
    app: ApplicationContext;
    job: Job;
    candidate: CandidateProfile;
    checklist?: PreJoiningChecklist;
    offer?: Offer;
    items: PreJoiningChecklistItem[];
    documents: PreJoiningDocument[];
    queries: PreJoiningQuery[];
    confirmation?: JoiningConfirmation;
    handover?: OnboardingHandover;
    outcome?: JoiningOutcome;
    aiInsight?: PreJoiningAIInsight;
};

export const AdminPreJoiningPage = () => {
    const [contexts, setContexts] = useState<PreJoiningContext[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState<'queue' | 'checklist' | 'ai' | 'handover'>('queue');
    const [selectedContext, setSelectedContext] = useState<PreJoiningContext | null>(null);

    const [showChecklistModal, setShowChecklistModal] = useState(false);
    const [checklistForm, setChecklistForm] = useState({
        joiningDate: '', joiningLocation: '', reportingManager: '', hrContactName: 'HR Team', hrContactEmail: 'hr@example.com', joiningInstructions: ''
    });

    const [showHandoverModal, setShowHandoverModal] = useState(false);
    const [handoverForm, setHandoverForm] = useState({
        pendingDocumentExceptions: '', equipmentRequirement: 'Standard Laptop & Accessories', emailAccountRequest: true, systemAccessRequest: 'Standard Email, Slack, GitHub', inductionSchedule: 'Day 1: HR Induction.', hrNotes: '', onboardingOwner: 'Onboarding Team'
    });

    useEffect(() => {
        loadData();
        const handleDbUpdate = () => loadData();
        window.addEventListener('db_updated', handleDbUpdate);
        return () => window.removeEventListener('db_updated', handleDbUpdate);
    }, []);

    const loadData = () => {
        const apps = api.getAllApplications();
        const jobs = api.getAllJobs();
        const profiles = api.getAllCandidateProfiles();
        const checklists = api.getAllPreJoiningChecklists();
        const offers = api.getAllOffers();
        const handovers = api.getAllOnboardingHandovers();

        const preJoiningApps = apps.filter(app => 
            app.stage === 'Pre-Joining Pending' || 
            app.stage === 'Joined' || 
            app.stage === 'Did Not Join' ||
            (app.stage === 'Offer Declined / HR Review Required' && checklists.some(c => c.applicationId === app.id))
        ).map(app => {
            const checklist = checklists.find(c => c.applicationId === app.id);
            const items = checklist ? api.getPreJoiningChecklistItemsByChecklistId(checklist.id) : [];
            const insights = api.getPreJoiningAIInsightByAppId(app.id);
            return {
                app,
                job: jobs.find(j => j.id === app.jobId)!,
                candidate: profiles.find(p => p.userId === app.userId)!,
                checklist,
                offer: offers.find(o => o.applicationId === app.id),
                items,
                documents: checklist ? api.getPreJoiningDocumentsByChecklistId(checklist.id) : [],
                queries: checklist ? api.getPreJoiningQueriesByChecklistId(checklist.id) : [],
                confirmation: api.getJoiningConfirmationByAppId(app.id),
                handover: handovers.find(h => h.applicationId === app.id),
                outcome: api.getJoiningOutcomeByAppId(app.id),
                aiInsight: insights
            };
        }).filter(c => c.job && c.candidate);

        preJoiningApps.sort((a, b) => new Date(b.app.createdAt).getTime() - new Date(a.app.createdAt).getTime());
        setContexts(preJoiningApps);
    };

    const handleSelectContext = (ctx: PreJoiningContext) => {
        setSelectedContext(ctx);
        setActiveTab('checklist');
    };

    const handleCreateChecklist = () => {
        if (!selectedContext || !selectedContext.offer) return;
        const cl = api.createPreJoiningChecklist({
            applicationId: selectedContext.app.id, candidateId: selectedContext.candidate.userId, jobId: selectedContext.job.id, offerId: selectedContext.offer.id, acceptedOfferVersion: selectedContext.offer.offerVersion, checklistStatus: 'Checklist Created', joiningDate: checklistForm.joiningDate || selectedContext.offer.proposedJoiningDate, joiningLocation: checklistForm.joiningLocation || selectedContext.offer.workLocation, reportingManager: checklistForm.reportingManager || selectedContext.offer.reportingManager, hrContactName: checklistForm.hrContactName, hrContactEmail: checklistForm.hrContactEmail, joiningInstructions: checklistForm.joiningInstructions, documentCompletionPercentage: 0, joiningConfirmationStatus: 'Pending', createdBy: 'Admin'
        });
        const defaultItems = [
            { itemName: 'Government ID Proof', desc: 'Aadhaar Card, Passport, or similar', req: true, upReq: true },
            { itemName: 'Education Certificates', desc: 'Highest qualification degree', req: true, upReq: true },
            { itemName: 'Bank Details', desc: 'Cancelled cheque', req: true, upReq: true },
            { itemName: 'Passport-size Photograph', desc: 'Recent clear photo', req: true, upReq: true }
        ];
        defaultItems.forEach(i => {
           api.createPreJoiningChecklistItem({
               checklistId: cl.id, applicationId: cl.applicationId, candidateId: cl.candidateId, itemName: i.itemName, description: i.desc, required: i.req, uploadRequired: i.upReq, dueDate: new Date(new Date().getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], status: 'Pending'
           });
        });
        api.updatePreJoiningChecklist(cl.id, { checklistStatus: 'Documents Requested' });
        setShowChecklistModal(false);
        setChecklistForm({ joiningDate: '', joiningLocation: '', reportingManager: '', hrContactName: 'HR Team', hrContactEmail: 'hr@example.com', joiningInstructions: ''});
        loadData();
    };

    const handleMakeReadyForHandover = () => {
        if(!selectedContext?.checklist) return;
        api.updatePreJoiningChecklist(selectedContext.checklist.id, { checklistStatus: 'Ready for Onboarding Handover' });
        loadData();
    };

    const handleCreateHandover = () => {
        if(!selectedContext?.offer || !selectedContext?.checklist) return;
        const h = api.createOnboardingHandover({
            applicationId: selectedContext.app.id, candidateId: selectedContext.candidate.userId, jobId: selectedContext.job.id, offerId: selectedContext.offer.id, candidateProfileSnapshot: selectedContext.candidate, jobTitle: selectedContext.job.title, department: selectedContext.offer.department, reportingManager: selectedContext.checklist.reportingManager, joiningDate: selectedContext.checklist.joiningDate, joiningLocation: selectedContext.checklist.joiningLocation, employmentType: selectedContext.offer.employmentType, compensationSummary: `CTC: ${selectedContext.offer.proposedCTC} | Fixed: ${selectedContext.offer.fixedComponent}`, documentCompletionStatus: `${selectedContext.checklist.documentCompletionPercentage}%`, pendingDocumentExceptions: handoverForm.pendingDocumentExceptions, equipmentRequirement: handoverForm.equipmentRequirement, emailAccountRequest: handoverForm.emailAccountRequest, systemAccessRequest: handoverForm.systemAccessRequest, inductionSchedule: handoverForm.inductionSchedule, hrNotes: handoverForm.hrNotes, onboardingOwner: handoverForm.onboardingOwner, handoverStatus: 'Sent to Onboarding', createdBy: 'Admin'
        });
        api.updatePreJoiningChecklist(selectedContext.checklist.id, { checklistStatus: 'Onboarding Handover Created' });
        setShowHandoverModal(false);
        loadData();
    };

    const handleMarkJoined = () => {
        if(!selectedContext) return;
        api.createJoiningOutcome({
             applicationId: selectedContext.app.id, candidateId: selectedContext.candidate.userId, jobId: selectedContext.job.id, outcome: 'Joined', markedBy: 'Admin'
        });
        api.updateApplicationStage(selectedContext.app.id, 'Joined');
        if(selectedContext.checklist) api.updatePreJoiningChecklist(selectedContext.checklist.id, { checklistStatus: 'Joined' });
        if(selectedContext.handover) api.updateOnboardingHandover(selectedContext.handover.id, { handoverStatus: 'Joined' });
        loadData();
    };

    const handleGenerateAIInsight = () => {
        if(!selectedContext) return;
        const hasDocs = selectedContext.checklist?.documentCompletionPercentage === 100;
        const conf = selectedContext.confirmation?.confirmationDeclaration === true;
        
        api.createPreJoiningAIInsight({
            preJoiningId: selectedContext.checklist?.id || 'none',
            applicationId: selectedContext.app.id,
            readinessSummary: conf && hasDocs ? 'Candidate is fully ready for onboarding handover.' : 'Candidate is pending critical pre-joining steps.',
            missingItems: !hasDocs ? ['Pending requested documents', 'Handover notes'] : ['Handover notes'],
            riskFlags: conf ? [] : ['Candidate has not confirmed joining date yet, risk of delay/dropout.'],
            suggestedNextAction: !conf ? 'Send joining date reminder' : 'Prepare onboarding handover',
            suggestedCandidateMessage: 'Dear candidate, we await your joining confirmation...',
            handoverSummary: `Auto-generated handover summary based on completed items for ${selectedContext.candidate.fullName}.`,
            aiConfidenceLevel: 95
        });
        loadData();
    };

    const metrics = {
        offerAccepted: contexts.filter(c => c.app.stage === 'Pre-Joining Pending' && (!c.checklist || c.checklist.checklistStatus === 'Checklist Created')).length,
        joiningSoon: contexts.filter(c => c.checklist?.joiningDate && new Date(c.checklist.joiningDate).getTime() < new Date().getTime() + 7*24*60*60*1000).length,
        checklistPending: contexts.filter(c => c.checklist && c.checklist.documentCompletionPercentage < 100).length,
        docsPending: contexts.filter(c => c.checklist && c.checklist.checklistStatus === 'Documents Requested').length,
        welcomePending: contexts.filter(c => c.checklist?.joiningConfirmationStatus === 'Pending').length,
        handoverPending: contexts.filter(c => c.checklist?.checklistStatus === 'Ready for Onboarding Handover').length,
        joiningRisk: contexts.filter(c => c.aiInsight?.riskFlags && c.aiInsight.riskFlags.length > 0).length,
        readyToJoin: contexts.filter(c => c.app.stage === 'Joined' || c.checklist?.checklistStatus === 'Joined').length
    };

    const filtered = contexts.filter(c => {
         return c.candidate.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                c.job.title.toLowerCase().includes(searchTerm.toLowerCase());
    });

    return (
        <PostSelectionModuleShell>
            <PremiumModuleHero 
                title="Pre-Joining Intelligence Center" 
                subtitle="Prepare accepted candidates for a smooth joining experience with AI-assisted readiness tracking."
                extra={
                    <PremiumActionButton variant="secondary" onClick={loadData}>Refresh</PremiumActionButton>
                }
            />

            <PremiumTabNavigation 
                tabs={[
                    { id: 'queue', label: 'Pre-Joining Queue', icon: UserRoundCheck },
                    { id: 'checklist', label: 'Joining Checklist', icon: ClipboardCheck },
                    { id: 'ai', label: 'AI Readiness Review', icon: BrainCircuit },
                    { id: 'handover', label: 'Handover & History', icon: Route }
                ]}
                activeTab={activeTab}
                onTabChange={setActiveTab}
            />

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <PremiumMetricCard title="Offer Accepted" subtitle="Candidates ready" value={metrics.offerAccepted} icon={CheckCircle2} colorClass="text-indigo-600 bg-indigo-50 border-indigo-100 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20" />
                <PremiumMetricCard title="Joining Soon" subtitle="Upcoming dates" value={metrics.joiningSoon} icon={CalendarClock} colorClass="text-emerald-600 bg-emerald-50 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20" />
                <PremiumMetricCard title="Checklist Pending" subtitle="Tasks incomplete" value={metrics.checklistPending} icon={ClipboardCheck} colorClass="text-amber-600 bg-amber-50 border-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20" />
                <PremiumMetricCard title="Documents Pending" subtitle="Awaiting uploads" value={metrics.docsPending} icon={FileText} colorClass="text-rose-600 bg-rose-50 border-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20" />
                <PremiumMetricCard title="Welcome Kit" subtitle="Communication due" value={metrics.welcomePending} icon={Mail} colorClass="text-slate-600 bg-slate-50 border-slate-100 dark:bg-slate-500/10 dark:text-slate-400 dark:border-slate-500/20" />
                <PremiumMetricCard title="Handover Pending" subtitle="Needs onboarding" value={metrics.handoverPending} icon={Route} colorClass="text-amber-600 bg-amber-50 border-amber-100 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20" />
                <PremiumMetricCard title="Joining Risk" subtitle="Needs attention" value={metrics.joiningRisk} icon={ShieldAlert} colorClass="text-rose-600 bg-rose-50 border-rose-100 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20" />
                <PremiumMetricCard title="Ready to Join" subtitle="Pre-joining done" value={metrics.readyToJoin} icon={CheckCircle} colorClass="text-emerald-600 bg-emerald-50 border-emerald-100 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20" />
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
                                placeholder="Search by name, job, or status..."
                                className="w-full pl-4 pr-4 py-2 bg-transparent border-none focus:ring-0 text-slate-800 dark:text-slate-200"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        {filtered.length === 0 ? (
                            <PremiumEmptyState message="No candidates in pre-joining." icon={UserRoundCheck} />
                        ) : (
                            filtered.map(ctx => (
                                <PremiumQueueCard 
                                    key={ctx.app.id}
                                    candidateName={ctx.candidate.fullName}
                                    jobTitle={ctx.job.title}
                                    subTitle={ctx.checklist?.joiningDate ? `Joining: ${ctx.checklist.joiningDate}` : 'No date set'}
                                    onClick={() => handleSelectContext(ctx)}
                                    statusIcon={<CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                                    rightCol={
                                        <>
                                            <div className="flex items-center gap-4 text-sm">
                                                <div className="flex flex-col text-center">
                                                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Docs</span>
                                                    <span className="font-bold text-slate-800 dark:text-slate-200">{ctx.checklist?.documentCompletionPercentage ?? 0}%</span>
                                                </div>
                                                <div className="flex flex-col text-center border-l border-slate-200 dark:border-slate-700 pl-4">
                                                    <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Status</span>
                                                    <span className={`font-bold ${ctx.app.stage === 'Joined' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-800 dark:text-slate-200'}`}>
                                                        {ctx.app.stage === 'Joined' ? 'Joined' : (ctx.checklist?.checklistStatus || 'Pending Setup')}
                                                    </span>
                                                </div>
                                            </div>
                                            <PremiumActionButton variant="primary" onClick={() => handleSelectContext(ctx)}>Open Pre-Joining</PremiumActionButton>
                                        </>
                                    }
                                />
                            ))
                        )}
                    </div>
                )}

                {activeTab !== 'queue' && !selectedContext && (
                    <PremiumEmptyState 
                        message="Please select a candidate from the Pre-Joining Queue first." 
                        icon={Briefcase} 
                        action={<PremiumActionButton onClick={() => setActiveTab('queue')}>Go to Queue</PremiumActionButton>}
                    />
                )}

                {activeTab === 'checklist' && selectedContext && (
                    <div className="space-y-6">
                         {!selectedContext.checklist ? (
                             <PremiumGlassCard className="text-center py-12">
                                 <ClipboardCheck className="w-16 h-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                                 <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Initialize Joining Checklist</h2>
                                 <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-sm mx-auto">The candidate has accepted the offer. Initialize the checklist to track documents and pre-joining readiness.</p>
                                 <PremiumActionButton onClick={() => setShowChecklistModal(true)} className="mx-auto">Create Checklist</PremiumActionButton>
                             </PremiumGlassCard>
                         ) : (
                             <div className="grid lg:grid-cols-3 gap-6">
                                 <div className="lg:col-span-1 space-y-6">
                                     <PremiumEvidenceCard title="Candidate Snapshot" icon={UserRoundCheck} statusText={selectedContext.app.stage} statusColor="indigo">
                                         <div className="space-y-3 text-sm">
                                             <div><span className="text-slate-500 block mb-1">Name</span><span className="font-bold text-slate-900 dark:text-white">{selectedContext.candidate.fullName}</span></div>
                                             <div><span className="text-slate-500 block mb-1">Job Title</span><span className="font-bold text-slate-900 dark:text-white">{selectedContext.job.title}</span></div>
                                             <div><span className="text-slate-500 block mb-1">Joining Date</span><span className="font-bold text-slate-900 dark:text-white">{selectedContext.checklist.joiningDate}</span></div>
                                             <div><span className="text-slate-500 block mb-1">Manager</span><span className="font-bold text-slate-900 dark:text-white">{selectedContext.checklist.reportingManager}</span></div>
                                         </div>
                                     </PremiumEvidenceCard>
                                 </div>
                                 <div className="lg:col-span-2">
                                     <PremiumGlassCard>
                                         <h3 className="text-lg font-black uppercase tracking-widest text-slate-900 dark:text-white mb-6">Candidate Pre-Joining Checklist</h3>
                                         <div className="space-y-4">
                                            {selectedContext.items.map(item => (
                                                <div key={item.id} className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
                                                    <div>
                                                        <h4 className="font-bold text-slate-900 dark:text-white">{item.itemName}</h4>
                                                        <p className="text-xs text-slate-500 dark:text-slate-400">{item.description}</p>
                                                    </div>
                                                    <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded ${item.status === 'Approved' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400' : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'}`}>{item.status}</span>
                                                </div>
                                            ))}
                                            {selectedContext.items.length === 0 && <p className="text-slate-500 text-sm">No checklist items generated.</p>}
                                            <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-700">
                                                 {selectedContext.checklist.checklistStatus !== 'Ready for Onboarding Handover' && selectedContext.checklist.checklistStatus !== 'Onboarding Handover Created' && selectedContext.checklist.checklistStatus !== 'Joined' && (
                                                     <PremiumActionButton onClick={handleMakeReadyForHandover}>Mark Ready for Handover</PremiumActionButton>
                                                 )}
                                            </div>
                                         </div>
                                     </PremiumGlassCard>
                                 </div>
                             </div>
                         )}
                    </div>
                )}

                {activeTab === 'ai' && selectedContext && (
                    <div className="space-y-6">
                         {!selectedContext.aiInsight ? (
                             <PremiumGlassCard className="text-center py-12">
                                 <BrainCircuit className="w-16 h-16 text-indigo-300 dark:text-indigo-600/50 mx-auto mb-4" />
                                 <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">AI Readiness Review</h2>
                                 <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-sm mx-auto">Generate an AI assessment of the candidate's pre-joining readiness.</p>
                                 <PremiumActionButton onClick={handleGenerateAIInsight} className="mx-auto" disabled={!selectedContext.checklist}>Generate AI Review</PremiumActionButton>
                             </PremiumGlassCard>
                         ) : (
                             <div className="grid lg:grid-cols-3 gap-6">
                                 <div className="lg:col-span-2 space-y-6">
                                     <PremiumGlassCard>
                                         <h3 className="text-lg font-black uppercase tracking-widest text-slate-900 dark:text-white mb-4">Readiness Summary</h3>
                                         <p className="text-slate-600 dark:text-slate-300 mb-4">{selectedContext.aiInsight.readinessSummary}</p>
                                         <div className="p-4 bg-indigo-50 dark:bg-indigo-500/10 rounded-xl border border-indigo-100 dark:border-indigo-500/20">
                                              <p className="text-xs font-bold uppercase tracking-widest text-indigo-900 dark:text-indigo-400 mb-2">Suggested Next Action</p>
                                              <p className="text-indigo-700 dark:text-indigo-300 text-sm font-medium">{selectedContext.aiInsight.suggestedNextAction}</p>
                                         </div>
                                     </PremiumGlassCard>
                                     <PremiumGlassCard>
                                         <h3 className="text-lg font-black uppercase tracking-widest text-slate-900 dark:text-white mb-4 flex items-center gap-2"><Mail className="w-5 h-5 text-slate-400"/> Candidate Communication Assistant</h3>
                                         <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                                            <p className="text-sm text-slate-700 dark:text-slate-300 italic mb-4">"{selectedContext.aiInsight.suggestedCandidateMessage}"</p>
                                            <div className="flex justify-end"><PremiumActionButton variant="secondary">Review & Send</PremiumActionButton></div>
                                         </div>
                                     </PremiumGlassCard>
                                 </div>
                                 <div className="lg:col-span-1 space-y-6">
                                     {selectedContext.aiInsight.riskFlags.length > 0 && <PremiumRiskCard flags={selectedContext.aiInsight.riskFlags.map(f => ({title: f}))} />}
                                     <PremiumEvidenceCard title="Missing Items" icon={FileText} statusText="Pending" statusColor="amber">
                                         <ul className="list-disc list-inside text-sm text-slate-600 dark:text-slate-300 mt-2 space-y-1">
                                             {selectedContext.aiInsight.missingItems.map((item, idx) => <li key={idx}>{item}</li>)}
                                         </ul>
                                     </PremiumEvidenceCard>
                                 </div>
                             </div>
                         )}
                    </div>
                )}

                {activeTab === 'handover' && selectedContext && (
                    <div className="grid lg:grid-cols-2 gap-6">
                        <PremiumGlassCard>
                            <div className="flex justify-between items-start mb-6">
                                <h3 className="text-xl font-black tracking-tight text-slate-900 dark:text-white flex items-center gap-2"><Route className="w-6 h-6 text-indigo-500"/> Onboarding Handover</h3>
                                {selectedContext.handover && <span className="bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-400 font-bold px-3 py-1 text-xs uppercase tracking-widest rounded-full">{selectedContext.handover.handoverStatus}</span>}
                            </div>
                            
                            {!selectedContext.handover ? (
                                <div className="text-center py-8">
                                    <p className="text-slate-500 dark:text-slate-400 mb-6 font-medium">Handover has not been generated.</p>
                                    <PremiumActionButton onClick={() => setShowHandoverModal(true)} disabled={selectedContext.checklist?.checklistStatus !== 'Ready for Onboarding Handover'} className="mx-auto">Create Handover</PremiumActionButton>
                                </div>
                            ) : (
                                <div className="space-y-4 text-sm bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-slate-700">
                                   <div className="grid grid-cols-2 gap-4">
                                       <div><span className="block text-xs uppercase tracking-widest font-bold text-slate-500 mb-1">Handover Owner</span><span className="font-bold text-slate-900 dark:text-slate-100">{selectedContext.handover.onboardingOwner}</span></div>
                                       <div><span className="block text-xs uppercase tracking-widest font-bold text-slate-500 mb-1">Docs Status</span><span className="font-bold text-emerald-600 dark:text-emerald-400">{selectedContext.handover.documentCompletionStatus} Complete</span></div>
                                       <div className="col-span-2"><span className="block text-xs uppercase tracking-widest font-bold text-slate-500 mb-1">Equipment Requirement</span><span className="font-bold text-slate-900 dark:text-slate-100">{selectedContext.handover.equipmentRequirement}</span></div>
                                       <div className="col-span-2"><span className="block text-xs uppercase tracking-widest font-bold text-slate-500 mb-1">System Access</span><span className="font-bold text-slate-900 dark:text-slate-100">{selectedContext.handover.systemAccessRequest}</span></div>
                                   </div>
                                   {selectedContext.app.stage !== 'Joined' && (
                                       <div className="pt-4 border-t border-slate-200 dark:border-slate-700 mt-4 flex justify-end">
                                           <PremiumActionButton variant="success" onClick={handleMarkJoined}>Confirm Candidate Joined</PremiumActionButton>
                                       </div>
                                   )}
                                </div>
                            )}
                        </PremiumGlassCard>
                        
                        <PremiumGlassCard>
                            <h3 className="text-xl font-black tracking-tight text-slate-900 dark:text-white mb-6 flex items-center gap-2"><Clock className="w-6 h-6 text-indigo-500"/> Tracking History</h3>
                            <PremiumTimeline events={[
                                { date: new Date(selectedContext.app.createdAt).toLocaleDateString(), label: 'Offer Accepted' },
                                ...(selectedContext.checklist ? [{ date: new Date(selectedContext.checklist.createdAt).toLocaleDateString(), label: 'Checklist Initialized' }] : []),
                                ...(selectedContext.confirmation ? [{ date: new Date(selectedContext.confirmation.confirmedAt).toLocaleDateString(), label: 'Joining Date Confirmed' }] : []),
                                ...(selectedContext.handover ? [{ date: new Date(selectedContext.handover.createdAt).toLocaleDateString(), label: 'Handover Created' }] : []),
                                ...(selectedContext.app.stage === 'Joined' ? [{ date: new Date().toLocaleDateString(), label: 'Candidate Joined' }] : [])
                            ]} />
                        </PremiumGlassCard>
                    </div>
                )}
            </div>

            {/* Modals for Create Checklist and Create Handover */}
            {showChecklistModal && selectedContext && (
                 <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
                     <div className="bg-white dark:bg-slate-900 rounded-[24px] p-8 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-700 transform transition-all">
                         <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white mb-6">Initialize Checklist</h2>
                         <div className="space-y-4">
                             <div>
                                 <label className="block text-xs uppercase tracking-widest font-bold text-slate-700 dark:text-slate-300 mb-2">Joining Date</label>
                                 <input type="date" value={checklistForm.joiningDate} onChange={e=>setChecklistForm({...checklistForm, joiningDate: e.target.value})} className="w-full text-sm p-3 border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
                             </div>
                             <div>
                                 <label className="block text-xs uppercase tracking-widest font-bold text-slate-700 dark:text-slate-300 mb-2">Reporting Manager</label>
                                 <input type="text" value={checklistForm.reportingManager} onChange={e=>setChecklistForm({...checklistForm, reportingManager: e.target.value})} className="w-full text-sm p-3 border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all" placeholder="Manager Name" />
                             </div>
                         </div>
                         <div className="mt-8 flex justify-end gap-3">
                             <PremiumActionButton variant="secondary" onClick={() => setShowChecklistModal(false)}>Cancel</PremiumActionButton>
                             <PremiumActionButton onClick={handleCreateChecklist}>Initialize</PremiumActionButton>
                         </div>
                     </div>
                 </div>
            )}

            {showHandoverModal && selectedContext && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md">
                     <div className="bg-white dark:bg-slate-900 rounded-[24px] p-8 max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-700 transform transition-all">
                         <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white mb-6">Create Handover</h2>
                         <div className="space-y-4">
                             <div>
                                 <label className="block text-xs uppercase tracking-widest font-bold text-slate-700 dark:text-slate-300 mb-2">Equipment Requirement</label>
                                 <input type="text" value={handoverForm.equipmentRequirement} onChange={e=>setHandoverForm({...handoverForm, equipmentRequirement: e.target.value})} className="w-full text-sm p-3 border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
                             </div>
                             <div>
                                 <label className="block text-xs uppercase tracking-widest font-bold text-slate-700 dark:text-slate-300 mb-2">System Access</label>
                                 <input type="text" value={handoverForm.systemAccessRequest} onChange={e=>setHandoverForm({...handoverForm, systemAccessRequest: e.target.value})} className="w-full text-sm p-3 border border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all" />
                             </div>
                         </div>
                         <div className="mt-8 flex justify-end gap-3">
                             <PremiumActionButton variant="secondary" onClick={() => setShowHandoverModal(false)}>Cancel</PremiumActionButton>
                             <PremiumActionButton onClick={handleCreateHandover}>Send to Onboarding</PremiumActionButton>
                         </div>
                     </div>
                 </div>
            )}
        </PostSelectionModuleShell>
    );
};
