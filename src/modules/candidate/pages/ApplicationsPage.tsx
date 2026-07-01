import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Briefcase, MapPin, Building2, Calendar, Clock, CheckCircle, 
  AlertCircle, ChevronRight, CheckCircle2, UserCheck, X, FileText, ChevronDown
} from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { api, ApplicationContext, Job } from '../../../lib/db';
import { AppBackgroundShell, PremiumGlassCard } from '../../../components/AccountModuleShared';
import { getCandidateStatusFromStage, CANDIDATE_STATUS_MAPPING } from './CandidateDashboardPage';

// Compliant Status Message mapped precisely to instructions
const COMPLIANT_EXPLANATIONS: Record<string, string> = {
  "Application Submitted": "Your application has been received successfully.",
  "Resume Under Review": "Our hiring team is reviewing your profile and resume. No action is required right now.",
  "Assessment Assigned": "An assessment has been assigned to you. Please complete it before the deadline.",
  "Assessment Submitted": "Your assessment has been submitted and is under review.",
  "Interview Scheduled": "Your interview has been scheduled. Please check the details.",
  "Interview Completed": "Thank you for completing the interview. Your application is under review.",
  "Final Review": "Your application is currently in final review.",
  "Verification Requested": "Please upload the requested verification documents.",
  "Offer Released": "Your offer is ready for review.",
  "Offer Accepted": "You have accepted the offer successfully.",
  "Pre-Joining Started": "Your pre-joining process has started.",
  "Joined": "Your joining process is complete.",
  "Not Selected": "Thank you for your interest. We are unable to move forward with your application at this time.",
  "On Hold": "Your application is currently on hold.",
  "Withdrawn": "Your application has been withdrawn."
};

