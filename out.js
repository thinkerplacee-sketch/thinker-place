import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { api } from "../../../lib/db";
import {
  BrainCircuit,
  Search,
  Plus,
  FileText,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Calendar,
  ListOrdered,
  PlayCircle,
  AlertCircle,
  AlertTriangle,
  X,
  Heart,
  Sparkles,
  Filter,
  FileSearch,
  Flag,
  Camera,
  Mic,
  Video,
  VideoOff,
  MicOff,
  HardDrive,
  DownloadCloud,
  Activity,
  Database,
  CalendarClock,
  BellRing,
  UserCheck,
  CloudUpload,
  Captions
} from "lucide-react";
const PremiumGlassCard = ({ children, className = "", hoverLift = true }) => /* @__PURE__ */ jsxs("div", { className: `bg-white/70 dark:bg-slate-900/60 backdrop-blur-[22px] rounded-[24px] border border-slate-200/50 dark:border-sky-300/20 shadow-lg dark:shadow-[0_24px_80px_rgba(0,0,0,0.45),0_0_40px_rgba(59,130,246,0.12)] p-6 md:p-8 relative overflow-hidden transition-all duration-500 ease-out ${hoverLift ? "hover:-translate-y-1.5 hover:shadow-xl dark:hover:border-sky-300/40 dark:hover:shadow-[0_24px_80px_rgba(0,0,0,0.6),0_0_50px_rgba(59,130,246,0.25)]" : ""} text-left group ${className}`, children: [
  /* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-gradient-to-b from-white/10 to-transparent dark:from-white/[0.08] dark:to-transparent opacity-0 dark:opacity-100 pointer-events-none rounded-[24px]" }),
  /* @__PURE__ */ jsx("div", { className: "absolute -inset-1 bg-gradient-to-r from-cyan-500/0 via-cyan-500/10 to-violet-500/0 opacity-0 group-hover:opacity-100 dark:group-hover:opacity-100 blur-xl transition-all duration-700 pointer-events-none" }),
  /* @__PURE__ */ jsx("div", { className: "absolute top-0 left-[-100%] w-1/2 h-full bg-gradient-to-r from-transparent via-white/20 dark:via-white/5 to-transparent skew-x-[-30deg] group-hover:left-[200%] transition-all duration-1000 ease-in-out pointer-events-none delay-100" }),
  children
] });
const PremiumIcon = ({ icon: Icon, className = "", color = "indigo" }) => {
  return /* @__PURE__ */ jsxs("div", { className: `relative flex items-center justify-center shrink-0 rounded-[16px] w-[52px] h-[52px] group-hover:scale-110 group-hover:-rotate-3 transition-all duration-500 ${className}`, children: [
    /* @__PURE__ */ jsx("div", { className: "absolute inset-0 rounded-[16px] bg-gradient-to-br from-blue-500 to-violet-600 dark:opacity-0 transition-opacity shadow-[0_4px_16px_rgba(59,130,246,0.25)]" }),
    /* @__PURE__ */ jsx("div", { className: "absolute inset-0 rounded-[16px] bg-[linear-gradient(135deg,rgba(59,130,246,0.35),rgba(139,92,246,0.35))] opacity-0 dark:opacity-100 border border-white/15 dark:shadow-[0_0_20px_rgba(56,189,248,0.25)] transition-opacity" }),
    /* @__PURE__ */ jsx(Icon, { className: "relative z-10 w-6 h-6 text-white", strokeWidth: 2 })
  ] });
};
export const AdminInterviewsPage = () => {
  const [interviews, setInterviews] = useState([]);
  const [stats, setStats] = useState({ scheduledToday: 0, scheduledThisWeek: 0, confirmationPending: 0, rescheduleReq: 0, completed: 0, noShows: 0 });
  const [applications, setApplications] = useState([]);
  const [jobsData, setJobsData] = useState([]);
  const [transcriptsData, setTranscriptsData] = useState({});
  const [summariesData, setSummariesData] = useState({});
  const [isCreatorOpen, setIsCreatorOpen] = useState(false);
  const [isRoomOpen, setIsRoomOpen] = useState({ isOpen: false, intv: null });
  const [isTranscriptOpen, setIsTranscriptOpen] = useState({ isOpen: false, intv: null });
  const [isStorageSettingsOpen, setIsStorageSettingsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Schedule");
  const [searchQuery, setSearchQuery] = useState("");
  const [quickFilter, setQuickFilter] = useState(null);
  const tabs = ["Schedule", "AI Interview", "Recordings & Transcripts", "HR Review"];
  useEffect(() => {
    loadData();
    const handleDbUpdate = () => loadData();
    window.addEventListener("db_updated", handleDbUpdate);
    return () => window.removeEventListener("db_updated", handleDbUpdate);
  }, []);
  const loadData = () => {
    const allInts = api.getAllInterviews();
    setInterviews(allInts);
    const dbRaw = localStorage.getItem("hiresync_enterprise_db_v1");
    const dbParsed = dbRaw ? JSON.parse(dbRaw) : {};
    setTranscriptsData(dbParsed.interviewTranscripts || {});
    setSummariesData(dbParsed.interviewSummaries || {});
    const allApps = api.getAllApplications();
    const profiles = dbParsed.candidateProfiles || {};
    const allJobs = Object.values(dbParsed.jobs || {});
    setJobsData(allJobs);
    const validApps = allApps.filter((a) => ["Shortlisted", "Assessment Passed", "Assessment Not Applicable", "Ready for Interview", "Interview Scheduled"].includes(a.stage)).map((a) => {
      const job = allJobs.find((j) => j.id === a.jobId);
      const profile = profiles[a.userId];
      return { ...a, job, profile };
    }).filter((a) => a.job && a.profile);
    setApplications(validApps);
    let today = 0, week = 0, pending = 0, resch = 0, completed = 0, noShows = 0;
    const now = /* @__PURE__ */ new Date();
    allInts.forEach((int) => {
      if (int.status === "Completed") completed++;
      if (int.status === "Candidate Confirmation Pending") pending++;
      if (int.status === "Reschedule Requested") resch++;
      if (int.status === "Candidate No-Show" || int.status === "Interviewer No-Show") noShows++;
      if (int.scheduledDate) {
        if (new Date(int.scheduledDate).toDateString() === now.toDateString()) today++;
        const intDate = new Date(int.scheduledDate);
        const diffTime = Math.abs(intDate.valueOf() - now.valueOf());
        if (diffTime < 7 * 24 * 60 * 60 * 1e3) week++;
      }
    });
    setStats({ scheduledToday: today, scheduledThisWeek: week, confirmationPending: pending, rescheduleReq: resch, completed, noShows });
    setTimeout(() => setLoading(false), 300);
  };
  const getDBProfiles = () => {
    const data = localStorage.getItem("hiresync_enterprise_db_v1");
    return data ? JSON.parse(data).candidateProfiles || {} : {};
  };
  const getDBJobs = () => {
    const data = localStorage.getItem("hiresync_enterprise_db_v1");
    return data ? JSON.parse(data).jobs || {} : {};
  };
  if (loading) {
    return /* @__PURE__ */ jsx(DashboardSkeleton, {});
  }
  const filteredInterviews = interviews.filter((intv) => {
    let isValidTab = false;
    if (activeTab === "Schedule") isValidTab = true;
    else if (activeTab === "AI Interview") isValidTab = intv.status === "Scheduled";
    else if (activeTab === "Recordings & Transcripts") isValidTab = intv.status === "Completed";
    else if (activeTab === "HR Review") isValidTab = intv.status === "Completed" && summariesData[intv.id];
    if (!isValidTab) return false;
    if (quickFilter) {
      if (quickFilter === "Today") {
        if (new Date(intv.scheduledAt).toDateString() !== (/* @__PURE__ */ new Date()).toDateString()) return false;
      } else if (quickFilter === "ConfirmationPending") {
        if (intv.status !== "Candidate Confirmation Pending") return false;
      } else if (quickFilter === "AIReady") {
        if (intv.status !== "Scheduled") return false;
      } else if (quickFilter === "Uploaded") {
        if (intv.status !== "Completed") return false;
      } else if (quickFilter === "TranscriptPending") {
        if (intv.status !== "Completed" || transcriptsData[intv.id]) return false;
      } else if (quickFilter === "SummaryPending") {
        if (intv.status !== "Completed" || summariesData[intv.id]) return false;
      } else if (quickFilter === "HRReviewPending") {
        if (intv.status !== "Completed" || !summariesData[intv.id]) return false;
      }
    }
    if (searchQuery.trim() !== "") {
      const app = applications.find((a) => a.id === intv.applicationId);
      const searchStr = `${app?.profile?.fullName || ""} ${jobsData.find((j) => j.id === app?.jobId)?.title || ""}`.toLowerCase();
      if (!searchStr.includes(searchQuery.toLowerCase())) return false;
    }
    return true;
  });
  return /* @__PURE__ */ jsxs("div", { className: "admin-overview-page group/admin w-full min-h-screen relative overflow-hidden", children: [
    /* @__PURE__ */ jsxs("div", { className: "fixed inset-0 pointer-events-none z-0 dark:bg-[#030712] bg-[#f8fafc] transition-colors duration-700", children: [
      /* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/80 dark:opacity-0 transition-opacity duration-700" }),
      /* @__PURE__ */ jsx("div", { className: "absolute inset-0 opacity-100 dark:opacity-0 pointer-events-none bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" }),
      /* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-gradient-to-br from-[#030712] via-[#0f172a] to-[#1e1b4b] opacity-0 dark:opacity-100 transition-opacity duration-700" }),
      /* @__PURE__ */ jsx("div", { className: "absolute inset-0 opacity-0 dark:opacity-100 pointer-events-none bg-[linear-gradient(to_right,#0ef_1px,transparent_1px),linear-gradient(to_bottom,#0ef_1px,transparent_1px)] bg-[size:32px_32px] opacity-[0.03]" }),
      /* @__PURE__ */ jsx("div", { className: "absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-200/40 dark:bg-indigo-600/10 blur-[140px] mix-blend-multiply dark:mix-blend-screen transition-colors duration-700 animate-[pulse_12s_ease-in-out_infinite]" }),
      /* @__PURE__ */ jsx("div", { className: "absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-violet-200/40 dark:bg-cyan-600/10 blur-[120px] mix-blend-multiply dark:mix-blend-screen transition-colors duration-700 animate-[pulse_15s_ease-in-out_infinite_2s]" })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "max-w-[1400px] h-full overflow-y-auto mx-auto space-y-8 relative z-10 pb-16 px-4 sm:px-6 lg:px-8 pt-6", children: [
      /* @__PURE__ */ jsxs(PremiumGlassCard, { className: "flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-l-4 border-l-indigo-500", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex gap-6 items-center", children: [
          /* @__PURE__ */ jsx(PremiumIcon, { icon: Video }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("div", { className: "inline-flex items-center gap-2 mb-2", children: /* @__PURE__ */ jsx("span", { className: "bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-500/30", children: "THINK \u2022 CREATE \u2022 IMPLEMENT" }) }),
            /* @__PURE__ */ jsx("h1", { className: "text-3xl font-bold font-display text-transparent bg-clip-text bg-gradient-to-r from-slate-900 to-indigo-900 dark:from-white dark:to-indigo-200 tracking-tight", children: "Interview Intelligence Center" }),
            /* @__PURE__ */ jsx("p", { className: "text-sm font-medium text-slate-600 dark:text-slate-400 mt-1 max-w-xl", children: "Schedule, record, analyse and review candidate interviews with AI-assisted precision." })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-3", children: [
          /* @__PURE__ */ jsxs("button", { onClick: () => setIsStorageSettingsOpen(true), className: "px-4 py-2 bg-white/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-sm font-bold shadow-sm transition-all flex items-center gap-2 border border-slate-200 dark:border-slate-700", children: [
            /* @__PURE__ */ jsx(HardDrive, { className: "w-4 h-4 text-slate-500 dark:text-slate-400" }),
            " Recording Settings"
          ] }),
          /* @__PURE__ */ jsxs("button", { onClick: () => setActiveTab("AI Interview"), className: "px-4 py-2 bg-white/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-sm font-bold shadow-sm transition-all flex items-center gap-2 border border-slate-200 dark:border-slate-700", children: [
            /* @__PURE__ */ jsx(PlayCircle, { className: "w-4 h-4 text-slate-500 dark:text-slate-400" }),
            " Open AI Queue"
          ] }),
          /* @__PURE__ */ jsx("button", { onClick: () => loadData(), className: "p-2.5 bg-white/50 dark:bg-slate-800/50 hover:bg-white dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl transition-all border border-slate-200 dark:border-slate-700", children: /* @__PURE__ */ jsx(Activity, { className: "w-4 h-4 text-slate-500 dark:text-slate-400" }) }),
          /* @__PURE__ */ jsxs("button", { onClick: () => setIsCreatorOpen(true), className: "px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl text-sm font-bold shadow-md shadow-indigo-500/25 transition-all flex items-center gap-2", children: [
            /* @__PURE__ */ jsx(Calendar, { className: "w-4 h-4" }),
            " Schedule Interview"
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4", children: [
        {
          label: "Scheduled Interviews",
          subtitle: "Total interviews planned",
          count: interviews.length,
          icon: CalendarClock,
          color: "text-indigo-600 dark:text-indigo-400",
          bg: "bg-indigo-100 dark:bg-indigo-500/20",
          border: "border-indigo-200 dark:border-indigo-500/30",
          tab: "Schedule",
          filter: null
        },
        {
          label: "Today\u2019s Interviews",
          subtitle: "Interviews scheduled today",
          count: stats.scheduledToday,
          icon: Clock,
          color: "text-violet-600 dark:text-violet-400",
          bg: "bg-violet-100 dark:bg-violet-500/20",
          border: "border-violet-200 dark:border-violet-500/30",
          tab: "Schedule",
          filter: "Today"
        },
        {
          label: "Awaiting Confirmation",
          subtitle: "Candidates yet to confirm",
          count: stats.confirmationPending,
          icon: BellRing,
          color: "text-amber-600 dark:text-amber-400",
          bg: "bg-amber-100 dark:bg-amber-500/20",
          border: "border-amber-200 dark:border-amber-500/30",
          tab: "Schedule",
          filter: "ConfirmationPending"
        },
        {
          label: "AI Interview Ready",
          subtitle: "Ready for AI interview round",
          count: interviews.filter((i) => i.status === "Scheduled").length,
          icon: Sparkles,
          color: "text-blue-600 dark:text-blue-400",
          bg: "bg-blue-100 dark:bg-blue-500/20",
          border: "border-blue-200 dark:border-blue-500/30",
          tab: "AI Interview",
          filter: "AIReady"
        },
        {
          label: "Recordings Uploaded",
          subtitle: "Videos saved successfully",
          count: stats.completed,
          icon: CloudUpload,
          color: "text-emerald-600 dark:text-emerald-400",
          bg: "bg-emerald-100 dark:bg-emerald-500/20",
          border: "border-emerald-200 dark:border-emerald-500/30",
          tab: "Recordings & Transcripts",
          filter: "Uploaded"
        },
        {
          label: "Transcripts Pending",
          subtitle: "Recordings awaiting transcript",
          count: interviews.filter((i) => i.status === "Completed" && !transcriptsData[i.id]).length,
          icon: Captions,
          color: "text-amber-600 dark:text-amber-400",
          bg: "bg-amber-100 dark:bg-amber-500/20",
          border: "border-amber-200 dark:border-amber-500/30",
          tab: "Recordings & Transcripts",
          filter: "TranscriptPending"
        },
        {
          label: "Summaries Pending",
          subtitle: "AI summaries awaiting generation",
          count: interviews.filter((i) => i.status === "Completed" && !summariesData[i.id]).length,
          icon: FileSearch,
          color: "text-amber-600 dark:text-amber-400",
          bg: "bg-amber-100 dark:bg-amber-500/20",
          border: "border-amber-200 dark:border-amber-500/30",
          tab: "Recordings & Transcripts",
          filter: "SummaryPending"
        },
        {
          label: "HR Review Pending",
          subtitle: "Interviews awaiting HR review",
          count: interviews.filter((i) => i.status === "Completed" && summariesData[i.id]).length,
          icon: UserCheck,
          color: "text-emerald-600 dark:text-emerald-400",
          bg: "bg-emerald-100 dark:bg-emerald-500/20",
          border: "border-emerald-200 dark:border-emerald-500/30",
          tab: "HR Review",
          filter: "HRReviewPending"
        }
      ].map((h, i) => {
        const Icon = h.icon;
        return /* @__PURE__ */ jsxs(
          PremiumGlassCard,
          {
            className: "!p-5 cursor-pointer hover:border-indigo-300 dark:hover:border-indigo-500/50 group flex flex-col justify-between",
            onClick: () => {
              setActiveTab(h.tab);
              setQuickFilter(h.filter);
            },
            children: [
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-start mb-4", children: [
                /* @__PURE__ */ jsx("div", { className: `w-12 h-12 rounded-2xl flex items-center justify-center ${h.bg} ${h.color} border ${h.border} shadow-sm group-hover:scale-110 transition-transform duration-300`, children: /* @__PURE__ */ jsx(Icon, { className: "w-6 h-6" }) }),
                /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-end", children: [
                  /* @__PURE__ */ jsx("p", { className: "text-3xl font-black text-slate-900 dark:text-white leading-none", children: h.count }),
                  /* @__PURE__ */ jsx("p", { className: "text-[10px] font-bold text-slate-400 mt-1 uppercase tracking-widest", children: "Live count" })
                ] })
              ] }),
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("p", { className: "text-[14px] font-bold text-slate-800 dark:text-slate-200", children: h.label }),
                /* @__PURE__ */ jsx("p", { className: "text-[12px] font-medium text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1", children: h.subtitle })
              ] })
            ]
          },
          i
        );
      }) }),
      /* @__PURE__ */ jsx("div", { className: "flex bg-slate-200/50 dark:bg-slate-800/50 p-1.5 rounded-2xl overflow-x-auto hidden-scrollbar snap-x", children: tabs.map((tab) => /* @__PURE__ */ jsx(
        "button",
        {
          onClick: () => {
            setActiveTab(tab);
            setQuickFilter(null);
          },
          className: `px-6 py-2.5 rounded-xl font-bold text-sm whitespace-nowrap transition-all duration-300 snap-center ${activeTab === tab ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm" : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-800/50"}`,
          children: tab
        },
        tab
      )) }),
      /* @__PURE__ */ jsx(PremiumGlassCard, { className: "!p-4", hoverLift: false, children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col md:flex-row gap-4 items-center", children: [
        /* @__PURE__ */ jsxs("div", { className: "relative flex-1 w-full", children: [
          /* @__PURE__ */ jsx(Search, { className: "absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" }),
          /* @__PURE__ */ jsx("input", { type: "text", value: searchQuery, onChange: (e) => setSearchQuery(e.target.value), placeholder: `Search ${activeTab.toLowerCase()} queue...`, className: "w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 dark:text-white transition-all" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex gap-2 w-full md:w-auto", children: [
          quickFilter && /* @__PURE__ */ jsx("button", { onClick: () => setQuickFilter(null), className: "whitespace-nowrap px-4 py-2 bg-indigo-50 dark:bg-indigo-500/20 border border-indigo-200 dark:border-indigo-500/30 rounded-xl text-sm font-bold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/30 transition-colors flex items-center gap-2", children: "Clear Filter" }),
          /* @__PURE__ */ jsxs("button", { className: "whitespace-nowrap px-4 py-2 bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 rounded-xl text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors flex items-center gap-2", children: [
            /* @__PURE__ */ jsx(Filter, { className: "w-4 h-4" }),
            " Filters"
          ] })
        ] })
      ] }) }),
      /* @__PURE__ */ jsx("div", { className: "space-y-4", children: filteredInterviews.length === 0 ? /* @__PURE__ */ jsxs(PremiumGlassCard, { className: "flex flex-col items-center justify-center p-12 text-center text-slate-500 dark:text-slate-400", children: [
        /* @__PURE__ */ jsx(Search, { className: "w-12 h-12 mb-4 opacity-50 text-indigo-400" }),
        /* @__PURE__ */ jsx("h4", { className: "text-lg font-bold text-slate-900 dark:text-white mb-1", children: "Queue Empty" }),
        /* @__PURE__ */ jsxs("p", { className: "text-sm font-medium", children: [
          "No candidates are currently in the ",
          activeTab,
          " queue."
        ] })
      ] }) : /* @__PURE__ */ jsx("div", { className: "grid grid-cols-1 gap-4", children: filteredInterviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((intv) => {
        const app = applications.find((a) => a.id === intv.applicationId);
        if (!app) return null;
        return /* @__PURE__ */ jsx(PremiumGlassCard, { className: "!p-0 overflow-hidden", children: /* @__PURE__ */ jsxs("div", { className: "p-6 flex flex-col md:flex-row gap-6 md:items-center relative z-10", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4 flex-[2]", children: [
            /* @__PURE__ */ jsx("div", { className: "w-12 h-12 rounded-full bg-gradient-to-br from-indigo-100 to-violet-100 dark:from-indigo-900/50 dark:to-violet-900/50 border border-indigo-200 dark:border-indigo-700/50 flex items-center justify-center text-indigo-700 dark:text-indigo-300 font-bold shrink-0 shadow-sm text-lg", children: app.profile?.fullName?.charAt(0) || "?" }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsxs("h4", { className: "font-bold text-slate-900 dark:text-white text-base leading-tight flex items-center gap-2 mb-1", children: [
                app.profile?.fullName,
                intv.status === "Completed" && /* @__PURE__ */ jsx(CheckCircle2, { className: "w-4 h-4 text-emerald-500" })
              ] }),
              /* @__PURE__ */ jsx("p", { className: "text-xs font-semibold text-slate-500 dark:text-slate-400", children: app.job?.title }),
              /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-3 mt-2 text-[11px] font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wide", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1", children: [
                  /* @__PURE__ */ jsx(Video, { className: "w-3 h-3 text-indigo-500" }),
                  " ",
                  intv.interviewType
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1", children: [
                  /* @__PURE__ */ jsx(Calendar, { className: "w-3 h-3 text-emerald-500" }),
                  " ",
                  intv.scheduledDate ? new Date(intv.scheduledDate).toLocaleDateString() : "Unscheduled"
                ] }),
                intv.startTime && /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1", children: [
                  /* @__PURE__ */ jsx(Clock, { className: "w-3 h-3 text-amber-500" }),
                  " ",
                  intv.startTime
                ] })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex flex-col gap-3 flex-[1.5] min-w-[220px]", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center text-xs", children: [
              /* @__PURE__ */ jsx("span", { className: "text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest", children: "Status" }),
              /* @__PURE__ */ jsx(StatusBadge, { status: intv.status })
            ] }),
            activeTab === "Schedule" && /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center text-xs", children: [
                /* @__PURE__ */ jsx("span", { className: "text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest", children: "Confirmation" }),
                /* @__PURE__ */ jsx("span", { className: "text-slate-700 dark:text-slate-300 font-bold", children: intv.status === "Candidate Confirmation Pending" ? "Pending" : "Confirmed" })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center text-xs", children: [
                /* @__PURE__ */ jsx("span", { className: "text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest", children: "Readiness" }),
                /* @__PURE__ */ jsx("span", { className: "text-slate-700 dark:text-slate-300 font-bold", children: intv.status === "Scheduled" ? "Pending" : intv.status === "Completed" ? "Passed" : "Pending" })
              ] })
            ] }),
            activeTab === "AI Interview" && /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center text-xs", children: [
                /* @__PURE__ */ jsx("span", { className: "text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest", children: "Question Set" }),
                /* @__PURE__ */ jsxs("span", { className: "text-slate-700 dark:text-slate-300 font-bold flex items-center gap-1", children: [
                  /* @__PURE__ */ jsx(BrainCircuit, { className: "w-3 h-3 text-indigo-500" }),
                  " Auto-Generated"
                ] })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center text-xs", children: [
                /* @__PURE__ */ jsx("span", { className: "text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest", children: "Recording" }),
                /* @__PURE__ */ jsx("span", { className: "text-slate-700 dark:text-slate-300 font-bold font-mono text-[11px]", children: "00:00:00" })
              ] })
            ] }),
            activeTab === "Recordings & Transcripts" && /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center text-xs", children: [
                /* @__PURE__ */ jsx("span", { className: "text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest", children: "Drive Upload" }),
                /* @__PURE__ */ jsx("span", { className: "text-emerald-500 font-bold", children: "Uploaded (Saver)" })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center text-xs", children: [
                /* @__PURE__ */ jsx("span", { className: "text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest", children: "Transcript" }),
                /* @__PURE__ */ jsx("span", { className: transcriptsData[intv.id] ? "text-slate-700 dark:text-slate-300 font-bold" : "text-amber-500 font-bold", children: transcriptsData[intv.id] ? "Generated" : "Pending" })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center text-xs", children: [
                /* @__PURE__ */ jsx("span", { className: "text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest", children: "Summary" }),
                /* @__PURE__ */ jsx("span", { className: summariesData[intv.id] ? "text-slate-700 dark:text-slate-300 font-bold" : "text-amber-500 font-bold", children: summariesData[intv.id] ? "Generated" : "Pending" })
              ] })
            ] }),
            activeTab === "HR Review" && /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center text-xs", children: [
                /* @__PURE__ */ jsx("span", { className: "text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest", children: "AI Eval Status" }),
                /* @__PURE__ */ jsxs("span", { className: "text-emerald-500 font-bold flex items-center gap-1", children: [
                  /* @__PURE__ */ jsx(CheckCircle2, { className: "w-3 h-3" }),
                  " Completed"
                ] })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-center text-xs", children: [
                /* @__PURE__ */ jsx("span", { className: "text-slate-500 dark:text-slate-400 font-bold uppercase tracking-widest", children: "HR Review" }),
                /* @__PURE__ */ jsx("span", { className: "text-amber-500 font-bold", children: "Pending Review" })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex flex-row md:flex-col items-center justify-center md:items-stretch gap-2 md:border-l md:border-slate-200 md:dark:border-slate-700 md:pl-6 flex-[1]", children: [
            activeTab === "Schedule" && /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx("button", { className: "w-full px-4 py-2 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20 rounded-xl text-xs font-bold hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors whitespace-nowrap", children: "Reschedule" }),
              /* @__PURE__ */ jsx("button", { className: "w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap", children: "Send Reminder" })
            ] }),
            activeTab === "AI Interview" && /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsx("button", { className: "w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap", children: "Generate Questions" }),
              /* @__PURE__ */ jsxs("button", { onClick: () => setIsRoomOpen({ isOpen: true, intv: { ...intv, app } }), className: "w-full px-4 py-2 bg-indigo-600 dark:bg-white text-white dark:text-slate-900 rounded-xl text-xs font-bold shadow-md hover:opacity-90 transition-opacity whitespace-nowrap flex items-center justify-center gap-2", children: [
                /* @__PURE__ */ jsx(PlayCircle, { className: "w-4 h-4" }),
                " Enter Room"
              ] })
            ] }),
            activeTab === "Recordings & Transcripts" && /* @__PURE__ */ jsxs(Fragment, { children: [
              /* @__PURE__ */ jsxs("button", { className: "w-full px-4 py-2 bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap flex items-center justify-center gap-2", children: [
                /* @__PURE__ */ jsx(PlayCircle, { className: "w-4 h-4" }),
                " View Recording"
              ] }),
              /* @__PURE__ */ jsxs("button", { onClick: () => setIsTranscriptOpen({ isOpen: true, intv: { ...intv, app } }), className: "w-full px-4 py-2 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20 rounded-xl text-xs font-bold hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors whitespace-nowrap flex items-center justify-center gap-2", children: [
                /* @__PURE__ */ jsx(FileText, { className: "w-4 h-4" }),
                " ",
                transcriptsData[intv.id] ? "View" : "Generate",
                " Transcript"
              ] })
            ] }),
            activeTab === "HR Review" && /* @__PURE__ */ jsx(Fragment, { children: /* @__PURE__ */ jsxs("button", { onClick: () => setIsTranscriptOpen({ isOpen: true, intv: { ...intv, app } }), className: "w-full px-4 py-2 bg-indigo-600 dark:bg-indigo-500 text-white rounded-xl text-xs font-bold shadow-md hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-colors whitespace-nowrap flex items-center justify-center gap-2", children: [
              /* @__PURE__ */ jsx(ShieldCheck, { className: "w-4 h-4" }),
              " Open HR Review"
            ] }) })
          ] })
        ] }) }, intv.id);
      }) }) })
    ] }),
    /* @__PURE__ */ jsx(AnimatePresence, { children: isRoomOpen.isOpen && isRoomOpen.intv && /* @__PURE__ */ jsx(
      VideoInterviewRoom,
      {
        interview: isRoomOpen.intv,
        onClose: () => setIsRoomOpen({ isOpen: false, intv: null }),
        onComplete: () => {
          loadData();
          setIsRoomOpen({ isOpen: false, intv: null });
        }
      }
    ) }),
    /* @__PURE__ */ jsx(AnimatePresence, { children: isTranscriptOpen.isOpen && isTranscriptOpen.intv && /* @__PURE__ */ jsx(
      TranscriptWorkspace,
      {
        interview: isTranscriptOpen.intv,
        onClose: () => setIsTranscriptOpen({ isOpen: false, intv: null })
      }
    ) }),
    /* @__PURE__ */ jsx(AnimatePresence, { children: isCreatorOpen && /* @__PURE__ */ jsx(
      InterviewCreatorDrawer,
      {
        onClose: () => {
          setIsCreatorOpen(false);
          loadData();
        },
        applications
      }
    ) }),
    /* @__PURE__ */ jsx(AnimatePresence, { children: isStorageSettingsOpen && /* @__PURE__ */ jsx(StorageOptimizationSettings, { onClose: () => setIsStorageSettingsOpen(false) }) })
  ] });
};
function VideoInterviewRoom({ interview, onClose, onComplete }) {
  const [step, setStep] = useState("readiness");
  const [readinessState, setReadinessState] = useState({ camera: false, mic: false, consent: false, tested: false });
  const app = interview.app;
  const completeInterview = () => {
    setStep("uploading");
    setTimeout(() => {
      api.updateInterview(interview.id, { status: "Completed" });
      onComplete();
    }, 3e3);
  };
  return /* @__PURE__ */ jsxs("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8", children: [
    /* @__PURE__ */ jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: "absolute inset-0 bg-slate-900/95 backdrop-blur-xl", onClick: onClose }),
    /* @__PURE__ */ jsxs(motion.div, { initial: { scale: 0.95, opacity: 0 }, animate: { scale: 1, opacity: 1 }, exit: { scale: 0.95, opacity: 0 }, className: "relative w-full max-w-6xl h-[90vh] bg-[#0f172a] rounded-[32px] border border-slate-700/50 shadow-2xl flex overflow-hidden", children: [
      step === "readiness" && /* @__PURE__ */ jsxs("div", { className: "flex-1 flex flex-col items-center justify-center p-12 text-center relative z-10 w-full max-w-2xl mx-auto", children: [
        /* @__PURE__ */ jsx(PremiumIcon, { icon: ShieldCheck, className: "mb-6" }),
        /* @__PURE__ */ jsx("h2", { className: "text-3xl font-display font-bold text-white mb-3", children: "AI Readiness Check" }),
        /* @__PURE__ */ jsx("p", { className: "text-slate-400 mb-10 text-base font-medium", children: "Before starting the interview, we need to verify your hardware and confirm recording consent." }),
        /* @__PURE__ */ jsxs("div", { className: "space-y-4 w-full mb-10", children: [
          /* @__PURE__ */ jsxs("button", { onClick: () => setReadinessState((s) => ({ ...s, camera: true })), className: `w-full flex items-center justify-between p-5 rounded-2xl border-2 ${readinessState.camera ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400" : "bg-slate-800/50 border-slate-700 text-slate-300 hover:border-slate-600"} transition-all`, children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4 text-base font-bold", children: [
              /* @__PURE__ */ jsx(Camera, { className: "w-6 h-6" }),
              " Camera Check"
            ] }),
            readinessState.camera && /* @__PURE__ */ jsx(CheckCircle2, { className: "w-6 h-6" })
          ] }),
          /* @__PURE__ */ jsxs("button", { onClick: () => setReadinessState((s) => ({ ...s, mic: true })), className: `w-full flex items-center justify-between p-5 rounded-2xl border-2 ${readinessState.mic ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400" : "bg-slate-800/50 border-slate-700 text-slate-300 hover:border-slate-600"} transition-all`, children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4 text-base font-bold", children: [
              /* @__PURE__ */ jsx(Mic, { className: "w-6 h-6" }),
              " Microphone Check"
            ] }),
            readinessState.mic && /* @__PURE__ */ jsx(CheckCircle2, { className: "w-6 h-6" })
          ] }),
          /* @__PURE__ */ jsxs("button", { onClick: () => setReadinessState((s) => ({ ...s, consent: !s.consent })), className: `w-full flex items-center justify-between p-5 rounded-2xl border-2 ${readinessState.consent ? "bg-indigo-500/10 border-indigo-500/50 text-indigo-400" : "bg-slate-800/50 border-slate-700 text-slate-300 hover:border-slate-600"} transition-all`, children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4 text-left leading-tight", children: [
              /* @__PURE__ */ jsx(Heart, { className: "w-6 h-6 shrink-0" }),
              " ",
              /* @__PURE__ */ jsx("span", { className: "text-sm font-bold", children: "I consent to video/audio recording for internal evaluation." })
            ] }),
            /* @__PURE__ */ jsx("div", { className: `w-6 h-6 rounded flex items-center justify-center transition-colors ${readinessState.consent ? "bg-indigo-500 text-white" : "bg-slate-700"}`, children: readinessState.consent && /* @__PURE__ */ jsx(CheckCircle2, { className: "w-4 h-4" }) })
          ] })
        ] }),
        /* @__PURE__ */ jsx("button", { disabled: !readinessState.camera || !readinessState.mic || !readinessState.consent, onClick: () => setStep("recording"), className: "w-full py-4 bg-gradient-to-r from-indigo-600 to-violet-600 disabled:from-slate-700 disabled:to-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed hover:from-indigo-500 hover:to-violet-500 text-white rounded-2xl font-bold shadow-lg shadow-indigo-500/25 transition-all text-lg", children: "Proceed to Virtual Room" })
      ] }),
      step === "recording" && /* @__PURE__ */ jsx("div", { className: "flex-1 flex flex-col h-full bg-black relative", children: /* @__PURE__ */ jsxs("div", { className: "flex-1 bg-[#1e293b] flex items-center justify-center relative overflow-hidden", children: [
        /* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" }),
        /* @__PURE__ */ jsxs("div", { className: "absolute top-6 left-6 right-6 flex justify-between items-center z-10", children: [
          /* @__PURE__ */ jsxs("div", { className: "bg-black/50 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 flex items-center gap-3", children: [
            /* @__PURE__ */ jsx("div", { className: "w-2 h-2 rounded-full bg-red-500 animate-pulse" }),
            /* @__PURE__ */ jsx("span", { className: "text-white text-xs font-bold uppercase tracking-widest", children: "Recording" }),
            /* @__PURE__ */ jsx("span", { className: "text-slate-400 text-xs font-bold ml-2", children: "Storage Saver 480p" })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "bg-black/50 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10 text-white font-mono font-bold text-sm", children: "00:15:32" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "text-center text-slate-400 z-10 transition-transform duration-1000 scale-100", children: [
          /* @__PURE__ */ jsx(Camera, { className: "w-24 h-24 mx-auto opacity-10 mb-6" }),
          /* @__PURE__ */ jsx("p", { className: "font-bold text-lg text-white", children: "Cinematic Video Feed Active" }),
          /* @__PURE__ */ jsx("p", { className: "text-sm mt-2", children: app.profile?.fullName })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "absolute bottom-8 left-8 right-8 flex flex-col md:flex-row justify-between items-end gap-6 z-10 w-[calc(100%-4rem)] mx-auto", children: [
          /* @__PURE__ */ jsxs("div", { className: "bg-slate-900/80 backdrop-blur-xl p-6 rounded-3xl border border-slate-700/50 shadow-2xl w-full max-w-2xl", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 mb-3 text-indigo-400 text-[10px] font-bold uppercase tracking-widest", children: [
              /* @__PURE__ */ jsx(Sparkles, { className: "w-4 h-4" }),
              " AI Copilot Suggested Question"
            ] }),
            /* @__PURE__ */ jsx("p", { className: "text-white font-medium text-lg leading-relaxed", children: '"Could you describe a time when you had to optimize a slow-performing system component? What approach did you take?"' }),
            /* @__PURE__ */ jsxs("div", { className: "mt-4 pt-4 border-t border-slate-700/50 flex gap-2", children: [
              /* @__PURE__ */ jsx("button", { className: "px-4 py-1.5 bg-indigo-500/20 text-indigo-300 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-indigo-500/30 transition-colors", children: "Ask Next" }),
              /* @__PURE__ */ jsx("button", { className: "px-4 py-1.5 bg-slate-800 text-slate-300 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-slate-700 transition-colors", children: "Skip" })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex gap-3 bg-slate-900/80 backdrop-blur-xl p-3 rounded-3xl border border-slate-700/50", children: [
            /* @__PURE__ */ jsx("button", { className: "w-14 h-14 bg-slate-800 hover:bg-slate-700 rounded-2xl flex items-center justify-center text-white border border-slate-600 transition-colors tooltip", children: /* @__PURE__ */ jsx(MicOff, { className: "w-6 h-6" }) }),
            /* @__PURE__ */ jsx("button", { className: "w-14 h-14 bg-slate-800 hover:bg-slate-700 rounded-2xl flex items-center justify-center text-white border border-slate-600 transition-colors tooltip", children: /* @__PURE__ */ jsx(VideoOff, { className: "w-6 h-6" }) }),
            /* @__PURE__ */ jsxs("button", { onClick: completeInterview, className: "px-8 h-14 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-bold uppercase tracking-widest shadow-lg shadow-red-500/20 transition-all flex items-center gap-3", children: [
              /* @__PURE__ */ jsx(Flag, { className: "w-5 h-5" }),
              " End & Save"
            ] })
          ] })
        ] })
      ] }) }),
      step === "uploading" && /* @__PURE__ */ jsxs("div", { className: "flex-1 flex flex-col items-center justify-center p-12 text-center relative z-10", children: [
        /* @__PURE__ */ jsx("div", { className: "w-24 h-24 bg-indigo-900/50 rounded-full flex items-center justify-center mb-8 border border-indigo-500/30", children: /* @__PURE__ */ jsx(DownloadCloud, { className: "w-10 h-10 text-indigo-400 animate-bounce" }) }),
        /* @__PURE__ */ jsx("h2", { className: "text-3xl font-display font-bold text-white mb-3", children: "Securing Recording..." }),
        /* @__PURE__ */ jsx("p", { className: "text-slate-400 mb-10 text-base max-w-lg font-medium leading-relaxed", children: "Chunked recording upload in progress. Generating transcript and AI summary simultaneously." }),
        /* @__PURE__ */ jsx("div", { className: "w-full max-w-md bg-slate-800 rounded-2xl h-3 mb-6 overflow-hidden border border-slate-700", children: /* @__PURE__ */ jsx(motion.div, { initial: { width: "0%" }, animate: { width: "100%" }, transition: { duration: 2.8, ease: "easeInOut" }, className: "bg-gradient-to-r from-indigo-500 to-violet-500 h-full rounded-2xl" }) }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-center gap-2", children: [
          /* @__PURE__ */ jsx("div", { className: "p-1 bg-slate-800 rounded", children: /* @__PURE__ */ jsx(HardDrive, { className: "w-3 h-3 text-slate-400" }) }),
          /* @__PURE__ */ jsx("p", { className: "text-xs text-slate-500 font-bold uppercase tracking-widest", children: "Optimising chunk 4 of 4 (Storage Saver Mode)" })
        ] })
      ] })
    ] })
  ] });
}
function TranscriptWorkspace({ interview, onClose }) {
  const app = interview.app;
  const [transcript, setTranscript] = useState(null);
  const [summary, setSummary] = useState(null);
  useEffect(() => {
    const dbRaw = localStorage.getItem("hiresync_enterprise_db_v1");
    if (dbRaw) {
      const dbParsed = JSON.parse(dbRaw);
      const t = Object.values(dbParsed.interviewTranscripts || {}).find((x) => x.interviewId === interview.id);
      const s = Object.values(dbParsed.interviewSummaries || {}).find((x) => x.interviewId === interview.id);
      if (t) setTranscript(t);
      if (s) setSummary(s);
    }
  }, [interview.id]);
  const handleRetry = async () => {
    if (!transcript?.googleDriveFileId && !interview.googleDriveFileId && !interview.recordingUrl) {
      alert("Recording file is not available. Transcript cannot be generated.");
      return;
    }
    try {
      const res = await fetch("/api/interview/generate-transcript-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interviewId: interview.id,
          candidateName: app.profile?.fullName,
          jobDescription: app.job?.description,
          googleDriveFileId: transcript?.googleDriveFileId || interview.id
        })
      });
      const resData = await res.json();
      if (resData.status === "success" && resData.data) {
        alert("Successfully explicitly regenerated transcript and summary.");
        const dbRaw = localStorage.getItem("hiresync_enterprise_db_v1");
        if (dbRaw) {
          const dbParsed = JSON.parse(dbRaw);
          const tId = transcript?.id || `trk-${Date.now()}`;
          const sId = summary?.id || `sum-${Date.now()}`;
          dbParsed.interviewTranscripts[tId] = {
            id: tId,
            transcriptStatus: "Generated",
            googleDriveFileId: transcript?.googleDriveFileId || interview.id,
            interviewId: interview.id,
            fullTranscript: resData.data.fullTranscript,
            questionWiseTranscript: resData.data.questionWiseTranscript || []
          };
          dbParsed.interviewSummaries[sId] = {
            id: sId,
            interviewId: interview.id,
            ...resData.data.summary,
            summaryStatus: "Generated"
          };
          localStorage.setItem("hiresync_enterprise_db_v1", JSON.stringify(dbParsed));
          setTranscript(dbParsed.interviewTranscripts[tId]);
          setSummary(dbParsed.interviewSummaries[sId]);
        }
      } else {
        alert("Generation failed");
      }
    } catch (e) {
      alert("Failed to regenerate.");
    }
  };
  return /* @__PURE__ */ jsxs("div", { className: "fixed inset-0 z-[60] flex justify-end", children: [
    /* @__PURE__ */ jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: "absolute inset-0 bg-slate-900/40 backdrop-blur-sm z-40", onClick: onClose }),
    /* @__PURE__ */ jsxs(motion.div, { initial: { x: "100%" }, animate: { x: 0 }, exit: { x: "100%" }, transition: { type: "spring", damping: 25, stiffness: 200 }, className: "w-full max-w-[1200px] h-full bg-slate-50 dark:bg-[#0f172a] shadow-2xl z-50 flex flex-col relative border-l border-slate-200 dark:border-slate-800 overflow-hidden", children: [
      /* @__PURE__ */ jsxs("div", { className: "px-8 py-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between shrink-0", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("div", { className: "flex items-center gap-2 mb-2", children: /* @__PURE__ */ jsx("span", { className: "bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400 text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded", children: "AI Summary & Transcript Workspace" }) }),
          /* @__PURE__ */ jsxs("h2", { className: "text-2xl font-bold font-display text-slate-900 dark:text-white", children: [
            "Interview Review: ",
            app.profile?.fullName
          ] }),
          /* @__PURE__ */ jsxs("p", { className: "text-sm text-slate-500 font-medium mt-1", children: [
            app.job?.title,
            " \u2022 ",
            new Date(interview.scheduledDate || Date.now()).toLocaleDateString()
          ] })
        ] }),
        /* @__PURE__ */ jsx("button", { onClick: onClose, className: "p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition-colors text-slate-500", children: /* @__PURE__ */ jsx(X, { className: "w-5 h-5" }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "flex-1 flex overflow-hidden", children: [
        /* @__PURE__ */ jsxs("div", { className: "w-1/2 min-w-[500px] border-r border-slate-200 dark:border-slate-800 flex flex-col bg-white dark:bg-slate-900 overflow-hidden", children: [
          /* @__PURE__ */ jsxs("div", { className: "p-6 border-b border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-800/30", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-2", children: [
              /* @__PURE__ */ jsxs("h3", { className: "font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2 uppercase tracking-widest text-[11px]", children: [
                /* @__PURE__ */ jsx(FileText, { className: "w-4 h-4" }),
                " Live Transcript"
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
                /* @__PURE__ */ jsx("button", { className: "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors", children: "Copy" }),
                /* @__PURE__ */ jsx("button", { className: "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors", children: "Download" }),
                /* @__PURE__ */ jsx("button", { onClick: handleRetry, className: "bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100 text-indigo-600 dark:text-indigo-400 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors", children: "Regenerate" })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "relative mb-3", children: [
              /* @__PURE__ */ jsx(Search, { className: "w-4 h-4 text-slate-400 absolute left-3 top-2.5" }),
              /* @__PURE__ */ jsx("input", { type: "text", placeholder: "Search transcript or jump to question...", className: "w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm focus:ring-2 disabled focus:ring-indigo-500 focus:outline-none" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4 text-xs font-bold uppercase tracking-widest text-slate-400", children: [
              /* @__PURE__ */ jsx("span", { children: "Views:" }),
              /* @__PURE__ */ jsx("button", { className: "text-indigo-600 dark:text-indigo-400", children: "Full Text" }),
              /* @__PURE__ */ jsx("button", { className: "hover:text-slate-600 dark:hover:text-slate-300", children: "Question-wise" }),
              /* @__PURE__ */ jsx("button", { className: "hover:text-slate-600 dark:hover:text-slate-300", children: "Timestamps" })
            ] })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "flex-1 overflow-y-auto p-6 space-y-6", children: !transcript ? /* @__PURE__ */ jsxs("div", { className: "text-center p-8 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl", children: [
            /* @__PURE__ */ jsx("p", { className: "text-slate-500 dark:text-slate-400 font-medium text-sm", children: "Transcript not generated for this interview yet." }),
            /* @__PURE__ */ jsx("button", { onClick: handleRetry, className: "mt-4 px-4 py-2 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold rounded-xl text-xs uppercase tracking-widest border border-indigo-100 dark:border-indigo-500/20", children: "Fetch from Drive & Transcribe" })
          ] }) : transcript.fullTranscript ? /* @__PURE__ */ jsxs(Fragment, { children: [
            transcript.fullTranscript.includes("[inaudible]") && /* @__PURE__ */ jsxs("div", { className: "p-4 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20 text-amber-800 dark:text-amber-400 rounded-xl text-xs font-bold uppercase tracking-widest flex items-center gap-2 mb-4", children: [
              /* @__PURE__ */ jsx(AlertTriangle, { className: "w-4 h-4" }),
              /* @__PURE__ */ jsx("span", { children: "Some parts of the recording were unclear and may appear as [inaudible]." })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "space-y-4 whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed bg-slate-50 dark:bg-slate-800/30 p-6 rounded-2xl border border-slate-100 dark:border-slate-700/50", children: transcript.fullTranscript }),
            transcript.questionWiseTranscript && transcript.questionWiseTranscript.length > 0 && /* @__PURE__ */ jsxs("div", { className: "mt-8 space-y-4", children: [
              /* @__PURE__ */ jsxs("h4", { className: "text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-4", children: [
                /* @__PURE__ */ jsx(ListOrdered, { className: "w-4 h-4" }),
                " Question-wise Breakdown"
              ] }),
              transcript.questionWiseTranscript.map((qw, i) => /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-5 rounded-2xl", children: [
                /* @__PURE__ */ jsxs("div", { className: "flex justify-between items-start mb-3", children: [
                  /* @__PURE__ */ jsxs("h5", { className: "font-bold text-slate-800 dark:text-white text-sm", children: [
                    "Q",
                    qw.questionNumber,
                    ": ",
                    qw.questionText
                  ] }),
                  /* @__PURE__ */ jsxs("span", { className: "text-[10px] font-mono font-bold text-slate-400 bg-slate-100 dark:bg-slate-900 px-2 py-1 rounded", children: [
                    qw.answerStartTime,
                    " - ",
                    qw.answerEndTime
                  ] })
                ] }),
                /* @__PURE__ */ jsx("p", { className: "text-sm font-medium text-slate-600 dark:text-slate-400 leading-relaxed", children: qw.candidateAnswer })
              ] }, i))
            ] }),
            /* @__PURE__ */ jsx("div", { className: "pt-4", children: /* @__PURE__ */ jsxs("button", { className: "w-full py-3 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 border border-dashed border-slate-300 dark:border-slate-600 text-slate-500 dark:text-slate-400 font-bold rounded-xl text-xs transition-colors flex justify-center items-center gap-2 uppercase tracking-widest", children: [
              /* @__PURE__ */ jsx(Plus, { className: "w-4 h-4" }),
              " Add Manual Transcript Note"
            ] }) })
          ] }) : transcript.errorMessage ? /* @__PURE__ */ jsx("div", { className: "p-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 rounded-xl text-sm font-medium", children: "Transcript generation failed. Please retry or add manual transcript notes." }) : null })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "flex-1 overflow-y-auto p-8 space-y-6 bg-slate-50 dark:bg-slate-900/50", children: summary ? /* @__PURE__ */ jsxs(Fragment, { children: [
          /* @__PURE__ */ jsxs(PremiumGlassCard, { className: "!p-6 border-l-4 border-l-indigo-500", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex gap-3 justify-between items-start mb-4", children: [
              /* @__PURE__ */ jsxs("h3", { className: "text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest flex items-center gap-2", children: [
                /* @__PURE__ */ jsx(BrainCircuit, { className: "w-4 h-4 text-indigo-500" }),
                " AI Interview Summary"
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex gap-2 items-center", children: [
                summary.manualReviewRequired && /* @__PURE__ */ jsxs("span", { className: "bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400 text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full flex gap-1 items-center", children: [
                  /* @__PURE__ */ jsx(Flag, { className: "w-3 h-3" }),
                  " Review Flagged"
                ] }),
                /* @__PURE__ */ jsxs("span", { className: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full", children: [
                  "Confidence: ",
                  summary.aiConfidenceLevel || "High"
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsx("p", { className: "text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed bg-white/50 dark:bg-slate-800/50 p-4 rounded-xl", children: summary.overallSummary || "No overall summary generated." })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-4", children: [
            /* @__PURE__ */ jsxs(PremiumGlassCard, { className: "!p-5", children: [
              /* @__PURE__ */ jsxs("h4", { className: "text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-3 flex items-center gap-1", children: [
                /* @__PURE__ */ jsx(CheckCircle2, { className: "w-3 h-3" }),
                " Key Strengths"
              ] }),
              /* @__PURE__ */ jsx("ul", { className: "list-disc pl-4 text-sm font-medium text-slate-700 dark:text-slate-300 space-y-2", children: summary.strengths?.map((s, i) => /* @__PURE__ */ jsx("li", { children: s }, i)) })
            ] }),
            /* @__PURE__ */ jsxs(PremiumGlassCard, { className: "!p-5 border-l-2 border-amber-500", children: [
              /* @__PURE__ */ jsxs("h4", { className: "text-[10px] font-black text-amber-500 uppercase tracking-widest mb-3 flex items-center gap-1", children: [
                /* @__PURE__ */ jsx(AlertCircle, { className: "w-3 h-3" }),
                " Key Concerns"
              ] }),
              /* @__PURE__ */ jsx("ul", { className: "list-disc pl-4 text-sm font-medium text-slate-700 dark:text-slate-300 space-y-2", children: summary.concerns?.map((c, i) => /* @__PURE__ */ jsx("li", { children: c }, i)) })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
            /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700", children: [
              /* @__PURE__ */ jsx("h4", { className: "text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2", children: "Communication Quality" }),
              /* @__PURE__ */ jsx("p", { className: "text-sm font-medium text-slate-700 dark:text-slate-300", children: summary.communicationNotes })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700", children: [
              /* @__PURE__ */ jsx("h4", { className: "text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2", children: "Technical Fit" }),
              /* @__PURE__ */ jsx("p", { className: "text-sm font-medium text-slate-700 dark:text-slate-300", children: summary.technicalFitNotes })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700", children: [
              /* @__PURE__ */ jsx("h4", { className: "text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2", children: "Behavioral Fit" }),
              /* @__PURE__ */ jsx("p", { className: "text-sm font-medium text-slate-700 dark:text-slate-300", children: summary.behavioralNotes })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700", children: [
              /* @__PURE__ */ jsx("h4", { className: "text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2", children: "Problem Solving" }),
              /* @__PURE__ */ jsx("p", { className: "text-sm font-medium text-slate-700 dark:text-slate-300", children: summary.problemSolvingNotes })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700", children: [
              /* @__PURE__ */ jsx("h4", { className: "text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2", children: "Role Alignment" }),
              /* @__PURE__ */ jsx("p", { className: "text-sm font-medium text-slate-700 dark:text-slate-300", children: summary.roleAlignmentSummary })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-4", children: [
            /* @__PURE__ */ jsxs(PremiumGlassCard, { className: "!p-5", children: [
              /* @__PURE__ */ jsxs("h4", { className: "text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1", children: [
                /* @__PURE__ */ jsx(AlertCircle, { className: "w-3 h-3" }),
                " Missing Answers"
              ] }),
              /* @__PURE__ */ jsx("p", { className: "text-sm font-medium text-slate-700 dark:text-slate-300", children: summary.missingAnswers || "None noted." })
            ] }),
            /* @__PURE__ */ jsxs(PremiumGlassCard, { className: "!p-5", children: [
              /* @__PURE__ */ jsxs("h4", { className: "text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1", children: [
                /* @__PURE__ */ jsx(Sparkles, { className: "w-3 h-3" }),
                " Important Moments"
              ] }),
              /* @__PURE__ */ jsx("ul", { className: "list-disc pl-4 text-sm font-medium text-slate-700 dark:text-slate-300 space-y-2", children: summary.importantMoments?.map((m, i) => /* @__PURE__ */ jsx("li", { children: m }, i)) })
            ] })
          ] }),
          /* @__PURE__ */ jsxs(PremiumGlassCard, { className: "!p-6 border-l-4 border-slate-500", children: [
            /* @__PURE__ */ jsx("h4", { className: "text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4", children: "Recommended Follow-up Questions for HR" }),
            /* @__PURE__ */ jsx("div", { className: "space-y-3 mb-4", children: summary.followUpQuestions?.map((q, i) => /* @__PURE__ */ jsxs("div", { className: "flex gap-3 items-start bg-white/50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700/50", children: [
              /* @__PURE__ */ jsx("div", { className: "w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold flex flex-shrink-0 items-center justify-center", children: i + 1 }),
              /* @__PURE__ */ jsx("p", { className: "text-sm font-medium text-slate-700 dark:text-slate-300", children: q })
            ] }, i)) }),
            /* @__PURE__ */ jsxs("div", { className: "flex gap-3 pt-4 border-t border-slate-100 dark:border-slate-700/50", children: [
              /* @__PURE__ */ jsx("button", { onClick: handleRetry, className: "bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 px-4 py-2 rounded-xl text-xs font-bold transition-colors", children: "Regenerate Summary" }),
              /* @__PURE__ */ jsx("button", { className: "bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-500/20 hover:bg-indigo-100 px-4 py-2 rounded-xl text-xs font-bold transition-colors", children: "Add HR Notes" })
            ] })
          ] })
        ] }) : /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center h-full", children: /* @__PURE__ */ jsxs("div", { className: "text-center p-8 max-w-sm", children: [
          /* @__PURE__ */ jsx(Activity, { className: "w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-4" }),
          /* @__PURE__ */ jsx("p", { className: "text-slate-500 dark:text-slate-400 font-medium text-sm", children: "Summary not available. Wait for transcript generation." })
        ] }) }) })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "px-8 py-6 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex gap-4 justify-end shrink-0 shadow-[0_-10px_20px_rgba(0,0,0,0.02)]", children: /* @__PURE__ */ jsx("button", { onClick: onClose, className: "px-6 py-3 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors", children: "Close Workspace" }) })
    ] })
  ] });
}
function StorageOptimizationSettings({ onClose }) {
  const isDriveConfigured = !!(import.meta.env.VITE_GOOGLE_CLIENT_ID && import.meta.env.VITE_GOOGLE_DRIVE_FOLDER_ID);
  return /* @__PURE__ */ jsxs("div", { className: "fixed inset-0 z-[60] flex items-center justify-center p-4", children: [
    /* @__PURE__ */ jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: "absolute inset-0 bg-slate-900/60 backdrop-blur-md", onClick: onClose }),
    /* @__PURE__ */ jsxs(motion.div, { initial: { scale: 0.95, opacity: 0 }, animate: { scale: 1, opacity: 1 }, exit: { scale: 0.95, opacity: 0 }, className: "relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-[32px] border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden", children: [
      /* @__PURE__ */ jsxs("div", { className: "p-8 border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between items-center relative z-10", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4", children: [
          /* @__PURE__ */ jsx("div", { className: "w-12 h-12 bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800/50", children: /* @__PURE__ */ jsx(HardDrive, { className: "w-6 h-6" }) }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("h3", { className: "font-display font-bold text-xl text-slate-900 dark:text-white leading-tight", children: "Recording Settings" }),
            /* @__PURE__ */ jsx("p", { className: "text-xs font-medium text-slate-500 dark:text-slate-400 mt-1", children: "Manage video formats & Cloud Storage" })
          ] })
        ] }),
        /* @__PURE__ */ jsx("button", { onClick: onClose, className: "w-10 h-10 flex items-center justify-center bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-full text-slate-400 transition-colors", children: /* @__PURE__ */ jsx(X, { className: "w-5 h-5" }) })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "p-8 space-y-8 bg-slate-50 dark:bg-slate-900/50 text-sm h-[500px] overflow-y-auto", children: [
        /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
          /* @__PURE__ */ jsx("label", { className: "font-black text-slate-400 text-[10px] uppercase tracking-widest pl-2", children: "Storage Provider" }),
          /* @__PURE__ */ jsxs("div", { className: "p-5 bg-white dark:bg-slate-800 border-2 border-indigo-500/50 dark:border-indigo-500/50 rounded-2xl shadow-sm", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-4", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
                /* @__PURE__ */ jsx(Database, { className: "w-5 h-5 text-indigo-500" }),
                /* @__PURE__ */ jsx("p", { className: "font-bold text-slate-900 dark:text-white text-base", children: "Google Drive" })
              ] }),
              /* @__PURE__ */ jsx("div", { className: `px-2.5 py-1 rounded text-[10px] font-black uppercase tracking-wider ${isDriveConfigured ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`, children: isDriveConfigured ? "Connected" : "Drive Not Connected" })
            ] }),
            !isDriveConfigured && /* @__PURE__ */ jsx("div", { className: "p-3 bg-amber-50 dark:bg-amber-500/10 rounded-xl border border-amber-200 dark:border-amber-500/20 text-xs text-amber-800 dark:text-amber-400 font-medium", children: "Google Drive recording storage is not configured yet. Configure Drive API credentials to enable automatic video uploads." }),
            /* @__PURE__ */ jsxs("div", { className: "mt-4 space-y-3", children: [
              /* @__PURE__ */ jsxs("div", { children: [
                /* @__PURE__ */ jsx("label", { className: "text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 block", children: "Drive Folder ID" }),
                /* @__PURE__ */ jsx("input", { type: "text", value: import.meta.env.VITE_GOOGLE_DRIVE_FOLDER_ID || "", disabled: true, className: "w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-500 focus:outline-none", placeholder: "Not configured" })
              ] }),
              /* @__PURE__ */ jsx("button", { className: "text-[11px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/20 px-3 py-1.5 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-500/30 transition-colors", children: "Test Connection" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
          /* @__PURE__ */ jsx("label", { className: "font-black text-slate-400 text-[10px] uppercase tracking-widest pl-2", children: "Recording Quality Default" }),
          /* @__PURE__ */ jsxs("label", { className: "flex items-start gap-4 p-5 bg-white dark:bg-slate-800 border-2 border-indigo-500/50 dark:border-indigo-500/50 rounded-2xl cursor-pointer shadow-sm relative overflow-hidden transition-all", children: [
            /* @__PURE__ */ jsx("div", { className: "absolute top-0 right-0 px-3 py-1 bg-indigo-500 text-white text-[10px] font-bold uppercase tracking-widest rounded-bl-xl", children: "Mode Active" }),
            /* @__PURE__ */ jsx("input", { type: "radio", name: "rec_quality", className: "mt-1.5 w-4 h-4 text-indigo-600 focus:ring-indigo-500", defaultChecked: true }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("p", { className: "font-bold text-slate-900 dark:text-white text-base", children: "Storage Saver 480p" }),
              /* @__PURE__ */ jsx("p", { className: "text-slate-500 dark:text-slate-400 text-xs font-medium mt-1.5 leading-relaxed", children: "480p recording, lower bitrate. Best for reducing storage footprint. Prioritizes audio clarity for AI transcript generation." })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("label", { className: "flex items-start gap-4 p-5 bg-white dark:bg-slate-800 border-2 border-transparent hover:border-slate-200 dark:hover:border-slate-700 rounded-2xl cursor-pointer shadow-sm transition-all relative overflow-hidden", children: [
            /* @__PURE__ */ jsx("input", { type: "radio", name: "rec_quality", className: "mt-1.5 w-4 h-4 text-indigo-600 focus:ring-indigo-500" }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsxs("p", { className: "font-bold text-slate-900 dark:text-white text-base", children: [
                "High Quality Mode ",
                /* @__PURE__ */ jsx("span", { className: "ml-2 text-[10px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full uppercase tracking-widest relative -top-0.5", children: "Storage Intensive" })
              ] }),
              /* @__PURE__ */ jsx("p", { className: "text-slate-500 dark:text-slate-400 text-xs font-medium mt-1.5 leading-relaxed", children: "High quality recording will use more Google Drive storage." })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
          /* @__PURE__ */ jsx("label", { className: "font-black text-slate-400 text-[10px] uppercase tracking-widest pl-2", children: "Upload & Retention Settings" }),
          /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-4", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("label", { className: "text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 block", children: "Max Duration" }),
              /* @__PURE__ */ jsxs("select", { className: "w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-200", children: [
                /* @__PURE__ */ jsx("option", { children: "60 Minutes" }),
                /* @__PURE__ */ jsx("option", { children: "30 Minutes" })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("label", { className: "text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 block", children: "Storage Warning Threshold" }),
              /* @__PURE__ */ jsxs("select", { className: "w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-800 dark:text-slate-200", children: [
                /* @__PURE__ */ jsx("option", { children: "80% Used" }),
                /* @__PURE__ */ jsx("option", { children: "90% Used" })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between p-5 bg-white dark:bg-slate-800 rounded-2xl shadow-sm mt-4", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("p", { className: "font-bold text-slate-900 dark:text-white", children: "Chunk Upload Enabled" }),
              /* @__PURE__ */ jsx("p", { className: "text-slate-500 text-xs font-medium mt-1 max-w-[250px]", children: "Upload recordings in chunks to support resumable uploads for large files." })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "relative inline-block w-12 h-6 rounded-full bg-emerald-500 transition-colors ease-in-out duration-200 cursor-pointer", children: /* @__PURE__ */ jsx("span", { className: "absolute left-[26px] top-1 bg-white w-4 h-4 rounded-full transition-transform duration-200 ease-in-out shadow-sm" }) })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between p-5 bg-white dark:bg-slate-800 rounded-2xl shadow-sm", children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("p", { className: "font-bold text-slate-900 dark:text-white", children: "Transcript-First Policy" }),
              /* @__PURE__ */ jsx("p", { className: "text-slate-500 text-xs font-medium mt-1 max-w-[250px]", children: "Store AI transcript and summary as primary review record. Limit unnecessary video reproduction." })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "relative inline-block w-12 h-6 rounded-full bg-emerald-500 transition-colors ease-in-out duration-200 cursor-pointer", children: /* @__PURE__ */ jsx("span", { className: "absolute left-[26px] top-1 bg-white w-4 h-4 rounded-full transition-transform duration-200 ease-in-out shadow-sm" }) })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "p-6 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-end", children: /* @__PURE__ */ jsx("button", { onClick: onClose, className: "px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-sm transition-all shadow-lg shadow-indigo-500/25", children: "Save Configuration" }) })
    ] })
  ] });
}
function StatusBadge({ status }) {
  let style = "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700";
  if (status === "Confirmed" || status === "Completed") style = "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-500/30";
  if (status === "Pending" || status === "Candidate Confirmation Pending") style = "bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-500/30";
  if (status === "Reschedule Requested" || status === "Rescheduled") style = "bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/30";
  if (status === "Cancelled" || status.includes("No-Show")) style = "bg-red-100 dark:bg-red-500/20 text-red-700 dark:text-red-400 border-red-200 dark:border-red-500/30";
  return /* @__PURE__ */ jsx("span", { className: `px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider border ${style}`, children: status });
}
function InterviewCreatorDrawer({ onClose, applications }) {
  const [form, setForm] = useState({
    applicationId: "",
    interviewType: "AI Video Interview",
    interviewRound: "Round 1",
    interviewMode: "Google Meet",
    scheduledDate: "",
    startTime: "",
    endTime: "",
    timezone: "UTC",
    interviewerName: "",
    interviewerEmail: "",
    meetingLink: "",
    location: "",
    instructions: "",
    internalNotes: ""
  });
  const handleSubmit = (e, asDraft = false) => {
    e.preventDefault();
    if (!form.applicationId) return alert("Select an application");
    const app = applications.find((a) => a.id === form.applicationId);
    api.createInterview({
      ...form,
      jobId: app.jobId,
      candidateId: app.userId,
      status: asDraft ? "Slot Selection Pending" : "Scheduled",
      createdBy: "admin",
      candidateConfirmationStatus: "Pending"
    });
    api.updateApplicationStage(app.id, "Interview Scheduled");
    onClose();
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, onClick: onClose, className: "fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-40" }),
    /* @__PURE__ */ jsxs(motion.div, { initial: { x: "100%" }, animate: { x: 0 }, exit: { x: "100%" }, transition: { type: "spring", damping: 25, stiffness: 200 }, className: "fixed top-0 right-0 bottom-0 w-full max-w-2xl bg-white dark:bg-[#0f172a] shadow-[0_0_80px_rgba(0,0,0,0.5)] z-50 flex flex-col border-l border-slate-200 dark:border-slate-800", children: [
      /* @__PURE__ */ jsxs("div", { className: "px-8 py-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("h2", { className: "text-2xl font-bold font-display text-slate-900 dark:text-white", children: "Schedule Interview" }),
          /* @__PURE__ */ jsx("p", { className: "text-sm font-medium text-slate-500 mt-1", children: "Configure a new AI or Manual interview assignment." })
        ] }),
        /* @__PURE__ */ jsx("button", { onClick: onClose, className: "w-10 h-10 flex items-center justify-center bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-full text-slate-400 transition-colors", children: /* @__PURE__ */ jsx(X, { className: "w-5 h-5" }) })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "flex-1 overflow-y-auto p-8 bg-slate-50 dark:bg-[#0f172a]", children: /* @__PURE__ */ jsxs("form", { id: "interview-form", className: "space-y-8", children: [
        /* @__PURE__ */ jsxs("div", { children: [
          /* @__PURE__ */ jsx("label", { className: "block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 pl-1", children: "Target Application" }),
          /* @__PURE__ */ jsxs("select", { value: form.applicationId, onChange: (e) => setForm({ ...form, applicationId: e.target.value }), className: "w-full px-5 py-4 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-all shadow-sm", required: true, children: [
            /* @__PURE__ */ jsx("option", { value: "", children: "Choose a shortlisted candidate..." }),
            applications.map((app) => /* @__PURE__ */ jsxs("option", { value: app.id, children: [
              app.profile?.fullName,
              " - ",
              app.job?.title
            ] }, app.id))
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-6", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: "block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 pl-1", children: "Format" }),
            /* @__PURE__ */ jsxs("select", { value: form.interviewType, onChange: (e) => setForm({ ...form, interviewType: e.target.value }), className: "w-full px-5 py-4 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-all shadow-sm", children: [
              /* @__PURE__ */ jsx("option", { value: "AI Video Interview", children: "AI Video Interview" }),
              /* @__PURE__ */ jsx("option", { value: "HR Interview", children: "HR Interview" }),
              /* @__PURE__ */ jsx("option", { value: "Technical Interview", children: "Technical Interview" })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("label", { className: "block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 pl-1", children: "Stage" }),
            /* @__PURE__ */ jsxs("select", { value: form.interviewRound, onChange: (e) => setForm({ ...form, interviewRound: e.target.value }), className: "w-full px-5 py-4 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-all shadow-sm", children: [
              /* @__PURE__ */ jsx("option", { value: "Round 1", children: "Round 1" }),
              /* @__PURE__ */ jsx("option", { value: "Round 2", children: "Round 2" }),
              /* @__PURE__ */ jsx("option", { value: "Final Stage", children: "Final Stage" })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-6", children: /* @__PURE__ */ jsxs("div", { className: "col-span-3", children: [
          /* @__PURE__ */ jsx("label", { className: "block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 pl-1", children: "Scheduled Date" }),
          /* @__PURE__ */ jsx("input", { type: "date", value: form.scheduledDate, onChange: (e) => setForm({ ...form, scheduledDate: e.target.value }), className: "w-full px-5 py-4 bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 transition-all shadow-sm [color-scheme:light] dark:[color-scheme:dark]" })
        ] }) })
      ] }) }),
      /* @__PURE__ */ jsxs("div", { className: "px-8 py-6 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-end gap-4 z-10 shadow-[0_-10px_20px_rgba(0,0,0,0.02)]", children: [
        /* @__PURE__ */ jsx("button", { type: "button", onClick: onClose, className: "px-6 py-3.5 text-slate-600 dark:text-slate-400 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors", children: "Cancel" }),
        /* @__PURE__ */ jsx("button", { type: "button", onClick: (e) => handleSubmit(e, false), className: "px-8 py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/25 transition-all", children: "Schedule & Notify Sequence" })
      ] })
    ] })
  ] });
}
const DashboardSkeleton = () => /* @__PURE__ */ jsxs("div", { className: "max-w-[1400px] mx-auto space-y-8 p-8 animate-pulse", children: [
  /* @__PURE__ */ jsx("div", { className: "h-40 bg-slate-200 dark:bg-slate-700 rounded-3xl w-full" }),
  /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 md:grid-cols-4 gap-4", children: [
    /* @__PURE__ */ jsx("div", { className: "h-32 bg-slate-200 dark:bg-slate-700 rounded-3xl" }),
    /* @__PURE__ */ jsx("div", { className: "h-32 bg-slate-200 dark:bg-slate-700 rounded-3xl" }),
    /* @__PURE__ */ jsx("div", { className: "h-32 bg-slate-200 dark:bg-slate-700 rounded-3xl" }),
    /* @__PURE__ */ jsx("div", { className: "h-32 bg-slate-200 dark:bg-slate-700 rounded-3xl" })
  ] }),
  /* @__PURE__ */ jsx("div", { className: "h-96 bg-slate-200 dark:bg-slate-700 rounded-3xl w-full" })
] });
export default AdminInterviewsPage;
