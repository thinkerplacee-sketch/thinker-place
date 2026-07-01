import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { 
  Briefcase, Building2, MapPin, Calendar, Clock, CheckCircle2, ChevronRight, 
  AlertCircle, FileText, CheckCircle, User, HelpCircle, X, MessageSquare, 
  Send, FileUp, Sparkles, ShieldCheck, Mail, Info, UserCheck, ArrowRight,
  UserCheck2, FileCheck2, CalendarClock, Phone, Inbox, AlertTriangle
} from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { 
  api, ApplicationContext, Job, SeniorAssessment 
} from '../../../lib/db';
import { AppBackgroundShell, PremiumGlassCard } from '../../../components/AccountModuleShared';

// Map internal stages to candidate friendly statuses strictly as specified
const MAP_INTERNAL_TO_CANDIDATE: Record<string, string> = {
  'Applied': 'Application Submitted',
  'Application Submitted': 'Application Submitted',
  'Resume Review Pending': 'Application Submitted',
  'Resume Review': 'Resume Under Review',
  'Screening': 'Resume Under Review',
  'AI Validation Pending': 'Resume Under Review',
  'HR Screening': 'Resume Under Review',
  'Resume Under Review': 'Resume Under Review',
  'Resume Review Completed': 'Resume Under Review',
  'Approved': 'Resume Under Review',
  'Assessment Pending': 'Assessment Assigned',
  'Assessment Assigned': 'Assessment Assigned',
  'Assessment Submitted': 'Assessment Submitted',
  'Assessment Completed': 'Assessment Submitted',
  'Assessment Evaluation': 'Assessment Submitted',
  'Interview Pending': 'Interview Scheduled',
  'Interview Scheduled': 'Interview Scheduled',
  'Ready for Interview': 'Interview Scheduled',
  'AI Interview Ready': 'Interview Scheduled',
  'AI Interview Completed': 'Interview Completed',
  'Human Interview Completed': 'Interview Completed',
  'Interview Completed': 'Interview Completed',
  'Interview Feedback Pending': 'Interview Completed',
  'Background Verification Pending': 'Verification Requested',
  'Verification Documents Requested': 'Verification Requested',
  'Background Verification Submitted': 'Verification Requested',
  'Verification Submitted': 'Verification Requested',
  'Verification Review': 'Verification Requested',
  'Final Review': 'Final Review',
  'Shortlisted': 'Final Review',
  'Ready for Offer Generation': 'Final Review',
  'HR Review Pending': 'Final Review',
  'HR Decision': 'Final Review',
  'Management Decision': 'Final Review',
  'Decision Pending': 'Final Review',
  'Offer Released': 'Offer Released',
  'Compensation Approval Pending': 'Offer Released',
  'Compensation Approved': 'Offer Released',
  'Offer Pending': 'Offer Released',
  'Accepted': 'Offer Accepted',
  'Offer Accepted': 'Offer Accepted',
  'Pre-Joining Pending': 'Pre-Joining Started',
  'Pre-Joining Started': 'Pre-Joining Started',
  'Pre-Joining': 'Pre-Joining Started',
  'Joined': 'Joined',
  'Rejected': 'Not Selected',
  'Verification Failed': 'Not Selected',
  'On Hold': 'On Hold',
  'On hold': 'On Hold',
  'Talent Pool': 'On Hold',
  'Withdrawn': 'Withdrawn',
  'Did Not Join': 'Withdrawn',
  'Offer Declined / HR Review Required': 'Withdrawn'
};

export function getCandidateStatusFromStage(stage: string): string {
  if (!stage) return 'Application Submitted';
  return MAP_INTERNAL_TO_CANDIDATE[stage] || 'Resume Under Review';
}

