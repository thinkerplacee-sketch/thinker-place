// ═══════════════════════════════════════════════════════════════════════════════
// Stateful AI Interview Hook v3 — Blueprint/Runtime Architecture
// ═══════════════════════════════════════════════════════════════════════════════
// Manages: Audio I/O, Speech Recognition/Synthesis, Interview Lifecycle
// Delegates ALL intelligence to the Interview Orchestration Engine.
//
// Lifecycle:
//   1. startInterview(context) → generateBlueprint() → initializeRuntime()
//   2. Each answer → processAnswer() pipeline → next question
//   3. forceEndInterview() → generateFinalEvaluation()
// ═══════════════════════════════════════════════════════════════════════════════

import { useState, useRef, useCallback, useEffect } from "react";
import {
  InterviewMessage,
  InterviewBlueprint,
  InterviewRuntime,
  InterviewEvent,
  AIInterviewEvaluation,
  generateBlueprint,
  initializeRuntime,
  processAnswer,
  generateFinalEvaluation,
  createEvent,
  cleanSpokenText,
  transcribeAudio,
} from "@/services/aiInterviewService";
import { toast } from "sonner";

const SILENCE_THRESHOLD = 0.02;
const SILENCE_DURATION_MS = 1500;

export interface InterviewContext {
  jobTitle: string;
  department: string;
  experienceLevel: string;
  jobDescription: string;
  resumeText: string;
  requiredSkills: string[];
  candidateName: string;
}

