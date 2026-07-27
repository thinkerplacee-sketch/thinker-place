import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { useAIInterview, InterviewContext } from "@/hooks/useAIInterview";
import {
  Mic,
  MicOff,
  Video,
  VideoOff,
  PhoneOff,
  Sparkles,
  Activity,
  Send,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { interviewService } from "@/services/interviewService";
import { supabase } from "@/lib/supabaseClient";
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

  // ─── Interview Context (auto-loaded dynamically from DB) ───
  const [interviewContext, setInterviewContext] = React.useState<InterviewContext>({
    jobTitle: "",
    department: "",
    experienceLevel: "",
    jobDescription: "",
    resumeText: "",
    requiredSkills: [],
    candidateName: "",
  });
  const [contextLoaded, setContextLoaded] = React.useState(false);
  const [interviewType, setInterviewType] = React.useState<"HR" | "Technical" | "AI" | null>(null);
  const [hrConnected, setHrConnected] = React.useState(false);
  const [callEnded, setCallEnded] = React.useState(false);
  const [networkQuality, setNetworkQuality] = React.useState<"Good" | "Fair">("Good");

  // ─── Auto-fetch all candidate/job context on mount ───
  React.useEffect(() => {
    const loadFullContext = async () => {
      const ctx = {
        jobTitle: "",
        department: "",
        experienceLevel: "",
        jobDescription: "",
        resumeText: "",
        requiredSkills: [],
        candidateName: "",
      };

      try {
        // 0. PRIORITY 1: Read exact card context stored when user clicked 'Join Meeting'
        let activeCardCtx: any = null;
        if (typeof window !== "undefined") {
          const storedCardStr = localStorage.getItem("thinker_place_active_interview_context");
          if (storedCardStr) {
            try {
              const parsed = JSON.parse(storedCardStr);
              if (parsed && (parsed.roomId === roomId || !roomId || roomId === "test")) {
                activeCardCtx = parsed;
              }
            } catch (_) {}
          }
        }

        // 1. Try resolving profile from authService or local storage
        let profile: any = await authService.getCurrentSessionProfile();
        if (!profile && typeof window !== "undefined") {
          const candidateSession =
            localStorage.getItem("thinker_place_candidate_active_session") ||
            localStorage.getItem("thinker_place_active_session");
          if (candidateSession) {
            try {
              profile = JSON.parse(candidateSession);
            } catch (_) {}
          }
        }

        // 1b. Fetch the REAL name from Supabase profiles table (most reliable source)
        let realProfileName = "";
        if (profile?.id) {
          try {
            const { data: dbProfile } = await supabase
              .from("profiles")
              .select("name")
              .eq("id", profile.id)
              .maybeSingle();
            if (dbProfile?.name) realProfileName = dbProfile.name.trim();
          } catch (_) {}
        }

        const sessionFallbackName = realProfileName || "Candidate";
        ctx.candidateName = sessionFallbackName;

        let interviewData: any = null;
        let appData: any = null;
        let jobData: any = null;

        if (activeCardCtx && activeCardCtx.type) {
          setInterviewType(activeCardCtx.type);
        }

        try {
          const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
            roomId,
          );
          if (isUuid) {
            const { data } = await supabase
              .from("interviews")
              .select("*")
              .eq("id", roomId)
              .maybeSingle();
            if (data) interviewData = data;
          }
          if (!interviewData) {
            const { data } = await supabase
              .from("interviews")
              .select("*")
              .ilike("meeting_link", `%${roomId}%`)
              .maybeSingle();
            if (data) interviewData = data;
          }

          if (interviewData && interviewData.type && !activeCardCtx?.type) {
            setInterviewType(interviewData.type);
          }

          if (interviewData?.application_id) {
            const { data } = await supabase
              .from("applications")
              .select("*")
              .eq("id", interviewData.application_id)
              .maybeSingle();
            if (data) appData = data;
          } else if (isUuid) {
            const { data } = await supabase
              .from("applications")
              .select("*")
              .eq("id", roomId)
              .maybeSingle();
            if (data) appData = data;
          }

          const sbJobId = interviewData?.job_id || appData?.job_id;
          if (sbJobId) {
            const { data } = await supabase
              .from("jobs")
              .select("*")
              .eq("id", sbJobId)
              .maybeSingle();
            if (data) jobData = data;
          } else if (isUuid) {
            const { data } = await supabase.from("jobs").select("*").eq("id", roomId).maybeSingle();
            if (data) jobData = data;
          }
        } catch (sbErr) {
          console.warn("Supabase context query warning:", sbErr);
        }

        // 4. Resolve final metadata values from highest priority match (active card context wins!)
        const resolvedTitle =
          activeCardCtx?.jobTitle ||
          jobData?.title ||
          interviewData?.job_title ||
          interviewData?.jobTitle ||
          appData?.job_title ||
          appData?.jobTitle ||
          appData?.title;
        const resolvedDept =
          activeCardCtx?.department ||
          jobData?.department ||
          interviewData?.department ||
          appData?.department;
        const resolvedReqs =
          activeCardCtx?.requiredSkills ||
          jobData?.requirements ||
          interviewData?.requirements ||
          appData?.requirements;

        // For candidate name: ONLY use the real Supabase profile name, never mock data
        // realProfileName was fetched from Supabase above; if empty, use "Candidate"
        const resolvedCandidateName = realProfileName || "Candidate";

        if (resolvedTitle) ctx.jobTitle = resolvedTitle;
        if (resolvedDept) ctx.department = resolvedDept;
        if (
          activeCardCtx?.experienceLevel ||
          jobData?.experience_level ||
          interviewData?.experience_level
        )
          ctx.experienceLevel =
            activeCardCtx?.experienceLevel ||
            jobData?.experience_level ||
            interviewData?.experience_level;
        if (activeCardCtx?.jobDescription || jobData?.description || appData?.job_description)
          ctx.jobDescription =
            activeCardCtx?.jobDescription || jobData?.description || appData?.job_description || "";
        if (resolvedReqs) {
          ctx.requiredSkills =
            typeof resolvedReqs === "string"
              ? resolvedReqs
                  .split(",")
                  .map((s: string) => s.trim())
                  .filter(Boolean)
              : resolvedReqs;
        }
        ctx.candidateName = resolvedCandidateName;

        // Load resume text
        if (appData && appData.resume_text) {
          ctx.resumeText = appData.resume_text;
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

    let interviewId: string | null = null;
    try {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(roomId);
      if (isUuid) {
        const { data: directMatch } = await supabase
          .from("interviews")
          .select("id")
          .eq("id", roomId)
          .maybeSingle();
        if (directMatch) interviewId = directMatch.id;
      }

      if (!interviewId) {
        const { data: linkMatch } = await supabase
          .from("interviews")
          .select("id")
          .ilike("meeting_link", `%${roomId}%`)
          .maybeSingle();
        if (linkMatch) interviewId = linkMatch.id;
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
          status: "Completed",
        });
      } catch (err) {
        console.warn("Failed to update interview status:", err);
      }
    }

    localStorage.setItem(
      "lastInterviewReport",
      JSON.stringify({
        ...evalData,
        interview_id: interviewId || roomId,
      }),
    );

    // Flag for Interview Center to show completion message
    localStorage.setItem(
      "thinker_place_interview_just_completed",
      JSON.stringify({
        interviewId: interviewId || roomId,
        jobTitle: interviewContext.jobTitle || "Interview",
        score: evalData.overallScore || evalData.score || null,
        completedAt: new Date().toISOString(),
      }),
    );

    setEvaluationResult(evalData);
  };

  const [timeLeft, setTimeLeft] = React.useState(40 * 60);

  const {
    startInterview,
    status,
    transcript,
    liveTranscript,
    messages,
    analytics,
    sendTextAnswer,
    forceStopListening,
    forceEndInterview,
    cleanup,
    blueprint,
    runtime,
    eventLog,
  } = useAIInterview(handleComplete);

  // ─── Derived real-time data from Blueprint + Runtime ───
  const currentStageRT = runtime?.stages[runtime.currentStageIndex];
  const currentStageBP = blueprint?.stages[runtime?.currentStageIndex ?? 0];
  const questionCount = runtime?.totalQuestionsAsked ?? 0;
  const totalQuestions = blueprint?.totalEstimatedQuestions ?? 15;
  const currentCategory = currentStageRT?.name || "Preparing";
  const currentDifficulty = runtime?.currentDifficulty || "Intermediate";
  const verifiedSkillsCount = runtime
    ? Object.values(runtime.skills).filter((s) => s.verified).length
    : 0;
  const uncoveredTopics = runtime?.topicCoverage.filter((t) => !t.covered).length ?? 0;
  const coveredTopics = runtime?.topicCoverage.filter((t) => t.covered).length ?? 0;
  const totalTopics = runtime?.topicCoverage.length ?? 1;

  // Timer countdown
  React.useEffect(() => {
    let interval: any = null;
    if (hasJoined && status !== "completed" && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [hasJoined, status, timeLeft]);

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  React.useEffect(() => {
    return () => cleanup();
  }, [cleanup]);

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
      navigator.mediaDevices
        .getUserMedia({ video: true })
        .then((stream) => {
          setCamError(false);
          if (videoRef.current) videoRef.current.srcObject = stream;
        })
        .catch((err: any) => {
          console.error("Camera error:", err);
          setCamError(true);
        });
    } else if (!camOn && videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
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
      navigator.mediaDevices
        .getUserMedia({ video: true, audio: true })
        .then((stream) => {
          setLobbyStream(stream);
          setLobbyError(null);
          if (lobbyVideoRef.current) lobbyVideoRef.current.srcObject = stream;
        })
        .catch(async (err) => {
          try {
            const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
            setLobbyStream(audioStream);
            setLobbyError(
              "No camera detected, but microphone is working! You can join with audio only.",
            );
          } catch (audioErr: any) {
            setLobbyError(
              "Hardware Error: Please allow camera and microphone permissions to proceed.",
            );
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
              <video
                ref={lobbyVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover transform -scale-x-100"
              />

              {!lobbyStream && !lobbyError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#3c4043]">
                  <Loader2 className="h-8 w-8 animate-spin text-[#8ab4f8] mb-3" />
                  <span className="text-white/90 text-lg font-medium">
                    Validating Hardware & Permissions...
                  </span>
                  <span className="text-xs text-white/50 mt-1">
                    Checking Camera, Microphone & System Audio
                  </span>
                </div>
              )}

              {lobbyError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#202124] p-6 text-center border border-red-500/30 rounded-xl">
                  <span className="text-red-400 font-medium mb-2 text-base">{lobbyError}</span>
                </div>
              )}

              <div className="absolute top-4 left-4 flex gap-2">
                <Badge className="bg-black/60 backdrop-blur-md text-emerald-400 border-emerald-500/30 px-3 py-1 text-xs">
                  Camera: OK
                </Badge>
                <Badge className="bg-black/60 backdrop-blur-md text-emerald-400 border-emerald-500/30 px-3 py-1 text-xs">
                  Mic: OK
                </Badge>
                <Badge className="bg-black/60 backdrop-blur-md text-[#8ab4f8] border-blue-500/30 px-3 py-1 text-xs">
                  Latency: 28ms ({networkQuality})
                </Badge>
              </div>

              <div className="absolute bottom-6 inset-x-0 flex justify-center gap-4">
                <div className="rounded-full w-12 h-12 bg-[#3c4043] border border-white/10 flex items-center justify-center text-white shadow-md">
                  <Mic className="w-5 h-5" />
                </div>
                <div className="rounded-full w-12 h-12 bg-[#3c4043] border border-white/10 flex items-center justify-center text-white shadow-md">
                  <Video className="w-5 h-5" />
                </div>
              </div>
            </div>
          </div>

          {/* Right: Join Panel */}
          <div className="w-full md:w-[35%] flex flex-col items-center md:items-start text-center md:text-left space-y-6">
            <h1 className="text-3xl font-bold tracking-tight text-white/90">
              Hardware Check Complete
            </h1>
            {!contextLoaded ? (
              <div className="space-y-3 bg-white/5 border border-white/10 rounded-2xl p-4 w-full animate-pulse">
                <div className="h-3 w-24 bg-white/20 rounded" />
                <div className="h-6 w-48 bg-white/30 rounded" />
                <div className="h-3 w-32 bg-white/20 rounded" />
              </div>
            ) : (
              <div className="space-y-1 bg-white/5 border border-white/10 rounded-2xl p-4 w-full">
                <p className="text-white/60 text-xs font-semibold uppercase tracking-wider">
                  Interviewing For
                </p>
                <p className="text-white text-lg font-bold">
                  {interviewContext.jobTitle || "Technical Position"}
                </p>
                {interviewContext.department && (
                  <p className="text-xs text-white/60 mt-1">
                    Department:{" "}
                    <span className="text-white font-semibold">{interviewContext.department}</span>
                  </p>
                )}
                {interviewContext.requiredSkills.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {interviewContext.requiredSkills.slice(0, 6).map((skill, i) => (
                      <Badge
                        key={i}
                        className="bg-primary/20 text-primary border-primary/30 text-[10px] px-2 py-0.5"
                      >
                        {skill}
                      </Badge>
                    ))}
                    {interviewContext.requiredSkills.length > 6 && (
                      <Badge className="bg-white/10 text-white/60 border-white/10 text-[10px] px-2 py-0.5">
                        +{interviewContext.requiredSkills.length - 6} more
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            )}
            <div className="flex flex-col gap-3 w-full max-w-sm mt-4">
              <Button
                className="w-full rounded-2xl h-13 text-base font-semibold bg-[#8ab4f8] text-[#202124] hover:bg-[#aecbfa] transition-all shadow-lg"
                disabled={!lobbyStream || !contextLoaded}
                onClick={() => {
                  window.speechSynthesis.speak(new SpeechSynthesisUtterance(""));
                  lobbyStream?.getTracks().forEach((t) => t.stop());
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
          <div className="w-24 h-24 bg-red-500/20 text-red-400 rounded-full flex items-center justify-center mx-auto mb-6">
            <PhoneOff className="w-12 h-12" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
            Interview Session Ended
          </h1>
          <p className="text-white/60 text-xl leading-relaxed">
            You have left the video interview session. The evaluation team has been notified.
          </p>
          <div className="pt-8">
            <Button
              onClick={() => (window.location.href = "/candidate")}
              className="rounded-full px-10 h-14 text-lg font-medium bg-white text-black hover:bg-white/90 shadow-md"
            >
              Go to Candidate Dashboard
            </Button>
          </div>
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
          <div className="w-24 h-24 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-6">
            <Sparkles className="w-12 h-12" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
            Adaptive Interview Complete
          </h1>
          <p className="text-white/60 text-xl leading-relaxed">
            Thank you for your responses! Your adaptive AI interview has been evaluated and
            recorded. HR will review your report shortly.
          </p>
          {runtime && (
            <div className="flex flex-wrap justify-center gap-2 mt-4">
              {runtime.stages.map((stage, i) => (
                <Badge
                  key={i}
                  className={`${stage.completed ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30" : "bg-white/10 text-white/40 border-white/10"} px-3 py-1 text-xs`}
                >
                  {stage.completed ? "✓ " : ""}
                  {stage.name}
                </Badge>
              ))}
            </div>
          )}
          <div className="pt-8">
            <Button
              onClick={() => (window.location.href = "/candidate")}
              className="rounded-full px-10 h-14 text-lg font-medium bg-white text-black hover:bg-white/90 shadow-md"
            >
              Return to Dashboard
            </Button>
          </div>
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
      <div className="absolute top-0 inset-x-0 p-6 flex justify-between items-start z-30 pointer-events-none">
        <div className="flex flex-col gap-3 pointer-events-auto">
          <div className="flex flex-wrap items-center gap-3">
            <Badge className="bg-red-500/20 text-red-500 border border-red-500/30 font-bold px-3 py-1.5 rounded-full shadow-lg backdrop-blur-md flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" /> REC
            </Badge>
            <Badge className="bg-black/40 text-white border border-white/10 font-bold px-4 py-1.5 rounded-full shadow-lg backdrop-blur-md">
              Question {questionCount + 1} / {totalQuestions}
            </Badge>
            <Badge className="bg-primary/20 text-blue-400 border border-primary/30 font-bold px-4 py-1.5 rounded-full shadow-lg backdrop-blur-md">
              {currentCategory}
            </Badge>
            <Badge className="bg-amber-500/20 text-amber-400 border border-amber-500/30 font-bold px-4 py-1.5 rounded-full shadow-lg backdrop-blur-md">
              Level: {currentDifficulty}
            </Badge>
          </div>
        </div>

        <div className="flex flex-col items-end gap-3 pointer-events-auto">
          <div className="bg-black/40 backdrop-blur-xl rounded-full px-5 py-2 text-sm font-mono font-bold flex items-center gap-2 border border-white/10 shadow-lg text-white">
            <Activity className="h-4 w-4 text-emerald-400" /> Timer: {formatTimer(timeLeft)}
          </div>
          <Badge className="bg-black/40 text-emerald-400 border border-emerald-500/30 font-semibold text-xs px-4 py-1.5 rounded-full backdrop-blur-xl shadow-lg">
            Network: {networkQuality} (24ms)
          </Badge>
        </div>
      </div>

      {/* Main AI Visualizer Room */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 pb-32 mt-10 z-10 w-full overflow-y-auto custom-scrollbar">
        {/* The AI Avatar Ring */}
        <div className="relative w-48 h-48 sm:w-64 sm:h-64 flex items-center justify-center">
          {status === "speaking" && (
            <>
              <div
                className="absolute inset-0 bg-primary/20 rounded-full animate-ping opacity-75"
                style={{ animationDuration: "2s" }}
              ></div>
              <div
                className="absolute inset-4 bg-primary/30 rounded-full animate-ping opacity-50"
                style={{ animationDuration: "1.5s" }}
              ></div>
            </>
          )}
          <div
            className={`w-32 h-32 sm:w-40 sm:h-40 rounded-full flex items-center justify-center transition-all duration-500 ${status === "speaking" ? "bg-primary shadow-[0_0_50px_rgba(0,100,255,0.5)] scale-110" : "bg-white/10"} ${status === "listening" ? "shadow-[0_0_30px_rgba(255,255,255,0.2)] border-2 border-emerald-400" : ""}`}
          >
            {status === "listening" ? (
              <Mic className="w-12 h-12 text-emerald-400 animate-pulse" />
            ) : (
              <Activity
                className={`w-12 h-12 ${status === "speaking" ? "text-white" : "text-white/50"}`}
              />
            )}
          </div>
        </div>

        <div className="mt-8 w-full max-w-3xl flex flex-col items-center space-y-6">
          {/* Status Indicator */}
          <h2 className="text-sm font-semibold text-white/50 uppercase tracking-widest bg-black/40 px-4 py-1.5 rounded-full border border-white/5">
            {status === "processing"
              ? "Analyzing response..."
              : status === "speaking"
                ? "Speaking..."
                : "Listening to you..."}
          </h2>

          {/* AI Subtitle Bubble */}
          {messages.filter((m) => m.role === "assistant").length > 0 && (
            <div className="w-full bg-white/5 border border-white/10 backdrop-blur-md rounded-3xl p-6 text-center relative shadow-2xl transition-all">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary/20 border border-primary/30 text-blue-400 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                AI Interviewer
              </div>
              <p className="text-base sm:text-lg text-white/95 font-medium leading-relaxed">
                "{messages.filter((m) => m.role === "assistant").pop()?.content}"
              </p>
            </div>
          )}

          {/* Candidate Live Transcript */}
          {liveTranscript && status === "listening" && (
            <div className="w-full px-6 py-5 rounded-3xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 shadow-lg text-left transition-all relative">
              <div className="absolute -top-3 left-6 bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                You (Speaking)
              </div>
              <p className="text-base sm:text-lg leading-relaxed">
                {liveTranscript}
                <span className="inline-block w-2 h-5 bg-emerald-400 animate-pulse ml-1 align-middle rounded-sm"></span>
              </p>
            </div>
          )}

          {status === "listening" && !liveTranscript && (
            <Button
              variant="outline"
              className="rounded-full bg-white/5 border-white/10 text-white hover:bg-white/10 hover:text-white transition-all shadow-sm"
              onClick={() => forceStopListening()}
            >
              <MicOff className="w-4 h-4 mr-2" /> Done Speaking
            </Button>
          )}

          {transcript && status !== "speaking" && status !== "listening" && (
            <div className="w-full px-6 py-4 rounded-2xl bg-white/5 border border-white/10 text-white/70 text-sm italic inline-block text-left relative mt-2">
              <div className="absolute -top-3 left-6 bg-white/10 border border-white/20 text-white/60 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm">
                Last Transcript
              </div>
              "{transcript}"
            </div>
          )}

          {/* Candidate Input Form */}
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
              className="w-full mt-4 flex gap-3 bg-black/60 p-2.5 rounded-full border border-white/10 backdrop-blur-xl shadow-2xl focus-within:border-indigo-500/50 focus-within:ring-1 focus-within:ring-indigo-500/50 transition-all"
            >
              <input
                name="textAnswer"
                type="text"
                placeholder="Type your answer if microphone is unavailable..."
                className="flex-1 bg-transparent px-4 py-2 text-white placeholder-white/40 focus:outline-none text-sm sm:text-base"
              />
              <Button
                type="submit"
                className="rounded-full px-6 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-all h-auto py-2 shadow-md"
              >
                Send <Send className="w-4 h-4 ml-2 hidden sm:block" />
              </Button>
            </form>
          )}
        </div>
      </div>

      {/* Real-Time Live Analytics Overlay */}
      <div className="absolute top-24 left-6 z-20 hidden xl:flex flex-col gap-4 bg-black/40 backdrop-blur-xl border border-white/10 rounded-3xl p-5 w-72 text-sm shadow-2xl">
        <div>
          <div className="font-bold text-white/50 uppercase text-[10px] tracking-widest mb-3 flex items-center gap-2">
            <Activity className="w-3 h-3" /> Live Analytics
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center bg-white/5 px-3 py-2 rounded-xl">
              <span className="text-white/70">Speaking Speed</span>
              <span className="font-bold text-emerald-400">{analytics.wpm} WPM</span>
            </div>
            <div className="flex justify-between items-center bg-white/5 px-3 py-2 rounded-xl">
              <span className="text-white/70">Confidence</span>
              <span className="font-bold text-blue-400">{analytics.confidence}%</span>
            </div>
            <div className="flex justify-between items-center bg-white/5 px-3 py-2 rounded-xl">
              <span className="text-white/70">Filler Words</span>
              <span className="font-bold text-amber-400">{analytics.fillerWords}</span>
            </div>
            <div className="flex justify-between items-center bg-white/5 px-3 py-2 rounded-xl">
              <span className="text-white/70">Accuracy</span>
              <span className="font-bold text-purple-400">{analytics.technicalAccuracy}%</span>
            </div>
          </div>
        </div>

        {/* Orchestrator State */}
        <div className="border-t border-white/10 pt-4">
          <div className="font-bold text-white/50 uppercase text-[10px] tracking-widest mb-3 flex items-center gap-2">
            <Sparkles className="w-3 h-3" /> Progress
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center bg-white/5 px-3 py-2 rounded-xl">
              <span className="text-white/70">Verified Skills</span>
              <span className="font-bold text-emerald-400">{verifiedSkillsCount}</span>
            </div>
            <div className="flex justify-between items-center bg-white/5 px-3 py-2 rounded-xl">
              <span className="text-white/70">Topics</span>
              <span className="font-bold text-amber-400">
                {coveredTopics}/{totalTopics}
              </span>
            </div>
            <div className="flex justify-between items-center bg-white/5 px-3 py-2 rounded-xl">
              <span className="text-white/70">Performance</span>
              <span
                className={`font-bold ${runtime?.performanceTrajectory === "improving" ? "text-emerald-400" : runtime?.performanceTrajectory === "declining" ? "text-red-400" : "text-blue-400"}`}
              >
                {runtime?.performanceTrajectory || "—"}
              </span>
            </div>
          </div>
        </div>

        {/* Stage Progress */}
        {runtime && blueprint && (
          <div className="border-t border-white/10 pt-4">
            <div className="font-bold text-white/50 uppercase text-[10px] tracking-widest mb-3">
              Stages
            </div>
            <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-2 custom-scrollbar">
              {runtime.stages.map((stage, i) => {
                const bp = blueprint.stages[i];
                return (
                  <div
                    key={i}
                    className={`flex justify-between items-center px-3 py-2 rounded-xl text-xs ${i === runtime.currentStageIndex ? "bg-primary/20 border border-primary/30" : "bg-white/5"}`}
                  >
                    <span
                      className={`${stage.completed ? "text-emerald-400" : i === runtime.currentStageIndex ? "text-white font-medium" : "text-white/40"} truncate max-w-[150px] flex items-center gap-2`}
                    >
                      {stage.completed ? (
                        "✓"
                      ) : i === runtime.currentStageIndex ? (
                        "▸"
                      ) : (
                        <div className="w-1.5 h-1.5 rounded-full bg-white/20" />
                      )}{" "}
                      {stage.name}
                    </span>
                    <span
                      className={
                        i === runtime.currentStageIndex
                          ? "text-blue-300 font-medium"
                          : "text-white/40"
                      }
                    >
                      {stage.questionsAsked}/{bp?.completionRule.maxQuestions ?? "?"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Candidate PiP Webcam Frame */}
      <div className="absolute bottom-28 right-6 md:right-8 w-40 sm:w-56 lg:w-72 aspect-video bg-zinc-900 rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-white/10 z-20 transition-all hover:scale-105 duration-300 group">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`w-full h-full object-cover transform -scale-x-100 ${camOn && !camError ? "block" : "hidden"}`}
        />
        {(!camOn || camError) && (
          <div className="absolute inset-0 w-full h-full flex flex-col items-center justify-center bg-zinc-900 text-center p-4">
            <VideoOff className="w-6 h-6 sm:w-8 sm:h-8 text-white/30 mb-2" />
            <span className="text-[10px] sm:text-xs font-medium text-white/50">
              {!camOn ? "Camera Off" : "Camera Offline"}
            </span>
          </div>
        )}
        <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 bg-black/60 backdrop-blur-md rounded-lg px-2 sm:px-3 py-1 sm:py-1.5 text-[10px] sm:text-xs font-semibold text-white/90 shadow-sm border border-white/10 flex items-center gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
          <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-500 animate-pulse" />
          You ({interviewContext.candidateName.split(" ")[0]})
        </div>
      </div>

      {/* Room Control Bar */}
      <div className="absolute bottom-0 inset-x-0 p-4 sm:p-6 flex justify-center items-center gap-4 bg-gradient-to-t from-black/90 via-black/50 to-transparent z-30">
        <Button
          variant="outline"
          size="icon"
          className={`rounded-full w-10 h-10 sm:w-14 sm:h-14 border-white/10 transition-colors shadow-lg ${micOn ? "bg-white/10 text-white hover:bg-white/20" : "bg-red-500/20 text-red-500 hover:bg-red-500/30 border-red-500/30"}`}
          onClick={() => setMicOn(!micOn)}
        >
          {micOn ? (
            <Mic className="w-4 h-4 sm:w-6 sm:h-6" />
          ) : (
            <MicOff className="w-4 h-4 sm:w-6 sm:h-6" />
          )}
        </Button>
        <Button
          variant="outline"
          size="icon"
          className={`rounded-full w-10 h-10 sm:w-14 sm:h-14 border-white/10 transition-colors shadow-lg ${camOn ? "bg-white/10 text-white hover:bg-white/20" : "bg-red-500/20 text-red-500 hover:bg-red-500/30 border-red-500/30"}`}
          onClick={() => setCamOn(!camOn)}
        >
          {camOn ? (
            <Video className="w-4 h-4 sm:w-6 sm:h-6" />
          ) : (
            <VideoOff className="w-4 h-4 sm:w-6 sm:h-6" />
          )}
        </Button>
        <div className="w-px h-8 bg-white/10 mx-2 hidden sm:block"></div>
        <Button
          variant="destructive"
          className="rounded-full h-10 sm:h-14 px-6 sm:px-8 text-sm sm:text-base font-bold flex items-center gap-2 bg-red-600 hover:bg-red-500 transition-all shadow-[0_0_20px_rgba(220,38,38,0.4)] border border-red-500/50"
          disabled={status === "processing" || status === "completed"}
          onClick={() => {
            forceEndInterview();
          }}
        >
          {status === "processing" ? (
            <>
              <Activity className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />{" "}
              {runtime?.stages.every((s) => s.completed) ? "Generating..." : "Analyzing..."}
            </>
          ) : (
            <>
              <PhoneOff className="w-4 h-4 sm:w-5 sm:h-5" />{" "}
              <span className="hidden sm:inline">End Interview</span>
              <span className="sm:hidden">End</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
