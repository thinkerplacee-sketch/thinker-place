// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { api, SeniorAssessment, ApplicationContext, Job } from '../../../lib/db';
import { motion } from 'motion/react';
import { Clock, CheckCircle2, ChevronRight, AlertCircle, Send, PlayCircle, ShieldCheck } from 'lucide-react';
import { AppBackgroundShell, PremiumGlassCard } from '../../../components/AccountModuleShared';

export function CandidateAssessmentPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile: authProfile } = useAuth();
  
  const [assessment, setAssessment] = useState<SeniorAssessment | null>(null);
  const [application, setApplication] = useState<ApplicationContext | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  useEffect(() => {
    if (id) {
      const ast = api.getAssessment(id);
      if (ast) {
        setAssessment(ast);
        setAnswers(ast.answers || {});
        
        const apps = api.getAllApplications();
        const app = apps.find(a => a.id === ast.applicationId);
        if (app) {
          setApplication(app);
          const j = api.getJob(app.jobId);
          if (j) setJob(j);
        }
        
        if (ast.status === 'In Progress' && ast.startedAt) {
          const elapsed = (Date.now() - new Date(ast.startedAt).getTime()) / 1000;
          const remaining = ast.durationMinutes * 60 - elapsed;
          setTimeLeft(remaining > 0 ? remaining : 0);
        } else if (ast.status === 'Assigned') {
           setTimeLeft(ast.durationMinutes * 60);
        }
      }
    }
  }, [id]);

  useEffect(() => {
    let timer: any;
    if (assessment?.status === 'In Progress' && timeLeft !== null && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev !== null && prev > 0 ? prev - 1 : 0);
      }, 1000);
    } else if (timeLeft === 0 && assessment?.status === 'In Progress') {
      handleSubmit(true);
    }
    return () => clearInterval(timer);
  }, [timeLeft, assessment?.status]);

  if (!assessment || !job) {
    return <div className="p-8 text-center">Loading Assessment...</div>;
  }

  const handleStart = () => {
    api.updateAssessment(assessment.id, { 
      status: 'In Progress', 
      startedAt: new Date().toISOString() 
    });
    setAssessment({ ...assessment, status: 'In Progress', startedAt: new Date().toISOString() });
    api.updateApplicationStage(assessment.applicationId, 'Assessment In Progress');
  };

  const handleAnswerChange = (text: string) => {
    const qid = assessment.questions[activeQuestionIdx].id;
    const newAnswers = { ...answers, [qid]: text };
    setAnswers(newAnswers);
    // Auto-save
    api.updateAssessment(assessment.id, { answers: newAnswers });
  };

  const nextQuestion = () => {
    if (activeQuestionIdx < assessment.questions.length - 1) {
      setActiveQuestionIdx(activeQuestionIdx + 1);
    }
  };

  const prevQuestion = () => {
    if (activeQuestionIdx > 0) {
      setActiveQuestionIdx(activeQuestionIdx - 1);
    }
  };

  const handleSubmit = async (force: boolean = false) => {
    if (!force) {
      const unanswered = assessment.questions.some(q => !answers[q.id] || answers[q.id].trim() === '');
      if (unanswered) {
         if (!window.confirm("You have unanswered questions. Are you sure you want to submit?")) return;
      } else {
         if (!window.confirm("Ready to submit your final assessment?")) return;
      }
    }

    setIsSubmitting(true);
    try {
       api.updateAssessment(assessment.id, { 
         status: 'Submitted', 
         submittedAt: new Date().toISOString(),
         answers
       });
       
       api.updateApplicationStage(assessment.applicationId, 'Assessment Submitted');
       
       api.createAuditLog({
         actorId: authProfile?.uid || 'candidate',
         actorName: authProfile?.name || 'Candidate', actorRole: 'Candidate',
         action: 'Assessment Completed',
         module: 'Assessments',
         applicationId: assessment.applicationId,
         jobId: job.id,
         actionLabel: 'Candidate completed and submitted the assessment.'
       });
       
       // Trigger Evaluation
       const res = await fetch('/api/assessment/evaluate', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({
           jobDescription: job.description,
           questions: assessment.questions,
           answers: answers
         })
       });
       
       const data = await res.json();
       if (data.status === 'success' && data.data) {
          api.updateAssessment(assessment.id, {
            status: 'Under Review',
            aiEvaluation: data.data
          });
          api.updateApplicationStage(assessment.applicationId, 'Assessment Under Review');
       }
       
       navigate('/candidate/dashboard');
    } catch(err) {
       console.error("Submission failed", err);
       alert("Failed to submit assessment.");
    } finally {
       setIsSubmitting(false);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (assessment.status === 'Submitted' || assessment.status === 'Under Review' || assessment.status === 'Passed' || assessment.status === 'Failed') {
    return (
      <div className="flex-1 flex flex-col min-h-screen bg-slate-50 items-center justify-center p-8">
         <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mb-6">
           <CheckCircle2 className="w-8 h-8 text-emerald-600" />
         </div>
         <h1 className="text-3xl font-bold font-display text-slate-900 mb-2">Assessment Completed</h1>
         <p className="text-slate-500 font-medium max-w-md text-center">Your assessment answers have been recorded securely. HR will review your submission shortly.</p>
         <button onClick={() => navigate('/candidate/dashboard')} className="mt-8 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-sm">
           Return to Dashboard
         </button>
      </div>
    );
  }

  if (assessment.status === 'Assigned') {
    return (
      <div className="flex-1 min-h-screen bg-slate-50 py-12 px-6">
        <div className="max-w-3xl mx-auto bg-white rounded-3xl p-10 border border-slate-200 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 to-purple-500" />
          <h1 className="text-3xl font-display font-bold text-slate-900 mb-2">Senior Role Assessment</h1>
          <p className="text-slate-500 text-sm font-medium mb-8">For the position of {job.title}</p>
          
          <div className="grid grid-cols-2 gap-6 mb-8">
            <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
               <div className="flex items-center gap-2 text-slate-500 mb-1"><Clock className="w-4 h-4" /> <span className="text-xs font-bold uppercase tracking-wider">Duration</span></div>
               <p className="text-lg font-bold text-slate-900">{assessment.durationMinutes} Minutes</p>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl">
               <div className="flex items-center gap-2 text-slate-500 mb-1"><ShieldCheck className="w-4 h-4" /> <span className="text-xs font-bold uppercase tracking-wider">Format</span></div>
               <p className="text-lg font-bold text-slate-900">{assessment.questions.length} Scenario Cases</p>
            </div>
          </div>
          
          <div className="prose prose-sm text-slate-600 mb-10 max-w-none">
            <p className="font-bold text-slate-800">Important Instructions:</p>
            <ul className="list-disc pl-5 mt-2 space-y-1">
              <li>This assessment maps directly to competencies for the {job.roleLevel} level.</li>
              <li>Once started, the timer cannot be paused. Ensure you have a stable connection.</li>
              <li>Your answers are auto-saved locally during the session.</li>
              <li>Detailed qualitative answers provide the best signals.</li>
              <li>There are no 'trick' answers; we are looking for your authentic leadership approach.</li>
            </ul>
          </div>
          
          <div className="flex items-center justify-end">
            <button onClick={handleStart} className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-sm transition-colors flex items-center gap-2">
              <PlayCircle className="w-5 h-5" /> Start Assessment Timer
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currQ = assessment.questions[activeQuestionIdx];

  return (
    <div className="flex-1 flex flex-col h-screen bg-slate-50">
       <header className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-lg font-bold text-slate-900">Leadership Assessment</h1>
            <p className="text-xs font-medium text-slate-500">{job.title}</p>
          </div>
          <div className="flex items-center gap-6">
             <div className="flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
               <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">Auto-Saving</span>
             </div>
             <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full font-bold text-sm ${timeLeft !== null && timeLeft < 300 ? 'bg-red-50 text-red-600' : 'bg-slate-100 text-slate-700'}`}>
               <Clock className="w-4 h-4" /> {timeLeft !== null ? formatTime(timeLeft) : '--:--'}
             </div>
          </div>
       </header>
       
       <main className="flex-1 overflow-hidden flex">
          <div className="w-64 bg-white border-r border-slate-200 overflow-y-auto shrink-0 hidden md:block">
            <div className="p-4 border-b border-slate-100">
               <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Questions Map</h3>
            </div>
            <div className="p-2 space-y-1">
              {assessment.questions.map((q, i) => (
                <button
                  key={q.id}
                  onClick={() => setActiveQuestionIdx(i)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-bold flex items-center justify-between transition-colors ${i === activeQuestionIdx ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}
                >
                  <span>Case {i + 1}</span>
                  {answers[q.id]?.trim().length > 0 && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 md:p-8">
             <div className="max-w-3xl mx-auto">
               <motion.div 
                 key={currQ.id}
                 initial={{ opacity: 0, x: 20 }}
                 animate={{ opacity: 1, x: 0 }}
                 transition={{ duration: 0.3 }}
                 className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8"
               >
                  <div className="flex items-center gap-2 mb-6">
                    <span className="px-2 py-1 bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase tracking-widest rounded border border-indigo-100">{currQ.type}</span>
                    <span className="text-xs font-bold text-slate-400">Question {activeQuestionIdx + 1} of {assessment.questions.length}</span>
                  </div>
                  
                  <h2 className="text-lg font-medium text-slate-900 leading-relaxed mb-8">{currQ.text}</h2>
                  
                  <div className="relative">
                    <textarea 
                      value={answers[currQ.id] || ''}
                      onChange={(e) => handleAnswerChange(e.target.value)}
                      placeholder="Type your comprehensive response here..."
                      className="w-full h-64 p-4 border border-slate-200 hover:border-slate-300 focus:border-indigo-500 rounded-xl text-sm leading-relaxed resize-none bg-slate-50 focus:bg-white outline-none shadow-sm transition-colors font-medium text-slate-800"
                    />
                    <div className="absolute bottom-4 right-4 text-xs font-bold text-slate-400">
                      {answers[currQ.id]?.length || 0} chars
                    </div>
                  </div>
               </motion.div>
               
               <div className="mt-6 flex items-center justify-between">
                  <button 
                    onClick={prevQuestion} 
                    disabled={activeQuestionIdx === 0}
                    className="px-6 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold shadow-sm hover:bg-slate-50 disabled:opacity-50 transition-colors"
                  >
                    Previous Case
                  </button>
                  
                  {activeQuestionIdx === assessment.questions.length - 1 ? (
                    <button 
                      onClick={() => handleSubmit(false)}
                      disabled={isSubmitting}
                      className="px-8 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-sm transition-colors flex items-center gap-2"
                    >
                      {isSubmitting ? 'Evaluating...' : 'Submit Evaluation'} <Send className="w-4 h-4" />
                    </button>
                  ) : (
                    <button 
                      onClick={nextQuestion}
                      className="px-8 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold shadow-sm transition-colors flex items-center gap-2"
                    >
                      Next Case <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
               </div>
             </div>
          </div>
       </main>
    </div>
  );
}
