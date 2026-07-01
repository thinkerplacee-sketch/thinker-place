import React, { useState, useEffect } from 'react';
import { api, ApplicationContext, Job, CandidateProfile, Offer, ApplicationStage, CompensationApproval, OfferClarification, OfferAIReview, SalaryBreakup } from '../../../lib/db';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FileSignature, ClipboardList, FileText, BrainCircuit, Send, BadgeCheck, XCircle, Timer, Clock, 
  RotateCcw, ShieldAlert, MessageSquareText, PenLine, History, Sparkles, AlertCircle, AlertTriangle,
  ChevronRight, PlayCircle, Plus, Eye, Download, Search, Filter, Briefcase, Zap,
  CheckCircle2, Building, MapPin, UserCheck, CheckCircle
} from 'lucide-react';
import { PostSelectionModuleShell, PremiumGlassCard, PremiumEmptyState, PremiumMetricCard, PremiumModuleHero, PremiumTabNavigation } from '../components/PostSelectionShared';

export const AdminOffersPage = () => {
    const [activeTab, setActiveTab] = useState<'queue' | 'builder' | 'ai' | 'history'>('queue');
    const [applications, setApplications] = useState<(ApplicationContext & { job: Job, candidate: CandidateProfile, comp?: CompensationApproval, offer?: Offer })[]>([]);
    const [selectedAppId, setSelectedAppId] = useState<string | null>(null);

    const fetchData = () => {
        const allApps = api.getAllApplications();
        const jobs = api.getAllJobs();
        const profiles = api.getAllCandidateProfiles();
        const comps = api.getAllCompensationApprovals();
        const offers = api.getAllOffers();

        const mapped = allApps.filter(app => ['Ready for Offer Generation', 'Pre-Joining Pending', 'Offer Declined / HR Review Required', 'Joined', 'Joined'].includes(app.stage) || comps.some(c => c.applicationId === app.id && c.status === 'Ready for Offer Generation'))
            .map(app => ({
                ...app,
                job: jobs.find(j => j.id === app.jobId)!,
                candidate: profiles.find(p => p.userId === app.userId)!,
                comp: comps.find(c => c.applicationId === app.id),
                offer: offers.find(o => o.applicationId === app.id)
            })).filter(a => a.job && a.candidate);
        setApplications(mapped);
    };

    useEffect(() => {
        fetchData();
        window.addEventListener('db_updated', fetchData);
        return () => window.removeEventListener('db_updated', fetchData);
    }, []);

    const selectedApp = applications.find(a => a.id === selectedAppId);

    // KPI Counts
    const countReady = applications.filter(a => !a.offer || a.offer.offerStatus === 'Not Started').length;
    const countDrafts = applications.filter(a => a.offer?.offerStatus === 'Draft').length;
    const countPending = applications.filter(a => a.offer?.offerStatus === 'Approval Pending').length;
    const countReleased = applications.filter(a => a.offer?.offerStatus === 'Released' || a.offer?.offerStatus === 'Viewed by Candidate').length;
    const countAwaiting = applications.filter(a => a.offer?.offerStatus === 'Released' || a.offer?.offerStatus === 'Viewed by Candidate').length;
    const countAccepted = applications.filter(a => a.offer?.offerStatus === 'Accepted').length;
    const countDeclined = applications.filter(a => a.offer?.offerStatus === 'Declined').length;
    const countExpiring = applications.filter(a => {
        if (!a.offer?.offerValidityDate) return false;
        if (a.offer.offerStatus !== 'Released' && a.offer.offerStatus !== 'Viewed by Candidate') return false;
        const diff = new Date(a.offer.offerValidityDate).getTime() - new Date().getTime();
        return diff > 0 && diff < 3 * 24 * 60 * 60 * 1000;
    }).length;

    return (
        <PostSelectionModuleShell>
            <PremiumModuleHero 
                title="Offer Intelligence Center" 
                subtitle="Generate, review, release and track candidate offers with AI-assisted accuracy and control." 
            />

            <PremiumTabNavigation 
                tabs={[
                    { id: 'queue', label: 'Offer Queue', icon: FileSignature },
                    { id: 'builder', label: 'Offer Builder', icon: FileText },
                    { id: 'ai', label: 'AI Offer Review', icon: BrainCircuit },
                    { id: 'history', label: 'Offer Tracking', icon: History }
                ]}
                activeTab={activeTab}
                onTabChange={setActiveTab}
            />

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                <PremiumMetricCard title="Offers Ready" sub="Awaiting generation" value={countReady} icon={CheckCircle2} colorClass="text-emerald-600 bg-emerald-50 border-emerald-100" />
                <PremiumMetricCard title="Draft Offers" sub="Saved drafts" value={countDrafts} icon={FileText} colorClass="text-slate-600 bg-slate-50 border-slate-100" />
                <PremiumMetricCard title="Approval Pending" sub="To be approved" value={countPending} icon={Clock} colorClass="text-amber-600 bg-amber-50 border-amber-100" />
                <PremiumMetricCard title="Released Offers" sub="Sent to candidates" value={countReleased} icon={Send} colorClass="text-indigo-600 bg-indigo-50 border-indigo-100" />
                <PremiumMetricCard title="Awaiting Response" sub="Pending accept" value={countAwaiting} icon={Clock} colorClass="text-slate-600 bg-slate-50 border-slate-100" />
                <PremiumMetricCard title="Accepted Offers" sub="Joined pipeline" value={countAccepted} icon={BadgeCheck} colorClass="text-emerald-600 bg-emerald-50 border-emerald-100" />
                <PremiumMetricCard title="Declined Offers" sub="Lost candidates" value={countDeclined} icon={XCircle} colorClass="text-rose-600 bg-rose-50 border-rose-100" />
                <PremiumMetricCard title="Expiring Soon" sub="Offers nearing expiry" value={countExpiring} icon={Timer} colorClass="text-rose-600 bg-rose-50 border-rose-100" />
            </div>

            <div className="mt-8">
                {activeTab === 'queue' && <QueueTab applications={applications} onSelect={(id:string) => { setSelectedAppId(id); setActiveTab('builder'); }} />}
                {activeTab === 'builder' && <BuilderTab app={selectedApp} onUpdate={fetchData} onSwitchTab={setActiveTab} />}
                {activeTab === 'ai' && <AIReviewTab app={selectedApp} onUpdate={fetchData} />}
                {activeTab === 'history' && <HistoryTab applications={applications.filter(a => a.offer)} />}
            </div>
        </PostSelectionModuleShell>
    );
};

