// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { api, ApplicationContext, Job, CandidateProfile, BackgroundVerification, VerificationCheck, CandidateDocument, ClarificationRequest } from '../../../lib/db';
import { useAuth } from '../../../hooks/useAuth';
import { ShieldCheck, FileText, CheckCircle2, AlertCircle, UploadCloud, FileUp } from 'lucide-react';

export const CandidateVerificationPage = ({ application, verification }: { application: ApplicationContext, verification: BackgroundVerification }) => {
    const [checks, setChecks] = useState<VerificationCheck[]>([]);
    const [documents, setDocuments] = useState<CandidateDocument[]>([]);
    const [clarifications, setClarifications] = useState<ClarificationRequest[]>([]);
    const { userProfile } = useAuth();
    
    useEffect(() => {
         setChecks(api.getVerificationChecksByVerificationId(verification.id));
         setClarifications(api.getClarificationRequestsByVerificationId(verification.id));
         setDocuments(api.getCandidateDocumentsByApplication(application.id));

         const handleDbUpdate = () => {
            setChecks(api.getVerificationChecksByVerificationId(verification.id));
            setClarifications(api.getClarificationRequestsByVerificationId(verification.id));
            setDocuments(api.getCandidateDocumentsByApplication(application.id));
         };
         window.addEventListener('db_updated', handleDbUpdate);
         return () => window.removeEventListener('db_updated', handleDbUpdate);
    }, [verification.id, application.id]);


    const acceptConsent = () => {
         api.updateBackgroundVerification(verification.id, {
             consentStatus: 'Accepted',
             consentAcceptedAt: new Date().toISOString(),
             consentTextVersion: 'v1.0'
         });
         api.updateApplication(application.id, { stage: 'Verification Consent Pending' }, 'Candidate accepted verification consent.');
         api.createAuditLog({
             actorId: userProfile?.id || 'candidate',
             actorName: userProfile?.fullName || 'Candidate', actorRole: 'Candidate',
             action: 'Verification Consent Accepted',
             module: 'Verification',
             applicationId: application.id,
             jobId: application.jobId,
             actionLabel: 'Candidate accepted the background verification consent.'
         });
         window.dispatchEvent(new Event('db_updated'));
    };

    const handleUploadDocument = (check: VerificationCheck) => {
         // simulated file upload
         const fileName = prompt(`Enter file name for ${check.checkType} (e.g. proof.pdf):`);
         if (!fileName) return;

         api.createCandidateDocument({
             applicationId: application.id,
             candidateId: application.userId,
             verificationId: verification.id,
             documentType: check.checkType,
             fileName: fileName,
             fileSize: 1024 * 1024 * 2.5, // 2.5MB
             fileUrl: 'fake-url-for-demo',
             uploadStatus: 'Uploaded',
             verificationStatus: 'Pending',
             uploadedAt: new Date().toISOString()
         });
         
         api.updateBackgroundVerification(verification.id, { verificationStatus: 'Candidate Submitted' });
         api.updateApplicationStage(application.id, 'Verification Documents Submitted');
         api.createAuditLog({
             actorId: userProfile?.id || 'candidate',
             actorName: userProfile?.fullName || 'Candidate', actorRole: 'Candidate',
             action: 'Verification Document Uploaded',
             module: 'Verification',
             applicationId: application.id,
             jobId: application.jobId,
             actionLabel: `Candidate uploaded verification document for check: ${check.checkType}.`
         });
         window.dispatchEvent(new Event('db_updated'));
    };

    const [crfResponses, setCrfResponses] = useState<Record<string, string>>({});

    const handleClarificationResponse = (clarf: ClarificationRequest) => {
         if (!crfResponses[clarf.id]) return;

         api.updateClarificationRequest(clarf.id, {
             status: 'Responded',
             candidateResponse: crfResponses[clarf.id],
             respondedAt: new Date().toISOString()
         });
         
         if (clarf.relatedCheckId) {
             api.updateVerificationCheck(clarf.relatedCheckId, { checkStatus: 'In Progress' });
         }

         api.updateBackgroundVerification(verification.id, { verificationStatus: 'Candidate Submitted' });
         api.updateApplicationStage(application.id, 'Verification Documents Submitted');
         api.createAuditLog({
             actorId: userProfile?.id || 'candidate',
             actorName: userProfile?.fullName || 'Candidate', actorRole: 'Candidate',
             action: 'Clarification Submitted',
             module: 'Verification',
             applicationId: application.id,
             jobId: application.jobId,
             actionLabel: `Candidate submitted a response for verification clarification request.`
         });
         window.dispatchEvent(new Event('db_updated'));
    };


    if (verification.consentStatus === 'Pending') {
        return (
            <div className="bg-white/80 backdrop-blur-xl rounded-[24px] border border-slate-200/60 shadow-lg p-10 max-w-2xl mx-auto mt-8">
                <div className="flex flex-col items-center text-center">
                     <div className="w-20 h-20 bg-indigo-50 rounded-[20px] flex items-center justify-center mb-6 shadow-inner border border-indigo-100">
                         <ShieldCheck className="w-10 h-10 text-indigo-600" />
                     </div>
                     <h2 className="text-2xl font-bold font-display text-slate-900 mb-2">Verification Consent Required</h2>
                     <p className="text-slate-500 font-medium mb-8 max-w-md">To ensure a safe and trusted environment, a standard background verification is required to proceed with your application.</p>

                     <div className="bg-slate-50/80 backdrop-blur-sm border border-slate-200/80 rounded-2xl p-6 text-left w-full mb-8 space-y-4 text-sm text-slate-700 shadow-sm relative overflow-hidden">
                         <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500" />
                         <p className="font-bold text-slate-900 mb-2">Consent Agreement & Data Processing</p>
                         <ul className="list-none space-y-3">
                             <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" /> <span><strong>Purpose:</strong> We require your consent to conduct verification to authenticate your identity, education, and previous employment.</span></li>
                             <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" /> <span><strong>Documents:</strong> You may be asked to provide government ID, academic certificates, and experience letters.</span></li>
                             <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" /> <span><strong>AI Processing:</strong> ThinkerPlace uses advanced AI to process and verify the documents securely.</span></li>
                             <li className="flex items-start gap-2"><CheckCircle2 className="w-4 h-4 text-indigo-500 mt-0.5 shrink-0" /> <span><strong>Retention:</strong> Your documents are securely stored and retained only as required by policy.</span></li>
                         </ul>
                     </div>

                     <button onClick={acceptConsent} className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-all shadow-[0_4px_14px_0_rgb(79,70,229,0.39)] hover:shadow-[0_6px_20px_rgba(79,70,229,0.23)] hover:-translate-y-0.5 flex items-center justify-center gap-2">
                         I Acknowledge & Consent <CheckCircle2 className="w-5 h-5"/>
                     </button>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white/80 backdrop-blur-xl rounded-[24px] border border-slate-200/60 shadow-lg p-8 mt-8">
            <h2 className="text-2xl font-bold font-display text-slate-900 mb-6 flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
                    <FileText className="w-6 h-6" />
                </div>
                Verification Portal
            </h2>
            
            <div className="mb-8">
                 <div className="flex items-center gap-4 bg-gradient-to-r from-indigo-50/80 to-white border border-indigo-100 p-5 rounded-[20px] shadow-sm">
                      <div className="w-12 h-12 rounded-[16px] bg-white flex items-center justify-center shrink-0 shadow-sm border border-indigo-50">
                           <ShieldCheck className="w-6 h-6 text-indigo-500" />
                      </div>
                      <div>
                           <p className="text-[11px] font-bold text-indigo-400 uppercase tracking-widest mb-0.5">Current Status</p>
                           <p className="font-bold text-slate-900 text-lg">{verification.verificationStatus}</p>
                      </div>
                      <div className="ml-auto">
                           <span className="text-xs font-semibold text-slate-500 bg-white px-3 py-1.5 rounded-lg border border-slate-200">
                               Last updated: {new Date().toLocaleDateString()}
                           </span>
                      </div>
                 </div>
            </div>

            {checks.length > 0 && (
                <div className="mb-8">
                     <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Required Documents</p>
                     <div className="space-y-4">
                         {checks.map(chk => {
                             const isUploaded = documents.some(d => d.documentType === chk.checkType);
                             
                             return (
                                 <div key={chk.id} className="p-4 border border-slate-200 rounded-xl flex items-center justify-between bg-slate-50">
                                      <div>
                                           <p className="font-bold text-slate-900 flex items-center gap-2">
                                              {chk.checkType} 
                                              {chk.required && <span className="text-xs text-rose-500 bg-rose-50 px-1.5 py-0.5 rounded">*Required</span>}
                                           </p>
                                           <div className="text-xs font-medium mt-1 inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                                              {isUploaded ? 'Document Uploaded' : 'Pending Upload'}
                                              {isUploaded && <CheckCircle2 className="w-3 h-3 text-emerald-500" />}
                                           </div>
                                      </div>
                                      <div>
                                           {!isUploaded && (
                                               <button onClick={() => handleUploadDocument(chk)} className="flex items-center gap-2 px-4 py-2 border border-slate-300 bg-white rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition shadow-sm">
                                                   <UploadCloud className="w-4 h-4 text-indigo-500" /> Upload File
                                               </button>
                                           )}
                                      </div>
                                 </div>
                             );
                         })}
                     </div>
                </div>
            )}

            {clarifications.filter(c => c.status === 'Pending').length > 0 && (
                 <div>
                     <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Action Required</p>
                     <div className="space-y-4">
                         {clarifications.filter(c => c.status === 'Pending').map(clr => (
                              <div key={clr.id} className="p-4 border border-amber-200 bg-amber-50 rounded-xl space-y-3">
                                  <div className="flex items-center gap-2 mb-2">
                                      <AlertCircle className="w-5 h-5 text-amber-600" />
                                      <p className="font-bold text-amber-900">Clarification Requested by HR</p>
                                  </div>
                                  <p className="text-sm text-amber-800 bg-white/60 p-3 rounded-lg">{clr.messageToCandidate}</p>
                                  <div className="pt-2">
                                      <label className="text-xs font-bold text-amber-900 mb-1 block">Your Response:</label>
                                      <textarea 
                                          className="w-full p-3 rounded-lg border border-amber-200 text-sm focus:ring-2 focus:ring-amber-500 bg-white shadow-sm"
                                          placeholder="Enter your response here..."
                                          value={crfResponses[clr.id] || ''}
                                          onChange={e => setCrfResponses({...crfResponses, [clr.id]: e.target.value})}
                                      ></textarea>
                                  </div>
                                  <button onClick={() => handleClarificationResponse(clr)} className="px-4 py-2 bg-amber-600 text-white font-bold text-sm rounded-xl shadow-sm hover:bg-amber-700 transition">Submit Response</button>
                              </div>
                         ))}
                     </div>
                 </div>
            )}

        </div>
    );
}