// Strictly configured candidate-facing status configurations with aesthetic branding
export const CANDIDATE_STATUS_MAPPING: Record<string, { label: string; explanation: string; nextAction: string; border: string; bg: string; text: string }> = {
  "Application Submitted": {
    label: "Application Submitted",
    explanation: "Your application has been received successfully.",
    nextAction: "No action is required from your side right now.",
    border: "border-blue-200 dark:border-blue-900/40",
    bg: "bg-blue-50/50 dark:bg-blue-950/20",
    text: "text-blue-700 dark:text-blue-400"
  },
  "Resume Under Review": {
    label: "Resume Under Review",
    explanation: "Our hiring team is reviewing your profile and resume. No action is required right now.",
    nextAction: "Our team will update you when there is progress.",
    border: "border-purple-200 dark:border-purple-900/40",
    bg: "bg-purple-50/50 dark:bg-purple-950/20",
    text: "text-purple-700 dark:text-purple-400"
  },
  "Assessment Assigned": {
    label: "Assessment Assigned",
    explanation: "An assessment has been assigned to you. Please complete it before the deadline.",
    nextAction: "Please complete your assessment before the deadline.",
    border: "border-orange-200 dark:border-orange-900/40",
    bg: "bg-orange-50/50 dark:bg-orange-950/20",
    text: "text-orange-700 dark:text-orange-400"
  },
  "Assessment Submitted": {
    label: "Assessment Submitted",
    explanation: "Your assessment has been submitted and is currently under review.",
    nextAction: "Our team will update you once the evaluation is complete.",
    border: "border-blue-200 dark:border-blue-900/40",
    bg: "bg-blue-50/50 dark:bg-blue-950/20",
    text: "text-blue-700 dark:text-blue-400"
  },
  "Interview Scheduled": {
    label: "Interview Scheduled",
    explanation: "Your interview has been scheduled. Please check the details.",
    nextAction: "Please review your interview details and confirm your availability.",
    border: "border-indigo-200 dark:border-indigo-900/40",
    bg: "bg-indigo-50/50 dark:bg-indigo-950/20",
    text: "text-indigo-700 dark:text-indigo-400"
  },
  "Interview Completed": {
    label: "Interview Completed",
    explanation: "Thank you for completing the interview. Your application is under review.",
    nextAction: "No action is required from your side right now.",
    border: "border-emerald-200 dark:border-emerald-900/40",
    bg: "bg-emerald-50/30 dark:bg-emerald-950/20",
    text: "text-emerald-700 dark:text-emerald-400"
  },
  "Final Review": {
    label: "Final Review",
    explanation: "Your application is currently in final review.",
    nextAction: "No action is required from your side right now.",
    border: "border-violet-200 dark:border-violet-900/40",
    bg: "bg-violet-50/55 dark:bg-violet-950/20",
    text: "text-violet-700 dark:text-violet-400"
  },
  "Verification Requested": {
    label: "Verification Requested",
    explanation: "Please upload the requested verification documents.",
    nextAction: "Please upload the requested verification documents.",
    border: "border-amber-200 dark:border-amber-900/40",
    bg: "bg-amber-50/50 dark:bg-amber-950/20",
    text: "text-amber-700 dark:text-amber-400"
  },
  "Offer Released": {
    label: "Offer Released",
    explanation: "Your offer is ready for review.",
    nextAction: "Your offer is ready for review.",
    border: "border-emerald-250 dark:border-emerald-900/40",
    bg: "bg-emerald-50/50 dark:bg-emerald-950/20",
    text: "text-emerald-800 dark:text-emerald-400"
  },
  "Offer Accepted": {
    label: "Offer Accepted",
    explanation: "You have accepted the offer successfully.",
    nextAction: "No action required.",
    border: "border-emerald-200 dark:border-emerald-900/40",
    bg: "bg-emerald-50/30 dark:bg-emerald-950/10",
    text: "text-green-700 dark:text-green-400"
  },
  "Pre-Joining Started": {
    label: "Pre-Joining Started",
    explanation: "Your pre-joining process has started.",
    nextAction: "Please complete your pre-joining tasks.",
    border: "border-cyan-200 dark:border-cyan-900/40",
    bg: "bg-cyan-50/50 dark:bg-cyan-950/20",
    text: "text-cyan-700 dark:text-cyan-400"
  },
  "Joined": {
    label: "Joined",
    explanation: "Your joining process is complete.",
    nextAction: "No action required.",
    border: "border-emerald-200 dark:border-emerald-900/40",
    bg: "bg-emerald-50/30 dark:bg-emerald-950/10",
    text: "text-green-700 dark:text-green-400"
  },
  "Not Selected": {
    label: "Not Selected",
    explanation: "Thank you for your interest. We are unable to move forward with your application at this time.",
    nextAction: "No action required.",
    border: "border-rose-200 dark:border-rose-950/60",
    bg: "bg-rose-50/50 dark:bg-rose-950/20",
    text: "text-rose-700 dark:text-rose-400"
  },
  "On Hold": {
    label: "On Hold",
    explanation: "Your application is currently on hold.",
    nextAction: "Our team will update you when there is progress.",
    border: "border-slate-300 dark:border-slate-800",
    bg: "bg-slate-100 dark:bg-slate-900/40",
    text: "text-slate-700 dark:text-slate-300"
  },
  "Withdrawn": {
    label: "Withdrawn",
    explanation: "Your application has been withdrawn.",
    nextAction: "No action required.",
    border: "border-slate-200 dark:border-slate-900/50",
    bg: "bg-slate-50 dark:bg-slate-900/20",
    text: "text-slate-500 dark:text-slate-400"
  }
};