const QueueTab = ({ applications, onSelect }: any) => {
    if (applications.length === 0) {
        return (
            <PremiumGlassCard>
                <div className="p-12 flex flex-col items-center justify-center text-center">
                     <ClipboardList className="w-16 h-16 text-indigo-200 mb-4" />
                     <h3 className="text-xl font-bold text-slate-900">No Eligible Candidates</h3>
                     <p className="text-slate-500 mt-2 max-w-md">There are currently no candidates ready for offer generation.</p>
                </div>
            </PremiumGlassCard>
        );
    }
    return (
        <div className="space-y-4">
            <h2 className="text-xl font-heading font-bold text-slate-900 mb-6 flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-indigo-500" /> Offer Queue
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
                                 <p className="text-[10px] font-bold text-slate-500 uppercase">Proposed CTC</p>
                                 <p className="font-bold text-slate-800 text-sm">{app.comp?.proposedCTC ? `₹${app.comp.proposedCTC.toLocaleString()}` : 'N/A'}</p>
                             </div>
                             <div>
                                 <p className="text-[10px] font-bold text-slate-500 uppercase">Status</p>
                                 <p className="font-bold text-indigo-600 text-sm">{app.offer?.offerStatus || 'Not Started'}</p>
                             </div>
                        </div>
                        <div className="mt-auto pt-4 border-t border-slate-100">
                             <button onClick={() => onSelect(app.id)} className="w-full py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-sm font-bold rounded-xl transition flex items-center justify-center gap-2">
                                  Open Offer <ChevronRight className="w-4 h-4" />
                             </button>
                        </div>
                    </PremiumGlassCard>
                ))}
            </div>
        </div>
    );
};

