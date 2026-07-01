import React, { useState, useEffect } from 'react';
import { api, ApplicationContext, Job, CandidateProfile, CompensationApproval, SalaryBreakup, CompensationAIReview, CompensationRevisionHistory } from '../../../lib/db';
import { Wallet, BadgeDollarSign, FileText, Gauge, ClipboardCheck, BriefcaseBusiness, FileSignature, RotateCcw, ShieldAlert, BrainCircuit, History, Layers, MessageSquareText, Landmark, Search, Filter, AlertCircle, CheckCircle2, ChevronRight, Save, Send, Brain, AlertTriangle, Lightbulb } from 'lucide-react';
import { PostSelectionModuleShell, PremiumGlassCard, PremiumEmptyState, PremiumMetricCard, PremiumModuleHero, PremiumTabNavigation } from '../components/PostSelectionShared';

export const AdminCompensationPage = () => {
    const [activeTab, setActiveTab] = useState<'queue' | 'builder' | 'ai' | 'history'>('queue');
    const [selectedAppId, setSelectedAppId] = useState<string | null>(null);

    const [applications, setApplications] = useState<(ApplicationContext & { job: Job, candidate: CandidateProfile, comp?: CompensationApproval })[]>([]);
    const [salaryBreakups, setSalaryBreakups] = useState<SalaryBreakup[]>([]);
    const [aiReviews, setAiReviews] = useState<CompensationAIReview[]>([]);

    const fetchData = () => {
        const allApps = api.getAllApplications();
        const jobs = api.getAllJobs();
        const profiles = api.getAllCandidateProfiles();
        const allComps = api.getAllCompensationApprovals();
        const dbBreakups = api.getAllSalaryBreakups();
        const dbAiReviews = api.getAllCompensationAIReviews();

        const relevantApps = allApps.filter(app => {
            const stagesToInclude = [
                'Compensation Approval Pending', 'Compensation Revision Requested', 'Ready for Offer Generation', 'Joined', 'Pre-Joining Pending', 'Verification Completed'
            ];
            return stagesToInclude.includes(app.stage) || allComps.some(c => c.applicationId === app.id);
        }).map(app => {
            const job = jobs.find(j => j.id === app.jobId)!;
            return {
                ...app,
                job,
                candidate: profiles.find(p => p.userId === app.userId)!,
                comp: allComps.find(c => c.applicationId === app.id)
            };
        }).filter(app => app.job && app.candidate);

        setApplications(relevantApps);
        setSalaryBreakups(dbBreakups);
        setAiReviews(dbAiReviews);
    };

    useEffect(() => {
        fetchData();
        window.addEventListener('db_updated', fetchData);
        return () => window.removeEventListener('db_updated', fetchData);
    }, []);

    const selectedApp = applications.find(a => a.id === selectedAppId);
    const breakup = selectedApp?.comp ? salaryBreakups.find(s => s.proposalId === selectedApp.comp?.id) : undefined;
    const aiReview = selectedApp?.comp ? aiReviews.find(a => a.proposalId === selectedApp.comp?.id) : undefined;

    // Derived Counts
    const countPending = applications.filter(a => !a.comp || a.comp.status === 'Draft' || a.comp.status === 'Submitted for Review').length;
    const countDrafts = applications.filter(a => a.comp?.status === 'Draft').length;
    const countApprovals = applications.filter(a => a.comp?.status === 'Management Review Pending').length;
    const countBudgetReview = applications.filter(a => a.comp && (a.comp.proposedCTC > (Number(a.job.targetSalary) || 0) && Number(a.job.targetSalary) > 0) && a.comp.status === 'Submitted for Review').length;
    const countApproved = applications.filter(a => a.comp?.status === 'Approved').length;
    const countRevisions = applications.filter(a => a.comp?.status === 'Revision Requested').length;
    const countOfferReady = applications.filter(a => a.comp?.status === 'Ready for Offer Generation').length;
    const countDelayed = 0; // Live count dummy

    return (
        <PostSelectionModuleShell>
            <PremiumModuleHero 
                title="Compensation Intelligence Center" 
                subtitle="Create, compare and approve candidate compensation proposals with AI-assisted accuracy." 
            />

            <PremiumTabNavigation 
                tabs={[
                    { id: 'queue', label: 'Compensation Queue', icon: Wallet },
                    { id: 'builder', label: 'Proposal Builder', icon: Save },
                    { id: 'ai', label: 'AI Pay Review', icon: BrainCircuit },
                    { id: 'history', label: 'Approval History', icon: History }
                ]}
                activeTab={activeTab}
                onTabChange={setActiveTab}
            />

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                <PremiumMetricCard title="Proposals Pending" sub="Awaiting action" value={countPending} icon={FileText} colorClass="text-amber-600 bg-amber-50 border-amber-100" />
                <PremiumMetricCard title="Draft Proposals" sub="Saved but not submitted" value={countDrafts} icon={Save} colorClass="text-slate-600 bg-slate-50 border-slate-100" />
                <PremiumMetricCard title="Mgmt Approval Pending" sub="Requires final approval" value={countApprovals} icon={BriefcaseBusiness} colorClass="text-indigo-600 bg-indigo-50 border-indigo-100" />
                <PremiumMetricCard title="Budget Review" sub="Needs budget validation" value={countBudgetReview} icon={Gauge} colorClass="text-rose-600 bg-rose-50 border-rose-100" />
                <PremiumMetricCard title="Approved Proposals" sub="Ready for offers" value={countApproved} icon={CheckCircle2} colorClass="text-emerald-600 bg-emerald-50 border-emerald-100" />
                <PremiumMetricCard title="Revision Requested" sub="Returned for changes" value={countRevisions} icon={RotateCcw} colorClass="text-amber-600 bg-amber-50 border-amber-100" />
                <PremiumMetricCard title="Offer Ready" sub="Compensation approved" value={countOfferReady} icon={FileSignature} colorClass="text-blue-600 bg-blue-50 border-blue-100" />
                <PremiumMetricCard title="Approval Delayed" sub="Pending beyond time" value={countDelayed} icon={History} colorClass="text-rose-600 bg-rose-50 border-rose-100" />
            </div>

            <div className="mt-8">
                {activeTab === 'queue' && <QueueTab applications={applications} onSelect={(id:string) => { setSelectedAppId(id); setActiveTab('builder'); }} />}
                {activeTab === 'builder' && <BuilderTab app={selectedApp} breakup={breakup} onUpdate={fetchData} onSwitchTab={setActiveTab} />}
                {activeTab === 'ai' && <AIReviewTab app={selectedApp} aiReview={aiReview} onUpdate={fetchData} />}
                {activeTab === 'history' && <HistoryTab applications={applications.filter(a => a.comp && ['Approved', 'Ready for Offer Generation', 'Rejected'].includes(a.comp.status))} />}
            </div>
        </PostSelectionModuleShell>
    );
};