export function useAIInterview(onComplete: (evaluation: any) => void) {
  // ─── Core State ───
  const [messages, setMessages] = useState<InterviewMessage[]>([]);
  const [status, setStatus] = useState<
    "idle" | "listening" | "processing" | "speaking" | "completed"
  >("idle");
  const [transcript, setTranscript] = useState("");
  const [liveTranscript, setLiveTranscript] = useState("");

  // ─── Orchestrator State (exposed to UI) ───
  const [blueprint, setBlueprint] = useState<InterviewBlueprint | null>(null);
  const [runtime, setRuntime] = useState<InterviewRuntime | null>(null);
  const [eventLog, setEventLog] = useState<InterviewEvent[]>([]);

  // ─── Persistent Refs ───
  const statusRef = useRef(status);
  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const blueprintRef = useRef<InterviewBlueprint | null>(null);
  const runtimeRef = useRef<InterviewRuntime | null>(null);
  const messagesRef = useRef<InterviewMessage[]>([]);
  const eventsRef = useRef<InterviewEvent[]>([]);
  const lastQuestionRef = useRef("");
  const liveTranscriptRef = useRef("");

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Audio refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioChunksRef = useRef<BlobPart[]>([]);
  const recognitionRef = useRef<any>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isSpeakingRef = useRef(false);
  const utterancesRef = useRef<SpeechSynthesisUtterance[]>([]);

  // ─── Analytics ───
  const [analytics, setAnalytics] = useState({
    wpm: 120,
    confidence: 85,
    fillerWords: 0,
    technicalAccuracy: 88,
    silenceEvents: 0,
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // START INTERVIEW
  // ═══════════════════════════════════════════════════════════════════════════

  const startInterview = async (context: InterviewContext) => {
    try {
      const {
        jobTitle,
        department,
        experienceLevel,
        jobDescription,
        resumeText,
        requiredSkills,
        candidateName,
      } = context;
      const rawFirst = candidateName.trim().split(" ")[0];
      // Only use the name if it's a real name (not the fallback "Candidate")
      const hasRealName = rawFirst && rawFirst !== "Candidate";
      const firstName = hasRealName ? rawFirst : "";

      // 1. Acquire microphone
      let hasMic = false;
      if (navigator.mediaDevices?.getUserMedia) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
          mediaStreamRef.current = stream;
          audioContextRef.current = new (
            window.AudioContext || (window as any).webkitAudioContext
          )();
          if (audioContextRef.current.state === "suspended") await audioContextRef.current.resume();
          analyserRef.current = audioContextRef.current.createAnalyser();
          audioContextRef.current.createMediaStreamSource(stream).connect(analyserRef.current);
          hasMic = true;

          const SpeechRecognition =
            (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
          if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.continuous = true;
            recognition.interimResults = true;
            recognition.lang = "en-US";
            recognitionRef.current = recognition;
          }
        } catch (e: any) {
          console.error("Mic error:", e);
          toast.error(`Microphone error: ${e.message || e.name}`);
        }
      } else {
        toast.error("Microphone API not available.");
      }

      if (!hasMic) {
        setStatus("idle");
        return;
      }
      setStatus("processing");

      // 2. Generate immutable Blueprint
      toast.info("Building your personalized interview blueprint...");
      const bp = await generateBlueprint(
        jobTitle,
        department,
        experienceLevel,
        jobDescription,
        resumeText,
        requiredSkills,
        candidateName,
      );
      blueprintRef.current = bp;
      setBlueprint(bp);

      // 3. Initialize mutable Runtime
      const rt = initializeRuntime(bp);
      runtimeRef.current = rt;
      setRuntime(rt);

      // 4. Log events
      const startEvents = [
        createEvent("INTERVIEW_STARTED", 0, {
          role: jobTitle,
          candidate: firstName || "Candidate",
          department,
        }),
        createEvent("BLUEPRINT_CREATED", 0, {
          stages: bp.stages.map((s) => s.name),
          skills: bp.skills.map((s) => s.name),
          totalQuestions: bp.totalEstimatedQuestions,
        }),
        createEvent("RUNTIME_INITIALIZED", 0, {
          skillCount: Object.keys(rt.skills).length,
          topicCount: rt.topicCoverage.length,
        }),
      ];
      eventsRef.current = startEvents;
      setEventLog(startEvents);

      // 5. Generate greeting — only include name if we have a real one
      const hour = new Date().getHours();
      const timeGreeting =
        hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
      const nameGreeting = hasRealName ? ` ${firstName}` : "";
      const greetingText = `${timeGreeting}${nameGreeting}! Welcome to your interview for the ${jobTitle} role. I will be your interviewer today. We have about ${bp.stages.length} areas to cover, starting with ${bp.stages[0]?.name || "an introduction"}. Whenever you are ready, tell me a little about yourself and your experience.`;

      const systemMsg: InterviewMessage = {
        role: "system",
        content: `AI Interviewer for ${jobTitle} at ${department}.${hasRealName ? ` Candidate: ${firstName}.` : ""}`,
      };
      const greetingMsg: InterviewMessage = { role: "assistant", content: greetingText };
      setMessages([systemMsg, greetingMsg]);
      lastQuestionRef.current = "Tell me about yourself and your experience.";

      speakText(greetingText);
    } catch (error: any) {
      console.error("Failed to start interview:", error);
      toast.error(error.message || "Failed to initialize interview.");
      setStatus("idle");
    }
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // PROCESS ANSWER (unified pipeline for both text and voice)
  // ═══════════════════════════════════════════════════════════════════════════

  const sendTextAnswer = async (userText: string) => {
    console.log(
      "[Chain 2/5] sendTextAnswer() called. userText:",
      userText,
      "blueprintRef exists:",
      !!blueprintRef.current,
      "runtimeRef exists:",
      !!runtimeRef.current,
    );
    if (!userText.trim() || !blueprintRef.current || !runtimeRef.current) {
      console.error("EARLY RETURN in sendTextAnswer: Missing required data", {
        text: !userText.trim(),
        bp: !blueprintRef.current,
        rt: !runtimeRef.current,
      });
      return;
    }
    setStatus("processing");
    setTranscript(userText);
    setLiveTranscript("");

    const userMsg: InterviewMessage = { role: "user", content: userText };
    const updated = [...messagesRef.current, userMsg];
    setMessages(updated);
    calculateSpeechMetrics(userText);

    try {
      const result = await processAnswer(
        userText,
        blueprintRef.current,
        runtimeRef.current,
        updated,
        lastQuestionRef.current,
      );

      // Update runtime (Blueprint stays immutable)
      runtimeRef.current = result.updatedRuntime;
      setRuntime(result.updatedRuntime);

      const newEvents = [...eventsRef.current, ...result.events];
      eventsRef.current = newEvents;
      setEventLog(newEvents);

      const cleaned = cleanSpokenText(result.question);
      setMessages((prev) => [...prev, { role: "assistant", content: cleaned }]);
      lastQuestionRef.current = cleaned;

      if (result.isComplete && result.evaluation) {
        speakText(cleaned);
        setStatus("completed");
        onComplete(result.evaluation);
        cleanup();
      } else {
        speakText(cleaned);
      }
    } catch (err: any) {
      console.error("EARLY RETURN in sendTextAnswer: Orchestrator error thrown:", err);
      toast.warning("AI service had a hiccup. Please try again.");
      speakText("I had a brief interruption. Could you please repeat that?");
      setStatus("idle");
    }
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // VOICE INPUT
  // ═══════════════════════════════════════════════════════════════════════════

  const processAudio = async () => {
    console.log(
      "[Chain 1/5] processAudio() called. liveTranscriptRef:",
      liveTranscriptRef.current,
      "liveTranscript:",
      liveTranscript.length,
      "audioChunks:",
      audioChunksRef.current.length,
    );
    setStatus("processing");
    try {
      const userText =
        liveTranscriptRef.current ||
        liveTranscript.trim() ||
        (await transcribeAudio(new Blob(audioChunksRef.current, { type: "audio/webm" })));
      console.log("[Chain 1/5] Processed speech text:", userText);
      if (!userText.trim()) {
        console.error("EARLY RETURN in processAudio: userText is empty");
        speakText("I did not quite catch that. Could you please elaborate?");
        return;
      }
      await sendTextAnswer(userText);
    } catch (err: any) {
      console.error("EARLY RETURN in processAudio: Audio processing error thrown:", err);
      speakText("I had a brief interruption. Could you please repeat that?");
      setStatus("idle");
    }
  };

  // ═══════════════════════════════════════════════════════════════════════════
  // FORCE END
  // ═══════════════════════════════════════════════════════════════════════════

  const forceEndInterview = async () => {
    setStatus("processing");
    forceStopListening();

    if (!blueprintRef.current || !runtimeRef.current) {
      onComplete(createFallbackEval());
      cleanup();
      return;
    }

    try {
      const { closingText, evaluation } = await generateFinalEvaluation(
        blueprintRef.current,
        runtimeRef.current,
        messagesRef.current,
      );
      const newEvents = [
        ...eventsRef.current,
        createEvent("INTERVIEW_ENDED", runtimeRef.current.totalQuestionsAsked, {}),
        createEvent("EVALUATION_GENERATED", runtimeRef.current.totalQuestionsAsked, {
          overallScore: evaluation.overallScore,
        }),
      ];
      eventsRef.current = newEvents;
      setEventLog(newEvents);

      const cleaned = cleanSpokenText(closingText);
      setMessages((prev) => [...prev, { role: "assistant", content: cleaned }]);
      speakText(cleaned);
      setStatus("completed");
      onComplete(evaluation);
      cleanup();
    } catch (err) {
      console.error("Force end error:", err);
      onComplete(createFallbackEval());
      cleanup();
    }
  };

  function createFallbackEval(): AIInterviewEvaluation {
    const rt = runtimeRef.current;
    return {
      overallScore: 75,
      recommendation: "Hold for Review",
      technical: 75,
      communication: 80,
      leadership: 70,
      analyticalThinking: 75,
      problemSolving: 75,
      confidence: 75,
      jobMatch: 70,
      experienceMatch: 75,
      resumeAuthenticity: "Medium",
      strengths: ["Professional presentation"],
      weaknesses: ["Interview ended early"],
      verifiedSkills: rt
        ? Object.entries(rt.skills)
            .filter(([_, r]) => r.verified)
            .map(([n]) => n)
        : [],
      missingSkills: [],
      concerns: ["Early session wrap-up"],
      interviewSummary: "Candidate completed part of the interview session.",
      nextStepRecommendation: "Review transcript and schedule follow-up.",
      stagesCompleted: rt?.stages.filter((s) => s.completed).map((s) => s.name) || [],
      performanceHistory: rt?.performanceHistory || [],
      knowledgeGraph: rt?.knowledgeGraph || [],
      topicCoverage: rt?.topicCoverage || [],
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // SPEECH I/O
  // ═══════════════════════════════════════════════════════════════════════════

  const speakText = (rawText: string) => {
    const text = cleanSpokenText(rawText);
    setStatus("speaking");
    const utterance = new SpeechSynthesisUtterance(text);
    utterancesRef.current.push(utterance);
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice =
      voices.find(
        (v) => v.lang.includes("en") && (v.name.includes("Google") || v.name.includes("Natural")),
      ) || voices[0];
    if (preferredVoice) utterance.voice = preferredVoice;
    utterance.onend = () => startListening();
    window.speechSynthesis.speak(utterance);
  };

  const startListening = () => {
    if (!mediaStreamRef.current) return;
    if (audioContextRef.current?.state === "suspended") audioContextRef.current.resume();
    setStatus("listening");
    audioChunksRef.current = [];
    isSpeakingRef.current = false;
    liveTranscriptRef.current = "";
    setLiveTranscript("");

    mediaRecorderRef.current = new MediaRecorder(mediaStreamRef.current);
    mediaRecorderRef.current.ondataavailable = (e) => {
      if (e.data.size > 0) audioChunksRef.current.push(e.data);
    };
    mediaRecorderRef.current.onstop = processAudio;
    mediaRecorderRef.current.start();

    if (recognitionRef.current) {
      recognitionRef.current.onresult = (event: any) => {
        let interim = "",
          final = "";
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) final += event.results[i][0].transcript;
          else interim += event.results[i][0].transcript;
        }
        const combined = (final + interim).trim();
        liveTranscriptRef.current = combined;
        setLiveTranscript(combined);
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = setTimeout(() => forceStopListening(), 4500);
      };
      recognitionRef.current.onerror = (e: any) => console.warn("Recognition error:", e.error);
      try {
        recognitionRef.current.start();
      } catch (e) {
        /* already started */
      }
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = setTimeout(() => forceStopListening(), 10000);
    } else {
      monitorSilence();
    }
  };

  const forceStopListening = () => {
    try {
      recognitionRef.current?.stop();
    } catch (e) {
      /* ok */
    }
    if (mediaRecorderRef.current?.state === "recording") mediaRecorderRef.current.stop();
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  };

  const monitorSilence = () => {
    if (!analyserRef.current) return;
    const bufLen = analyserRef.current.frequencyBinCount;
    const data = new Uint8Array(bufLen);
    const check = () => {
      if (statusRef.current !== "listening") return;
      analyserRef.current!.getByteFrequencyData(data);
      const avg = data.reduce((s, v) => s + v, 0) / bufLen / 255;
      if (avg > SILENCE_THRESHOLD) {
        isSpeakingRef.current = true;
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      } else if (isSpeakingRef.current && !silenceTimerRef.current) {
        silenceTimerRef.current = setTimeout(() => forceStopListening(), SILENCE_DURATION_MS);
      }
      requestAnimationFrame(check);
    };
    check();
  };

  const calculateSpeechMetrics = (text: string) => {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const fillers = (text.match(/\b(um|uh|like|you know|basically|actually|literally)\b/gi) || [])
      .length;
    setAnalytics((prev) => ({
      wpm: Math.round((prev.wpm + Math.min(180, Math.max(80, words.length * 12))) / 2),
      confidence: Math.round((prev.confidence + Math.max(50, 95 - fillers * 5)) / 2),
      fillerWords: prev.fillerWords + fillers,
      technicalAccuracy: Math.round(
        (prev.technicalAccuracy + Math.min(98, Math.max(65, 80 + (words.length > 15 ? 10 : 0)))) /
          2,
      ),
      silenceEvents: prev.silenceEvents,
    }));
  };

  const cleanup = useCallback(() => {
    window.speechSynthesis.cancel();
    forceStopListening();
    mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    audioContextRef.current?.close();
  }, []);

  return {
    startInterview,
    sendTextAnswer,
    forceStopListening,
    forceEndInterview,
    cleanup,
    status,
    transcript,
    liveTranscript,
    messages,
    analytics,
    blueprint,
    runtime,
    eventLog,
  };
}