export function CandidateDashboardPage() {
  const { profile: authProfile } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const userId = authProfile?.uid || 'guest';

  // State Declarations
  const [applications, setApplications] = useState<(ApplicationContext & { 
    jobDetails: Job; 
    assessment?: SeniorAssessment; 
    verification?: any; 
    offer?: any;
    resumesList?: any[];
  })[]>([]);
  const [interviews, setInterviews] = useState<any[]>([]);
  const [candidateProfile, setCandidateProfile] = useState<any | null>(null);
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  
  // Custom Interaction UI helpers
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [hrSubject, setHrSubject] = useState('');
  const [hrMessage, setHrMessage] = useState('');
  const [isSendingMsg, setIsSendingMsg] = useState(false);

  // Load backend elements and synchronize
  useEffect(() => {
    loadData();
    const handleDbUpdate = () => loadData();
    window.addEventListener('db_updated', handleDbUpdate);
    return () => window.removeEventListener('db_updated', handleDbUpdate);
  }, [userId]);

  // Guidelines Success parameters mapped to URL search flags
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('profile_updated') === 'true') {
      setSuccessToast('Profile updated successfully.');
    } else if (params.get('resume_uploaded') === 'true') {
      setSuccessToast('Resume uploaded successfully.');
    } else if (params.get('assessment_submitted') === 'true') {
      setSuccessToast('Assessment submitted successfully.');
    } else if (params.get('interview_confirmed') === 'true') {
      setSuccessToast('Interview confirmed successfully.');
    } else if (params.get('doc_uploaded') === 'true') {
      setSuccessToast('Documents uploaded successfully.');
    } else if (params.get('offer_accepted') === 'true') {
      setSuccessToast('Offer accepted successfully.');
    } else if (params.get('message_sent') === 'true') {
      setSuccessToast('Message sent successfully.');
    }
    
    // Clear tokens silently after logging
    if (window.location.search) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const loadData = () => {
    const allApps = api.getApplicationsByUser(userId);
    const jobs = api.getJobs();
    const verifications = api.getAllBackgroundVerifications();
    const offers = api.getAllOffers();
    const resumes = api.getResumesByUser(userId);
    const profileObj = api.getCandidateProfile(userId);
    
    setCandidateProfile(profileObj);

    // Enrich Applications with precise related data links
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
        offer,
        resumesList: resumes 
      };
    }).filter(a => a.jobDetails);
    
    setApplications(enrichedApps);

    // Parse focus parameters
    const paramAppId = searchParams.get('appId');
    if (paramAppId && enrichedApps.some(a => a.id === paramAppId)) {
      setSelectedAppId(paramAppId);
    } else if (enrichedApps.length === 1) {
      setSelectedAppId(enrichedApps[0].id);
    } else if (enrichedApps.length > 1) {
      // Allow multi selection list view
      setSelectedAppId(null);
    }

    // Capture standard candidate schedule slots
    const allInts = api.getInterviewsByCandidate(userId);
    setInterviews(allInts.map(i => ({ 
      ...i, 
      jobDetails: jobs.find(j => j.id === i.jobId) 
    })).filter(i => i.jobDetails));
  };

  const handleConfirmInterview = (intvId: string) => {
    api.updateInterview(intvId, { status: 'Confirmed' });
    api.createAuditLog({
      actorId: userId,
      actorName: authProfile?.name || 'Candidate',
      actorRole: 'Candidate',
      action: 'Interview confirmed successfully.',
      recordType: 'interview',
      recordId: intvId,
      applicationId: activeApp?.id || 'none'
    });
    setSuccessToast('Interview confirmed successfully.');
    window.dispatchEvent(new Event('db_updated'));
  };

  const handleSendHRMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hrSubject || !hrMessage) return;
    setIsSendingMsg(true);

    api.createNotification({
      recipientId: 'admin_user',
      recipientRole: 'admin',
      eventType: 'Candidate Message',
      title: `Message from ${authProfile?.name || 'Candidate'}: ${hrSubject}`,
      message: hrMessage,
      actionLink: `/admin/communications`,
      readStatus: false
    });

    setTimeout(() => {
      setIsSendingMsg(false);
      setIsContactModalOpen(false);
      setHrSubject('');
      setHrMessage('');
      setSuccessToast('Message sent successfully.');
      window.dispatchEvent(new Event('db_updated'));
    }, 1000);
  };

  // Helper values
  const activeApp = applications.find(a => a.id === selectedAppId) || (applications.length === 1 ? applications[0] : null);

  const calculateProfileProgress = () => {
    if (!candidateProfile) return 0;
    let filledCount = 0;
    const totalFields = 7;
    if (candidateProfile.fullName) filledCount++;
    if (candidateProfile.email) filledCount++;
    if (candidateProfile.phone) filledCount++;
    if (candidateProfile.city) filledCount++;
    if (candidateProfile.skills && candidateProfile.skills.length > 0) filledCount++;
    if (candidateProfile.linkedinUrl) filledCount++;
    
    const resumes = activeApp?.resumesList || api.getResumesByUser(userId);
    if (resumes.length > 0) filledCount++;
    
    return Math.round((filledCount / totalFields) * 100);
  };

  const getMissingFields = () => {
    const missing = [];
    if (!candidateProfile?.phone) missing.push('Contact Phone');
    if (!candidateProfile?.city) missing.push('Location/City');
    if (!candidateProfile?.skills || candidateProfile.skills.length === 0) missing.push('Skills');
    if (!candidateProfile?.linkedinUrl) missing.push('LinkedIn Profile URL');
    
    const resumes = activeApp?.resumesList || api.getResumesByUser(userId);
    if (resumes.length === 0) missing.push('Resume Attachment');
    return missing;
  };

  // Status mapping matching guidelines
  const currentStatusString = activeApp ? getCandidateStatusFromStage(activeApp.stage) : '';
  const statusConfig = activeApp ? (CANDIDATE_STATUS_MAPPING[currentStatusString] || {
    label: currentStatusString,
    explanation: "Our hiring team is reviewing your profile and resume. No action is required from your side right now.",
    nextAction: "Our team will update you when there is progress.",
    border: "border-slate-200",
    bg: "bg-slate-50/50",
    text: "text-slate-700"
  }) : null;

  // Render list of clean logged messages
  const userNotifications = api.getNotificationsByUser(userId)
    .filter(n => n.recipientRole === 'candidate')
    .sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);

  return (
    <AppBackgroundShell>
      <div id="candidate_dashboard_root" className="max-w-6xl mx-auto space-y-6 pb-20 px-4 md:px-0 relative">
        
        {/* Success Alert Banner */}
        <AnimatePresence>
          {successToast && (
            <motion.div 
              id="dashboard_success_toast"
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="fixed top-24 left-1/2 -translate-x-1/2 z-50 bg-emerald-50 dark:bg-emerald-950 border border-emerald-250 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 px-6 py-4 rounded-2xl shadow-xl flex items-center gap-3 font-semibold text-sm max-w-md w-full"
            >
              <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                <CheckCircle className="w-4 h-4" />
              </div>
              <p className="flex-1 text-xs sm:text-sm font-sans">{successToast}</p>
              <button onClick={() => setSuccessToast(null)} className="text-emerald-400 hover:text-emerald-600 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 0 APPLICATIONS EMPTY STATE */}
        {applications.length === 0 && (
          <div id="empty_applications_container" className="space-y-6">
            
            {/* WELCOME CARD FOR NEW APPLICANTS */}
            <PremiumGlassCard id="new_applicant_welcome_card" hoverLift={false} className="border-slate-200/50 bg-white/90">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                <div className="space-y-2">
                  <span className="text-[10px] font-black tracking-widest text-indigo-650 bg-indigo-50 px-2.5 py-1 rounded-md uppercase">Getting Started</span>
                  <h1 className="text-3xl md:text-4xl font-heading font-black text-slate-900 dark:text-white tracking-tight leading-none">
                    Welcome, {authProfile?.name || 'Abdul'}
                  </h1>
                  <p className="text-slate-500 font-medium text-xs sm:text-sm leading-relaxed mt-1">
                    You have not applied for any position yet. Discover premier roles and jumpstart your application here.
                  </p>
                </div>
                <div>
                  <button 
                    id="welcome_btn_careers"
                    onClick={() => navigate('/careers')}
                    className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold rounded-2xl transition shadow-md hover:shadow-indigo-500/20 flex items-center gap-2"
                  >
                    <Briefcase className="w-4 h-4" /> View Open Positions
                  </button>
                </div>
              </div>
            </PremiumGlassCard>

            <PremiumGlassCard id="no_active_application_card" className="text-center py-16 bg-white/80 border-slate-200">
              <div className="w-16 h-16 mx-auto bg-slate-55 bg-indigo-50 rounded-2xl flex items-center justify-center mb-4 border border-indigo-100">
                <Briefcase className="w-8 h-8 text-indigo-550 text-indigo-600" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">No active application</h2>
              <p className="text-xs sm:text-sm text-slate-500 max-w-sm mx-auto mt-2 mb-6 leading-relaxed">
                You currently do not have any submitted role applications in progress. Use our careers portal to explore open engineering and leadership challenges.
              </p>
              <button 
                id="browse_roles_btn"
                onClick={() => navigate('/careers')}
                className="px-6 py-3 bg-slate-900 hover:bg-slate-950 text-white rounded-xl font-bold text-xs sm:text-sm transition shadow-sm"
              >
                Browse Open Roles
              </button>
            </PremiumGlassCard>
          </div>
        )}

        {/* MULTIPLE ACTIVE APPLICATIONS GRID FOR DECISIVE SELECTOR */}
        {applications.length > 1 && !selectedAppId && (
          <div id="multi_applications_container" className="space-y-6">
            
            {/* MULTI WELCOME CARD */}
            <PremiumGlassCard id="multi_app_welcome" hoverLift={false} className="border-slate-200 bg-white/90">
              <div className="space-y-1">
                <span className="text-[10px] font-black uppercase tracking-widest text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">Active Candidates</span>
                <h1 className="text-3xl font-heading font-black text-slate-900 tracking-tight mt-1">
                  Welcome, {candidateProfile?.fullName || authProfile?.name || 'Abdul'}
                </h1>
                <p className="text-slate-500 font-medium text-xs sm:text-sm mt-1">
                  You have <span className="font-bold text-indigo-600">{applications.length} active applications</span> logged here. Please select an active role profile to display its status.
                </p>
              </div>
            </PremiumGlassCard>

            {/* MY APPLICATIONS CARD LIST */}
            <div className="space-y-4">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 px-1">My Applications</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {applications.map((app) => {
                  const mappedStatus = getCandidateStatusFromStage(app.stage);
                  const mConfig = CANDIDATE_STATUS_MAPPING[mappedStatus] || {
                    label: mappedStatus,
                    border: "border-slate-200",
                    bg: "bg-slate-50",
                    text: "text-slate-700"
                  };
                  return (
                    <PremiumGlassCard 
                      id={`app_option_${app.id}`}
                      key={app.id}
                      hoverLift={true}
                      onClick={() => setSelectedAppId(app.id)}
                      className="border border-slate-150 hover:border-indigo-300 transition-all duration-300 bg-white cursor-pointer"
                    >
                      <div className="flex flex-col justify-between h-full space-y-4">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-[10px] font-mono text-slate-400 bg-slate-50 border border-slate-200 px-2 py-0.5 rounded">
                              APP-{app.id.substring(0,8).toUpperCase()}
                            </span>
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${mConfig.bg} ${mConfig.border} ${mConfig.text}`}>
                              {mappedStatus}
                            </span>
                          </div>
                          <h4 className="text-base font-extrabold text-slate-900 leading-snug">
                            {app.jobDetails?.title}
                          </h4>
                          <p className="text-xs text-slate-450 font-semibold mt-1 flex items-center gap-1">
                            <Building2 className="w-3 h-3" /> {app.jobDetails?.department} &bull; {app.jobDetails?.location}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-medium">
                          <span>Applied {new Date(app.createdAt).toLocaleDateString()}</span>
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedAppId(app.id);
                            }}
                            className="text-xs text-indigo-600 hover:text-indigo-705 font-bold flex items-center gap-1 bg-indigo-50/80 px-3 py-1.5 rounded-xl transition"
                          >
                            View status track <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </PremiumGlassCard>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ACTIVE DASHBOARD OF 9 STRUCTURED SYSTEMATIC CARDS ARRANGED IN PREMIUM BENTO SCHEMES */}
        {activeApp && (applications.length === 1 || selectedAppId) && (
          <div id="active_bento_dashboard" className="space-y-6">
            
            {/* Navigation back selector if multi-role available */}
            {applications.length > 1 && (
              <div className="flex justify-start">
                <button 
                  id="btn_back_switcher"
                  onClick={() => setSelectedAppId(null)}
                  className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl transition flex items-center gap-1.5 border border-slate-200 shadow-sm"
                >
                  &larr; Switch Application Role
                </button>
              </div>
            )}

            {/* BENTO LAYOUT HOUSING THE 9 STANDARD REQUISITE CARDS */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              
              {/* CARD 1: WELCOME CARD (Spans 12 columns for comprehensive orientation) */}
              <div className="lg:col-span-12">
                <PremiumGlassCard id="card_welcome_board" hoverLift={false} className="border-slate-200 bg-gradient-to-r from-slate-50 to-white">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <h1 className="text-2xl sm:text-3xl font-heading font-black bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-indigo-650 tracking-tight leading-none">
                        Candidate Home
                      </h1>
                      <p className="text-slate-500 font-medium text-xs sm:text-sm">
                        View your latest application update and complete any required actions.
                      </p>
                      
                      <div className="pt-4 flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-indigo-500" />
                        <h2 className="text-base font-bold text-slate-800">
                          Welcome, {candidateProfile?.fullName || authProfile?.name || 'Abdul'}
                        </h2>
                      </div>
                      <p className="text-xs text-slate-500 font-medium">
                        Here is the latest update on your application for <span className="text-indigo-650 font-bold">"{activeApp.jobDetails?.title}"</span>.
                      </p>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      <span className="text-[10px] font-mono text-slate-400 border border-slate-200 px-2.5 py-1 rounded bg-white shadow-sm">
                        REF: APP-{activeApp.id.substring(0,8).toUpperCase()}
                      </span>
                    </div>
                  </div>
                </PremiumGlassCard>
              </div>

              {/* TWO LARGE SYSTEMATIC FOCUS CARDS HIGHLIGHTING CURRENT SITUATION & NECESSARY INTERACTIONS */}

              {/* CARD 2: CURRENT STATUS CARD (Spans 6 columns - The most important card) */}
              <div className="lg:col-span-6 flex">
                <PremiumGlassCard id="card_current_status" hoverLift={false} className="border-indigo-150 flex flex-col justify-between w-full bg-white relative overflow-hidden ring-1 ring-indigo-50">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
                  
                  <div className="space-y-4 relative z-10">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-slate-400">Current Application Status</span>
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${statusConfig?.bg} ${statusConfig?.border} ${statusConfig?.text}`}>
                        Status: {statusConfig?.label}
                      </span>
                    </div>

                    <div className="space-y-2 mt-2">
                      <span className="text-slate-400 font-mono text-[9px] block">CANDIDATE ROLE STATE</span>
                      <h4 className="text-xl sm:text-2xl font-black text-slate-900 leading-tight">
                        {statusConfig?.label}
                      </h4>
                      <p className="text-xs sm:text-sm text-slate-650 font-medium leading-relaxed italic bg-slate-50 p-3 rounded-xl border border-slate-100">
                        "{statusConfig?.explanation}"
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 grid grid-cols-2 gap-4 text-[11px] text-slate-450 font-medium">
                    <div>
                      <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest leading-none">Job Title</p>
                      <p className="text-slate-805 font-bold mt-1 text-xs truncate">{activeApp.jobDetails?.title}</p>
                    </div>
                    <div>
                      <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest leading-none">Application ID</p>
                      <p className="text-slate-805 font-bold mt-1 text-xs font-mono">APP-{activeApp.id.substring(0,8).toUpperCase()}</p>
                    </div>
                    <div>
                      <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest leading-none">Applied Date</p>
                      <p className="text-slate-805 font-bold mt-1 text-xs">{new Date(activeApp.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest leading-none">Last Updated</p>
                      <p className="text-slate-805 font-bold mt-1 text-xs">{new Date(activeApp.updatedAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</p>
                    </div>
                  </div>
                </PremiumGlassCard>
              </div>

              {/* CARD 3: ACTION REQUIRED CARD (Spans 6 columns - The secondary logical focus) */}
              <div className="lg:col-span-6 flex">
                <PremiumGlassCard id="card_action_required" hoverLift={false} className="border-slate-200 flex flex-col justify-between w-full bg-white">
                  <div>
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">Action Required</h3>
                    
                    {(() => {
                      const requiresAction = ["Assessment Assigned", "Interview Scheduled", "Verification Requested", "Offer Released", "Pre-Joining Started"].includes(currentStatusString);
                      
                      if (!requiresAction) {
                        return (
                          <div className="mt-6 space-y-3">
                            <div className="w-10 h-10 rounded-full bg-emerald-55 bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 shadow-sm">
                              <CheckCircle2 className="w-5 h-5" />
                            </div>
                            <h4 className="text-sm font-extrabold text-slate-900">No action required</h4>
                            <p className="text-xs text-slate-500 font-semibold leading-relaxed leading-normal">
                              Our team will update you when there is progress. No immediate credentials or interactions are requested from your end at this moment.
                            </p>
                          </div>
                        );
                      }

                      return (
                        <div className="mt-6 space-y-4">
                          <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3 shadow-sm shadow-amber-50/40">
                            <AlertCircle className="w-4.5 h-4.5 text-amber-600 shrink-0 mt-0.5" />
                            <div className="space-y-1">
                              <span className="text-[9px] font-black uppercase tracking-wider bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-mono">Urgent Request</span>
                              <p className="text-xs text-slate-800 font-bold mt-1.5 leading-snug">
                                {currentStatusString === "Assessment Assigned" && "Please complete your assessment before the deadline."}
                                {currentStatusString === "Interview Scheduled" && "Please review your interview details and confirm your availability."}
                                {currentStatusString === "Verification Requested" && "Please upload the requested verification documents."}
                                {currentStatusString === "Offer Released" && "Your offer is ready for review."}
                                {currentStatusString === "Pre-Joining Started" && "Please complete your pre-joining tasks."}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Primary context buttons matching state paths */}
                  <div className="pt-4 mt-6 border-t border-slate-100">
                    {currentStatusString === "Assessment Assigned" && activeApp.assessment && (
                      <button 
                        id="action_btn_start_assessment"
                        onClick={() => navigate(`/candidate/assessment/${activeApp.assessment?.id}`)}
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow transition"
                      >
                        Start Assessment
                      </button>
                    )}
                    {currentStatusString === "Interview Scheduled" && (
                      <button 
                        id="action_btn_view_interview"
                        onClick={() => navigate(`/candidate/interviews`)}
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow transition"
                      >
                        View Interview Details
                      </button>
                    )}
                    {currentStatusString === "Verification Requested" && (
                      <button 
                        id="action_btn_upload_docs"
                        onClick={() => navigate(`/candidate/verification`)}
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow transition"
                      >
                        Upload Documents
                      </button>
                    )}
                    {currentStatusString === "Offer Released" && activeApp.offer && (
                      <button 
                        id="action_btn_view_offer"
                        onClick={() => navigate(`/candidate/offer/${activeApp.offer?.id}`)}
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow transition"
                      >
                        View Offer
                      </button>
                    )}
                    {currentStatusString === "Pre-Joining Started" && (
                      <button 
                        id="action_btn_view_prejoining"
                        onClick={() => navigate(`/candidate/pre-joining/${activeApp.id}`)}
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow transition"
                      >
                        View Pre-Joining
                      </button>
                    )}
                    {!["Assessment Assigned", "Interview Scheduled", "Verification Requested", "Offer Released", "Pre-Joining Started"].includes(currentStatusString) && (
                      <div className="text-center text-xs text-slate-400 font-bold py-2 bg-slate-50 rounded-xl border border-slate-150">
                        Pending Coordinator Evaluation
                      </div>
                    )}
                  </div>
                </PremiumGlassCard>
              </div>

              {/* THREE MEDIUM GRID CARDS CONVEYING APPLICATION PARAMS, REAL-TIME TASKS & LIVE UPCOMING MEETINGS */}

              {/* CARD 4: APPLICATION SUMMARY CARD (Spans 4 columns) */}
              <div className="lg:col-span-4 flex">
                <PremiumGlassCard id="card_app_summary" hoverLift={false} className="border-slate-200 flex flex-col justify-between w-full bg-white">
                  <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">Application Summary</h3>
                    
                    <div className="space-y-3.5 text-xs font-semibold">
                      <div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Applied Role & Job</p>
                        <p className="text-slate-800 font-bold mt-1 flex items-center gap-1.5 leading-tight">
                          <Briefcase className="w-3.5 h-3.5 text-indigo-500 shrink-0" /> {activeApp.jobDetails?.title}
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Department</p>
                          <p className="text-slate-800 font-bold mt-0.5 truncate">{activeApp.jobDetails?.department}</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Location</p>
                          <p className="text-slate-800 font-bold mt-0.5 truncate">{activeApp.jobDetails?.location}</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Schedule Style</p>
                          <p className="text-slate-800 font-bold mt-0.5">Full Time</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Work Mode</p>
                          <p className="text-slate-805 font-bold mt-0.5">hybrid</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Applied Mode</p>
                          <p className="text-slate-800 font-bold mt-0.5 truncate">
                            {activeApp.source || 'Resume Auto-fill'}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Designated Resume</p>
                          <p className="text-[11px] text-emerald-600 font-black mt-0.5 flex items-center gap-1 truncate">
                            <CheckCircle2 className="w-3 h-3 shrink-0" /> resume_profile.pdf
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <button 
                    id="btn_details_modal_open"
                    onClick={() => setIsDetailsModalOpen(true)}
                    className="w-full mt-6 py-2 bg-slate-50 hover:bg-slate-100 text-slate-705 font-bold text-xs rounded-xl border border-slate-200 transition"
                  >
                    View Application Details
                  </button>
                </PremiumGlassCard>
              </div>

              {/* CARD 5: PENDING TASKS CARD (Spans 4 columns) */}
              <div className="lg:col-span-4 flex">
                <PremiumGlassCard id="card_pending_tasks" hoverLift={false} className="border-slate-200 flex flex-col justify-between w-full bg-white">
                  <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">Pending Tasks</h3>
                    
                    <div className="space-y-2.5">
                      {(() => {
                        const tasks = [];
                        
                        const progress = calculateProfileProgress();
                        if (progress < 100) {
                          tasks.push({
                            label: "Complete basic details profile",
                            desc: `Profile status is currently ${progress}% complete.`,
                            action: () => navigate('/candidate/profile')
                          });
                        }
                        
                        const resumes = activeApp?.resumesList || [];
                        if (resumes.length === 0) {
                          tasks.push({
                            label: "Upload your official resume PDF",
                            desc: "Hiring manager requires active PDF file record.",
                            action: () => navigate('/candidate/profile')
                          });
                        }

                        if (currentStatusString === "Assessment Assigned") {
                          tasks.push({
                            label: "Complete assigned skill test sheet",
                            desc: "Click to launch code evaluation console.",
                            action: () => navigate(`/candidate/assessment/${activeApp.assessment?.id}`)
                          });
                        }

                        if (currentStatusString === "Interview Scheduled") {
                          tasks.push({
                            label: "Confirm scheduling availability slot",
                            desc: "Accept and sign coordinator request.",
                            action: () => navigate(`/candidate/interviews`)
                          });
                        }

                        if (currentStatusString === "Verification Requested") {
                          tasks.push({
                            label: "Provide verification credentials files",
                            desc: "Upload certified transcripts docs.",
                            action: () => navigate(`/candidate/verification`)
                          });
                        }

                        if (currentStatusString === "Offer Released") {
                          tasks.push({
                            label: "Sign official offer termsheet",
                            desc: "Review proposed payroll & compensation.",
                            action: () => navigate(`/candidate/offer/${activeApp.offer?.id}`)
                          });
                        }

                        if (currentStatusString === "Pre-Joining Started") {
                          tasks.push({
                            label: "Complete pre-onboarding formalities",
                            desc: "Complete checklist details entries.",
                            action: () => navigate(`/candidate/pre-joining/${activeApp.id}`)
                          });
                        }

                        if (tasks.length === 0) {
                          return (
                            <div className="text-center py-6 text-slate-400 max-w-xs mx-auto">
                              <CheckCircle className="w-7 h-7 text-emerald-500 mx-auto mb-2" />
                              <p className="text-xs font-bold text-slate-700">All tasks completed successfully!</p>
                              <p className="text-[10px] text-slate-400 mt-1">No pending active tasks registered.</p>
                            </div>
                          );
                        }

                        return tasks.map((task, index) => (
                          <div 
                            key={index} 
                            onClick={task.action}
                            className="p-3 bg-slate-50 hover:bg-indigo-50/40 border border-slate-150 rounded-xl cursor-pointer duration-200 transition-colors group"
                          >
                            <div className="flex items-start gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 mt-1.5 group-hover:scale-125 duration-100" />
                              <div>
                                <h4 className="text-xs font-bold text-slate-800 leading-tight group-hover:text-indigo-650">{task.label}</h4>
                                <p className="text-[9.5px] text-slate-400 font-medium mt-0.5">{task.desc}</p>
                              </div>
                            </div>
                          </div>
                        ));
                      })()}
                    </div>
                  </div>
                </PremiumGlassCard>
              </div>

              {/* CARD 6: UPCOMING SCHEDULE CARD (Spans 4 columns) */}
              <div className="lg:col-span-4 flex">
                <PremiumGlassCard id="card_upcoming_schedule" hoverLift={false} className="border-slate-200 flex flex-col justify-between w-full bg-white">
                  <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">Upcoming Schedule</h3>
                    
                    {(() => {
                      const activeInts = interviews.filter(i => 
                        ['Scheduled', 'Candidate Confirmation Pending', 'Confirmed', 'Rescheduled'].includes(i.status)
                      );
                      const hasAssignedAssessment = currentStatusString === "Assessment Assigned" && activeApp.assessment;

                      if (activeInts.length === 0 && !hasAssignedAssessment) {
                        return (
                          <div className="text-center py-8 text-slate-400">
                            <CalendarClock className="w-7 h-7 text-slate-300 mx-auto mb-2" />
                            <p className="text-xs font-semibold text-slate-550 leading-relaxed">No upcoming schedule.</p>
                            <p className="text-[9.5px] text-slate-400 mt-0.5">We will notify you of interview dates.</p>
                          </div>
                        );
                      }

                      return (
                        <div className="space-y-3">
                          {activeInts.map((intv) => (
                            <div key={intv.id} className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl space-y-2 text-xs">
                              <div className="flex items-center justify-between">
                                <span className="bg-indigo-100 text-indigo-700 text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded">
                                  {intv.type} Interview
                                </span>
                                <span className="text-[9px] font-mono font-bold text-indigo-600">{intv.status}</span>
                              </div>
                              <p className="font-extrabold text-slate-805 leading-snug">{intv.jobDetails?.title}</p>
                              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-semibold mt-1">
                                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                                <span>{new Date(intv.dateTime).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
                              </div>
                              {intv.link && (
                                <a 
                                  href={intv.link} 
                                  target="_blank" 
                                  rel="noreferrer" 
                                  className="text-[10px] text-indigo-600 hover:underline font-bold flex items-center gap-1 mt-1.5"
                                >
                                  Join Meeting URL <ArrowRight className="w-3 h-3" />
                                </a>
                              )}
                              {intv.status === 'Candidate Confirmation Pending' && (
                                <button 
                                  onClick={() => handleConfirmInterview(intv.id)}
                                  className="w-full mt-2 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] rounded transition shadow-sm"
                                >
                                  Confirm Attendance
                                </button>
                              )}
                            </div>
                          ))}

                          {hasAssignedAssessment && (
                            <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-xl text-xs space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="bg-amber-100 text-amber-800 text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded">
                                  Challenge Sheet
                                </span>
                              </div>
                              <p className="font-extrabold text-slate-900 mt-1">Skill Test Challenge assigned</p>
                              <p className="text-[10px] text-slate-500 leading-normal">Please access the test panel to submit code evaluation sheets before target deadline.</p>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                </PremiumGlassCard>
              </div>

              {/* THREE UTILITY CARDS COVERING MESSAGES TIMELINES, USER PROFILE STATUS & DIRECT CONTACT HELP */}

              {/* CARD 7: MESSAGES & NOTIFICATIONS CARD (Spans 4 columns) */}
              <div className="lg:col-span-4 flex">
                <PremiumGlassCard id="card_latest_updates" hoverLift={false} className="border-slate-200 flex flex-col justify-between w-full bg-white">
                  <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">Latest Updates</h3>
                    
                    <div className="space-y-3">
                      {userNotifications.length === 0 ? (
                        <div className="p-3 bg-slate-50 border border-slate-150 rounded-2xl text-xs flex gap-2">
                          <CheckCircle className="w-4 h-4 shrink-0 text-indigo-500 mt-0.5" />
                          <div className="space-y-0.5">
                            <p className="font-bold text-slate-800">Application Submitted Confirmation</p>
                            <p className="text-[10px] text-slate-450 leading-relaxed font-semibold">Your resume, parameters and response forms have been safely received at ThinkerPlace ARMS.</p>
                            <p className="text-[9px] text-slate-400 font-mono mt-1 pt-1 border-t border-slate-100">{new Date(activeApp.createdAt).toLocaleDateString()}</p>
                          </div>
                        </div>
                      ) : (
                        userNotifications.map((notif) => (
                          <div key={notif.id} className="p-3 bg-white border border-slate-150 rounded-2xl text-xs shadow-sm space-y-1.5 hover:border-indigo-150 transition-all">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="font-extrabold text-slate-900 truncate flex-1">{notif.title}</h4>
                              {!notif.readStatus && (
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-550 bg-indigo-500 shrink-0" />
                              )}
                            </div>
                            <p className="text-[10px] text-slate-500 font-medium leading-relaxed">{notif.message}</p>
                            <p className="text-[9px] text-slate-400 font-mono">{new Date(notif.createdAt).toLocaleDateString()} {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </PremiumGlassCard>
              </div>

              {/* CARD 8: PROFILE COMPLETION CARD (Spans 4 columns - visually balanced & professional) */}
              <div className="lg:col-span-4 flex">
                <PremiumGlassCard id="card_profile_completion" hoverLift={false} className="border-slate-200 flex flex-col justify-between w-full bg-white">
                  <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">Profile Completion</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <div className="flex items-center justify-between text-xs font-bold mb-1">
                          <span className="text-slate-500">Completion progress strength</span>
                          <span className="text-indigo-650 font-extrabold">{calculateProfileProgress()}%</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                          <div 
                            className="bg-indigo-600 h-1.5 rounded-full duration-550 transition-all"
                            style={{ width: `${calculateProfileProgress()}%` }}
                          />
                        </div>
                      </div>

                      {getMissingFields().length > 0 ? (
                        <div className="space-y-1.5 bg-slate-50 p-3 rounded-xl border border-slate-100">
                          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Missing fields</p>
                          <div className="flex flex-wrap gap-1">
                            {getMissingFields().map((field, index) => (
                              <span key={index} className="px-2 py-0.5 bg-rose-50 text-rose-700 text-[9px] font-bold rounded border border-rose-150">
                                {field}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p className="text-[10.5px] text-emerald-700 font-bold flex items-center gap-1.5 bg-emerald-50 border border-emerald-150 px-3 py-2 rounded-xl">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" /> All qualifications registered!
                        </p>
                      )}
                    </div>
                  </div>

                  <button 
                    id="btn_update_profile_trigger"
                    onClick={() => navigate('/candidate/profile')}
                    className="w-full mt-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-sm transition"
                  >
                    Update Profile
                  </button>
                </PremiumGlassCard>
              </div>

              {/* CARD 9: HELP / CONTACT CARD (Spans 4 columns - Clean support center design) */}
              <div className="lg:col-span-4 flex">
                <PremiumGlassCard id="card_help_contact" hoverLift={false} className="border-slate-200 flex flex-col justify-between w-full bg-white">
                  <div className="space-y-4">
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 font-heading">Need help?</h3>
                    <p className="text-xs text-slate-500 leading-normal font-medium">
                      If you have questions about your application, you can contact the hiring team. Most queries are processed within 24 hours.
                    </p>

                    <div className="p-3 bg-slate-50 border border-slate-150 rounded-2xl space-y-1.5 text-xs font-semibold">
                      <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">ThinkerPlace Recruitment Desk</p>
                      <p className="font-black text-slate-900 flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-indigo-500" /> HR Operations Service
                      </p>
                      <p className="text-[10.5px] text-slate-500 flex items-center gap-1">
                        <Mail className="w-3 h-3" /> operations@thinkerplace.com
                      </p>
                    </div>
                  </div>

                  <button 
                    id="btn_send_message_modal"
                    onClick={() => setIsContactModalOpen(true)}
                    className="w-full mt-6 py-2.5 bg-slate-900 hover:bg-slate-950 text-white font-bold text-xs rounded-xl shadow transition"
                  >
                    Send Message
                  </button>
                </PremiumGlassCard>
              </div>

            </div>
          </div>
        )}

      </div>

      {/* VIEW APPLICATION SUBMITTED DETAILS MODAL */}
      <AnimatePresence>
        {isDetailsModalOpen && activeApp && (
          <div id="details_modal_container" className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div 
              id="details_modal"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white max-w-lg w-full rounded-2xl p-6 shadow-2xl relative border border-slate-200 max-h-[85vh] overflow-y-auto"
            >
              <button 
                id="btn_details_modal_close"
                onClick={() => setIsDetailsModalOpen(false)}
                className="absolute top-5 right-5 text-slate-400 hover:text-slate-650"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2 mb-1">
                <FileText className="w-5 h-5 text-indigo-500" />
                <span>Application Identity Profile</span>
              </h2>
              <p className="text-[11px] text-slate-450 font-semibold">
                Submitted on {new Date(activeApp.createdAt).toLocaleDateString()} at {new Date(activeApp.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>

              <div className="mt-6 space-y-4 text-xs font-semibold">
                <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-450 uppercase tracking-widest font-black block">FULL NAME</span>
                    <span className="text-slate-850 mt-1 block">{candidateProfile?.fullName || authProfile?.name || 'Abdul'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-450 uppercase tracking-widest font-black block">EMAIL ADDRESS</span>
                    <span className="text-slate-850 mt-1 block">{authProfile?.email || 'N/A'}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-100">
                  <div>
                    <span className="text-[10px] text-slate-450 uppercase tracking-widest font-black block">SALARY EXPECTATION</span>
                    <span className="text-slate-850 mt-1 block">{activeApp.expectedSalary ? `$${activeApp.expectedSalary} USD` : 'Negotiable'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-450 uppercase tracking-widest font-black block">EARLIEST AVAILABILITY</span>
                    <span className="text-slate-850 mt-1 block">{activeApp.availability || 'Immediate'}</span>
                  </div>
                </div>

                <div>
                  <span className="text-[10px] text-slate-450 uppercase tracking-widest font-black block">DESIGNATED ATTACHMENT</span>
                  <div className="mt-1.5 p-3.5 bg-slate-50 rounded-2xl border border-slate-150 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-indigo-500" />
                    <span className="text-slate-700 truncate flex-1">resume_profile.pdf</span>
                    <span className="text-[9px] font-black uppercase text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">linked</span>
                  </div>
                </div>

                {activeApp.jobSpecificAnswers && (
                  <div className="pt-4 border-t border-slate-100">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-black block mb-2 font-mono">SUBMITTED SCREENING RESPONSES</span>
                    <div className="space-y-3">
                        <div className="bg-slate-50 p-3 rounded-2xl">
                          <p className="text-[9.5px] text-slate-400 font-extrabold pb-0.5 border-b border-slate-100">QUESTION: JOB SPECIFIC ANSWERS</p>
                          <p className="text-slate-850 font-bold mt-1.5 leading-normal">{activeApp.jobSpecificAnswers}</p>
                        </div>
                    </div>
                  </div>
                )}
              </div>

              <button
                id="btn_close_summary"
                onClick={() => setIsDetailsModalOpen(false)}
                className="w-full mt-6 py-3 bg-slate-950 hover:bg-slate-900 text-white font-bold text-xs sm:text-sm rounded-xl transition"
              >
                Close Summary
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* CONTACT OPERATIONS SERVICE MODAL */}
      <AnimatePresence>
        {isContactModalOpen && (
          <div id="contact_modal_container" className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div 
              id="contact_modal"
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white max-w-md w-full rounded-2xl p-6 shadow-2xl relative border border-slate-200"
            >
              <button 
                id="btn_contact_modal_close"
                onClick={() => setIsContactModalOpen(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-650"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2 mb-1">
                <Mail className="w-4.5 h-4.5 text-indigo-500" />
                <span>Contact Recruiter Manager</span>
              </h2>
              <p className="text-xs text-slate-550 mt-1 mb-4 leading-normal font-semibold">
                Your message is dispatched to ThinkerPlace coordinate managers. Most responses are published under "Latest Updates" in 24 hours.
              </p>

              <form onSubmit={handleSendHRMessage} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Message Subject</label>
                  <input 
                    id="contact_subject_input"
                    type="text" 
                    required 
                    placeholder="e.g., Query regarding Assessment / Schedule Conflict"
                    value={hrSubject}
                    onChange={e => setHrSubject(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs sm:text-sm font-semibold focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Message Details</label>
                  <textarea 
                    id="contact_message_textarea"
                    rows={4}
                    required 
                    placeholder="Provide detailed explanation of your request here..."
                    value={hrMessage}
                    onChange={e => setHrMessage(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 bg-white rounded-xl text-xs sm:text-sm font-semibold focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <button 
                  id="btn_dispatch_msg"
                  type="submit" 
                  disabled={isSendingMsg}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition hover:shadow-lg"
                >
                  {isSendingMsg ? "Dispatching Message..." : (
                    <>
                      <Send className="w-4 h-4" /> Dispatch Message
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AppBackgroundShell>
  );
}
