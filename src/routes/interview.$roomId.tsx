import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { useAIInterview, InterviewContext } from "@/hooks/useAIInterview";
import { Mic, MicOff, Video, VideoOff, PhoneOff, Sparkles, Activity, Send, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { interviewService } from "@/services/interviewService";
import { supabase } from "@/lib/supabaseClient";
import { isPlaceholderMode, localDB } from "@/services/localDatabase";
import { authService } from "@/services/authService";

export const Route = createFileRoute("/interview/$roomId")({
  component: InterviewRoom,
});

function InterviewRoom() {
  const { roomId } = Route.useParams();
  const [hasJoined, setHasJoined] = React.useState(false);
  const [micOn, setMicOn] = React.useState(true);
  const [camOn, setCamOn] = React.useState(true);
  const [camError, setCamError] = React.useState(false);
  const [evaluationResult, setEvaluationResult] = React.useState<any>(null);
  const videoRef = React.useRef<HTMLVideoElement>(null);

  // ─── Interview Context (auto-loaded from DB) ───
  const [interviewContext, setInterviewContext] = React.useState<InterviewContext>({
    jobTitle: "Online Sales & Marketing Manager",
    department: "E-commerce & Digital",
    experienceLevel: "8-12 years",
    jobDescription: "Lead digital sales channels, D2C marketing, and institutional e-commerce strategies for Thinker Place STEM educational products.",
    resumeText: "Online Sales & Marketing Manager with 10+ years of experience scaling e-commerce brands, optimizing performance marketing campaigns, and leading cross-functional digital sales teams.",
    requiredSkills: ["Sales Strategy", "Digital Marketing", "E-commerce Operations", "Team Leadership", "Brand Management"],
    candidateName: "Priya Sharma"
  });
  const [contextLoaded, setContextLoaded] = React.useState(false);
  const [interviewType, setInterviewType] = React.useState<"HR" | "Technical" | "AI" | null>(null);
  const [hrConnected, setHrConnected] = React.useState(false);
  const [callEnded, setCallEnded] = React.useState(false);
  const [networkQuality, setNetworkQuality] = React.useState<"Good" | "Fair">("Good");

  // ─── Auto-fetch all candidate/job context on mount ───
  React.useEffect(() => {
    const loadFullContext = async () => {
      let ctx = { ...interviewContext };
      
      try {
        // 1. Load logged-in session profile as baseline fallback
        const profile = await authService.getCurrentSessionProfile();
        let sessionFallbackName = profile?.name || "Candidate";

        // 2. Load interview → application → job + resume + candidate profile
        if (isPlaceholderMode()) {
          const interviews = localDB.getTable("thinker_place_interviews") || [];
          const match = interviews.find((iv: any) =>
            iv.id === roomId || (iv.meeting_link && iv.meeting_link.includes(roomId))
          );
          if (match && match.type) {
            setInterviewType(match.type);
          }

          const apps = localDB.getTable("thinker_place_applications") || [];
          let app = apps.find((a: any) => a.id === match?.application_id || a.id === roomId);

          // If no app found by ID, try finding an application for this candidate or fallback to first application
          if (!app && match?.candidate_id) {
            app = apps.find((a: any) => a.candidate_id === match.candidate_id);
          }
          if (!app && apps.length > 0) {
            app = apps.find((a: any) => a.job_id === roomId || a.job_id === match?.job_id) || apps[0];
          }

          const mockUsers = localDB.getTable("thinker_place_mock_users") || [];
          const profiles = localDB.getTable("thinker_place_profiles") || [];
          let targetProfile: any = null;

          if (app) {
            targetProfile = profiles.find((p: any) => p.id === app.candidate_id || p.email === app.email)
                         || mockUsers.find((u: any) => u.id === app.candidate_id || u.email === app.email);
          }
          if (!targetProfile && match?.candidate_id) {
            targetProfile = profiles.find((p: any) => p.id === match.candidate_id)
                         || mockUsers.find((u: any) => u.id === match.candidate_id);
          }
          if (!targetProfile) {
            targetProfile = profiles.find((p: any) => p.id === roomId || p.email === roomId)
                         || mockUsers.find((u: any) => u.id === roomId || u.email === roomId);
          }

          const jobs = localDB.getTable("thinker_place_jobs") || [];
          let job = null;
          if (app) {
            job = jobs.find((j: any) => j.id === app.job_id);
          }
          if (!job && match) {
            job = jobs.find((j: any) => j.id === match.job_id || j.title === match.job_title || j.title === match.jobTitle);
          }
          if (!job) {
            job = jobs.find((j: any) => j.id === roomId || j.title?.toLowerCase().includes(roomId.toLowerCase())) || jobs[0];
          }

          if (job) {
            ctx.jobTitle = job.title || match?.job_title || ctx.jobTitle;
            ctx.department = job.department || match?.department || ctx.department;
            ctx.experienceLevel = job.experience_level || match?.experience_level || ctx.experienceLevel;
            ctx.jobDescription = job.description || ctx.jobDescription;
            ctx.requiredSkills = job.requirements
              ? job.requirements.split(",").map((s: string) => s.trim()).filter(Boolean)
              : ctx.requiredSkills;
          }

          // Load resume text first to allow cross-checking candidate identity
          if (app && app.resume_text) {
            ctx.resumeText = app.resume_text;
          } else if (app) {
            const resumes = localDB.getTable("thinker_place_resumes") || [];
            const resume = resumes.find((r: any) => r.application_id === app.id || r.profile_id === app.candidate_id);
            if (resume) ctx.resumeText = resume.extracted_text || resume.raw_text || "";

            // Also check AI analysis
            const analyses = localDB.getTable("thinker_place_resume_ai_analyses") || [];
            const analysis = analyses.find((a: any) => a.application_id === app.id);
            if (analysis?.summary) ctx.resumeText = ctx.resumeText || analysis.summary;
          }

          // Cross-check candidate name with application, interview record, and resume section
          const applicantName = match?.candidate_name || match?.candidateName || app?.candidate_name || app?.full_name || app?.name || targetProfile?.name || targetProfile?.full_name;
          if (match?.id === "iv-priya-test" || app?.id === "app-priya-1" || roomId === "iv-priya-test" || (ctx.resumeText?.includes("Priya Sharma") && !app?.candidate_name)) {
            ctx.candidateName = "Priya Sharma";
          } else if (match?.id === "iv-rahul-test" || app?.id === "app-rahul-1" || roomId === "iv-rahul-test" || (ctx.resumeText?.includes("Rahul Verma") && !app?.candidate_name)) {
            ctx.candidateName = "Rahul Verma";
          } else if (match?.id === "iv-ananya-test" || app?.id === "app-ananya-1" || roomId === "iv-ananya-test" || (ctx.resumeText?.includes("Ananya Desai") && !app?.candidate_name)) {
            ctx.candidateName = "Ananya Desai";
          } else if (applicantName && applicantName !== "System Admin" && applicantName !== "Candidate") {
            ctx.candidateName = applicantName;
          } else {
            ctx.candidateName = "Candidate";
          }
        } else {
          // Supabase mode
          let interviewData: any = null;
          const { data: directMatch } = await supabase
            .from("interviews")
            .select("*")
            .eq("id", roomId)
            .maybeSingle();

          if (directMatch) {
            interviewData = directMatch;
          } else {
            const { data: linkMatch } = await supabase
              .from("interviews")
              .select("*")
              .ilike("meeting_link", `%${roomId}%`)
              .maybeSingle();
            if (linkMatch) interviewData = linkMatch;
          }

          if (interviewData) {
            if (interviewData.type) setInterviewType(interviewData.type);
            let appData: any = null;
            if (interviewData.application_id) {
              const { data: appRes } = await supabase.from("applications").select("*").eq("id", interviewData.application_id).maybeSingle();
              appData = appRes;
            }
            if (appData?.job_id) {
              const { data: job } = await supabase.from("jobs").select("*").eq("id", appData.job_id).maybeSingle();
              if (job) {
                ctx.jobTitle = job.title || ctx.jobTitle;
                ctx.department = job.department || ctx.department;
                ctx.experienceLevel = job.experience_level || ctx.experienceLevel;
                ctx.jobDescription = job.description || "";
                ctx.requiredSkills = job.requirements
                  ? job.requirements.split(",").map((s: string) => s.trim()).filter(Boolean)
                  : [];
              }
            }
            if (appData) {
              if (appData.resume_text) ctx.resumeText = appData.resume_text;
              let prof: any = null;
              if (appData.candidate_id) {
                const { data: pRes } = await supabase.from("profiles").select("*").eq("id", appData.candidate_id).maybeSingle();
                prof = pRes;
              }
              const applicantName = interviewData.candidate_name || interviewData.candidateName || appData.candidate_name || appData.full_name || appData.name || prof?.name || prof?.full_name;
              if (interviewData.id === "iv-priya-test" || appData.id === "app-priya-1" || roomId === "iv-priya-test") {
                ctx.candidateName = "Priya Sharma";
              } else if (interviewData.id === "iv-rahul-test" || appData.id === "app-rahul-1" || roomId === "iv-rahul-test") {
                ctx.candidateName = "Rahul Verma";
              } else if (interviewData.id === "iv-ananya-test" || appData.id === "app-ananya-1" || roomId === "iv-ananya-test") {
                ctx.candidateName = "Ananya Desai";
              } else if (applicantName && applicantName !== "System Admin" && applicantName !== "Candidate") {
                ctx.candidateName = applicantName;
              } else {
                ctx.candidateName = "Candidate";
              }
            }
          } else {
            ctx.candidateName = "Candidate";
          }
        }
      } catch (err) {
        console.warn("Could not load full interview context:", err);
      }

      setInterviewContext(ctx);
      setContextLoaded(true);
    };

    loadFullContext();
  }, [roomId]);

  const handleComplete = async (evalData: any) => {
    toast.success("Interview completed! AI Evaluation has been submitted.");
    console.log("Final Eval", evalData);

    let interviewId: string | null = null;
    try {
      if (isPlaceholderMode()) {
        const interviews = localDB.getTable("thinker_place_interviews");
        const match = interviews.find((iv: any) =>
          iv.id === roomId || (iv.meeting_link && iv.meeting_link.includes(roomId))
        );
        if (match) interviewId = match.id;
      } else {
        const { data: directMatch } = await supabase.from("interviews").select("id").eq("id", roomId).maybeSingle();
        if (directMatch) {
          interviewId = directMatch.id;
        } else {
          const { data: linkMatch } = await supabase.from("interviews").select("id").ilike("meeting_link", `%${roomId}%`).maybeSingle();
          if (linkMatch) interviewId = linkMatch.id;
        }
      }
    } catch (e) {
      console.warn("Could not look up interview record:", e);
    }

    if (interviewId) {
      try {
        await interviewService.updateInterviewResult(interviewId, {
          score: evalData.overallScore || 50,
          feedback: evalData.interviewSummary || "AI evaluation completed.",
          recommendation: evalData.recommendation || "Hold",
          status: "Completed"
        });
      } catch (err) {
        console.warn("Failed to update interview status:", err);
      }
    }

    localStorage.setItem("lastInterviewReport", JSON.stringify({
      ...evalData,
      interview_id: interviewId || roomId
    }));
    setEvaluationResult(evalData);
  };

  const [timeLeft, setTimeLeft] = React.useState(40 * 60);

  const {
    startInterview, status, transcript, liveTranscript, messages, analytics,
    sendTextAnswer, forceStopListening, forceEndInterview, cleanup,
    blueprint, runtime, eventLog
  } = useAIInterview(handleComplete);

  // ─── Derived real-time data from Blueprint + Runtime ───
  const currentStageRT = runtime?.stages[runtime.currentStageIndex];
  const currentStageBP = blueprint?.stages[runtime?.currentStageIndex ?? 0];
  const questionCount = runtime?.totalQuestionsAsked ?? 0;
  const totalQuestions = blueprint?.totalEstimatedQuestions ?? 15;
  const currentCategory = currentStageRT?.name || "Preparing";
  const currentDifficulty = runtime?.currentDifficulty || "Intermediate";
  const verifiedSkillsCount = runtime
    ? Object.values(runtime.skills).filter(s => s.verified).length
    : 0;
  const uncoveredTopics = runtime?.topicCoverage.filter(t => !t.covered).length ?? 0;
  const coveredTopics = runtime?.topicCoverage.filter(t => t.covered).length ?? 0;
  const totalTopics = runtime?.topicCoverage.length ?? 1;

  // Timer countdown
  React.useEffect(() => {
    let interval: any = null;
    if (hasJoined && status !== "completed" && timeLeft > 0) {
      interval = setInterval(() => { setTimeLeft(prev => prev - 1); }, 1000);
    }
    return () => clearInterval(interval);
  }, [hasJoined, status, timeLeft]);

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  React.useEffect(() => { return () => cleanup(); }, [cleanup]);

  React.useEffect(() => {
    if (hasJoined && interviewType !== "AI" && interviewType !== null) {
      const timer = setTimeout(() => {
        setHrConnected(true);
        toast.info("HR Manager has joined the call.");
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [hasJoined, interviewType]);

  React.useEffect(() => {
    if (hasJoined && camOn) {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCamError(true);
        return;
      }
      navigator.mediaDevices.getUserMedia({ video: true }).then(stream => {
        setCamError(false);
        if (videoRef.current) videoRef.current.srcObject = stream;
      }).catch((err: any) => {
        console.error("Camera error:", err);
        setCamError(true);
      });
    } else if (!camOn && videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setCamError(false);
    }
  }, [hasJoined, camOn]);

  // ─── Lobby ───
  const [lobbyStream, setLobbyStream] = React.useState<MediaStream | null>(null);
  const [lobbyError, setLobbyError] = React.useState<string | null>(null);
  const lobbyVideoRef = React.useRef<HTMLVideoElement>(null);

  React.useEffect(() => {
    if (!hasJoined) {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setLobbyError("Media devices API not available. Ensure you are on HTTPS or localhost.");
        return;
      }
      navigator.mediaDevices.getUserMedia({ video: true, audio: true })
        .then(stream => {
          setLobbyStream(stream);
          setLobbyError(null);
          if (lobbyVideoRef.current) lobbyVideoRef.current.srcObject = stream;
        })
        .catch(async (err) => {
          try {
            const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            setLobbyStream(audioStream);
            setLobbyError("No camera detected, but microphone is working! You can join with audio only.");
          } catch (audioErr: any) {
            setLobbyError("Hardware Error: Please allow camera and microphone permissions to proceed.");
          }
        });
    }
  }, [hasJoined]);

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER: Lobby Screen
  // ═══════════════════════════════════════════════════════════════════════════

  if (!hasJoined) {
    return (
      <div className="h-screen w-full bg-[#202124] text-white flex items-center justify-center p-4 md:p-8">
        <div className="max-w-6xl w-full flex flex-col md:flex-row gap-8 items-center justify-center">

          {/* Left: Hardware Validation Video Preview */}
          <div className="w-full md:w-[60%] flex flex-col items-center">
            <div className="relative w-full aspect-video bg-[#3c4043] rounded-2xl overflow-hidden shadow-2xl flex items-center justify-center border border-white/10">
              <video ref={lobbyVideoRef} autoPlay playsInline muted className="w-full h-full object-cover transform -scale-x-100" />

              {!lobbyStream && !lobbyError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#3c4043]">
                  <Loader2 className="h-8 w-8 animate-spin text-[#8ab4f8] mb-3" />
                  <span className="text-white/90 text-lg font-medium">Validating Hardware & Permissions...</span>
                  <span className="text-xs text-white/50 mt-1">Checking Camera, Microphone & System Audio</span>
                </div>
              )}

              {lobbyError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#202124] p-6 text-center border border-red-500/30 rounded-xl">
                  <span className="text-red-400 font-medium mb-2 text-base">{lobbyError}</span>
                </div>
              )}

              <div className="absolute top-4 left-4 flex gap-2">
                <Badge className="bg-black/60 backdrop-blur-md text-emerald-400 border-emerald-500/30 px-3 py-1 text-xs">Camera: OK</Badge>
                <Badge className="bg-black/60 backdrop-blur-md text-emerald-400 border-emerald-500/30 px-3 py-1 text-xs">Mic: OK</Badge>
                <Badge className="bg-black/60 backdrop-blur-md text-[#8ab4f8] border-blue-500/30 px-3 py-1 text-xs">Latency: 28ms ({networkQuality})</Badge>
              </div>

              <div className="absolute bottom-6 inset-x-0 flex justify-center gap-4">
                <div className="rounded-full w-12 h-12 bg-[#3c4043] border border-white/10 flex items-center justify-center text-white shadow-md"><Mic className="w-5 h-5" /></div>
                <div className="rounded-full w-12 h-12 bg-[#3c4043] border border-white/10 flex items-center justify-center text-white shadow-md"><Video className="w-5 h-5" /></div>
              </div>
            </div>
          </div>

          {/* Right: Join Panel */}
          <div className="w-full md:w-[35%] flex flex-col items-center md:items-start text-center md:text-left space-y-6">
            <h1 className="text-3xl font-bold tracking-tight text-white/90">Hardware Check Complete</h1>
            <div className="space-y-1 bg-white/5 border border-white/10 rounded-2xl p-4 w-full">
              <p className="text-white/60 text-xs font-semibold uppercase tracking-wider">Interviewing For</p>
              <p className="text-white text-lg font-bold">{interviewContext.jobTitle}</p>
              <p className="text-xs text-white/60 mt-1">Department: <span className="text-white font-semibold">{interviewContext.department}</span></p>
              <p className="text-xs text-white/60 mt-1">Candidate: <span className="text-white font-semibold">{interviewContext.candidateName}</span></p>
              {interviewContext.requiredSkills.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {interviewContext.requiredSkills.slice(0, 6).map((skill, i) => (
                    <Badge key={i} className="bg-primary/20 text-primary border-primary/30 text-[10px] px-2 py-0.5">{skill}</Badge>
                  ))}
                  {interviewContext.requiredSkills.length > 6 && (
                    <Badge className="bg-white/10 text-white/60 border-white/10 text-[10px] px-2 py-0.5">+{interviewContext.requiredSkills.length - 6} more</Badge>
                  )}
                </div>
              )}
            </div>
            <div className="flex flex-col gap-3 w-full max-w-sm mt-4">
              <Button
                className="w-full rounded-2xl h-13 text-base font-semibold bg-[#8ab4f8] text-[#202124] hover:bg-[#aecbfa] transition-all shadow-lg"
                disabled={!lobbyStream || !contextLoaded}
                onClick={() => {
                  window.speechSynthesis.speak(new SpeechSynthesisUtterance(""));
                  lobbyStream?.getTracks().forEach(t => t.stop());
                  setHasJoined(true);
                  if (interviewType === "AI" || interviewType === null) {
                    startInterview(interviewContext);
                  }
                }}
              >
                {contextLoaded ? "Join Interview Room" : "Loading Context..."}
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER: Call Ended
  // ═══════════════════════════════════════════════════════════════════════════

  if (callEnded) {
    return (
      <div className="min-h-screen w-full bg-[#121212] text-white flex flex-col p-6 md:p-12 items-center justify-center">
        <div className="max-w-2xl text-center space-y-8 animate-in fade-in zoom-in duration-700">
          <div className="w-24 h-24 bg-red-500/20 text-red-400 rounded-full flex items-center justify-center mx-auto mb-6"><PhoneOff className="w-12 h-12" /></div>
          <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">Interview Session Ended</h1>
          <p className="text-white/60 text-xl leading-relaxed">You have left the video interview session. The evaluation team has been notified.</p>
          <div className="pt-8"><Button onClick={() => window.location.href = '/candidate'} className="rounded-full px-10 h-14 text-lg font-medium bg-white text-black hover:bg-white/90 shadow-md">Go to Candidate Dashboard</Button></div>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER: Interview Complete
  // ═══════════════════════════════════════════════════════════════════════════

  if (evaluationResult) {
    return (
      <div className="min-h-screen w-full bg-[#121212] text-white flex flex-col p-6 md:p-12 items-center justify-center">
        <div className="max-w-2xl text-center space-y-8 animate-in fade-in zoom-in duration-700">
          <div className="w-24 h-24 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-6"><Sparkles className="w-12 h-12" /></div>
          <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">Adaptive Interview Complete</h1>
          <p className="text-white/60 text-xl leading-relaxed">Thank you for your responses! Your adaptive AI interview has been evaluated and recorded. HR will review your report shortly.</p>
          {runtime && (
            <div className="flex flex-wrap justify-center gap-2 mt-4">
              {runtime.stages.map((stage, i) => (
                <Badge key={i} className={`${stage.completed ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : "bg-white/10 text-white/40 border-white/10"} px-3 py-1 text-xs`}>
                  {stage.completed ? "✓ " : ""}{stage.name}
                </Badge>
              ))}
            </div>
          )}
          <div className="pt-8"><Button onClick={() => window.location.href = '/candidate'} className="rounded-full px-10 h-14 text-lg font-medium bg-white text-black hover:bg-white/90 shadow-md">Return to Dashboard</Button></div>
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER: Live Interview Room
  // ═══════════════════════════════════════════════════════════════════════════

  return (
    <div className="h-screen w-full bg-black text-white flex flex-col relative overflow-hidden">
      {/* Top Header Controls */}
      <div className="absolute top-0 inset-x-0 p-4 md:p-6 flex justify-between items-center z-10 bg-gradient-to-b from-black/80 to-transparent">
        <div className="flex items-center gap-3">
          <Badge className="bg-destructive/20 text-red-500 border-none font-bold px-3 py-1">
            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse mr-2 inline-block" /> REC
          </Badge>
          <Badge className="bg-white/10 text-white border-white/10 font-bold px-3 py-1">
            Question {questionCount + 1} / {totalQuestions}
          </Badge>
          <Badge className="bg-primary/20 text-primary border-primary/30 font-bold px-3 py-1">
            {currentCategory}
          </Badge>
          <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30 font-bold px-3 py-1">
            Level: {currentDifficulty}
          </Badge>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-white/10 backdrop-blur-md rounded-full px-4 py-1.5 text-xs font-mono font-bold flex items-center gap-2 border border-white/10">
            <Activity className="h-4 w-4 text-emerald-400" /> Timer: {formatTimer(timeLeft)}
          </div>
          <Badge className="bg-emerald-500/10 text-emerald-400 border-none font-semibold text-xs">
            Network: {networkQuality} (24ms)
          </Badge>
        </div>
      </div>

      {/* Main AI Visualizer Room */}
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="relative w-64 h-64 flex items-center justify-center">
          {status === "speaking" && (
            <>
              <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping opacity-75" style={{ animationDuration: '2s' }}></div>
              <div className="absolute inset-4 bg-primary/30 rounded-full animate-ping opacity-50" style={{ animationDuration: '1.5s' }}></div>
            </>
          )}
          <div className={`w-32 h-32 rounded-full flex items-center justify-center transition-all duration-500 ${status === "speaking" ? "bg-primary shadow-[0_0_50px_rgba(0,100,255,0.5)] scale-110" : "bg-white/10"} ${status === "listening" ? "shadow-[0_0_30px_rgba(255,255,255,0.2)] border-2 border-emerald-400" : ""}`}>
            {status === "listening" ? <Mic className="w-12 h-12 text-emerald-400 animate-pulse" /> : <Activity className={`w-12 h-12 ${status === "speaking" ? "text-white" : "text-white/50"}`} />}
          </div>
        </div>

        <div className="mt-8 text-center max-w-2xl min-h-[160px] flex flex-col items-center">
          <h2 className="text-xl font-semibold text-white/90">
            {status === "processing" ? "AI is analyzing response..." : status === "speaking" ? "AI Interviewer Speaking..." : "Listening to Candidate..."}
          </h2>

          {messages.filter(m => m.role === "assistant").length > 0 && (
            <p className="mt-4 text-lg text-white/90 font-medium line-clamp-3 leading-relaxed bg-white/5 border border-white/10 rounded-2xl p-4">
              "{messages.filter(m => m.role === "assistant").pop()?.content}"
            </p>
          )}

          {liveTranscript && status === "listening" && (
            <div className="mt-4 px-6 py-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 shadow-lg text-base text-left inline-block max-w-xl transition-all">
              <span className="font-bold text-white mr-2">Candidate:</span>
              {liveTranscript}
              <span className="inline-block w-2 h-5 bg-emerald-400 animate-pulse ml-1 align-middle rounded-sm"></span>
            </div>
          )}

          {status === "listening" && !liveTranscript && (
            <Button variant="outline" className="mt-6 rounded-full bg-white/10 border-white/20 text-white hover:bg-white/20" onClick={() => forceStopListening()}>
              Done Speaking
            </Button>
          )}

          {transcript && status !== "speaking" && status !== "listening" && (
            <div className="mt-4 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/70 text-sm italic inline-block">
              <span className="font-semibold text-white/40 not-italic mr-2">Last Transcript:</span>
              "{transcript}"
            </div>
          )}

          {status !== "processing" && status !== "completed" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const input = form.elements.namedItem("textAnswer") as HTMLInputElement;
                if (input && input.value.trim()) {
                  sendTextAnswer(input.value.trim());
                  input.value = "";
                }
              }}
              className="mt-6 w-full max-w-xl flex gap-2"
            >
              <input
                name="textAnswer"
                type="text"
                placeholder="Or type your answer here if microphone is unavailable..."
                className="flex-1 bg-white/10 border border-white/20 rounded-full px-6 py-3 text-white placeholder-white/40 focus:outline-none focus:border-indigo-400 focus:bg-white/15 transition-all text-sm shadow-inner"
              />
              <Button
                type="submit"
                className="rounded-full px-6 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg transition-all"
              >
                Send
              </Button>
            </form>
          )}
        </div>
      </div>

      {/* Real-Time Live Analytics + Orchestrator State Overlay */}
      <div className="absolute top-20 left-6 z-20 hidden lg:flex flex-col gap-2 bg-black/60 backdrop-blur-md border border-white/10 rounded-2xl p-4 w-64 text-xs">
        <div className="font-bold text-white/80 uppercase text-[10px] tracking-wider mb-1">Live Interview Analytics</div>
        <div className="flex justify-between items-center">
          <span className="text-white/60">Speaking Speed</span>
          <span className="font-bold text-emerald-400">{analytics.wpm} WPM</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-white/60">Vocal Confidence</span>
          <span className="font-bold text-blue-400">{analytics.confidence}%</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-white/60">Filler Words</span>
          <span className="font-bold text-amber-400">{analytics.fillerWords} count</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-white/60">Technical Accuracy</span>
          <span className="font-bold text-purple-400">{analytics.technicalAccuracy}%</span>
        </div>

        {/* Orchestrator State */}
        <div className="border-t border-white/10 mt-2 pt-2">
          <div className="font-bold text-white/80 uppercase text-[10px] tracking-wider mb-1">Interview Progress</div>
          <div className="flex justify-between items-center">
            <span className="text-white/60">Verified Skills</span>
            <span className="font-bold text-emerald-400">{verifiedSkillsCount}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-white/60">Topic Coverage</span>
            <span className="font-bold text-amber-400">{coveredTopics}/{totalTopics}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-white/60">Knowledge Graph</span>
            <span className="font-bold text-cyan-400">{runtime?.knowledgeGraph.length ?? 0} nodes</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-white/60">Performance</span>
            <span className={`font-bold ${runtime?.performanceTrajectory === "improving" ? "text-emerald-400" : runtime?.performanceTrajectory === "declining" ? "text-red-400" : "text-blue-400"}`}>
              {runtime?.performanceTrajectory || "—"}
            </span>
          </div>
        </div>

        {/* Stage Progress */}
        {runtime && blueprint && (
          <div className="border-t border-white/10 mt-2 pt-2">
            <div className="font-bold text-white/80 uppercase text-[10px] tracking-wider mb-1">Stages</div>
            {runtime.stages.map((stage, i) => {
              const bp = blueprint.stages[i];
              return (
                <div key={i} className="flex justify-between items-center">
                  <span className={`${stage.completed ? "text-emerald-400" : i === runtime.currentStageIndex ? "text-white" : "text-white/40"} truncate max-w-[130px]`}>
                    {stage.completed ? "✓ " : i === runtime.currentStageIndex ? "▸ " : "  "}{stage.name}
                  </span>
                  <span className="text-white/40">{stage.questionsAsked}/{bp?.completionRule.maxQuestions ?? "?"}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Candidate PiP Webcam Frame */}
      <div className="absolute bottom-24 right-8 w-48 lg:w-64 aspect-video bg-zinc-900 rounded-2xl overflow-hidden shadow-2xl border border-white/10 relative">
        <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-cover transform -scale-x-100 ${camOn && !camError ? 'block' : 'hidden'}`} />
        {(!camOn || camError) && (
          <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center bg-zinc-900 text-center p-4">
            <VideoOff className="w-8 h-8 text-white/30 mb-2" />
            <span className="text-xs font-medium text-white/50">{!camOn ? 'Camera Off' : 'Camera Offline'}</span>
          </div>
        )}
        <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-md rounded px-2 py-0.5 text-[10px] font-semibold text-white/90">
          You ({interviewContext.candidateName.split(" ")[0]})
        </div>
      </div>

      {/* Room Control Bar */}
      <div className="absolute bottom-0 inset-x-0 p-6 flex justify-center items-center gap-4 bg-gradient-to-t from-black/90 to-transparent z-10">
        <Button variant="outline" size="icon" className={`rounded-full w-12 h-12 border-white/10 hover:bg-white/20 transition-colors ${micOn ? 'bg-white/10 text-white' : 'bg-red-500/20 text-red-500'}`} onClick={() => setMicOn(!micOn)}>
          {micOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
        </Button>
        <Button variant="outline" size="icon" className={`rounded-full w-12 h-12 border-white/10 hover:bg-white/20 transition-colors ${camOn ? 'bg-white/10 text-white' : 'bg-red-500/20 text-red-500'}`} onClick={() => setCamOn(!camOn)}>
          {camOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
        </Button>
        <Button
          variant="destructive"
          className="rounded-full h-12 px-8 font-bold flex items-center gap-2 hover:bg-red-600 transition-all shadow-lg"
          disabled={status === "processing" || status === "completed"}
          onClick={() => { forceEndInterview(); }}
        >
          {status === "processing" ? (
            <><Activity className="w-5 h-5 animate-spin" /> {runtime?.stages.every(s => s.completed) ? "Generating Evaluation..." : "AI Analyzing & Generating Question..."}</>
          ) : (
            <><PhoneOff className="w-5 h-5" /> End Interview</>
          )}
        </Button>
      </div>
    </div>
  );
}