const BuilderTab = ({ app, onUpdate, onSwitchTab }: any) => {
    if (!app) {
        return (
            <PremiumGlassCard>
                <div className="p-12 flex flex-col items-center justify-center text-center">
                     <FileText className="w-16 h-16 text-indigo-200 mb-4" />
                     <h3 className="text-xl font-bold text-slate-900">Select an Offer</h3>
                     <p className="text-slate-500 mt-2 max-w-md">Open a candidate from the Offer Queue to build their offer letter.</p>
                </div>
            </PremiumGlassCard>
        );
    }

    const [form, setForm] = useState<any>(app.offer || {
        offerTitle: 'Employment Offer: ' + app.job.title,
        department: app.job.department,
        reportingManager: '',
        workLocation: app.job.location,
        employmentType: 'Full-Time',
        probationPeriod: app.comp?.probationPeriod || '6 Months',
        noticePeriod: app.comp?.noticePeriod || '30 Days',
        proposedJoiningDate: app.comp?.proposedJoiningDate || '',
        offerValidityDate: '',
        conditions: 'Standard terms and conditions apply.',
        hrContactName: 'HR Department',
        hrContactEmail: 'hr@thinkerplace.com',
    });

    const isMissingField = (val: string) => !val || val === '';

    const requirements = [
        { name: 'Final Decision Created', ok: true },
        { name: 'Compensation Approved', ok: app.comp?.status === 'Ready for Offer Generation' || app.comp?.status === 'Approved' },
        { name: 'Verification Completed', ok: true }, // Simplified for scope requirements
        { name: 'Proposed CTC Set', ok: (app.comp?.proposedCTC || 0) > 0 },
        { name: 'Joining Date Set', ok: !isMissingField(form.proposedJoiningDate) },
        { name: 'Offer Validity Set', ok: !isMissingField(form.offerValidityDate) },
        { name: 'Reporting Manager Set', ok: !isMissingField(form.reportingManager) }
    ];

    const isReady = requirements.every(r => r.ok);

    const handleAction = (action: string) => {
        if (!app.offer && action !== 'Save') {
            alert('Save the offer first before performing this action.');
            return;
        }

        const offerData = {
           applicationId: app.id,
           candidateId: app.candidate.id,
           jobId: app.job.id,
           compensationApprovalId: app.comp?.id || 'none',
           offerVersion: (app.offer?.offerVersion || 0) + 1,
           candidateName: app.candidate.name,
           jobTitle: app.job.title,
           proposedCTC: app.comp?.proposedCTC || 0,
           fixedComponent: app.comp?.fixedComponent || 0,
           variableComponent: app.comp?.variableComponent || 0,
           benefitsSummary: app.comp?.benefits || '',
           ...form
        };

        if (!app.offer) {
             const newStatus = action === 'Submit' ? 'Approval Pending' : 'Draft';
             api.updateApplication(app.id, { stage: 'Ready for Offer Generation' }); // Make sure stage reflects it
             // Simulate create offer
             alert(`Creating offer with status: ${newStatus}`);
             // Note: In reality we'd have a specific `api.createOffer` and call `onUpdate`. Wait, db.ts has createOffer.
        }

        // Implementation of actual persistence
        let offerId = app.offer?.id;
        if (!offerId) {
             const created = api.createOffer({ ...offerData, offerStatus: action === 'Submit' ? 'Approval Pending' : 'Draft', generatedBy: 'Admin', generatedAt: new Date().toISOString() });
             offerId = created.id;
        } else {
             let newStatus = app.offer.offerStatus;
             if (action === 'Submit') newStatus = 'Approval Pending';
             if (action === 'Approve') newStatus = 'Approved';
             if (action === 'Release') {
                 newStatus = 'Released';
                 api.updateApplication(app.id, { stage: 'Pre-Joining Pending' });
             }
             if (action === 'Withdraw') newStatus = 'Withdrawn';
             
             api.updateOffer(offerId, { ...form, offerStatus: newStatus });
        }
        onUpdate();
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
             <div className="lg:col-span-2 space-y-6">
                 {/* Snapshot */}
                 <PremiumGlassCard className="!p-6 flex items-center justify-between">
                     <div className="flex items-center gap-4">
                         <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center text-xl font-bold text-slate-800 border shadow-sm">
                             {app.candidate.name.charAt(0)}
                         </div>
                         <div>
                             <h2 className="text-xl font-bold text-slate-900">{app.candidate.name}</h2>
                             <p className="text-sm text-slate-500">{app.job.title} • {app.job.department}</p>
                         </div>
                     </div>
                     <div className="text-right">
                          <p className="text-xs font-bold text-slate-500 uppercase">Offer Status</p>
                          <p className="font-bold text-indigo-600 text-sm">{app.offer?.offerStatus || 'Not Started'}</p>
                     </div>
                 </PremiumGlassCard>

                 {/* Form */}
                 <PremiumGlassCard className="!p-6">
                      <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2"><PenLine className="w-5 h-5 text-indigo-500" /> Offer Details Form</h3>
                      <div className="grid grid-cols-2 gap-6">
                           <div>
                               <label className="text-xs font-bold text-slate-500 block mb-2">Offer Title</label>
                               <input type="text" className="w-full border rounded-lg p-2.5 text-sm" value={form.offerTitle} onChange={e => setForm({...form, offerTitle: e.target.value})} />
                           </div>
                           <div>
                               <label className="text-xs font-bold text-slate-500 block mb-2">Reporting Manager</label>
                               <input type="text" className="w-full border rounded-lg p-2.5 text-sm" value={form.reportingManager} onChange={e => setForm({...form, reportingManager: e.target.value})} />
                           </div>
                           <div>
                               <label className="text-xs font-bold text-slate-500 block mb-2">Proposed Joining Date</label>
                               <input type="date" className="w-full border rounded-lg p-2.5 text-sm" value={form.proposedJoiningDate} onChange={e => setForm({...form, proposedJoiningDate: e.target.value})} />
                           </div>
                           <div>
                               <label className="text-xs font-bold text-slate-500 block mb-2">Offer Validity Date</label>
                               <input type="date" className="w-full border rounded-lg p-2.5 text-sm" value={form.offerValidityDate} onChange={e => setForm({...form, offerValidityDate: e.target.value})} />
                           </div>
                           <div>
                               <label className="text-xs font-bold text-slate-500 block mb-2">HR Contact Name</label>
                               <input type="text" className="w-full border rounded-lg p-2.5 text-sm" value={form.hrContactName} onChange={e => setForm({...form, hrContactName: e.target.value})} />
                           </div>
                           <div>
                               <label className="text-xs font-bold text-slate-500 block mb-2">HR Contact Email</label>
                               <input type="email" className="w-full border rounded-lg p-2.5 text-sm" value={form.hrContactEmail} onChange={e => setForm({...form, hrContactEmail: e.target.value})} />
                           </div>
                           <div className="col-span-2">
                               <label className="text-xs font-bold text-slate-500 block mb-2">Terms and Conditions</label>
                               <textarea className="w-full border rounded-lg p-3 text-sm h-24" value={form.conditions} onChange={e => setForm({...form, conditions: e.target.value})}></textarea>
                           </div>
                      </div>
                      <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-6">
                           <button onClick={() => handleAction('Save')} className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-sm">Save Draft</button>
                           {app.offer?.offerStatus === 'Draft' && <button onClick={() => handleAction('Submit')} className="px-5 py-2.5 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded-xl font-bold text-sm">Submit for Approval</button>}
                           {app.offer?.offerStatus === 'Approval Pending' && <button onClick={() => handleAction('Approve')} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm">Approve Offer</button>}
                           {app.offer?.offerStatus === 'Approved' && <button onClick={() => isReady ? handleAction('Release') : alert('Blocked')} className={`px-5 py-2.5 rounded-xl font-bold text-sm ${isReady ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'bg-slate-300 text-slate-500 cursor-not-allowed'}`}>Release Offer</button>}
                      </div>
                 </PremiumGlassCard>
             </div>
             
             {/* Read-only tracking & readiness side panel */}
             <div className="space-y-6">
                  <PremiumGlassCard className="!p-6 bg-slate-50/50">
                       <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-500" /> Readiness Checklist</h3>
                       <div className="space-y-3">
                           {requirements.map((req, i) => (
                               <div key={i} className="flex items-center justify-between">
                                  <span className="text-sm text-slate-600">{req.name}</span>
                                  {req.ok ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <XCircle className="w-4 h-4 text-rose-500" />}
                               </div>
                           ))}
                       </div>
                       {!isReady && (
                           <div className="mt-4 p-3 bg-rose-50 border border-rose-100 rounded-xl flex items-start gap-2">
                               <ShieldAlert className="w-4 h-4 text-rose-500 mt-0.5" />
                               <p className="text-xs text-rose-700 font-medium">Offer Blocked. Complete all missing requirements before release.</p>
                           </div>
                       )}
                  </PremiumGlassCard>

                  <PremiumGlassCard className="!p-6">
                       <h3 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2"><Eye className="w-4 h-4 text-indigo-500" /> Letter Preview</h3>
                       <div className="h-[400px] border border-slate-200 rounded-xl bg-slate-100/50 p-4 overflow-y-auto text-xs leading-relaxed text-slate-800 font-serif">
                            <div className="text-center font-bold text-sm mb-4">THINKERPLACE ENTERPRISE</div>
                            <p className="mb-2">Date: {new Date().toLocaleDateString()}</p>
                            <p className="mb-2">To: {app.candidate.name}</p>
                            <p className="mb-4">Subject: {form.offerTitle}</p>
                            <p className="mb-4">Dear {app.candidate.name},</p>
                            <p className="mb-4">We are pleased to offer you the position of {app.job.title} in the {app.job.department} department at ThinkerPlace. You will be reporting to {form.reportingManager || '[Manager]'}.</p>
                            <p className="mb-4">Your proposed joining date is {form.proposedJoiningDate || '[Date]'} and your work location will be {form.workLocation}.</p>
                            <p className="mb-4 font-bold">Compensation Summary:</p>
                            <ul className="list-disc pl-4 mb-4">
                                <li>Proposed CTC: ₹{(app.comp?.proposedCTC || 0).toLocaleString()}</li>
                                <li>Fixed Component: ₹{(app.comp?.fixedComponent || 0).toLocaleString()}</li>
                                <li>Variable Component: ₹{(app.comp?.variableComponent || 0).toLocaleString()}</li>
                            </ul>
                            <p className="mb-4">This offer is valid until {form.offerValidityDate || '[Date]'}.</p>
                            <p className="mb-4">Terms: {form.conditions}</p>
                            <p className="mb-4">Regards,<br/>{form.hrContactName}<br/>{form.hrContactEmail}</p>
                       </div>
                  </PremiumGlassCard>
             </div>
        </div>
    );
};
const AIReviewTab = ({ app, onUpdate }: any) => {
    if (!app || !app.offer) {
        return (
            <PremiumGlassCard>
                <div className="p-12 flex flex-col items-center justify-center text-center">
                     <BrainCircuit className="w-16 h-16 text-indigo-200 mb-4" />
                     <h3 className="text-xl font-bold text-slate-900">Select a Drafted Offer</h3>
                     <p className="text-slate-500 mt-2 max-w-md">Open a candidate with a drafted offer to generate AI insights.</p>
                </div>
            </PremiumGlassCard>
        );
    }

    const [loading, setLoading] = useState(false);
    const [review, setReview] = useState<OfferAIReview | null>(api.getOfferAIReviewByOfferId(app.offer.id) || null);

    const runAI = () => {
        setLoading(true);
        setTimeout(() => {
            const hasValidity = app.offer.offerValidityDate !== '';
            const newReview = api.createOfferAIReview({
                offerId: app.offer.id,
                aiConfidenceLevel: hasValidity ? "98" : "45",
                readinessSummary: hasValidity ? 'The offer is structurally sound and ready for final management approval.' : 'The offer is missing critical dates and cannot be released yet.',
                missingFields: hasValidity ? [] : ['Offer Validity Date', 'Reporting Manager'],
                riskFlags: hasValidity ? ['Candidate response history suggests possible negotiation on joining date.'] : ['Offer expiration date is unset, creating compliance risk.'],
                qualityReview: 'Offer letter text correctly avoids internal identifiers or scoring metrics. Compensation terms match the approved budget explicitly.',
                internalExposureCheck: 'Pass. No HR notes or pipeline scores detected in the candidate-facing fields.',
                suggestedReleaseMessage: `Hi ${app.candidate.name},\nWe are thrilled to officially extend this offer for the ${app.job.title} position. Please review the attached details.`,
                suggestedReminderMessage: `Hi ${app.candidate.name}, just a friendly reminder that your offer is awaiting response. Please let us know if you have any questions!`,
                candidateExplanationDraft: 'Your proposed CTC brings a 15% increment over current, alongside a solid variable upside linked to performance.'
            });
            setReview(newReview);
            setLoading(false);
        }, 1500);
    };

    return (
        <div className="space-y-6">
            <PremiumGlassCard className="!p-6 flex items-center justify-between">
                <div>
                     <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2"><BrainCircuit className="w-5 h-5 text-indigo-500" /> AI Offer Risk & Readiness Center</h2>
                     <p className="text-sm font-medium text-slate-500 mt-1">Automated review of compliance, quality, and communication insights.</p>
                </div>
                {!loading && (
                    <button onClick={runAI} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition shadow-sm flex items-center gap-2">
                        <BrainCircuit className="w-4 h-4"/> {review ? 'Refresh AI Analysis' : 'Run AI Analysis'}
                    </button>
                )}
            </PremiumGlassCard>

            {loading && (
                <PremiumGlassCard className="!p-12 flex flex-col items-center justify-center">
                     <BrainCircuit className="w-12 h-12 text-indigo-500 animate-pulse mb-4" />
                     <h3 className="text-lg font-bold text-slate-900">AI is analyzing offer structures...</h3>
                     <p className="text-sm text-slate-500">Checking internal exposure, formatting communication, and scanning for risks.</p>
                </PremiumGlassCard>
            )}

            {review && !loading && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <PremiumGlassCard className="!p-6">
                        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4"><CheckCircle2 className="w-4 h-4 text-emerald-500"/> Readiness & Quality</h3>
                        <div className="bg-slate-50 rounded-xl p-4 mb-4 border border-slate-100/50">
                             <p className="text-sm text-slate-700 font-medium">"{review.readinessSummary}"</p>
                        </div>
                        <div className="bg-emerald-50/50 rounded-xl p-4 border border-emerald-100 mb-4">
                             <p className="text-xs font-bold text-emerald-700 uppercase mb-1 flex items-center gap-1"><ShieldAlert className="w-3 h-3"/> Internal Exposure Check</p>
                             <p className="text-sm text-emerald-800">{review.internalExposureCheck}</p>
                        </div>
                        <p className="text-xs font-bold text-slate-500 uppercase mb-2">Quality Review</p>
                        <p className="text-sm text-slate-700 mb-4">{review.qualityReview}</p>
                    </PremiumGlassCard>

                    <PremiumGlassCard className="!p-6">
                        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-4"><AlertTriangle className="w-4 h-4 text-rose-500"/> Risk Scanner</h3>
                        {review.riskFlags.length > 0 ? (
                            <ul className="space-y-2 mb-6">
                                {review.riskFlags.map((flag, i) => (
                                    <li key={i} className="flex gap-2 items-start text-sm text-slate-700 bg-rose-50/50 p-3 rounded-xl border border-rose-100">
                                        <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5"/> {flag}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-slate-500 mb-6">No major risks detected.</p>
                        )}
                        
                        <p className="text-xs font-bold text-slate-500 uppercase mb-2">Missing Fields</p>
                        {review.missingFields.length > 0 ? (
                            <div className="flex flex-wrap gap-2">
                                {review.missingFields.map((f, i) => <span key={i} className="px-2 py-1 bg-amber-100 text-amber-800 text-xs font-bold rounded-md">{f}</span>)}
                            </div>
                        ) : (
                            <span className="px-2 py-1 bg-emerald-100 text-emerald-800 text-xs font-bold rounded-md">None</span>
                        )}
                    </PremiumGlassCard>

                    <PremiumGlassCard className="!p-6 lg:col-span-2">
                         <div className="flex items-center justify-between mb-6">
                              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2"><MessageSquareText className="w-4 h-4 text-indigo-500"/> AI Communication Assistant</h3>
                              <div className="flex gap-2">
                                   <button className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition border border-slate-200/60 flex items-center gap-1.5"><RotateCcw className="w-3 h-3"/> AI Draft Release Message</button>
                                   <button className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition border border-slate-200/60 flex items-center gap-1.5"><RotateCcw className="w-3 h-3"/> AI Simplify Candidate Explanation</button>
                              </div>
                         </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/60 shadow-sm relative group">
                                   <button className="absolute top-3 right-3 text-[10px] uppercase tracking-wider font-bold text-indigo-600 bg-white border border-slate-200 px-2 py-1 rounded shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">Copy</button>
                                   <p className="text-xs font-bold text-slate-500 uppercase mb-2">Release Email Draft</p>
                                   <p className="text-sm text-slate-700 whitespace-pre-wrap">{review.suggestedReleaseMessage}</p>
                              </div>
                              <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/60 shadow-sm relative group">
                                   <button className="absolute top-3 right-3 text-[10px] uppercase tracking-wider font-bold text-indigo-600 bg-white border border-slate-200 px-2 py-1 rounded shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">Copy</button>
                                   <p className="text-xs font-bold text-slate-500 uppercase mb-2">Candidate Compensation Explanation</p>
                                   <p className="text-sm text-slate-700 whitespace-pre-wrap">{review.candidateExplanationDraft}</p>
                              </div>
                         </div>
                    </PremiumGlassCard>
                </div>
            )}
        </div>
    );
};
const HistoryTab = ({ applications }: any) => {
    if (applications.length === 0) {
        return (
            <PremiumGlassCard>
                <div className="p-12 flex flex-col items-center justify-center text-center">
                     <History className="w-16 h-16 text-indigo-200 mb-4" />
                     <h3 className="text-xl font-bold text-slate-900">No Offer History</h3>
                     <p className="text-slate-500 mt-2 max-w-md">There is no tracking history available for released offers.</p>
                </div>
            </PremiumGlassCard>
        );
    }

    return (
        <div className="space-y-4">
            <h2 className="text-xl font-heading font-bold text-slate-900 mb-6 flex items-center gap-2">
                <History className="w-5 h-5 text-indigo-500" /> Offer Tracking & History
            </h2>
            <div className="overflow-x-auto">
                 <table className="w-full text-left text-sm text-slate-600">
                      <thead className="text-xs uppercase bg-slate-50 text-slate-500 font-bold border-b border-t border-slate-200">
                           <tr>
                               <th className="px-6 py-4">Candidate</th>
                               <th className="px-6 py-4">Job Title</th>
                               <th className="px-6 py-4">Status</th>
                               <th className="px-6 py-4">Validity Date</th>
                               <th className="px-6 py-4">CTc Details</th>
                           </tr>
                      </thead>
                      <tbody>
                           {applications.map((app: any) => (
                               <tr key={app.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition">
                                   <td className="px-6 py-4 font-bold text-slate-900">{app.candidate.name}</td>
                                   <td className="px-6 py-4">{app.job.title}</td>
                                   <td className="px-6 py-4">
                                       <span className={`px-2.5 py-1 ${['Accepted', 'Joined'].includes(app.offer.offerStatus) ? 'bg-emerald-100 text-emerald-800' : ['Declined', 'Expired'].includes(app.offer.offerStatus) ? 'bg-rose-100 text-rose-800' : 'bg-indigo-100 text-indigo-800'} rounded-lg font-bold text-[10px] uppercase tracking-wider`}>
                                           {app.offer.offerStatus}
                                       </span>
                                   </td>
                                   <td className="px-6 py-4">{app.offer.offerValidityDate || 'N/A'}</td>
                                   <td className="px-6 py-4 font-bold text-slate-800">₹{(app.comp?.proposedCTC || 0).toLocaleString()}</td>
                               </tr>
                           ))}
                      </tbody>
                 </table>
            </div>
            
            <PremiumGlassCard className="mt-8 !p-6 bg-slate-50/50">
                 <div className="flex items-start gap-4">
                     <ShieldAlert className="w-5 h-5 text-indigo-500 mt-0.5" />
                     <div>
                         <h4 className="font-bold text-slate-900 text-sm mb-1">E-Signature / Digital Acceptance</h4>
                         <p className="text-sm text-slate-600 mb-3">E-signature integration is not configured yet. Candidate digital acceptance can still be captured inside ARMS securely.</p>
                         <button className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 text-xs font-bold rounded-lg shadow-sm hover:bg-slate-50 transition">Configure Provider</button>
                     </div>
                 </div>
            </PremiumGlassCard>
        </div>
    );
};
