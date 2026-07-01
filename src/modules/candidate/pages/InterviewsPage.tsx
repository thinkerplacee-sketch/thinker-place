// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../../hooks/useAuth';
import { api, InterviewSchedule, Job } from '../../../lib/db';
import { Video, Calendar as CalendarIcon, Clock, Users, ArrowUpRight, MapPin, Phone, CheckCircle2, ChevronRight, Share2, ClipboardList, Info, AlertCircle } from 'lucide-react';
import { AppBackgroundShell, PremiumGlassCard, PremiumEmptyState } from '../../../components/AccountModuleShared';

import { LiveVideoRoom } from '../../../components/LiveVideoRoom';

export function InterviewsPage() {
  const { profile: authProfile } = useAuth();
  const userId = authProfile?.uid || 'guest';
  
  const [interviews, setInterviews] = useState<(InterviewSchedule & { job: Job, aiInterview?: import('../../../lib/db').AIInterview })[]>([]);
  
  const [rescheduleData, setRescheduleData] = useState<{ id: string; reason: string } | null>(null);
  const [liveRoomId, setLiveRoomId] = useState<string | null>(null);

  useEffect(() => {
    loadData();
    const handleDbUpdate = () => loadData();
    window.addEventListener('db_updated', handleDbUpdate);
    return () => window.removeEventListener('db_updated', handleDbUpdate);
  }, []);

  const loadData = () => {
    const allInts = api.getInterviewsByCandidate(userId);
    
    // Better job logic
    const dbJobs = JSON.parse(localStorage.getItem('hiresync_enterprise_db_v2') || '{}').jobs || {};
    const aiInterviews = api.getAllAIInterviews();
    
    const enriched = allInts.map(i => {
       const aiInt = aiInterviews.find(ai => ai.interviewScheduleId === i.id);
       return { ...i, job: dbJobs[i.jobId], aiInterview: aiInt };
    }).filter(i => i.job);
    setInterviews(enriched);
  };

  const handleConfirm = (id: string) => {
    api.updateInterview(id, { status: 'Confirmed' });
    const interview = interviews.find(i => i.id === id);
    if (interview) {
        api.createAuditLog({
             actorId: userId,
             actorName: authProfile?.name || 'Candidate', actorRole: 'Candidate',
             action: 'Interview Confirmed',
             module: 'Interviews',
             applicationId: interview.applicationId,
             jobId: interview.jobId,
             actionLabel: `Candidate confirmed the interview schedule for ${interview.type}.`
        });
    }
    window.dispatchEvent(new Event('db_updated'));
  };

  const handleRescheduleSubmit = () => {
    if (rescheduleData) {
       api.updateInterview(rescheduleData.id, { 
         status: 'Reschedule Requested', 
         rescheduleReason: rescheduleData.reason 
       });
       const interview = interviews.find(i => i.id === rescheduleData.id);
       if (interview) {
           api.createAuditLog({
                actorId: userId,
                actorName: authProfile?.name || 'Candidate', actorRole: 'Candidate',
                action: 'Interview Reschedule Requested',
                module: 'Interviews',
                applicationId: interview.applicationId,
                jobId: interview.jobId,
                actionLabel: `Candidate requested to reschedule the interview. Reason: ${rescheduleData.reason}`
           });
       }
       setRescheduleData(null);
       window.dispatchEvent(new Event('db_updated'));
    }
  };

  if (interviews.length === 0) {
    return (
      <AppBackgroundShell>
        <div className="max-w-4xl mx-auto mt-4">
          <PremiumEmptyState 
            message="You do not have any upcoming interviews scheduled. You will be notified by email and on your dashboard when an HR representative moves your application forward."
            icon={CalendarIcon}
            title="No Interviews Scheduled"
          />
        </div>
      </AppBackgroundShell>
    );
  }

  return (
    <AppBackgroundShell>
      <div className="max-w-4xl mx-auto pb-24 mt-4">
        <PremiumGlassCard hoverLift={false} className="mb-8">
            <h1 className="text-3xl md:text-4xl font-heading font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-indigo-600 dark:from-white dark:to-cyan-400 tracking-tight">Your Interviews</h1>
            <p className="text-sm text-slate-500 dark:text-cyan-100/60 mt-2 font-medium">Manage your upcoming and past interview rounds.</p>
        </PremiumGlassCard>

         <div className="space-y-6">
           {interviews.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map(intv => (
             <motion.div key={intv.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white border text-left border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col md:flex-row">
               <div className="md:w-64 bg-slate-50 border-r border-slate-200 p-6 flex flex-col justify-center">
                  <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">{intv.interviewRound}</p>
                  <p className="text-4xl font-bold text-slate-900 mb-1">{intv.scheduledDate ? new Date(intv.scheduledDate).getDate() : '--'}</p>
                  <p className="text-sm font-bold text-slate-500">{intv.scheduledDate ? new Date(intv.scheduledDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric', weekday: 'long' }) : 'To Be Scheduled'}</p>
                  
                  <div className="h-px bg-slate-200 w-full my-4" />
                  
                  <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
                     <Clock className="w-4 h-4 text-slate-400" /> {intv.startTime || '--:--'}
                  </div>
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mt-1 ml-6">{intv.timezone}</p>
               </div>
               
               <div className="flex-1 p-6 md:p-8 flex flex-col">
                 <div className="flex items-start justify-between mb-4 flex-wrap gap-2">
                   <div>
                     <h2 className="text-xl font-bold text-slate-900">{intv.job.title}</h2>
                     <p className="text-sm font-medium text-slate-500 mt-1">{intv.interviewType}</p>
                   </div>
                   <StatusBadge status={intv.status} />
                 </div>
                 
                 <div className="grid grid-cols-2 gap-4 mb-6">
                   <div className="flex items-center gap-3">
                     <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
                       <Users className="w-4 h-4 text-indigo-600" />
                     </div>
                     <div>
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Interviewer</p>
                       <p className="text-sm font-bold text-slate-900">{intv.interviewerName || 'Unassigned'}</p>
                     </div>
                   </div>
                   <div className="flex items-center gap-3">
                     <div className="w-8 h-8 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
                       {intv.interviewMode === 'In Person' ? <MapPin className="w-4 h-4 text-slate-600" /> : intv.interviewMode === 'Phone Call' ? <Phone className="w-4 h-4 text-slate-600" /> : <Video className="w-4 h-4 text-slate-600" />}
                     </div>
                     <div>
                       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Mode</p>
                       <p className="text-sm font-bold text-slate-900">{intv.interviewMode}</p>
                     </div>
                   </div>
                 </div>

                 {intv.instructions && (
                   <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 mb-6">
                     <div className="flex items-center gap-2 mb-2">
                       <Info className="w-4 h-4 text-slate-500" />
                       <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Instructions</span>
                     </div>
                     <p className="text-sm text-slate-600 font-medium whitespace-pre-wrap">{intv.instructions}</p>
                   </div>
                 )}

                 <div className="mt-auto flex items-center gap-3 flex-wrap">
                   {intv.status === 'Candidate Confirmation Pending' ? (
                     <>
                        <button onClick={() => handleConfirm(intv.id)} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-colors shadow-sm flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4" /> Confirm Attendance
                        </button>
                        <button onClick={() => setRescheduleData({ id: intv.id, reason: '' })} className="px-5 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-bold transition-colors flex items-center gap-2 shadow-sm">
                          Request Reschedule
                        </button>
                     </>
                   ) : intv.status === 'Confirmed' ? (
                     <>
                       {intv.interviewType.includes('AI') || intv.interviewMode === 'AI Platform' ? (
                          intv.aiInterview && ['Submitted', 'Generated'].includes(intv.aiInterview.status) ? (
                             <div className="px-4 py-2 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-xl text-sm font-bold flex items-center gap-2">
                               <CheckCircle2 className="w-4 h-4" /> AI Interview under review.
                             </div>
                          ) : intv.aiInterview && ['HR Reviewed', 'HR Approved'].includes(intv.aiInterview.status) ? (
                             <div className="px-4 py-2 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-sm font-bold flex items-center gap-2">
                               <CheckCircle2 className="w-4 h-4" /> Interview evaluation complete. Wait for next steps.
                             </div>
                          ) : intv.aiInterview && ['In Progress', 'Ready to Start', 'Readiness Pending'].includes(intv.aiInterview.status) ? (
                             <a href={`/candidate/ai-readiness/${intv.aiInterview.id}`} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-colors shadow-sm flex items-center gap-2">
                                Continue to AI Interview
                             </a>
                          ) : (
                             <a href={`/candidate/ai-readiness/${intv.id}`} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-colors shadow-sm flex items-center gap-2">
                                Start AI Interview Readiness
                             </a>
                          )
                       ) : intv.interviewType === 'HR Live Video Interview' ? (
                          <button onClick={() => setLiveRoomId(intv.id)} className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold transition-colors shadow-sm flex items-center gap-2">
                             <Video className="w-4 h-4" /> Join Live Call Room
                          </button>
                       ) : intv.meetingLink && intv.interviewMode !== 'In Person' && intv.interviewMode !== 'Phone Call' ? (
                          <a href={intv.meetingLink} target="_blank" rel="noreferrer" className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold transition-colors shadow-sm flex items-center gap-2">
                             <Video className="w-4 h-4" /> Join Online Meeting
                          </a>
                       ) : null}
                       
                       {(!intv.aiInterview || !['Submitted', 'Generated', 'HR Reviewed', 'HR Approved'].includes(intv.aiInterview.status)) && (
                          <button onClick={() => setRescheduleData({ id: intv.id, reason: '' })} className="px-5 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-bold transition-colors flex items-center gap-2 shadow-sm">
                             Reschedule
                          </button>
                       )}
                     </>
                   ) : (intv.status === 'Reschedule Requested' || intv.status === 'Rescheduled') ? (
                     <div className="px-4 py-2 bg-indigo-50 border border-indigo-200 text-indigo-700 rounded-xl text-sm font-bold flex items-center gap-2">
                       <AlertCircle className="w-4 h-4" /> Reschedule under review.
                     </div>
                   ) : intv.status === 'Completed' ? (
                     <div className="px-4 py-2 bg-slate-100 border border-slate-200 text-slate-500 rounded-xl text-sm font-bold flex items-center gap-2">
                       <CheckCircle2 className="w-4 h-4" /> Completed
                     </div>
                   ) : null}
                 </div>
               </div>
             </motion.div>
           ))}
         </div>
         
         <PremiumGlassCard className="mt-8">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2"><ClipboardList className="w-5 h-5 text-indigo-600 dark:text-cyan-400" /> Prep Checklist</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {['Review job description', 'Keep resume ready', 'Check internet connection', 'Keep microphone/camera ready if online', 'Join 5 minutes early', 'Keep questions ready for interviewer'].map((item, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full border border-slate-300 dark:border-slate-600 flex items-center justify-center shrink-0 mt-0.5" />
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{item}</p>
                </div>
              ))}
            </div>
         </PremiumGlassCard>
      </div>

      <AnimatePresence>
        {rescheduleData && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40" onClick={() => setRescheduleData(null)} />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md bg-white rounded-3xl shadow-xl z-50 p-8 border border-slate-200 flex flex-col text-left">
              <h3 className="text-xl font-bold font-display text-slate-900 mb-2">Request Reschedule</h3>
              <p className="text-sm text-slate-500 font-medium mb-6">Please let HR know why you need to reschedule and provide a few alternate availability times.</p>
              
              <textarea 
                value={rescheduleData.reason} 
                onChange={e => setRescheduleData({ ...rescheduleData, reason: e.target.value })}
                placeholder="I have a conflict. I am available next Tuesday morning or Thursday afternoon..."
                className="w-full h-32 px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-indigo-500 text-sm font-medium resize-none mb-6"
              />
              
              <div className="flex items-center justify-end gap-3">
                 <button onClick={() => setRescheduleData(null)} className="px-5 py-2.5 text-slate-600 font-bold hover:bg-slate-100 rounded-xl transition-colors">Cancel</button>
                 <button onClick={handleRescheduleSubmit} disabled={!rescheduleData.reason.trim()} className="px-5 py-2.5 bg-indigo-600 disabled:opacity-50 text-white font-bold hover:bg-indigo-700 rounded-xl shadow-sm transition-colors cursor-pointer">Submit Request</button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {liveRoomId && (
            <LiveVideoRoom 
                interviewId={liveRoomId} 
                userId={userId} 
                userName={authProfile?.name || 'Candidate'} 
                isHost={false} 
                onClose={() => setLiveRoomId(null)} 
            />
        )}
      </AnimatePresence>
    </AppBackgroundShell>
  );
}

function StatusBadge({ status }: { status: string }) {
  let style = "bg-slate-100 text-slate-700 border-slate-200";
  if (status === 'Confirmed' || status === 'Completed') style = "bg-emerald-100 text-emerald-700 border-emerald-200";
  if (status === 'Candidate Confirmation Pending') style = "bg-amber-100 text-amber-700 border-amber-200";
  if (status === 'Reschedule Requested' || status === 'Rescheduled') style = "bg-indigo-100 text-indigo-700 border-indigo-200";
  if (status === 'Cancelled' || status.includes('No-Show')) style = "bg-red-100 text-red-700 border-red-200";
  
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${style}`}>
      {status}
    </span>
  );
}
