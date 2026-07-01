import React, { useState, useEffect } from 'react';
import { api, ApplicationContext, Job, CandidateProfile, BackgroundVerification, VerificationCheck, CandidateDocument, ClarificationRequest, VerificationAIInsight, VerificationRiskFlag } from '../../../lib/db';
import { ShieldCheck, Search, Filter, AlertCircle, CheckCircle2, FileText, Send, UploadCloud, BrainCircuit, ShieldAlert, History, MapPin, BadgeCheck, GraduationCap, Briefcase, FileSignature, MessageSquareWarning, ChevronRight, Download, Brain, AlertTriangle, Clock, ListOrdered } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../../hooks/useAuth';
import { PostSelectionModuleShell, PremiumGlassCard, PremiumEmptyState, PremiumMetricCard, PremiumModuleHero, PremiumTabNavigation } from '../components/PostSelectionShared';

export const AdminVerificationPage = () => {
    // Basic Layout state
    const [activeTab, setActiveTab] = useState<'queue' | 'review' | 'ai' | 'history'>('queue');
    const [selectedAppId, setSelectedAppId] = useState<string | null>(null);

    // State
    const [applications, setApplications] = useState<(ApplicationContext & { job: Job, candidate: CandidateProfile, ver?: BackgroundVerification })[]>([]);
    
    // Details
    const [checks, setChecks] = useState<VerificationCheck[]>([]);
    const [documents, setDocuments] = useState<CandidateDocument[]>([]);
    const [clarifications, setClarifications] = useState<ClarificationRequest[]>([]);
    const [insights, setInsights] = useState<VerificationAIInsight[]>([]);
    const [flags, setFlags] = useState<VerificationRiskFlag[]>([]);

    useEffect(() => {
        const fetchApps = () => {
            const allApps = api.getAllApplications();
            const jobs = api.getAllJobs();
            const profiles = api.getAllCandidateProfiles();
            const allVers = api.getAllBackgroundVerifications();

            const relevantApps = allApps.filter(app => {
                const stagesToInclude = [
                    'Background Verification Pending', 'Verification Consent Pending', 
                    'Verification Documents Requested', 'Verification Documents Submitted', 
                    'Verification In Progress', 'Verification Clarification Required', 
                    'Verification Completed', 'Verification Failed', 'Verification Waived',
                    'Joined', 'Pre-Joining Pending', 'Compensation Approval Pending'
                ];
                return stagesToInclude.includes(app.stage) || allVers.some(v => v.applicationId === app.id);
            }).map(app => {
                return {
                    ...app,
                    job: jobs.find(j => j.id === app.jobId)!,
                    candidate: profiles.find(p => p.userId === app.userId)!,
                    ver: allVers.find(v => v.applicationId === app.id)
                };
            }).filter(app => app.job && app.candidate);

            setApplications(relevantApps);
        };
        fetchApps();
        window.addEventListener('db_updated', fetchApps);
        return () => window.removeEventListener('db_updated', fetchApps);
    }, []);

    const selectedApp = applications.find(a => a.id === selectedAppId);

    useEffect(() => {
        if (selectedAppId && selectedApp?.ver) {
            setChecks(api.getVerificationChecksByVerificationId(selectedApp.ver.id));
            setClarifications(api.getClarificationRequestsByVerificationId(selectedApp.ver.id));
            setDocuments(api.getCandidateDocumentsByApplication(selectedApp.id));
            setInsights(api.getVerificationAIInsightsByVerification(selectedApp.ver.id));
            setFlags(api.getVerificationRiskFlagsByVerification(selectedApp.ver.id));
        } else {
            setChecks([]);
            setClarifications([]);
            setDocuments([]);
            setInsights([]);
            setFlags([]);
        }
    }, [selectedAppId, applications]);

    // Derived counts
    const countPendingVer = applications.filter(a => !a.ver || a.ver.verificationStatus === 'Consent Pending' || a.ver.verificationStatus === 'Not Started').length;
    const countDocsRequested = applications.filter(a => a.ver && a.ver.verificationStatus === 'Documents Requested').length;
    const countDocsSubmitted = applications.filter(a => a.ver && a.ver.verificationStatus === 'Candidate Submitted').length;
    const countMissingDocs = applications.reduce((acc, curr) => acc + (curr.ver ? api.getVerificationChecksByVerificationId(curr.ver.id).filter(c => c.checkStatus === 'Pending' || c.checkStatus === 'Clarification Required').length : 0), 0);
    const countAIReviewReq = applications.filter(a => a.ver?.verificationStatus === 'Candidate Submitted').length; // approximation
    const countRiskFlags = api.getAllVerificationRiskFlags ? api.getAllVerificationRiskFlags().filter(f => f.status === 'Open').length : 0;
    const countVerified = applications.filter(a => a.ver?.verificationStatus === 'Verified').length;
    const countFailed = applications.filter(a => ['Failed', 'On Hold'].includes(a.ver?.verificationStatus || '')).length;


    const handleTabChange = (t: 'queue' | 'review' | 'ai' | 'history') => {
        setActiveTab(t);
    };

    return (
        <PostSelectionModuleShell>
            <PremiumModuleHero 
                title="Verification Intelligence Center" 
                subtitle="Review candidate documents, detect missing information and complete verification with AI-assisted accuracy." 
            />

            <PremiumTabNavigation 
                tabs={[
                    { id: 'queue', label: 'Verification Queue', icon: ShieldCheck },
                    { id: 'review', label: 'Document Review', icon: FileText },
                    { id: 'ai', label: 'AI Risk Review', icon: BrainCircuit },
                    { id: 'history', label: 'Verification History', icon: History }
                ]}
                activeTab={activeTab}
                onTabChange={handleTabChange}
            />

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                <PremiumMetricCard title="Verification Pending" sub="Candidates awaiting verification" value={countPendingVer} icon={Clock} colorClass="text-amber-600 bg-amber-50 border-amber-100" />
                <PremiumMetricCard title="Docs Requested" sub="Requests sent" value={countDocsRequested} icon={Send} colorClass="text-blue-600 bg-blue-50 border-blue-100" />
                <PremiumMetricCard title="Docs Submitted" sub="Files received" value={countDocsSubmitted} icon={FileText} colorClass="text-indigo-600 bg-indigo-50 border-indigo-100" />
                <PremiumMetricCard title="Missing Docs" sub="Files pending" value={countMissingDocs} icon={FileText} colorClass="text-rose-600 bg-rose-50 border-rose-100" />
                <PremiumMetricCard title="AI Review Req" sub="Needs analysis" value={countAIReviewReq} icon={BrainCircuit} colorClass="text-violet-600 bg-violet-50 border-violet-100" />
                <PremiumMetricCard title="Risk Flags" sub="Issues found" value={countRiskFlags} icon={ShieldAlert} colorClass="text-rose-600 bg-rose-50 border-rose-100" />
                <PremiumMetricCard title="Verified Cands" sub="Cleared" value={countVerified} icon={CheckCircle2} colorClass="text-emerald-600 bg-emerald-50 border-emerald-100" />
                <PremiumMetricCard title="Failed / Hold" sub="Action needed" value={countFailed} icon={AlertTriangle} colorClass="text-amber-600 bg-amber-50 border-amber-100" />
            </div>

            <div className="mt-8">
                     {activeTab === 'queue' && <VerificationQueueTab applications={applications} onSelect={(id) => { setSelectedAppId(id); setActiveTab('review'); }} />}
                     {activeTab === 'review' && <DocumentReviewTab app={selectedApp} checks={checks} documents={documents} clarifications={clarifications} onUpdate={() => window.dispatchEvent(new Event('db_updated'))} />}
                     {activeTab === 'ai' && <AIInsightsTab app={selectedApp} checks={checks} documents={documents} insights={insights} flags={flags} onUpdate={() => window.dispatchEvent(new Event('db_updated'))} />}
                     {activeTab === 'history' && <HistoryTab applications={applications.filter(a => a.ver && ['Verified', 'Failed', 'Waived', 'Cancelled'].includes(a.ver.verificationStatus))} />}
                 {/* </AnimatePresence> was removed */}
             </div>
        </PostSelectionModuleShell>
    );
};

