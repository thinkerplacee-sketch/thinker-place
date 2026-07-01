// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api, ApplicationContext, Job, Offer, OfferClarification } from '../../../lib/db';
import { useAuth } from '../../../hooks/useAuth';
import { FileText, CheckCircle2, AlertCircle, Calendar, MapPin, Building2, Download, Send, MessageSquare, CheckCircle, XCircle } from 'lucide-react';
import { AppBackgroundShell, PremiumGlassCard } from '../../../components/AccountModuleShared';

export const CandidateOfferPage = () => {
    const { id: offerId } = useParams();
    const navigate = useNavigate();
    const [offer, setOffer] = useState<Offer | null>(null);

    const { profile } = useAuth();

    const [showAcceptModal, setShowAcceptModal] = useState(false);
    const [ackChecked, setAckChecked] = useState(false);
    
    const [showDeclineModal, setShowDeclineModal] = useState(false);
    const [declineReason, setDeclineReason] = useState('');

    const [showClarification, setShowClarification] = useState(false);
    const [clarificationText, setClarificationText] = useState('');

    useEffect(() => {
         if (offerId) {
             const o = api.getOffer(offerId);
             if (o) {
                 setOffer(o);
             }
         }
    }, [offerId]);

    const handleAcceptConfirm = () => {
        if (!offer || !ackChecked) return;
        
        api.updateOffer(offer.id, { offerStatus: 'Accepted', acceptedAt: new Date().toISOString() });
        api.createAuditLog({
             actorId: profile?.uid || 'candidate',
             actorName: profile?.name || 'Candidate', actorRole: 'Candidate',
             action: 'hired' as any,
             module: 'Offers',
             applicationId: offer.applicationId,
             jobId: offer.jobId,
             actionLabel: 'Candidate accepted the official offer.'
        });
        
        // Also update application stage
        api.updateApplicationStage(offer.applicationId, 'hired' as any);

        // Check if pre-joining checklist exists, else create one
        let checklist = api.getPreJoiningChecklistByAppId(offer.applicationId);
        if (!checklist) {
             checklist = api.createPreJoiningChecklist({
                 applicationId: offer.applicationId,
                 candidateId: offer.candidateId,
                 jobId: offer.jobId,
                 offerId: offer.id,
                 acceptedOfferVersion: offer.offerVersion,
                 checklistStatus: 'Checklist Created',
                 joiningDate: offer.proposedJoiningDate || '',
                 joiningLocation: offer.workLocation || '',
                 reportingManager: offer.reportingManager || '',
             });
             
             // Auto-populate default pre-joining items
             const defaultItems = [
                 { itemName: "Identity Proof (Aadhaar/Passport)", itemCategory: "Identity Data", required: true, allowedFormats: ["PDF", "JPEG"] },
                 { itemName: "Highest Degree Certificate", itemCategory: "Education Data", required: true, allowedFormats: ["PDF"] },
                 { itemName: "Previous Employment Relieving Letter", itemCategory: "Experience Data", required: true, allowedFormats: ["PDF"] },
                 { itemName: "Latest 3 Months Salary Slips", itemCategory: "Experience Data", required: true, allowedFormats: ["PDF"] },
                 { itemName: "Bank Account Details (Cancelled Cheque)", itemCategory: "Bank/Taxation Data", required: true, allowedFormats: ["PDF", "JPEG"] }
             ];
             for (const item of defaultItems) {
                 api.createPreJoiningChecklistItem({
                     checklistId: checklist.id,
                     itemName: item.itemName,
                     itemCategory: item.itemCategory as any,
                     required: item.required,
                     allowedFormats: item.allowedFormats,
                     status: 'Pending Submission'
                 });
             }
        }
        
        setOffer(api.getOffer(offer.id));
        setShowAcceptModal(false);
        window.dispatchEvent(new Event('db_updated'));
    };

    const handleDeclineConfirm = () => {
         if (!offer) return;
         api.updateOffer(offer.id, { offerStatus: 'Declined', declinedAt: new Date().toISOString() });
         api.createAuditLog({
             actorId: profile?.uid || 'candidate',
             actorName: profile?.name || 'Candidate', actorRole: 'Candidate',
             action: 'rejected' as any,
             module: 'Offers',
             applicationId: offer.applicationId,
             jobId: offer.jobId,
             actionLabel: `Candidate declined the official offer. Reason: ${declineReason || 'Not provided'}`
         });
         api.updateApplicationStage(offer.applicationId, 'rejected' as any);
         setOffer(api.getOffer(offer.id));
         setShowDeclineModal(false);
         window.dispatchEvent(new Event('db_updated'));
    };
    
    const handleClarificationSubmit = () => {
         if (!offer || !clarificationText.trim()) return;
         api.createOfferClarification({
             offerId: offer.id,
             applicationId: offer.applicationId,
             candidateId: offer.candidateId,
             message: clarificationText,
             status: 'Pending'
         });
         api.createAuditLog({
             actorId: profile?.uid || 'candidate',
             actorName: profile?.name || 'Candidate', actorRole: 'Candidate',
             action: 'Offer Clarification Requested',
             module: 'Offers',
             applicationId: offer.applicationId,
             jobId: offer.jobId,
             actionLabel: `Candidate requested offer clarification.`
         });
         setClarificationText('');
         setShowClarification(false);
         window.dispatchEvent(new Event('db_updated'));
         alert('Clarification request sent to HR.');
    };

    if (!offer) {
        return <AppBackgroundShell><div className="flex-1 max-w-4xl mx-auto w-full flex items-center justify-center min-h-[500px]"><PremiumGlassCard className="p-8 text-center"><p className="text-slate-500 font-medium">Offer details could not be loaded. Please try again.</p></PremiumGlassCard></div></AppBackgroundShell>;
    }
    
    if (offer.offerStatus === 'Draft' || offer.offerStatus === 'Approval Pending') {
        return <AppBackgroundShell><div className="flex-1 max-w-4xl mx-auto w-full flex items-center justify-center min-h-[500px]"><PremiumGlassCard className="p-8 text-center"><p className="text-slate-500 font-medium">No offer has been released yet.</p></PremiumGlassCard></div></AppBackgroundShell>;
    }

    if (offer.offerStatus === 'Withdrawn') {
        return <AppBackgroundShell><div className="flex-1 max-w-4xl mx-auto w-full flex items-center justify-center min-h-[500px]"><PremiumGlassCard className="p-8 text-center"><AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" /><p className="text-slate-500 font-medium">This offer is no longer active.</p></PremiumGlassCard></div></AppBackgroundShell>;
    }

    return (
        <AppBackgroundShell>
            <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 mt-4 w-full pb-24">
                <PremiumGlassCard>
                    <div className="flex justify-between items-start mb-8 border-b border-slate-100 dark:border-slate-800 pb-6">
                        <div>
                            <span className="px-3 py-1 bg-indigo-100 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 text-xs font-bold rounded-full uppercase tracking-widest inline-flex items-center gap-1.5 mb-2">OFFICIAL OFFER</span>
                            <h1 className="text-3xl font-heading font-bold text-slate-900 dark:text-white">{offer.offerTitle || 'Employment Offer'}</h1>
                            <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">{profile?.name}</p>
                        </div>
                        {offer.offerStatus === 'Accepted' && <div className="flex gap-2 items-center text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-500/10 px-4 py-2 rounded-xl border border-emerald-100 dark:border-emerald-500/20"><CheckCircle className="w-5 h-5"/> Accepted</div>}
                        {offer.offerStatus === 'Declined' && <div className="flex gap-2 items-center text-rose-600 font-bold bg-rose-50 dark:bg-rose-500/10 px-4 py-2 rounded-xl border border-rose-100 dark:border-rose-500/20"><XCircle className="w-5 h-5"/> Declined</div>}
                        {offer.offerStatus === 'Expired' && <div className="flex gap-2 items-center text-slate-600 font-bold bg-slate-100 dark:bg-slate-800 px-4 py-2 rounded-xl"><AlertCircle className="w-5 h-5"/> Expired</div>}
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                        <div>
                            <h3 className="text-sm font-bold text-slate-500 uppercase mb-4">Offer Details</h3>
                            <div className="space-y-4">
                                <div className="flex gap-3">
                                    <Building2 className="w-5 h-5 text-indigo-500 shrink-0" />
                                    <div><p className="text-sm text-slate-500">Role</p><p className="font-bold text-slate-900 dark:text-white">{offer.jobTitle}</p></div>
                                </div>
                                <div className="flex gap-3">
                                    <MapPin className="w-5 h-5 text-indigo-500 shrink-0" />
                                    <div><p className="text-sm text-slate-500">Location</p><p className="font-bold text-slate-900 dark:text-white">{offer.workLocation}</p></div>
                                </div>
                                <div className="flex gap-3">
                                    <Calendar className="w-5 h-5 text-indigo-500 shrink-0" />
                                    <div><p className="text-sm text-slate-500">Joining Date</p><p className="font-bold text-slate-900 dark:text-white">{offer.proposedJoiningDate || 'TBD'}</p></div>
                                </div>
                            </div>
                            <div className="mt-8">
                                <h3 className="text-sm font-bold text-slate-500 uppercase mb-4">HR Contact</h3>
                                <p className="text-sm font-medium text-slate-900 dark:text-gray-200">Name: HR Team</p>
                                <p className="text-sm text-slate-500">Email: hr-team@thinkerplace.com</p>
                            </div>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-slate-100 dark:border-slate-700">
                             <h3 className="text-sm font-bold text-slate-500 uppercase mb-4">Compensation Summary</h3>
                             <div className="flex justify-between font-bold text-slate-900 dark:text-white mb-2"><span>Proposed CTC</span><span>₹{offer.proposedCTC?.toLocaleString() || '0'}</span></div>
                             <div className="flex justify-between text-slate-600 dark:text-slate-400 text-sm mb-2"><span>Fixed Component</span><span>₹{offer.fixedComponent?.toLocaleString() || '0'}</span></div>
                             <div className="flex justify-between text-slate-600 dark:text-slate-400 text-sm mb-4"><span>Variable Component</span><span>₹{offer.variableComponent?.toLocaleString() || '0'}</span></div>
                             <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-700">
                                 <p className="text-sm text-slate-600 dark:text-slate-400 mb-1 font-bold">Offer Validity</p>
                                 <p className="text-xs text-slate-500">{offer.offerValidityDate || 'N/A'}</p>
                             </div>
                        </div>
                    </div>

                    {(offer.offerStatus === 'Released' || offer.offerStatus === 'Viewed by Candidate' || offer.offerStatus === 'Clarification Requested') && (
                        <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800 flex flex-col items-center justify-between gap-4">
                            <p className="text-sm text-slate-500 dark:text-slate-400 w-full text-left">Please review the full details and provide your decision.</p>
                            <div className="flex flex-wrap gap-3 w-full justify-end">
                                <button onClick={() => { alert('Downloading official offer letter PDF...'); }} className="px-6 py-3 bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 font-bold rounded-xl transition flex items-center gap-2"><Download className="w-4 h-4"/> Download Offer Letter</button>
                                <button onClick={() => setShowClarification(true)} className="px-6 py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold rounded-xl transition">Request Clarification</button>
                                <button onClick={() => setShowDeclineModal(true)} className="px-6 py-3 bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 text-rose-700 dark:text-rose-400 font-bold rounded-xl transition border border-rose-200 dark:border-rose-500/30">Decline Offer</button>
                                <button onClick={() => setShowAcceptModal(true)} className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition flex gap-2"><CheckCircle2 className="w-5 h-5"/> Accept Offer</button>
                            </div>
                        </div>
                    )}
                    
                    {offer.offerStatus === 'Accepted' && (
                        <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800">
                            <h3 className="font-bold text-slate-900 dark:text-white mb-2">Offer accepted successfully. Your pre-joining steps are now available.</h3>
                            <button onClick={() => navigate(`/candidate/pre-joining/${offer.applicationId}`)} className="mt-4 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition">Go to Pre-Joining</button>
                        </div>
                    )}
                    {offer.offerStatus === 'Declined' && (
                        <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800">
                            <p className="text-slate-600 dark:text-slate-400">Your response has been submitted. You have declined this offer.</p>
                        </div>
                    )}
                    {offer.offerStatus === 'Expired' && (
                        <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800">
                            <p className="text-slate-600 dark:text-slate-400">This offer has expired. Please contact HR.</p>
                        </div>
                    )}
                </PremiumGlassCard>
            </div>

            {/* Accept Modal */}
            {showAcceptModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                    <PremiumGlassCard className="w-full max-w-md p-6">
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Accept Offer</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">You are about to accept the offer for <strong>{offer.jobTitle}</strong>. This action will initiate your pre-joining process.</p>
                        
                        <label className="flex items-start gap-3 mb-8 cursor-pointer">
                            <input 
                                type="checkbox" 
                                checked={ackChecked}
                                onChange={(e) => setAckChecked(e.target.checked)}
                                className="mt-1 w-4 h-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500" 
                            />
                            <span className="text-sm text-slate-700 dark:text-slate-300">I have read the offer details and accept this offer.</span>
                        </label>

                        <div className="flex justify-end gap-3">
                            <button onClick={() => setShowAcceptModal(false)} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold rounded-lg transition">Cancel</button>
                            <button disabled={!ackChecked} onClick={handleAcceptConfirm} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-lg transition">Confirm Acceptance</button>
                        </div>
                    </PremiumGlassCard>
                </div>
            )}
            
            {/* Decline Modal */}
            {showDeclineModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                    <PremiumGlassCard className="w-full max-w-md p-6">
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Decline Offer</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">We are sorry to see you go. Please let us know why you are declining the offer (optional).</p>
                        
                        <textarea 
                            value={declineReason}
                            onChange={(e) => setDeclineReason(e.target.value)}
                            placeholder="Reason for declining..."
                            className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white mb-6 resize-none"
                            rows={3}
                        />

                        <div className="flex justify-end gap-3">
                            <button onClick={() => setShowDeclineModal(false)} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold rounded-lg transition">Cancel</button>
                            <button onClick={handleDeclineConfirm} className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg transition">Decline Offer</button>
                        </div>
                    </PremiumGlassCard>
                </div>
            )}

            {/* Clarification Modal */}
            {showClarification && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                    <PremiumGlassCard className="w-full max-w-md p-6">
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-4">Request Clarification</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Ask HR any questions you have regarding this offer.</p>
                        
                        <textarea 
                            value={clarificationText}
                            onChange={(e) => setClarificationText(e.target.value)}
                            placeholder="Your question..."
                            className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white mb-6 resize-none"
                            rows={4}
                        />

                        <div className="flex justify-end gap-3">
                            <button onClick={() => setShowClarification(false)} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-bold rounded-lg transition">Cancel</button>
                            <button onClick={handleClarificationSubmit} disabled={!clarificationText.trim()} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold rounded-lg transition flex items-center gap-2"><Send className="w-4 h-4"/> Send to HR</button>
                        </div>
                    </PremiumGlassCard>
                </div>
            )}

        </AppBackgroundShell>
    );
};