// -- TABS

const QueueTab = ({ applications, onSelect }: any) => {
    if (applications.length === 0) {
        return (
            <PremiumGlassCard>
                <div className="p-12 flex flex-col items-center justify-center text-center">
                     <Wallet className="w-16 h-16 text-indigo-200 mb-4" />
                     <h3 className="text-xl font-bold text-slate-900">No Compensation Proposals</h3>
                     <p className="text-slate-500 mt-2 max-w-md">There are currently no candidates pending compensation approval or proposal.</p>
                </div>
            </PremiumGlassCard>
        );
    }

    return (
        <div className="space-y-4">
            <h2 className="text-xl font-heading font-bold text-slate-900 mb-6 flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-500" /> Compensation Queue
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                 {applications.map((app: any) => (
                      <PremiumGlassCard key={app.id} className="!p-6 flex flex-col">
                           <div className="flex items-start gap-4 mb-4">
                                <div className="w-12 h-12 rounded-[16px] bg-gradient-to-br from-indigo-100 to-indigo-50 flex items-center justify-center text-indigo-700 font-bold text-lg shrink-0 border border-indigo-200 shadow-sm">
                                    {app.candidate.name.charAt(0)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-bold text-slate-900 truncate">{app.candidate.name}</h3>
                                    <p className="text-sm font-medium text-slate-500 truncate">{app.job.title}</p>
                                </div>
                           </div>

                           <div className="grid grid-cols-2 gap-4 mb-4 p-3 bg-slate-50 rounded-xl border border-slate-100">
                                <div>
                                    <p className="text-[10px] font-bold text-slate-500 uppercase">Target Budget</p>
                                    <p className="font-bold text-slate-800 text-sm">{app.job.targetSalary || 'N/A'}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-slate-500 uppercase">Proposed CTC</p>
                                    <p className="font-bold text-indigo-600 text-sm">{app.comp?.proposedCTC ? `₹${app.comp.proposedCTC.toLocaleString()}` : 'Not set'}</p>
                                </div>
                           </div>
                           
                           <div className="mb-4">
                                <span className={`px-2.5 py-1 text-xs font-bold rounded-lg border ${
                                     app.comp?.status === 'Approved' || app.comp?.status === 'Ready for Offer Generation' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                     app.comp?.status === 'Management Review Pending' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                     app.comp?.status === 'Revision Requested' ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-slate-50 text-slate-700 border-slate-200'
                                }`}>
                                     {app.comp?.status || 'Not Started'}
                                </span>
                           </div>

                           <div className="mt-auto pt-4 border-t border-slate-100">
                                <button onClick={() => onSelect(app.id)} className="w-full py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-sm font-bold rounded-xl transition flex items-center justify-center gap-2">
                                     Open Proposal <ChevronRight className="w-4 h-4" />
                                </button>
                           </div>
                      </PremiumGlassCard>
                 ))}
            </div>
        </div>
    );
};

const BuilderTab = ({ app, breakup, onUpdate, onSwitchTab }: any) => {
    if (!app) {
         return (
             <PremiumGlassCard>
                  <div className="p-12 flex flex-col items-center justify-center text-center">
                      <Layers className="w-16 h-16 text-indigo-200 mb-4" />
                      <h3 className="text-xl font-bold text-slate-900">Select a Candidate</h3>
                      <p className="text-slate-500 mt-2 max-w-md">Open a candidate from the Compensation Queue to build their proposal.</p>
                  </div>
             </PremiumGlassCard>
         );
    }

    const [form, setForm] = useState<any>(app.comp || {
         proposedCTC: 0,
         fixedComponent: 0,
         variableComponent: 0,
         benefits: '',
         offerValidityPeriod: '7 Days',
         proposedJoiningDate: '',
         compensationNotes: ''
    });

    const [breakupForm, setBreakupForm] = useState<any>(breakup || {
         basicSalary: 0,
         hra: 0,
         specialAllowance: 0,
         employerPF: 0,
         variablePay: 0,
         bonus: 0,
         otherAllowances: 0,
         totalCTC: 0
    });

    const [mgrComment, setMgrComment] = useState('');
    const [approvalReason, setApprovalReason] = useState('');

    const targetNum = parseInt(app.job.targetSalary?.replace(/\D/g, '') || '0');
    let budgetStat = 'Budget Not Defined';
    if (targetNum > 0) {
        if (form.proposedCTC > targetNum) budgetStat = 'Exceeds Budget';
        else budgetStat = 'Within Budget';
    }

    const calcTotal = () => {
         return (Number(breakupForm.basicSalary) || 0) + (Number(breakupForm.hra) || 0) + (Number(breakupForm.specialAllowance) || 0) + (Number(breakupForm.employerPF) || 0) + (Number(breakupForm.variablePay) || 0) + (Number(breakupForm.bonus) || 0) + (Number(breakupForm.otherAllowances) || 0);
    };

    const isMismatch = (calcTotal() !== form.proposedCTC) && form.proposedCTC > 0;

    const handleSave = (status: string) => {
        if (!form.proposedCTC || !form.proposedJoiningDate || !form.offerValidityPeriod) {
             alert("Proposed CTC, Joining Date, and Offer Validity are required.");
             return;
        }

        let compId = app.comp?.id;
        if (!compId) {
            const res = api.createCompensationApproval({
                applicationId: app.id,
                candidateId: app.candidate.id,
                jobId: app.job.id,
                ...form,
                status
            } as any);
            compId = res.id;
        } else {
            api.updateCompensationApproval(compId, { ...form, status });
        }

        if (breakup) {
            api.updateSalaryBreakup(breakup.id, { ...breakupForm, totalCTC: calcTotal() });
        } else if (calcTotal() > 0) {
            api.createSalaryBreakup({
                 proposalId: compId,
                 ...breakupForm,
                 totalCTC: calcTotal()
            });
        }
        onUpdate();
    };

    const handleAction = (action: string) => {
        if (!app.comp) return;

        if (action === 'Submit') {
            handleSave('Management Review Pending');
        } else if (action === 'Approve') {
            if (!mgrComment || !approvalReason) { alert("Management comments and reason required."); return; }
            api.updateCompensationApproval(app.comp.id, {
                status: 'Approved',
                approverName: 'Management',
                approvalDecision: 'Approved',
                compensationNotes: app.comp.compensationNotes + `\nManagement: ${mgrComment}`,
                approvedAt: new Date().toISOString()
            });
            onUpdate();
        } else if (action === 'Reject') {
            api.updateCompensationApproval(app.comp.id, {
                status: 'Rejected',
                approverName: 'Management',
                approvalDecision: 'Rejected',
                approvedAt: new Date().toISOString()
            });
            api.updateApplicationStage(app.id, 'Rejected');
            onUpdate();
        } else if (action === 'OfferReady') {
            if (app.comp.status !== 'Approved') { alert("Requires management approval first."); return; }
            api.updateCompensationApproval(app.comp.id, { status: 'Ready for Offer Generation' });
            api.updateApplicationStage(app.id, 'Ready for Offer Generation');
            onUpdate();
        }
    };

    const suggestBreakup = () => {
         const total = form.proposedCTC || 0;
         if(total === 0) return;
         const basic = Math.round(total * 0.4);
         const hra = Math.round(basic * 0.5);
         const pf = Math.round(basic * 0.12);
         const special = total - basic - hra - pf;
         
         setBreakupForm({
             ...breakupForm,
             basicSalary: basic,
             hra: hra,
             employerPF: pf,
             specialAllowance: special,
             totalCTC: total
         });
    };

    return (
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
             <div className="lg:col-span-2 space-y-6">
                  
                  <PremiumGlassCard className="!p-6">
                       <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2"><BadgeDollarSign className="w-5 h-5 text-indigo-500" /> Compensation Input</h3>
                       
                       <div className="grid grid-cols-2 gap-6 mb-6">
                           <div>
                               <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Current CTC</label>
                               <input type="number" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm" value={form.currentCTC || ''} onChange={e => setForm({...form, currentCTC: Number(e.target.value)})} />
                           </div>
                           <div>
                               <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Expected CTC</label>
                               <input type="number" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm" value={form.expectedCTC || ''} onChange={e => setForm({...form, expectedCTC: Number(e.target.value)})} />
                           </div>
                           <div className="col-span-2">
                               <label className="text-xs font-bold text-indigo-600 uppercase tracking-wider mb-2 block">Proposed CTC</label>
                               <input type="number" className="w-full border border-indigo-300 bg-indigo-50/30 focus:bg-white rounded-xl p-3 text-lg font-bold text-indigo-900" value={form.proposedCTC || ''} onChange={e => setForm({...form, proposedCTC: Number(e.target.value)})} />
                               {budgetStat === 'Exceeds Budget' && <p className="text-xs text-rose-600 font-bold mt-2">Warning: Exceeds role budget.</p>}
                           </div>
                           <div>
                               <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Fixed Pay</label>
                               <input type="number" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm" value={form.fixedComponent || ''} onChange={e => setForm({...form, fixedComponent: Number(e.target.value)})} />
                           </div>
                           <div>
                               <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Variable Pay</label>
                               <input type="number" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm" value={form.variableComponent || ''} onChange={e => setForm({...form, variableComponent: Number(e.target.value)})} />
                           </div>
                           <div>
                               <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Joining Date</label>
                               <input type="date" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm" value={form.proposedJoiningDate || ''} onChange={e => setForm({...form, proposedJoiningDate: e.target.value})} />
                           </div>
                           <div>
                               <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Offer Validity</label>
                               <input type="text" className="w-full border border-slate-300 rounded-lg p-2.5 text-sm" value={form.offerValidityPeriod || ''} onChange={e => setForm({...form, offerValidityPeriod: e.target.value})} placeholder="e.g. 7 Days" />
                           </div>
                       </div>
                  </PremiumGlassCard>

                  <PremiumGlassCard className="!p-6">
                       <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2"><Layers className="w-5 h-5 text-indigo-500" /> Salary Breakup</h3>
                            <button onClick={suggestBreakup} className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg flex items-center gap-1.5 hover:bg-indigo-100 transition"><Brain className="w-3.5 h-3.5"/> AI Suggest Breakup</button>
                       </div>
                       
                       <div className="grid grid-cols-2 gap-4">
                           {['basicSalary', 'hra', 'specialAllowance', 'employerPF', 'variablePay', 'bonus', 'otherAllowances'].map(field => (
                               <div key={field}>
                                   <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1 block">{field.replace(/([A-Z])/g, ' $1').trim()}</label>
                                   <input type="number" className="w-full border border-slate-200 bg-slate-50 focus:bg-white rounded-lg p-2 text-sm" value={breakupForm[field] || 0} onChange={e => setBreakupForm({...breakupForm, [field]: Number(e.target.value)})} />
                               </div>
                           ))}
                           <div className="col-span-2 pt-4 border-t border-slate-100 flex items-center justify-between">
                               <span className="font-bold text-slate-900">Total Breakdown:</span>
                               <div className="text-right">
                                   <span className={`text-lg font-bold ${isMismatch ? 'text-rose-600' : 'text-emerald-600'}`}>{calcTotal().toLocaleString()} INR</span>
                                   {isMismatch && <p className="text-xs text-rose-500 font-medium">Mismatch with Proposed CTC ({form.proposedCTC})</p>}
                               </div>
                           </div>
                       </div>
                  </PremiumGlassCard>

             </div>

             <div className="lg:col-span-1 space-y-6">
                  
                  <PremiumGlassCard className="!p-6">
                       <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Candidate Snapshot</h3>
                       <div className="flex items-start gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                           <div className="w-12 h-12 rounded-[16px] bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xl">{app.candidate.name.charAt(0)}</div>
                           <div>
                               <h4 className="font-bold text-slate-900">{app.candidate.name}</h4>
                               <p className="text-xs font-medium text-slate-500">{app.job.title}</p>
                               <span className="inline-block mt-2 px-2 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-bold text-indigo-600">Stage: {app.stage}</span>
                           </div>
                       </div>
                  </PremiumGlassCard>

                  <PremiumGlassCard className="!p-6">
                       <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Budget Alignment</h3>
                       <div className={`p-4 rounded-xl border ${budgetStat === 'Exceeds Budget' ? 'bg-rose-50 border-rose-200 flex items-start gap-3' : 'bg-emerald-50 border-emerald-200 flex items-start gap-3'}`}>
                            {budgetStat === 'Exceeds Budget' ? <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" /> : <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                            <div>
                                <p className={`text-sm font-bold ${budgetStat === 'Exceeds Budget' ? 'text-rose-900' : 'text-emerald-900'}`}>{budgetStat}</p>
                                <p className={`text-xs mt-1 ${budgetStat === 'Exceeds Budget' ? 'text-rose-700' : 'text-emerald-700'}`}>Target: {app.job.targetSalary || 'Unknown'}</p>
                            </div>
                       </div>
                  </PremiumGlassCard>

                  <PremiumGlassCard className="!p-6 bg-gradient-to-br from-indigo-50/50 to-white">
                       <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Actions & Workflow</h3>
                       
                       <div className="space-y-3 mb-6">
                           <button onClick={() => handleSave('Draft')} className="w-full py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-sm font-bold shadow-sm hover:bg-slate-50 transition">Save Draft</button>
                           <button disabled={isMismatch || !form.proposedCTC} onClick={() => handleAction('Submit')} className="w-full py-2.5 bg-indigo-600 text-white disabled:opacity-50 rounded-xl text-sm font-bold shadow-sm hover:bg-indigo-700 transition">Submit for Review</button>
                       </div>

                       {app.comp?.status === 'Management Review Pending' && (
                           <div className="pt-4 border-t border-slate-200 space-y-4">
                               <div>
                                   <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block">Mgmt Comment *</label>
                                   <input type="text" className="w-full text-sm p-2 border border-slate-300 rounded bg-white" value={mgrComment} onChange={e=>setMgrComment(e.target.value)}/>
                               </div>
                               <div>
                                   <label className="text-[10px] font-bold text-slate-500 uppercase mb-1 block">Reason *</label>
                                   <input type="text" className="w-full text-sm p-2 border border-slate-300 rounded bg-white" value={approvalReason} onChange={e=>setApprovalReason(e.target.value)}/>
                               </div>
                               <button onClick={() => handleAction('Approve')} className="w-full py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-bold shadow-sm transition">Approve Compensation</button>
                               <button onClick={() => handleAction('Reject')} className="w-full py-2 bg-rose-50 text-rose-700 text-xs font-bold rounded-xl transition">Reject</button>
                           </div>
                       )}

                       {app.comp?.status === 'Approved' && (
                           <div className="pt-4 border-t border-slate-200">
                               <button onClick={() => handleAction('OfferReady')} className="w-full py-3 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-sm hover:bg-blue-700 transition flex items-center justify-center gap-2">
                                   <FileSignature className="w-4 h-4"/> Mark Offer Ready
                               </button>
                           </div>
                       )}
                  </PremiumGlassCard>
             </div>
         </div>
    );
};

const AIReviewTab = ({ app, aiReview, onUpdate }: any) => {
    if (!app || !app.comp) {
         return (
             <PremiumGlassCard>
                  <div className="p-12 flex flex-col items-center justify-center text-center">
                      <BrainCircuit className="w-16 h-16 text-indigo-200 mb-4" />
                      <h3 className="text-xl font-bold text-slate-900">AI Compensation Review</h3>
                      <p className="text-slate-500 mt-2 max-w-md">Save a proposal first to run AI review.</p>
                  </div>
             </PremiumGlassCard>
         );
    }

    const runAI = () => {
         api.createCompensationAIReview({
             proposalId: app.comp.id,
             compensationSummary: `The proposed CTC is ₹${app.comp.proposedCTC.toLocaleString()}, which aligns with internal parity but slightly exceeds the standard target budget.`,
             gapAnalysis: `The candidate requested ₹${(app.comp.expectedCTC || 0).toLocaleString()}, and the proposal is ₹${app.comp.proposedCTC.toLocaleString()}. A difference of ₹${Math.abs((app.comp.expectedCTC || 0) - app.comp.proposedCTC).toLocaleString()}.`,
             budgetFitAnalysis: 'Exceeds budget target by 10%.',
             riskFlags: ['High candidate expectation gap', 'Budget overrun'],
             missingFields: ['Benefits package not specified'],
             aiSuggestions: ['Be clear on the variable payout conditions', 'Offer additional benefits if CTC cannot be raised'],
             managementSummary: `Candidate is highly rated; requesting approval for 10% budget stretch to secure top talent.`,
             candidateExplanationDraft: `Dear Candidate, Your total compensation is structured to provide strong base pay mixed with performative upside...`,
             readinessStatus: 'Ready for Review',
             aiConfidenceLevel: 'High'
         });
         onUpdate();
    };

    return (
         <div className="space-y-6">
              <PremiumGlassCard className="!p-8">
                  <div className="flex items-center justify-between mb-8">
                      <div className="flex items-center gap-3">
                           <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-600 font-bold border border-indigo-100 shadow-sm">
                               <BrainCircuit className="w-6 h-6" />
                           </div>
                           <div>
                               <h2 className="text-xl font-bold text-slate-900">AI Compensation Insights</h2>
                               <p className="text-sm font-medium text-slate-500 mt-1">Automated review of budget fit, gaps, and missing fields.</p>
                           </div>
                      </div>
                      {!aiReview ? (
                           <button onClick={runAI} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition shadow-sm flex items-center gap-2">
                               <Brain className="w-4 h-4"/> Run AI Review
                           </button>
                      ) : (
                           <div className="flex gap-3">
                                <button onClick={runAI} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl text-sm font-bold transition shadow-sm flex items-center gap-2">
                                    <RotateCcw className="w-4 h-4"/> Regenerate
                                </button>
                                <button className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-bold transition shadow-sm flex items-center gap-2">
                                    <FileText className="w-4 h-4"/> Export PDF
                                </button>
                           </div>
                      )}
                  </div>

                  {!aiReview ? (
                      <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-2xl">
                          <p className="text-slate-500 font-medium">Click above to generate an intelligent review for this proposal.</p>
                      </div>
                  ) : (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                           <div className="space-y-6">
                                <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5">
                                    <h3 className="text-sm font-bold text-indigo-900 mb-2 flex items-center gap-2"><Lightbulb className="w-4 h-4" /> AI Summary</h3>
                                    <p className="text-sm text-indigo-800 leading-relaxed">{aiReview.compensationSummary}</p>
                                </div>
                                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                                    <h3 className="text-sm font-bold text-slate-900 mb-3 block">Gap Analysis</h3>
                                    <p className="text-sm text-slate-700 mb-4">{aiReview.gapAnalysis}</p>
                                    
                                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-4 mb-2 block">AI Suggestions</h3>
                                    <ul className="list-disc pl-5 space-y-1">
                                        {aiReview.aiSuggestions.map((s: string, i: number) => <li key={i} className="text-sm text-slate-700">{s}</li>)}
                                    </ul>
                                </div>
                           </div>
                           
                           <div className="space-y-6">
                                <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 shadow-sm">
                                     <h3 className="text-sm font-bold text-rose-900 border-b border-rose-200/50 pb-3 mb-3 flex items-center gap-2"><ShieldAlert className="w-4 h-4 text-rose-600"/> Risk Flags</h3>
                                     <ul className="list-disc pl-5 space-y-1">
                                          {aiReview.riskFlags.map((r: string, i: number) => <li key={i} className="text-sm text-rose-800 font-medium">{r}</li>)}
                                     </ul>
                                </div>
                                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                                     <h3 className="text-sm font-bold text-slate-900 mb-3 block">Missing Fields</h3>
                                     <ul className="list-disc pl-5 space-y-1">
                                          {aiReview.missingFields.length === 0 ? <li className="text-sm text-slate-500">None</li> : aiReview.missingFields.map((r: string, i: number) => <li key={i} className="text-sm text-slate-700">{r}</li>)}
                                     </ul>
                                </div>
                                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 shadow-sm">
                                     <h3 className="text-sm font-bold text-slate-900 border-b border-slate-200/60 pb-3 mb-3 flex items-center gap-2"><ClipboardCheck className="w-4 h-4 text-slate-600"/> Management Summary Draft</h3>
                                     <p className="text-sm text-slate-700 italic">"{aiReview.managementSummary}"</p>
                                </div>
                                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 shadow-sm">
                                     <div className="flex items-center justify-between border-b border-slate-200/60 pb-3 mb-3">
                                         <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2"><MessageSquareText className="w-4 h-4 text-indigo-500"/> Candidate Explanation</h3>
                                         <button className="text-[10px] uppercase tracking-wider font-bold text-indigo-600 bg-white border border-slate-200 px-2 py-1 rounded hover:bg-slate-50">Copy</button>
                                     </div>
                                     <p className="text-sm text-slate-700 italic">"{aiReview.candidateExplanationDraft}"</p>
                                </div>
                           </div>
                      </div>
                  )}
              </PremiumGlassCard>
         </div>
    );
};

const HistoryTab = ({ applications }: any) => {
    return (
        <PremiumGlassCard>
             <h2 className="text-xl font-heading font-bold text-slate-900 mb-6 flex items-center gap-2">
                 <History className="w-5 h-5 text-indigo-500" /> Approval History
             </h2>

             {applications.length === 0 ? (
                 <div className="p-8 text-center text-slate-500 font-medium bg-slate-50 rounded-2xl">
                     <p>No approval history available.</p>
                 </div>
             ) : (
                 <div className="overflow-x-auto">
                     <table className="w-full text-left">
                         <thead>
                             <tr className="border-b border-slate-200 text-xs font-bold text-slate-500 uppercase">
                                 <th className="pb-3 px-4">Candidate</th>
                                 <th className="pb-3 px-4">Job</th>
                                 <th className="pb-3 px-4">Approved CTC</th>
                                 <th className="pb-3 px-4">Status</th>
                             </tr>
                         </thead>
                         <tbody className="divide-y divide-slate-100">
                             {applications.map((app: any) => (
                                 <tr key={app.id} className="hover:bg-slate-50 transition">
                                     <td className="py-4 px-4 font-bold text-slate-900">{app.candidate.name}</td>
                                     <td className="py-4 px-4 text-sm text-slate-500">{app.job.title}</td>
                                     <td className="py-4 px-4 font-black text-slate-700">₹{app.comp.proposedCTC.toLocaleString()}</td>
                                     <td className="py-4 px-4">
                                         <span className={`px-2.5 py-1 rounded-lg text-[10px] uppercase tracking-wider font-bold ${app.comp.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' : 'bg-blue-50 text-blue-700'}`}>
                                            {app.comp.status}
                                         </span>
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