// -- TABS

const VerificationQueueTab = ({ applications, onSelect }: { applications: any[], onSelect: (id: string) => void }) => {
    
    if (applications.length === 0) {
        return (
            <PremiumGlassCard>
                <div className="p-12 flex flex-col items-center justify-center text-center">
                     <ShieldCheck className="w-16 h-16 text-indigo-200 mb-4" />
                     <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50">No Candidates Pending Verification</h3>
                     <p className="text-slate-500 dark:text-cyan-100/60 mt-2 max-w-md">There are currently no candidates in the verification stage.</p>
                </div>
            </PremiumGlassCard>
        );
    }

    return (
        <div className="space-y-4">
            <h2 className="text-xl font-heading font-bold text-slate-900 dark:text-slate-50 mb-6 flex items-center gap-2 tracking-tight">
                <ListOrdered className="w-5 h-5 text-indigo-500" /> Verification Queue
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {applications.map(app => (
                    <PremiumGlassCard key={app.id} className="!p-6 flex flex-col">
                        <div className="flex items-start gap-4 mb-4">
                             <div className="w-12 h-12 rounded-[16px] bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-slate-600 font-bold text-lg shrink-0 border border-slate-300/50 shadow-sm">
                                 {app.candidate.name.charAt(0)}
                             </div>
                             <div className="flex-1 min-w-0">
                                 <h3 className="font-bold text-slate-900 truncate">{app.candidate.name}</h3>
                                 <p className="text-sm font-medium text-slate-500 truncate">{app.job.title}</p>
                             </div>
                        </div>

                        <div className="flex flex-wrap gap-2 mb-4">
                            <span className="px-2 py-1 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg border border-slate-200/50">
                                Status: {app.ver?.verificationStatus || 'Not Started'}
                            </span>
                            {app.ver?.consentStatus === 'Pending' && <span className="px-2 py-1 bg-amber-50 text-amber-700 text-xs font-bold rounded-lg border border-amber-200/50">Consent Pending</span>}
                        </div>

                        <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800">
                             <button onClick={() => onSelect(app.id)} className="w-full py-2.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-sm font-bold rounded-xl transition flex items-center justify-center gap-2">
                                 Open Verification <ChevronRight className="w-4 h-4" />
                             </button>
                        </div>
                    </PremiumGlassCard>
                ))}
            </div>
        </div>
    );
};

