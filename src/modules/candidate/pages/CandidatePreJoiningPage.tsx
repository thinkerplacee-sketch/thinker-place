// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api, ApplicationContext, PreJoiningChecklist, PreJoiningChecklistItem, PreJoiningDocument, PreJoiningQuery, JoiningConfirmation } from '../../../lib/db';
import { CheckCircle2, AlertCircle, FileText, Upload, File, MessageSquare, ChevronRight, Download, Eye, Send, MapPin, Calendar, User, Mail, Info } from 'lucide-react';
import { AppBackgroundShell, PremiumGlassCard } from '../../../components/AccountModuleShared';

export const CandidatePreJoiningPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [app, setApp] = useState<ApplicationContext | null>(null);
    const [checklist, setChecklist] = useState<PreJoiningChecklist | null>(null);
    const [items, setItems] = useState<PreJoiningChecklistItem[]>([]);
    const [documents, setDocuments] = useState<PreJoiningDocument[]>([]);
    const [queries, setQueries] = useState<PreJoiningQuery[]>([]);
    const [confirmation, setConfirmation] = useState<JoiningConfirmation | null>(null);

    const [uploadingItem, setUploadingItem] = useState<string | null>(null);
    const [queryCat, setQueryCat] = useState('Documents');
    const [queryMsg, setQueryMsg] = useState('');

    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [confirmDeclaration, setConfirmDeclaration] = useState(true);

    useEffect(() => {
        loadData();
        const handleDbUpdate = () => loadData();
        window.addEventListener('db_updated', handleDbUpdate);
        return () => window.removeEventListener('db_updated', handleDbUpdate);
    }, [id]);

    const loadData = () => {
        if (!id) return;
        const application = api.getAllApplications().find(a => a.id === id);
        if (application) {
            setApp(application);
            const cl = api.getPreJoiningChecklistByAppId(application.id);
            if (cl) {
                setChecklist(cl);
                setItems(api.getPreJoiningChecklistItemsByChecklistId(cl.id));
                setDocuments(api.getPreJoiningDocumentsByChecklistId(cl.id));
                setQueries(api.getPreJoiningQueriesByChecklistId(cl.id));
                setConfirmation(api.getJoiningConfirmationByAppId(application.id));
            }
        }
    };

    const handleUploadSimulate = (itemId: string, event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file || !checklist || !app) return;

        const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        if (!allowedTypes.includes(file.type)) {
            alert('Unsupported file type. Please upload PDF, image or document file.');
            return;
        }

        setUploadingItem(itemId);

        // Simulate upload
        setTimeout(() => {
            const doc = api.createPreJoiningDocument({
                checklistId: checklist.id,
                itemId: itemId,
                applicationId: app.id,
                candidateId: app.userId,
                documentType: file.type,
                fileName: file.name,
                fileSize: file.size,
                uploadStatus: 'Success',
                reviewStatus: 'Pending'
            });

            api.updatePreJoiningChecklistItem(itemId, { status: 'Submitted' });
            
            // Log & Notify
            api.createAuditLog({
                actorId: app.userId, actorName: 'Candidate', actorRole: 'Candidate', action: 'Uploaded Document',
                module: 'Pre-Joining', applicationId: app.id, jobId: app.jobId,
                actionLabel: `Candidate uploaded document: ${file.name}`
            });

            // Set checklist to partially submitted or submitted
            const currentItems = api.getPreJoiningChecklistItemsByChecklistId(checklist.id);
            const requiredItems = currentItems.filter(i=>i.required);
            const sumbittedReq = requiredItems.filter(i=>['Submitted','Under Review','Approved','Waived'].includes(i.status));
            let newStatus: any = 'Documents Partially Submitted';
            if(sumbittedReq.length === requiredItems.length && checklist.checklistStatus !== 'Documents Approved' && checklist.checklistStatus !== 'Joining Confirmed' && checklist.checklistStatus !== 'Ready for Onboarding Handover' && checklist.checklistStatus !== 'Joined') {
                 newStatus = 'Documents Submitted';
            }
            api.updatePreJoiningChecklist(checklist.id, { checklistStatus: newStatus });

            api.createNotification({
                 recipientId: checklist.createdBy || 'ADMIN', recipientRole: 'Admin', eventType: 'Pre_Joining',
                 title: `Document Uploaded by Candidate`,
                 message: `A candidate has uploaded ${file.name}.`,
                 actionLink: `/admin/pre-joining`, readStatus: false
            });

            setUploadingItem(null);
            loadData();
            alert('Document uploaded successfully.');
        }, 1000);
    };

    const handleAskQuery = () => {
        if(!checklist || !app) return;
        api.createPreJoiningQuery({
             checklistId: checklist.id,
             applicationId: app.id,
             candidateId: app.userId,
             queryCategory: queryCat,
             candidateMessage: queryMsg,
             status: 'Pending'
        });
        
        api.createAuditLog({
             actorId: app.userId, actorName: 'Candidate', actorRole: 'Candidate', action: 'HR Question Sent',
             module: 'Pre-Joining', applicationId: app.id, jobId: app.jobId,
             actionLabel: `Candidate sent HR question. Category: ${queryCat}`
        });
        
        setQueryMsg('');
        loadData();
    };

    const handleConfirmJoining = () => {
        if(!checklist || !app) return;
        api.createJoiningConfirmation({
             applicationId: app.id,
             candidateId: app.userId,
             offerId: checklist.offerId,
             joiningDate: checklist.joiningDate,
             confirmationDeclaration: confirmDeclaration
        });

        if(checklist.checklistStatus !== 'Joined' && checklist.checklistStatus !== 'Ready for Onboarding Handover') {
             api.updatePreJoiningChecklist(checklist.id, { checklistStatus: 'Joining Confirmed', joiningConfirmationStatus: 'Confirmed' });
        } else {
             api.updatePreJoiningChecklist(checklist.id, { joiningConfirmationStatus: 'Confirmed' });
        }
        
        api.createAuditLog({
             actorId: app.userId, actorName: 'Candidate', actorRole: 'Candidate', action: 'Joining Date Confirmed',
             module: 'Pre-Joining', applicationId: app.id, jobId: app.jobId,
             actionLabel: `Candidate confirmed joining date: ${new Date(checklist.joiningDate).toLocaleDateString()}`
        });

        setShowConfirmModal(false);
        loadData();
        alert('Joining date confirmed.');
    };

    if (!app || !checklist || (app && app.stage !== 'Offer Accepted' && app.stage !== 'Pre-Joining' && app.stage !== 'Joined')) {
        return (
            <AppBackgroundShell>
                <div className="flex-1 flex max-w-5xl mx-auto w-full items-center justify-center min-h-[500px]">
                    <PremiumGlassCard className="text-center max-w-md w-full mx-auto">
                        <FileText className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-2">Checklist Not Ready</h2>
                        <p className="text-slate-500 dark:text-slate-400 text-sm">Pre-joining will begin after you accept your offer.</p>
                        <button onClick={() => navigate('/candidate/dashboard')} className="mt-6 px-4 py-2 bg-indigo-600 dark:bg-cyan-600 dark:hover:bg-cyan-700 text-white rounded-lg text-sm font-bold shadow-sm transition-colors">Return to Dashboard</button>
                    </PremiumGlassCard>
                </div>
            </AppBackgroundShell>
        );
    }

    return (
        <AppBackgroundShell>
            <div className="max-w-5xl mx-auto space-y-6 pt-6 w-full">
            <button onClick={() => navigate('/candidate')} className="text-sm font-bold text-slate-500 hover:text-slate-900 mb-4 inline-flex items-center gap-1">
                &larr; Back to Dashboard
            </button>

            {/* WELCOME / SUMMARY */}
            <div className="bg-indigo-600 rounded-3xl p-8 text-white relative overflow-hidden shadow-lg">
                <div className="relative z-10">
                     <h1 className="text-3xl font-display font-bold mb-2">Welcome Aboard! 🎉</h1>
                     <p className="text-indigo-100 max-w-2xl">Congratulations on accepting the offer. We are excited to have you join ThinkerPlace. Please complete the tasks below to finalize your onboarding.</p>
                </div>
                <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-indigo-500 to-transparent flex items-center justify-end pr-12 opacity-50">
                     <Building2 className="w-48 h-48 text-indigo-400 opacity-20 transform rotate-12 scale-150" />
                </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
                 
                 {/* LEFT: INFO & CONFIRMATION */}
                 <div className="md:col-span-1 space-y-6">
                     <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                         <h3 className="font-bold text-slate-900 mb-4">Joining Details</h3>
                         <div className="space-y-4">
                             <div className="flex items-start gap-3">
                                 <Calendar className="w-5 h-5 text-indigo-500 shrink-0" />
                                 <div>
                                     <p className="text-xs font-bold uppercase text-slate-500">Date of Joining</p>
                                     <p className="text-sm font-bold text-slate-900">{new Date(checklist.joiningDate).toLocaleDateString()}</p>
                                 </div>
                             </div>
                             <div className="flex items-start gap-3">
                                 <MapPin className="w-5 h-5 text-indigo-500 shrink-0" />
                                 <div>
                                     <p className="text-xs font-bold uppercase text-slate-500">Work Location</p>
                                     <p className="text-sm font-bold text-slate-900">{checklist.joiningLocation}</p>
                                 </div>
                             </div>
                             <div className="flex items-start gap-3">
                                 <User className="w-5 h-5 text-indigo-500 shrink-0" />
                                 <div>
                                     <p className="text-xs font-bold uppercase text-slate-500">Reporting Manager</p>
                                     <p className="text-sm font-bold text-slate-900">{checklist.reportingManager}</p>
                                 </div>
                             </div>
                             <div className="flex items-start gap-3">
                                 <Mail className="w-5 h-5 text-indigo-500 shrink-0" />
                                 <div>
                                     <p className="text-xs font-bold uppercase text-slate-500">HR Contact</p>
                                     <p className="text-sm font-bold text-slate-900">{checklist.hrContactName}</p>
                                     <p className="text-xs text-indigo-600">{checklist.hrContactEmail}</p>
                                 </div>
                             </div>
                         </div>
                     </div>

                     <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-6">
                         <h3 className="font-bold text-emerald-900 mb-2">Joining Confirmation</h3>
                         {confirmation || app.stage === 'Joined' ? (
                             <div className="flex items-center gap-2 text-sm text-emerald-800 font-bold bg-emerald-100/50 p-3 rounded-lg border border-emerald-200">
                                 <CheckCircle2 className="w-5 h-5" />
                                 Joining Confirmed
                             </div>
                         ) : (
                             <div>
                                 <p className="text-xs text-emerald-800 mb-4">Please confirm your intent to join after reviewing your documents and orientation details.</p>
                                 <button onClick={() => setShowConfirmModal(true)} disabled={checklist.documentCompletionPercentage < 50} className="w-full px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-sm disabled:opacity-50 transition">Confirm Joining</button>
                                 {checklist.documentCompletionPercentage < 50 && <p className="text-[10px] text-emerald-700 mt-2 text-center">Complete at least some of your required documents first.</p>}
                             </div>
                         )}
                     </div>

                     <div className="bg-slate-50 p-4 border border-slate-200 rounded-xl space-y-2">
                         <div className="flex items-start gap-2 text-sm text-slate-700">
                             <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                             <p className="text-xs leading-relaxed">{checklist.joiningInstructions}</p>
                         </div>
                     </div>
                 </div>

                 {/* RIGHT: CHECKLIST & QUERIES */}
                 <div className="md:col-span-2 space-y-6">
                      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                           <div className="flex justify-between items-center mb-6">
                                <div>
                                    <h2 className="text-xl font-display font-bold text-slate-900">Document Checklist</h2>
                                    <p className="text-sm text-slate-500">Upload your documents for verification.</p>
                                </div>
                                <div className="text-right">
                                    <span className="text-2xl font-bold text-emerald-600">{checklist.documentCompletionPercentage}%</span>
                                    <p className="text-[10px] uppercase font-bold text-slate-400">Complete</p>
                                </div>
                           </div>

                           <div className="space-y-4">
                               {items.map(item => {
                                   const doc = documents.find(d => d.itemId === item.id);
                                   return (
                                       <div key={item.id} className="border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                           <div>
                                               <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                                                   {item.itemName} {item.required && <span className="text-[10px] bg-rose-50 text-rose-600 px-1.5 py-0.5 rounded uppercase font-bold">Required</span>}
                                               </h4>
                                               <p className="text-xs text-slate-500 mt-0.5">{item.description}</p>
                                               <p className="text-[10px] text-slate-400 mt-1">Due: {new Date(item.dueDate).toLocaleDateString()}</p>
                                               {item.candidateVisibleRemarks && item.status === 'Rejected' && (
                                                   <p className="text-xs text-rose-600 bg-rose-50 p-2 rounded mt-2 border border-rose-100 flex items-start gap-1"><AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5"/> {item.candidateVisibleRemarks}</p>
                                               )}
                                           </div>
                                           <div className="flex flex-col items-end gap-2 shrink-0">
                                               {doc ? (
                                                   <div className="text-right">
                                                       <p className={`text-xs font-bold px-2 py-1 rounded inline-block ${
                                                           doc.reviewStatus === 'Approved' ? 'bg-emerald-100 text-emerald-800' :
                                                           doc.reviewStatus === 'Rejected' ? 'bg-rose-100 text-rose-800' :
                                                           'bg-amber-100 text-amber-800'
                                                       }`}>{doc.reviewStatus === 'Pending' ? 'Under Review' : doc.reviewStatus}</p>
                                                   </div>
                                               ) : item.status === 'Waived' || item.status === 'Not Applicable' ? (
                                                    <span className="text-xs font-bold px-2 py-1 rounded bg-slate-100 text-slate-600">{item.status}</span>
                                               ) : item.uploadRequired ? (
                                                   <label className={`cursor-pointer px-4 py-2 border border-indigo-200 text-indigo-700 font-bold text-sm rounded-lg hover:bg-indigo-50 transition relative ${uploadingItem === item.id ? 'opacity-50 pointer-events-none' : ''}`}>
                                                       {uploadingItem === item.id ? 'Uploading...' : 'Upload File'}
                                                       <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" onChange={(e) => handleUploadSimulate(item.id, e)} />
                                                   </label>
                                               ) : (
                                                    <span className="text-xs text-slate-500 italic">No upload needed</span>
                                               )}
                                           </div>
                                       </div>
                                   )
                               })}
                           </div>
                      </div>

                      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                          <h2 className="text-lg font-bold text-slate-900 mb-4">Ask HR</h2>
                          <div className="grid sm:grid-cols-3 gap-4">
                              <div className="sm:col-span-1">
                                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                                  <select value={queryCat} onChange={e=>setQueryCat(e.target.value)} className="w-full p-2 text-sm border border-slate-300 rounded-lg">
                                      <option>Documents</option>
                                      <option>Location</option>
                                      <option>Joining Date</option>
                                      <option>Equipment</option>
                                      <option>Other</option>
                                  </select>
                              </div>
                              <div className="sm:col-span-2">
                                  <label className="block text-xs font-bold text-slate-700 mb-1">Message</label>
                                  <div className="flex gap-2">
                                      <input type="text" value={queryMsg} onChange={e=>setQueryMsg(e.target.value)} className="flex-1 p-2 text-sm border border-slate-300 rounded-lg" placeholder="Type your question..." />
                                      <button onClick={handleAskQuery} disabled={!queryMsg.trim()} className="px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg flex items-center justify-center disabled:opacity-50"><Send className="w-4 h-4"/></button>
                                  </div>
                              </div>
                          </div>

                          <div className="mt-6 space-y-3">
                              {queries.map(q => (
                                  <div key={q.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                                      <div className="flex justify-between items-start mb-2">
                                          <span className="text-[10px] uppercase font-bold text-slate-500">{q.queryCategory}</span>
                                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${q.status==='Resolved'?'bg-emerald-100 text-emerald-800':'bg-amber-100 text-amber-800'}`}>{q.status}</span>
                                      </div>
                                      <p className="text-sm font-medium text-slate-800 mb-2">"{q.candidateMessage}"</p>
                                      {q.adminResponse && (
                                          <div className="ml-4 p-3 bg-white border border-indigo-100 rounded-lg relative">
                                              <div className="absolute left-0 top-3 bottom-3 w-1 bg-indigo-200 rounded-r"></div>
                                              <p className="text-[10px] font-bold text-indigo-500 uppercase mb-1">HR Reply</p>
                                              <p className="text-sm text-slate-700">{q.adminResponse}</p>
                                          </div>
                                      )}
                                  </div>
                              ))}
                          </div>
                      </div>
                 </div>
            </div>

            {showConfirmModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                     <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
                          <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                               <h3 className="font-bold text-slate-900">Confirm Joining</h3>
                               <button onClick={() => setShowConfirmModal(false)} className="text-slate-400 hover:text-slate-600">&times;</button>
                          </div>
                          <div className="p-6">
                              <label className="flex items-start gap-3 cursor-pointer">
                                  <input type="checkbox" checked={confirmDeclaration} onChange={e=>setConfirmDeclaration(e.target.checked)} className="mt-1 round text-indigo-600 focus:ring-indigo-500" />
                                  <span className="text-sm text-slate-700">I confirm that I intend to join ThinkerPlace on <strong>{new Date(checklist.joiningDate).toLocaleDateString()}</strong>. I certify that the information and documents uploaded are accurate. I understand that pending documents may need completion during onboarding.</span>
                              </label>

                              <div className="flex justify-end gap-2 mt-6">
                                  <button onClick={() => setShowConfirmModal(false)} className="px-4 py-2 border border-slate-300 rounded font-bold text-slate-600 text-sm">Cancel</button>
                                  <button onClick={handleConfirmJoining} disabled={!confirmDeclaration} className="px-4 py-2 bg-emerald-600 text-white rounded font-bold text-sm disabled:opacity-50">Submit Confirmation</button>
                              </div>
                          </div>
                     </div>
                 </div>
            )}
            </div>
        </AppBackgroundShell>
    );
};

// Add building icon mock as it might not be imported if unused
const Building2 = (props: any) => <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/></svg>;
