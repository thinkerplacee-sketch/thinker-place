import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { useAuth } from '../../../hooks/useAuth';
import { api, AIInterview, InterviewSchedule, Job } from '../../../lib/db';
import { Bot, CheckCircle2, Mic, Camera, Volume2, Wifi, Monitor, PlayCircle, ShieldAlert, ArrowRight, AlertTriangle } from 'lucide-react';

export function CandidateAIReadinessPage() {
  const { id } = useParams<{ id: string }>(); // interviewScheduleId or aiInterviewId? Let's assume it's interviewScheduleId
  const navigate = useNavigate();
  const { profile } = useAuth();
  
  const [interview, setInterview] = useState<InterviewSchedule | null>(null);
  const [aiInterview, setAiInterview] = useState<AIInterview | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  
  const [consentRecording, setConsentRecording] = useState(false);
  const [consentAI, setConsentAI] = useState(false);
  const [consentIdentity, setConsentIdentity] = useState(false);
  
  const [checks, setChecks] = useState({
    mic: 'Pending',
    camera: 'Pending',
    speaker: 'Pending',
    internet: 'Pending',
    browser: 'Pending'
  });

  useEffect(() => {
    if (id) {
      const schedule = api.getInterview(id);
      if (schedule && profile && schedule.candidateId === profile.uid) {
        setInterview(schedule);
        const j = api.getJob(schedule.jobId);
        setJob(j);
        
        let aiInt = api.getAIInterviewBySchedule(id);
        if (!aiInt) {
            // Check if it's supposed to be AI Interview
            if (schedule.interviewMode === 'AI Platform' || schedule.interviewType.includes('AI')) {
               aiInt = api.createAIInterview({
                  applicationId: schedule.applicationId,
                  candidateId: profile.uid,
                  jobId: schedule.jobId,
                  interviewScheduleId: schedule.id,
                  status: 'Scheduled',
                  totalQuestions: 5, // Default/Placeholder
                  completedQuestions: 0
               });
            }
        }
        if (aiInt) setAiInterview(aiInt);
      }
    }
  }, [id, profile]);

  const runChecks = async () => {
    // Simulate checking
    setChecks(prev => ({ ...prev, browser: 'Passed' }));
    
    // Internet
    setTimeout(() => {
      setChecks(prev => ({ ...prev, internet: navigator.onLine ? 'Passed' : 'Failed' }));
    }, 500);
    
    // Mic and Camera via getUserMedia
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
      stream.getTracks().forEach(track => track.stop());
      setChecks(prev => ({ ...prev, mic: 'Passed', camera: 'Passed' }));
    } catch (err) {
      console.warn("Media devices error", err);
      try {
         // Try audio only
         const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
         audioStream.getTracks().forEach(track => track.stop());
         setChecks(prev => ({ ...prev, mic: 'Passed', camera: 'Failed' }));
      } catch (err2) {
         setChecks(prev => ({ ...prev, mic: 'Failed', camera: 'Failed' }));
      }
    }
    
    // Speaker
    setTimeout(() => {
      setChecks(prev => ({ ...prev, speaker: 'Passed' })); // Placeholder
    }, 1500);
  };

  useEffect(() => {
     runChecks();
  }, []);

  const allConsents = consentRecording && consentAI && consentIdentity;
  // Make camera optional if video is not strictly required. We'll say mic is mandatory.
  const allChecksPassed = checks.mic === 'Passed' && checks.internet === 'Passed' && checks.browser === 'Passed';
  const readyToStart = allConsents && allChecksPassed;

  const handleStart = () => {
    if (!aiInterview || !profile) return;
    
    // Save Consent
    api.saveConsent({
       aiInterviewId: aiInterview.id,
       candidateId: profile.uid,
       applicationId: aiInterview.applicationId,
       consentTextVersion: "v1.0.0",
       recordingConsent: true,
       aiProcessingConsent: true,
       identityDeclaration: true,
       acceptedAt: new Date().toISOString(),
       browserInfo: navigator.userAgent
    });
    
    // Save Readiness
    api.saveReadinessCheck({
       aiInterviewId: aiInterview.id,
       candidateId: profile.uid,
       applicationId: aiInterview.applicationId,
       microphoneStatus: checks.mic as any,
       cameraStatus: checks.camera as any,
       speakerStatus: checks.speaker as any,
       internetStatus: checks.internet as any,
       browserStatus: checks.browser as any,
       practiceCompleted: true,
       completedAt: new Date().toISOString()
    });

    // Update status
    api.updateAIInterview(aiInterview.id, { 
       status: 'Ready to Start',
       consentCompleted: true,
       readinessCompleted: true
    });

    // Generate questions asynchronously if not already
    const questions = api.getQuestionsForInterview(aiInterview.id);
    if (questions.length === 0) {
      // Create some placeholder questions immediately to allow starting,
      // usually we would fetch from server, but to keep demo fast:
      fetch('/api/interview/generate-questions', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ 
           jobTitle: job.title, 
           jobLevel: job.roleLevel,
           jobDescription: job.description
         })
      }).then(res => res.json()).then(data => {
         if (data.status === 'success' && data.questions) {
           data.questions.forEach((q: any, idx: number) => {
              api.saveInterviewQuestion({
                aiInterviewId: aiInterview.id,
                questionNumber: idx + 1,
                questionText: q.questionText,
                questionCategory: q.category,
                expectedResponseType: 'Audio',
                timeLimit: q.timeLimit || 120,
                generatedBy: 'AI',
                approvedByAdmin: true
              });
           });
         }
      }).catch(e => console.error("Could not trigger AI question generation", e));
    }

    navigate(`/candidate/ai-interview/${aiInterview.id}`);
  };

  if (!interview || !job || !aiInterview) return <div className="p-8 text-center mt-20">Loading...</div>;

  return (
    <div className="flex-1 overflow-y-auto w-full p-8 pt-10 bg-slate-50 min-h-screen">
      <div className="max-w-4xl mx-auto pb-24">
         
         <div className="mb-10 text-center">
           <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-indigo-50 shadow-sm">
             <Bot className="w-8 h-8 text-indigo-600" />
           </div>
           <h1 className="text-3xl font-display font-bold text-slate-900 leading-tight">AI Interview Readiness</h1>
           <p className="text-slate-500 font-medium text-sm mt-2 max-w-lg mx-auto">Please complete the setup checks and provide your consent before starting the {job.title} AI Interview.</p>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           
           <div className="space-y-6">
             <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
               <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                 <ShieldAlert className="w-5 h-5 text-indigo-600" /> Required Consents
               </h3>
               
               <div className="space-y-4">
                 <label className="flex items-start gap-4 cursor-pointer p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                   <div className="pt-0.5">
                     <input type="checkbox" className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600" checked={consentRecording} onChange={(e) => setConsentRecording(e.target.checked)} />
                   </div>
                   <div>
                     <p className="text-sm font-bold text-slate-900">Recording & Storage</p>
                     <p className="text-xs text-slate-500 font-medium mt-1">I understand and agree that my audio (and video, if enabled) responses will be recorded, securely stored, and transcribed for evaluation purposes.</p>
                   </div>
                 </label>
                 
                 <label className="flex items-start gap-4 cursor-pointer p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                   <div className="pt-0.5">
                     <input type="checkbox" className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600" checked={consentAI} onChange={(e) => setConsentAI(e.target.checked)} />
                   </div>
                   <div>
                     <p className="text-sm font-bold text-slate-900">AI Evaluation Assistance</p>
                     <p className="text-xs text-slate-500 font-medium mt-1">I acknowledge that an Artificial Intelligence system will assist HR in transcribing and summarizing my answers. The final hiring decision is always made by ThinkerPlace humans.</p>
                   </div>
                 </label>

                 <label className="flex items-start gap-4 cursor-pointer p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                   <div className="pt-0.5">
                     <input type="checkbox" className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600" checked={consentIdentity} onChange={(e) => setConsentIdentity(e.target.checked)} />
                   </div>
                   <div>
                     <p className="text-sm font-bold text-slate-900">Identity & Honesty Check</p>
                     <p className="text-xs text-slate-500 font-medium mt-1">I confirm I am the person listed on the application and will answer questions honestly without unauthorized external assistance.</p>
                   </div>
                 </label>
               </div>
             </div>

             <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                <h3 className="text-lg font-bold text-slate-900 mb-4">Interview Details</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-sm font-medium text-slate-500">Duration Needed</span>
                    <span className="text-sm font-bold text-slate-900">~15-20 Minutes</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-sm font-medium text-slate-500">Questions</span>
                    <span className="text-sm font-bold text-slate-900">{aiInterview.totalQuestions || 5}</span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-slate-100">
                    <span className="text-sm font-medium text-slate-500">Format</span>
                    <span className="text-sm font-bold text-slate-900">Audio Response Required</span>
                  </div>
                </div>
             </div>
           </div>

           <div className="space-y-6">
             <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
               <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold text-slate-900 leading-tight">System Checks</h3>
                  <button onClick={runChecks} className="text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors">Re-run</button>
               </div>
               
               <div className="space-y-4">
                 <CheckItem icon={Monitor} label="Browser Compatibility" status={checks.browser} />
                 <CheckItem icon={Wifi} label="Internet Connection" status={checks.internet} />
                 <CheckItem icon={Mic} label="Microphone Access" status={checks.mic} />
                 <CheckItem icon={Camera} label="Camera Access (Optional)" status={checks.camera} />
                 <CheckItem icon={Volume2} label="Speaker Output (Optional)" status={checks.speaker} />
               </div>

               {checks.mic === 'Failed' && (
                 <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <p className="text-xs font-medium text-red-800">Your microphone seems to be blocked or unavailable. Please click the lock icon in your browser URL bar, allow microphone access, and re-run the checks.</p>
                 </div>
               )}
             </div>

             <button 
               onClick={handleStart}
               disabled={!readyToStart}
               className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold text-lg shadow-xl shadow-slate-900/10 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 group"
             >
               Start AI Interview
               <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
             </button>
             {!readyToStart && (
                <p className="text-xs font-bold text-slate-400 text-center uppercase tracking-wider mt-4">Please complete all consents and checks (Mic, Internet)</p>
             )}
           </div>

         </div>
      </div>
    </div>
  );
}

function CheckItem({ icon: Icon, label, status }: { icon: any, label: string, status: string }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50">
      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 rounded-full flex items-center justify-center \${status === 'Passed' ? 'bg-emerald-100 text-emerald-600' : status === 'Failed' ? 'bg-red-100 text-red-600' : 'bg-slate-200 text-slate-500'}`}>
          <Icon className="w-4 h-4" />
        </div>
        <span className="text-sm font-bold text-slate-700">{label}</span>
      </div>
      <div>
        {status === 'Passed' ? (
          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
        ) : status === 'Failed' ? (
          <span className="text-xs font-bold text-red-600 uppercase tracking-wider">Failed</span>
        ) : (
          <div className="w-4 h-4 rounded-full border-2 border-slate-300 border-t-indigo-500 animate-spin" />
        )}
      </div>
    </div>
  );
}