const DocumentReviewTab = ({ app, checks, documents, clarifications, onUpdate }: any) => {
    if (!app) {
        return (
            <PremiumGlassCard>
                 <div className="p-12 flex flex-col items-center justify-center text-center">
                     <FileText className="w-16 h-16 text-indigo-200 mb-4" />
                     <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50">Select a Candidate</h3>
                     <p className="text-slate-500 dark:text-cyan-100/60 mt-2 max-w-md">Open a candidate from the Verification Queue to review their documents.</p>
                 </div>
            </PremiumGlassCard>
        );
    }

    const handleReqConsent = () => {
        api.createBackgroundVerification({
            applicationId: app.id,
            candidateId: app.candidate.id,
            jobId: app.job.id,
            verificationStatus: 'Consent Pending',
            consentStatus: 'Pending',
            checksRequired: ['Identity Proof', 'Education Certificate', 'Experience Letter', 'Salary proof'],
            checksCompleted: []
        });
        api.updateApplication(app.id, { stage: 'Verification Consent Pending' }, `Requested background verification for ${app.candidate.name}`);
        onUpdate();
    };

    const handleReqDocs = () => {
        api.updateBackgroundVerification(app.ver.id, { verificationStatus: 'Documents Requested' });
        
        ['Identity Proof', 'Education Certificate', 'Experience Letter'].forEach(t => {
            api.createVerificationCheck({
                  verificationId: app.ver.id,
                  applicationId: app.id,
                  candidateId: app.candidate.id,
                  checkType: t,
                  checkStatus: 'Pending',
                  required: true
            });
        });
        api.updateApplicationStage(app.id, 'Verification Documents Requested');
        onUpdate();
    };

    const handleSetCheckStatus = (chkId: string, status: any) => {
        api.updateVerificationCheck(chkId, { checkStatus: status, verifiedAt: status === 'Verified' ? new Date().toISOString() : undefined });
        onUpdate();
    };

    const finalizeVer = (status: 'Verified' | 'Failed' | 'On Hold') => {
        let reason = '';
        if (status !== 'Verified') {
            reason = prompt(`Enter reason for ${status}:`) || '';
            if (!reason) return;
        }

        api.updateBackgroundVerification(app.ver.id, {
            verificationStatus: status,
            verificationResult: status,
            failureReason: reason,
            completedBy: 'Admin',
            completedAt: new Date().toISOString()
        });

        if (status === 'Verified') {
            api.updateApplication(app.id, { stage: 'Compensation Approval Pending' }, 'Candidate verified successfully');
        } else {
            api.updateApplication(app.id, { stage: 'Verification Failed' }, `Verification ${status}: ${reason}`);
        }
        onUpdate();
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
                
                {/* Consent Panel */}
                <PremiumGlassCard className="!p-6">
                     <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2"><FileSignature className="w-5 h-5 text-indigo-500" /> Consent Status</h3>
                     {!app.ver ? (
                         <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
                             <p className="text-sm font-medium text-slate-700">Verification consent not requested yet.</p>
                             <button onClick={handleReqConsent} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold shadow-sm">Request Consent</button>
                         </div>
                     ) : app.ver.consentStatus === 'Pending' ? (
                         <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-3">
                             <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
                             <div>
                                 <p className="text-sm font-bold text-amber-900">Verification consent is pending.</p>
                                 <p className="text-xs text-amber-800">Documents cannot be processed until candidate consent is captured.</p>
                             </div>
                         </div>
                     ) : (
                         <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-3">
                             <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                             <div>
                                 <p className="text-sm font-bold text-emerald-900">Consent accepted on {app.ver.consentAcceptedAt ? new Date(app.ver.consentAcceptedAt).toLocaleDateString() : 'N/A'}</p>
                                 <p className="text-xs text-emerald-800">Candidate acknowledged purpose and AI processing.</p>
                             </div>
                         </div>
                     )}
                </PremiumGlassCard>

                {/* Document Checklist */}
                {app.ver && app.ver.consentStatus === 'Accepted' && (
                    <PremiumGlassCard className="!p-6">
                         <div className="flex items-center justify-between mb-6">
                             <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2"><FileText className="w-5 h-5 text-indigo-500" /> Document Checklist</h3>
                             {checks.length === 0 && (
                                 <button onClick={handleReqDocs} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold shadow-sm">Request Documents</button>
                             )}
                         </div>

                         {checks.length > 0 && (
                             <div className="space-y-4">
                                 {checks.map((chk: any) => {
                                     const docs = documents.filter((d: any) => d.documentType === chk.checkType);
                                     return (
                                         <div key={chk.id} className="p-4 bg-white border border-slate-200 rounded-xl">
                                             <div className="flex items-center justify-between mb-3">
                                                 <p className="font-bold text-slate-900">{chk.checkType} {chk.required && <span className="text-xs text-rose-500 bg-rose-50 px-1 rounded ml-1">Required</span>}</p>
                                                 <select className="text-sm font-medium bg-slate-50 border border-slate-200 rounded-lg px-2 py-1" value={chk.checkStatus} onChange={e => handleSetCheckStatus(chk.id, e.target.value)}>
                                                     <option value="Pending">Pending</option>
                                                     <option value="In Progress">In Progress</option>
                                                     <option value="Verified">Verified</option>
                                                     <option value="Clarification Required">Clarification Required</option>
                                                     <option value="Failed">Failed</option>
                                                 </select>
                                             </div>
                                             
                                             {docs.length > 0 ? (
                                                  <div className="space-y-2 mt-3">
                                                      {docs.map((doc: any) => (
                                                          <div key={doc.id} className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-lg">
                                                              <div className="flex items-center gap-3">
                                                                  <FileText className="w-4 h-4 text-slate-400" />
                                                                  <p className="text-sm font-bold text-indigo-600 hover:underline cursor-pointer">{doc.fileName}</p>
                                                              </div>
                                                              <button className="p-1.5 bg-white text-slate-500 hover:text-indigo-600 rounded drop-shadow-sm border border-slate-200"><Download className="w-4 h-4" /></button>
                                                          </div>
                                                      ))}
                                                  </div>
                                             ) : (
                                                  <p className="text-sm font-medium text-slate-400 italic">No document submitted yet.</p>
                                             )}
                                         </div>
                                     );
                                 })}
                             </div>
                         )}
                    </PremiumGlassCard>
                )}
            </div>

            <div className="lg:col-span-1 space-y-6">
                
                {/* Candidate Snapshot */}
                <PremiumGlassCard className="!p-6">
                    <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Candidate Snapshot</h3>
                    <div className="flex items-start gap-4 mb-4 p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center flex-col items-center">
                         <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-2xl shadow-inner">
                            {app.candidate.name.charAt(0)}
                         </div>
                         <div>
                            <h4 className="font-bold text-slate-900 text-lg">{app.candidate.name}</h4>
                            <p className="text-sm font-medium text-slate-500">{app.job.title}</p>
                         </div>
                         <span className="px-3 py-1 bg-white border border-slate-200 rounded-lg text-xs font-bold text-indigo-600 shadow-sm">ID: {app.id.substring(0,6).toUpperCase()}</span>
                    </div>
                </PremiumGlassCard>

                {/* Final Decision */}
                <PremiumGlassCard className="!p-6 bg-gradient-to-br from-indigo-50/50 to-white">
                    <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Verification Decision</h3>
                    <p className="text-xs text-slate-500 font-medium mb-4">Manual review and human judgment is required for the final verification result.</p>
                    
                    <div className="space-y-3">
                        <button disabled={!app.ver || app.ver.verificationStatus === 'Verified'} onClick={() => finalizeVer('Verified')} className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl text-sm font-bold shadow-sm transition">
                             Mark Verified
                        </button>
                        <button disabled={!app.ver || app.ver.verificationStatus === 'Failed'} onClick={() => finalizeVer('Failed')} className="w-full py-3 bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-rose-700 rounded-xl text-sm font-bold transition">
                             Mark Failed
                        </button>
                        <button disabled={!app.ver} onClick={() => finalizeVer('On Hold')} className="w-full py-2 bg-slate-50 hover:bg-slate-100 disabled:opacity-50 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold transition">
                             Put On Hold
                        </button>
                    </div>
                </PremiumGlassCard>
            </div>
        </div>
    );
};

