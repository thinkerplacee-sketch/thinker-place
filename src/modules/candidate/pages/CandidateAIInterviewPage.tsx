import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../../hooks/useAuth';
import { api, InterviewSchedule, Job } from '../../../lib/db';
import { Camera, Mic, Square, Play, CheckCircle2, AlertTriangle, Clock, Video, VideoOff, MicOff, AlertCircle, ShieldCheck, Heart, Sparkles, ChevronRight, DownloadCloud } from 'lucide-react';

export function CandidateAIInterviewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile } = useAuth();
  
  const [interview, setInterview] = useState<InterviewSchedule | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  
  const [step, setStep] = useState<'instructions' | 'readiness' | 'interview' | 'uploading' | 'completed'>('instructions');
  
  const [readinessState, setReadinessState] = useState({ camera: false, mic: false, consent: false });
  const [isRecording, setIsRecording] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  
  // Fake Questions
  const [currentQ, setCurrentQ] = useState(0);
  const questions = [
     "Tell me about a time you optimized a slow-performing system component.",
     "How do you ensure code quality when working under tight deadlines?",
     "Describe your experience with modern CI/CD pipelines.",
     "What interests you most about this role at ThinkerPlace?"
  ];

  useEffect(() => {
    if (id && profile) {
      const schedule = api.getInterview(id);
      if (schedule && schedule.candidateId === profile.uid) {
         setInterview(schedule);
         const j = api.getJob(schedule.jobId);
         setJob(j);
      }
    }
  }, [id, profile]);
  
  const startReadinessCheck = async () => {
      setStep('readiness');
  };
  
  const startVideoPreview = async () => {
      try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
          streamRef.current = stream;
          if (videoRef.current) {
              videoRef.current.srcObject = stream;
          }
          setReadinessState(s => ({...s, camera: true, mic: true}));
      } catch (e) {
          console.error("Camera access denied", e);
          alert("Camera or Microphone access is required for this video interview. Please allow permissions and try again.");
      }
  };

  useEffect(() => {
     if (step === 'interview') {
         startVideoPreview();
     }
     
     return () => {
         if (streamRef.current) {
             streamRef.current.getTracks().forEach(track => track.stop());
         }
     }
  }, [step]);

  const [uploadProgress, setUploadProgress] = useState(0);

  const startRecording = () => {
      if (!streamRef.current) return;
      setIsRecording(true);
      
      const mediaRecorder = new MediaRecorder(streamRef.current, { mimeType: 'video/webm;codecs=vp8,opus' });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
              chunksRef.current.push(event.data);
          }
      };

      mediaRecorder.start(1000); // chunking every 1 second
  };

  const endRecording = async () => {
      if (mediaRecorderRef.current && isRecording) {
          mediaRecorderRef.current.stop();
      }
      setIsRecording(false);
      setStep('uploading');
      
      if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
      }
      
      try {
          // Wait for the final chunks to be added
          await new Promise(resolve => setTimeout(resolve, 500));
          
          const blob = new Blob(chunksRef.current, { type: 'video/webm' });
          const totalChunks = 5; // We simulate breaking the file into chunks for Drive Upload
          
          let driveFileId = "";
          for (let i = 0; i < totalChunks; i++) {
              setUploadProgress(Math.floor(((i) / totalChunks) * 100));
              
              const res = await fetch("/api/drive/upload", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                      chunkIndex: i,
                      totalChunks,
                      isFinal: i === totalChunks - 1,
                      filename: `Interview_Video_${profile?.name}.webm`,
                      candidateId: profile?.uid
                  })
              });
              const data = await res.json();
              if (data.fileId) driveFileId = data.fileId;
          }
          
          setUploadProgress(100);
          
          if (interview && driveFileId) {
              api.updateInterview(interview.id, { status: 'Completed' });
              
              // Trigger AI Generation for Transcript & Summary based on the video
              fetch("/api/interview/generate-transcript-summary", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                      interviewId: interview.id,
                      candidateName: profile?.name,
                      jobDescription: job?.description,
                      googleDriveFileId: driveFileId
                  })
              }).then(res => res.json()).then(resData => {
                  if (resData.status === "success" && resData.data) {
                      const { fullTranscript, questionWiseTranscript, summary } = resData.data;
                      
                      api.saveTranscript({
                         interviewId: interview.id,
                         candidateId: profile!.uid,
                         applicationId: interview.applicationId,
                         googleDriveFileId: driveFileId,
                         fullTranscript,
                         questionWiseTranscript,
                         transcriptStatus: 'Generated',
                         transcriptLanguage: 'en-US',
                         generatedAt: new Date().toISOString()
                      } as any);

                      api.saveInterviewSummary({
                         interviewId: interview.id,
                         candidateId: profile!.uid,
                         applicationId: interview.applicationId,
                         ...summary,
                         summaryStatus: 'Generated',
                         generatedAt: new Date().toISOString()
                      } as any);
                  }
              }).catch(e => console.error("Could not generate transcript/summary:", e));
          }
          setStep('completed');
          
      } catch (e) {
          console.error("Upload to Drive Failed", e);
          alert("Failed to upload recording to Drive. Please try again or contact HR.");
      }
  };
  
  const getNextQuestion = () => {
      if (currentQ < questions.length - 1) {
          setCurrentQ(q => q + 1);
      } else {
          endRecording();
      }
  };

  if (!interview || !job) {
     return <div className="min-h-[60vh] flex items-center justify-center font-bold text-slate-500">Loading Interview...</div>;
  }

  // Same minimal branding for candidate
  return (
    <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6">
      
      {step === 'instructions' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white border text-center border-slate-200 p-12 rounded-[24px] shadow-lg">
           <Video className="w-16 h-16 mx-auto text-indigo-500 mb-6" />
           <h1 className="text-3xl font-display font-bold text-slate-900 mb-4">Video Interview for {job.title}</h1>
           <p className="text-slate-600 font-medium mb-8 max-w-lg mx-auto leading-relaxed">
             This is an AI-assisted video interview. You will be recorded answering a series of questions. The system relies on video and audio clarity for transcription.
           </p>
           <button onClick={startReadinessCheck} className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg transition-all text-lg">
               Start Readiness Check
           </button>
        </motion.div>
      )}

      {step === 'readiness' && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white border text-center border-slate-200 p-12 rounded-[24px] shadow-lg max-w-2xl mx-auto">
           <ShieldCheck className="w-16 h-16 mx-auto text-indigo-500 mb-6" />
           <h2 className="text-2xl font-bold text-slate-900 mb-2">Check Prerequisites</h2>
           <p className="text-slate-500 font-medium mb-8 max-w-md mx-auto">We need to ensure your audio and video work properly before proceeding.</p>
           
           <div className="space-y-4 mb-8">
               <button onClick={startVideoPreview} className={`w-full flex items-center justify-between p-5 rounded-2xl border-2 ${readinessState.camera ? 'bg-emerald-50 border-emerald-500 text-emerald-700' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'} transition-all`}>
                   <div className="flex items-center gap-4 text-base font-bold"><Camera className="w-6 h-6"/> Grant Camera & Microphone Access</div>
                   {readinessState.camera && <CheckCircle2 className="w-6 h-6" />}
               </button>
               <button onClick={() => setReadinessState(s => ({...s, consent: !s.consent}))} className={`w-full flex items-center justify-between p-5 rounded-2xl border-2 ${readinessState.consent ? 'bg-indigo-50 border-indigo-500 text-indigo-700' : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'} transition-all`}>
                   <div className="flex items-center gap-4 text-left leading-tight"><Heart className="w-6 h-6 shrink-0"/> <span className="text-sm font-bold">I consent to video and audio recording for interview evaluation. I understand the recording will be saved securely for management review.</span></div>
                   <div className={`w-6 h-6 rounded flex items-center justify-center transition-colors ${readinessState.consent ? 'bg-indigo-500 text-white' : 'bg-slate-200'}`}>{readinessState.consent && <CheckCircle2 className="w-4 h-4"/>}</div>
               </button>
           </div>
           
           <button disabled={!readinessState.camera || !readinessState.mic || !readinessState.consent} onClick={() => setStep('interview')} className="w-full py-4 bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-indigo-500 text-white rounded-2xl font-bold shadow-lg shadow-indigo-500/25 transition-all text-lg">
               Start Video Interview
           </button>
        </motion.div>
      )}

      {step === 'interview' && (
         <div className="bg-slate-900 rounded-[32px] overflow-hidden shadow-2xl relative aspect-video flex flex-col">
             
             {/* Actual Video Feed */}
             <div className="flex-1 w-full bg-black relative">
                 <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover transform -scale-x-100" />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                 
                 {/* Top Status */}
                 {isRecording && (
                     <div className="absolute top-6 left-6 z-10 flex items-center gap-3">
                         <div className="bg-red-500/20 border border-red-500 backdrop-blur-md px-4 py-2 rounded-xl flex items-center gap-3">
                             <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-[pulse_1s_ease-in-out_infinite]"></div>
                             <span className="text-white text-xs font-bold uppercase tracking-widest">Recording</span>
                         </div>
                     </div>
                 )}
                 
                 {/* Question Panel */}
                 <div className="absolute bottom-8 left-8 right-8 z-10">
                     <div className="bg-slate-900/80 backdrop-blur-xl p-6 rounded-3xl border border-slate-700/50 max-w-3xl mb-4">
                         <div className="flex flex-col gap-2 mb-2">
                             <p className="text-indigo-400 text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5"><Sparkles className="w-3 h-3"/> Question {currentQ + 1} of {questions.length}</p>
                         </div>
                         <p className="text-white font-medium text-lg lg:text-xl leading-relaxed">{questions[currentQ]}</p>
                     </div>
                     
                     <div className="flex justify-between items-end gap-6">
                         {!isRecording ? (
                            <button onClick={startRecording} className="px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-bold uppercase tracking-widest shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-3">
                                <Video className="w-6 h-6" /> Start Recording
                            </button>
                         ) : (
                             <button onClick={getNextQuestion} className="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold uppercase tracking-widest shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-3">
                                 {currentQ < questions.length - 1 ? 'Next Question' : 'Complete & Save'} <ChevronRight className="w-6 h-6" />
                             </button>
                         )}
                         <div className="flex gap-2 p-2 bg-slate-900/60 backdrop-blur-xl rounded-2xl border border-slate-700">
                             <button className="w-12 h-12 rounded-xl bg-slate-800 text-slate-400 opacity-50 cursor-not-allowed flex items-center justify-center"><Mic className="w-5 h-5"/></button>
                             <button className="w-12 h-12 rounded-xl bg-slate-800 text-slate-400 opacity-50 cursor-not-allowed flex items-center justify-center"><Camera className="w-5 h-5"/></button>
                         </div>
                     </div>
                 </div>
             </div>
         </div>
      )}

      {step === 'uploading' && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white border text-center border-slate-200 p-12 rounded-[24px] shadow-lg max-w-2xl mx-auto">
              <DownloadCloud className="w-16 h-16 mx-auto text-indigo-500 mb-6 animate-bounce" />
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Saving Interview...</h2>
              <p className="text-slate-500 font-medium mb-8 max-w-md mx-auto">Uploading your video recording securely.</p>
              
              <div className="w-full bg-slate-100 rounded-full h-3 mb-2 overflow-hidden border border-slate-200">
                  <motion.div style={{ width: `${uploadProgress}%` }} className="bg-indigo-500 h-full rounded-full transition-all duration-300"></motion.div>
              </div>
              <p className="text-xs text-indigo-600 font-bold mb-4">{Math.max(uploadProgress, 5)}% Uploaded to Drive</p>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest text-center">Do not close window</p>
          </motion.div>
      )}

      {step === 'completed' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white border text-center border-slate-200 p-12 rounded-[24px] shadow-lg max-w-2xl mx-auto">
              <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                 <CheckCircle2 className="w-10 h-10" />
              </div>
              <h2 className="text-3xl font-display font-bold text-slate-900 mb-4">Interview Submitted</h2>
              <p className="text-slate-600 font-medium mb-8 max-w-md mx-auto leading-relaxed">
                  Your video interview has been successfully saved and uploaded. The recruitment team will review your responses and reach out shortly.
              </p>
              <button onClick={() => navigate('/candidate/dashboard')} className="px-8 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-lg transition-all text-sm">
                  Return to Dashboard
              </button>
          </motion.div>
      )}

    </div>
  );
}

export default CandidateAIInterviewPage;