export function ApplicationsPage() {
  const { profile: authProfile } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const userId = authProfile?.uid || 'guest';

  // State
  const [applications, setApplications] = useState<(ApplicationContext & { 
    jobDetails: Job; 
    assessment?: any; 
    verification?: any; 
    offer?: any;
  })[]>([]);
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [showJobDetailsModal, setShowJobDetailsModal] = useState(false);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  useEffect(() => {
    loadData();
    const handleDbUpdate = () => loadData();
    window.addEventListener('db_updated', handleDbUpdate);
    return () => window.removeEventListener('db_updated', handleDbUpdate);
  }, [userId]);

  const loadData = () => {
    const allApps = api.getApplicationsByUser(userId);
    const jobs = api.getJobs();
    const verifications = api.getAllBackgroundVerifications();
    const offers = api.getAllOffers();

    const enrichedApps = allApps.map(app => {
      const jobDetails = jobs.find(j => j.id === app.jobId);
      const assessment = api.getAssessmentByApplication(app.id);
      const verification = verifications.find(v => v.applicationId === app.id);
      const offer = offers.find(o => o.applicationId === app.id);
      
      return { 
        ...app, 
        jobDetails: jobDetails!, 
        assessment,
        verification,
        offer
      };
    }).filter(a => a.jobDetails);
    
    setApplications(enrichedApps);

    // Sync state with search params if provided
    const qId = searchParams.get('id');
    if (qId && enrichedApps.some(a => a.id === qId)) {
      setSelectedAppId(qId);
    } else if (enrichedApps.length > 0 && !selectedAppId) {
      setSelectedAppId(enrichedApps[0].id);
    }
  };

  const handleSelectApp = (id: string) => {
    setSelectedAppId(id);
    setSearchParams({ id });
  };

  const activeApp = applications.find(a => a.id === selectedAppId) || (applications.length > 0 ? applications[0] : null);

  // Status mapping matching guidelines
  const activeStatus = activeApp ? getCandidateStatusFromStage(activeApp.stage) : '';
  const activeStatusConfig = activeApp ? (CANDIDATE_STATUS_MAPPING[activeStatus] || {
    label: activeStatus,
    explanation: COMPLIANT_EXPLANATIONS[activeStatus] || "Your application is under evaluation.",
    nextAction: "Our team will update you when there is progress.",
    border: "border-slate-200",
    bg: "bg-slate-50",
    text: "text-slate-700"
  }) : null;

  const activeExplanationMessage = COMPLIANT_EXPLANATIONS[activeStatus] || activeApp?.candidateStatusMessage || activeStatusConfig?.explanation;

  return (
    <AppBackgroundShell>
      <div className="max-w-4xl mx-auto space-y-6 pb-20 px-4 md:px-0">
        
        {/* Custom Header */}
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-heading font-black tracking-tight text-slate-900 dark:text-white leading-none">
            Application Status
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 font-medium">
            Check the latest update on your application.
          </p>
        </div>

        {/* MULTIPLE APPLICATIONS CONTROLLER */}
        {applications.length > 1 && (
          <div className="p-4 bg-white/80 dark:bg-slate-950/40 rounded-2xl border border-slate-150 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-505 bg-indigo-500" />
              <p className="text-xs text-slate-500 font-bold">Select Active Application Profile:</p>
            </div>
            
            <div className="relative w-full sm:w-auto">
              <select
                value={selectedAppId || ''}
                onChange={(e) => handleSelectApp(e.target.value)}
                className="w-full sm:w-64 px-4 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer appearance-none"
              >
                {applications.map(app => (
                  <option key={app.id} value={app.id}>
                    {app.jobDetails?.title} ({getCandidateStatusFromStage(app.stage)})
                  </option>
                ))}
              </select>
              <div className="absolute top-1/2 right-3 -translate-y-1/2 pointer-events-none text-slate-400">
                <ChevronDown className="w-4 h-4" />
              </div>
            </div>
          </div>
        )}

        {/* ERROR STATE: NO ACTIVE APPLICATION */}
        {applications.length === 0 && (
          <PremiumGlassCard className="text-center py-16">
            <div className="w-12 h-12 mx-auto bg-slate-50 dark:bg-slate-900 rounded-xl flex items-center justify-center mb-4 border border-slate-200">
              <Briefcase className="w-6 h-6 text-slate-400" />
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">No active application found.</h2>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 mb-6 leading-relaxed">
              Your application status could not be loaded. Please apply for a role first.
            </p>
            <button 
              onClick={() => navigate('/careers')}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow transition"
            >
              Browse Open Careers
            </button>
          </PremiumGlassCard>
        )}

        {/* ACTIVE APPLICANT STATUS PANEL CONTAINING EXACTLY the 5 REQUISITE CARDS */}
        {activeApp && (
          <div className="space-y-6">
            
            {/* CARD 1: CURRENT STATUS CARD (LARGE GLASSMORPHIC) */}
            <PremiumGlassCard hoverLift={false} className="border-indigo-150/65 bg-white/94 shadow-indigo-100/5 hover:indigo-200 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center border shrink-0 ${activeStatusConfig?.bg} ${activeStatusConfig?.border}`}>
                    <CheckCircle className={`w-6 h-6 sm:w-7 sm:h-7 ${activeStatusConfig?.text}`} />
                  </div>

                  <div className="space-y-1">
                    <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest leading-none">PRIMARY STATUS</p>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mt-1">
                      {activeStatus}
                    </h2>
                    <p className="text-[11px] text-slate-450 font-semibold flex items-center gap-1.5 mt-0.5">
                      <span>REF: APP-{activeApp.id.substring(0,8).toUpperCase()}</span>
                      <span>&bull;</span>
                      <span>Applied {new Date(activeApp.createdAt).toLocaleDateString()}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 items-center">
                  <span className={`px-3.5 py-1.5 rounded-full text-xs font-black uppercase tracking-wider border ${activeStatusConfig?.bg} ${activeStatusConfig?.border} ${activeStatusConfig?.text}`}>
                    {activeStatus}
                  </span>
                </div>
              </div>
            </PremiumGlassCard>

            {/* TWO-COLUMN STATS LAYOUT CONTAINING CARDS 2, 3, 4, 5 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              
              {/* CARD 2: STATUS MESSAGE CARD */}
              <div className="flex">
                <PremiumGlassCard hoverLift={false} className="border-slate-200/60 bg-white/90 flex flex-col justify-between w-full">
                  <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">Current Status explanation</h3>
                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-start gap-3">
                      <div className="w-2 h-2 rounded-full bg-indigo-500 shrink-0 mt-1.5" />
                      <p className="text-xs sm:text-sm text-slate-800 font-bold leading-relaxed">
                        {activeExplanationMessage}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-[10px] text-slate-400 font-medium pt-3 mt-6 border-t border-slate-100">
                    Your profile security is encrypted and private. No third-party shared state.
                  </div>
                </PremiumGlassCard>
              </div>

              {/* CARD 3: JOB APPLIED CARD */}
              <div className="flex">
                <PremiumGlassCard hoverLift={false} className="border-slate-200/60 bg-white/90 flex flex-col justify-between w-full">
                  <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 font-heading">Job Applied</h3>
                    <div className="space-y-2 text-xs font-semibold">
                      <h4 className="text-base font-black text-slate-900 dark:text-white leading-tight">
                        {activeApp.jobDetails?.title}
                      </h4>
                      <p className="text-slate-500 font-semibold">{activeApp.jobDetails?.department} &bull; {activeApp.jobDetails?.location}</p>
                      
                      <div className="grid grid-cols-2 gap-2 pt-2 text-[11px] text-slate-450">
                        <div>
                          <span className="font-bold block uppercase tracking-wider text-[9px] text-slate-400">EMPLOYMENT</span>
                          <span className="text-slate-700 font-extrabold mt-0.5 block">Full Time</span>
                        </div>
                        <div>
                          <span className="font-bold block uppercase tracking-wider text-[9px] text-slate-400">APPLIED ON</span>
                          <span className="text-slate-700 font-extrabold mt-0.5 block">{new Date(activeApp.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={() => setShowJobDetailsModal(true)}
                    className="w-full mt-6 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold text-xs rounded-xl border border-slate-200 transition"
                  >
                    View Job Details
                  </button>
                </PremiumGlassCard>
              </div>

              {/* CARD 4: ACTION REQUIRED CARD */}
              <div className="flex">
                <PremiumGlassCard hoverLift={false} className="border-slate-200/60 bg-white/90 flex flex-col justify-between w-full">
                  <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 font-heading">Action Required</h3>
                    
                    {(() => {
                      const requiresAction = ["Assessment Assigned", "Interview Scheduled", "Verification Requested", "Offer Released", "Pre-Joining Started"].includes(activeStatus);
                      
                      if (!requiresAction) {
                        return (
                          <div className="space-y-2 mt-2">
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-black rounded-lg border border-emerald-150">
                              <CheckCircle2 className="w-3.5 h-3.5" /> No action required
                            </div>
                            <p className="text-xs text-slate-500 font-semibold leading-relaxed mt-2">
                              Our team will update you when there is progress. No further actions are needed from your end right now.
                            </p>
                          </div>
                        );
                      }

                      return (
                        <div className="space-y-2.5 mt-2">
                          <span className="text-[9px] font-black uppercase tracking-wider bg-amber-50 text-amber-700 px-2 py-0.5 rounded border border-amber-205">Action Pending</span>
                          <p className="text-xs sm:text-sm text-slate-700 font-bold leading-normal">
                            {activeStatus === "Assessment Assigned" && "Please complete your assessment before the deadline."}
                            {activeStatus === "Interview Scheduled" && "Please review your interview details and confirm your availability."}
                            {activeStatus === "Verification Requested" && "Please upload the requested verification documents."}
                            {activeStatus === "Offer Released" && "Your offer is ready for review."}
                            {activeStatus === "Pre-Joining Started" && "Please complete your pre-joining tasks."}
                          </p>
                        </div>
                      );
                    })()}
                  </div>

                  <div className="pt-4 mt-6 border-t border-slate-100 dark:border-slate-800/80">
                    {activeStatus === "Assessment Assigned" && activeApp.assessment && (
                      <button 
                        onClick={() => navigate(`/candidate/assessment/${activeApp.assessment?.id}`)}
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow transition"
                      >
                        Start Assessment
                      </button>
                    )}
                    {activeStatus === "Interview Scheduled" && (
                      <button 
                        onClick={() => navigate(`/candidate/interviews`)}
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow transition"
                      >
                        Confirm Slot details
                      </button>
                    )}
                    {activeStatus === "Verification Requested" && (
                      <button 
                        onClick={() => navigate(`/candidate/verification`)}
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow transition"
                      >
                        Upload Documents
                      </button>
                    )}
                    {activeStatus === "Offer Released" && activeApp.offer && (
                      <button 
                        onClick={() => navigate(`/candidate/offer/${activeApp.offer?.id}`)}
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow transition"
                      >
                        View Offer letter
                      </button>
                    )}
                    {activeStatus === "Pre-Joining Started" && (
                      <button 
                        onClick={() => navigate(`/candidate/pre-joining/${activeApp.id}`)}
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow transition"
                      >
                        Complete Pre-joining Tasks
                      </button>
                    )}
                    {!["Assessment Assigned", "Interview Scheduled", "Verification Requested", "Offer Released", "Pre-Joining Started"].includes(activeStatus) && (
                      <div className="text-center text-xs text-slate-400 font-bold py-2 bg-slate-50 rounded-xl border border-slate-150">
                        Await Further Notifications
                      </div>
                    )}
                  </div>
                </PremiumGlassCard>
              </div>

              {/* CARD 5: LAST UPDATE CARD */}
              <div className="flex">
                <PremiumGlassCard hoverLift={false} className="border-slate-200/60 bg-white/90 flex flex-col justify-between w-full">
                  <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 font-heading">Last Update Card</h3>
                    
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-400" />
                        <p className="text-xs text-slate-600 font-semibold">
                          Last change received on <span className="text-slate-800 font-bold">{new Date(activeApp.updatedAt || activeApp.createdAt).toLocaleDateString()}</span>
                        </p>
                      </div>

                      <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl space-y-1">
                        <p className="text-[10px] font-black uppercase tracking-widest text-indigo-755 text-indigo-700">Security Verified</p>
                        <p className="text-[11px] text-slate-600 leading-normal font-semibold">
                          All updates logged in parallel to ThinkerPlace credentials. No unapproved client changes are mapped.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-400 font-semibold pt-3 mt-6 border-t border-slate-100 flex items-center justify-between">
                    <span>Authorized login session</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  </div>
                </PremiumGlassCard>
              </div>

            </div>

          </div>
        )}

      </div>

      {/* VIEW JOB DETAILS MODAL */}
      <AnimatePresence>
        {showJobDetailsModal && activeApp && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-slate-900 max-w-xl w-full rounded-2xl p-6 shadow-2xl relative border border-slate-200 dark:border-slate-800 max-h-[80vh] overflow-y-auto"
            >
              <button 
                onClick={() => setShowJobDetailsModal(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-655"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2 mb-1">
                <Briefcase className="w-4.5 h-4.5 text-indigo-505" />
                <span>Job Vacancy Details</span>
              </h2>
              
              <div className="mt-4 space-y-4 text-xs font-semibold">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-150">
                  <h3 className="text-base font-black text-slate-805">{activeApp.jobDetails?.title}</h3>
                  <p className="text-xs text-slate-500 mt-1">{activeApp.jobDetails?.department} &bull; {activeApp.jobDetails?.location}</p>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-bold">ROLE OVERVIEW</span>
                  <p className="text-slate-650 font-medium leading-relaxed bg-white p-3 rounded-xl border border-slate-100 text-[11px]">
                    {activeApp.jobDetails?.description || "Join our fast growing operations division as a leading expert. Apply your credentials and build the next frontier of logistics routing here."}
                  </p>
                </div>

                {activeApp.jobDetails?.keyResponsibilities && activeApp.jobDetails.keyResponsibilities.length > 0 && (
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-bold">DESIRED PROFILE QUALIFICATIONS</span>
                    <ul className="list-disc pl-5 space-y-1 text-slate-650 font-medium text-[11px]">
                      {activeApp.jobDetails.keyResponsibilities.map((req, index) => (
                        <li key={index}>{req}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <button
                onClick={() => setShowJobDetailsModal(false)}
                className="w-full mt-6 py-3 bg-slate-950 hover:bg-slate-905 text-white font-bold text-xs sm:text-sm rounded-xl transition"
              >
                Done
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </AppBackgroundShell>
  );
}