const AIInsightsTab = ({ app, checks, documents, insights, flags, onUpdate }: any) => {
    if (!app || !app.ver) {
         return (
             <PremiumGlassCard>
                  <div className="p-12 flex flex-col items-center justify-center text-center">
                      <BrainCircuit className="w-16 h-16 text-indigo-200 mb-4" />
                      <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50">AI Document Review</h3>
                      <p className="text-slate-500 dark:text-cyan-100/60 mt-2 max-w-md">Select a candidate with submitted documents to run AI verification.</p>
                  </div>
             </PremiumGlassCard>
         );
    }

    const unanalyzed = documents.length > 0 && insights.length === 0;

    const runAI = () => {
         // simulate extraction and flags
         api.createVerificationRiskFlag({
             verificationId: app.ver.id,
             candidateId: app.candidate.id,
             riskType: 'Document Consistency',
             severity: 'Low',
             reason: 'Date mismatch in employment letter vs resume',
             suggestedAction: 'Request clarification',
             status: 'Open'
         });
         api.createVerificationAIInsight({
             verificationId: app.ver.id,
             documentId: documents[0]?.id || 'dummy',
             extractedFields: { Name: app.candidate.name, IssueDate: '2023-01-01' },
             matchStatus: 'Partial Match',
             confidenceLevel: 'High',
             riskFlags: ['Date discrepancy'],
             missingInformation: ['Reference contact'],
             suggestedClarification: 'Please confirm start dates.',
             aiSummary: 'Documents uploaded appear legitimate but contain minor date discrepancies that need manual verification.'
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
                             <h2 className="text-xl font-bold text-slate-900">AI Verification Insights</h2>
                             <p className="text-sm font-medium text-slate-500 mt-1">Automated document parsing, cross-referencing and risk detection.</p>
                         </div>
                    </div>
                    {unanalyzed && (
                         <button onClick={runAI} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition shadow-sm flex items-center gap-2">
                             <Brain className="w-4 h-4"/> Run AI Scanner
                         </button>
                    )}
                </div>

                {!unanalyzed && insights.length === 0 ? (
                    <div className="p-8 text-center bg-slate-50 border border-slate-200 rounded-2xl">
                        <p className="text-slate-500 font-medium">Waiting for candidate documents to perform analysis.</p>
                    </div>
                ) : insights.length > 0 ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        
                        <div className="space-y-6">
                             {/* Parser Result */}
                             <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                                  <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 mb-3 flex items-center gap-2"><FileText className="w-4 h-4 text-indigo-500"/> Parsed Information</h3>
                                  <div className="space-y-3">
                                       {Object.entries(insights[0].extractedFields).map(([k,v]) => (
                                           <div key={k} className="flex justify-between items-center bg-slate-50 p-2 rounded">
                                               <span className="text-xs font-bold text-slate-500">{k}</span>
                                               <span className="text-sm font-bold text-slate-900">{v as string}</span>
                                           </div>
                                       ))}
                                  </div>
                             </div>

                             {/* AI Summary */}
                             <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-5">
                                 <h3 className="text-sm font-bold text-indigo-900 mb-2">AI Summary</h3>
                                 <p className="text-sm text-indigo-800 leading-relaxed">{insights[0].aiSummary}</p>
                             </div>
                        </div>

                        <div className="space-y-6">
                             {/* Risk Flags */}
                             <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 shadow-sm">
                                  <h3 className="text-sm font-bold text-rose-900 border-b border-rose-200/50 pb-3 mb-3 flex items-center gap-2"><ShieldAlert className="w-4 h-4 text-rose-600"/> Risk Flags</h3>
                                  {flags.map((f: any) => (
                                      <div key={f.id} className="bg-white p-3 rounded-xl border border-rose-100 mb-2">
                                          <div className="flex justify-between items-start mb-1">
                                              <p className="font-bold text-rose-900 text-sm">{f.riskType}</p>
                                              <span className="px-2 py-0.5 bg-rose-100 text-rose-700 text-[10px] font-bold rounded uppercase">{f.severity}</span>
                                          </div>
                                          <p className="text-xs text-rose-700 font-medium mb-2">{f.reason}</p>
                                          <p className="text-[10px] font-bold text-rose-600 uppercase">Suggested: {f.suggestedAction}</p>
                                      </div>
                                  ))}
                             </div>

                             {/* Match Status */}
                             <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center justify-between">
                                  <div>
                                      <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Consistency Check</p>
                                      <p className="text-lg font-bold text-amber-600">{insights[0].matchStatus}</p>
                                  </div>
                                  <div className="w-12 h-12 rounded-full bg-amber-50 flex items-center justify-center">
                                      <AlertTriangle className="w-6 h-6 text-amber-500" />
                                  </div>
                             </div>
                        </div>
                    </div>
                ) : null}
            </PremiumGlassCard>
        </div>
    );
};

const HistoryTab = ({ applications }: any) => {
    return (
        <PremiumGlassCard>
             <h2 className="text-xl font-heading font-bold text-slate-900 dark:text-slate-50 mb-6 flex items-center gap-2 tracking-tight">
                 <History className="w-5 h-5 text-indigo-500" /> Verification History
             </h2>

             {applications.length === 0 ? (
                 <div className="p-8 text-center">
                     <p className="text-slate-500">No verification history available.</p>
                 </div>
             ) : (
                 <div className="overflow-x-auto">
                     <table className="w-full text-left">
                         <thead>
                             <tr className="border-b border-slate-200 text-xs font-bold text-slate-500 uppercase">
                                 <th className="pb-3 px-4">Candidate</th>
                                 <th className="pb-3 px-4">Job</th>
                                 <th className="pb-3 px-4">Result</th>
                                 <th className="pb-3 px-4">Completed On</th>
                             </tr>
                         </thead>
                         <tbody className="divide-y divide-slate-100">
                             {applications.map((app: any) => (
                                 <tr key={app.id} className="hover:bg-slate-50 transition">
                                     <td className="py-4 px-4 font-bold text-slate-900">{app.candidate.name}</td>
                                     <td className="py-4 px-4 text-sm text-slate-500">{app.job.title}</td>
                                     <td className="py-4 px-4">
                                         <span className={`px-2 py-1 rounded-lg text-xs font-bold ${app.ver.verificationStatus === 'Verified' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
                                            {app.ver.verificationStatus}
                                         </span>
                                     </td>
                                     <td className="py-4 px-4 text-sm text-slate-500">{new Date(app.ver.completedAt).toLocaleDateString()}</td>
                                 </tr>
                             ))}
                         </tbody>
                     </table>
                 </div>
             )}
        </PremiumGlassCard>
    );
};
