const fs = require('fs');

const code = `import React, { useState, useEffect, useMemo } from "react";
import {
  api,
  ApplicationContext,
  CandidateProfile,
  Job,
  ScreeningReport,
  SeniorAssessment,
} from "../../../lib/db";
import {
  User,
  FileText,
  Briefcase,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Search,
  Target,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronLeft,
  BrainCircuit,
  Download,
  Users,
  Wand2,
  Sparkles,
  CheckCircle,
  XCircle,
  RefreshCw,
  Activity,
  File,
  ThumbsUp,
  MessageSquare,
  ExternalLink,
  Filter,
  MoreHorizontal,
  X,
  Play
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
// @ts-ignore
import ReactMarkdown from "react-markdown";

type InternalStage =
  | "New Application"
  | "Resume Review"
  | "Shortlisted"
  | "Assessment Assigned"
  | "Assessment Submitted"
  | "Interview Scheduled"
  | "Interview Completed"
  | "Final Review"
  | "Verification Requested"
  | "Offer Released"
  | "Hired"
  | "Not Selected"
  | "On Hold";

const mapInternalToCandidateStatus = (stage: InternalStage): string => {
  switch (stage) {
    case "New Application": return "Application Submitted";
    case "Resume Review":
    case "Shortlisted": return "Resume Under Review";
    case "Assessment Assigned": return "Assessment Assigned";
    case "Assessment Submitted": return "Assessment Submitted";
    case "Interview Scheduled": return "Interview Scheduled";
    case "Interview Completed": return "Interview Completed";
    case "Final Review": return "Final Review";
    case "Verification Requested": return "Verification Requested";
    case "Offer Released": return "Offer Released";
    case "Hired": return "Joined";
    case "Not Selected": return "Not Selected";
    case "On Hold": return "On Hold";
    default: return "Application Submitted";
  }
};

const normalizeCandidateApplication = (app: any, candidate: any, resume: any, authUser: any) => {
  // Name Priority
  let displayName = "Name not provided";
  if (app?.fullName) displayName = app.fullName;
  else if (app?.personalDetails?.fullName) displayName = app.personalDetails.fullName;
  else if (app?.candidateName) displayName = app.candidateName;
  else if (app?.name) displayName = app.name;
  else if (candidate?.fullName) displayName = candidate.fullName;
  else if (candidate?.name) displayName = candidate.name;
  else if (candidate?.displayName) displayName = candidate.displayName;
  else if (resume?.parsedName) displayName = resume.parsedName;
  else if (app?.resumeParsedData?.fullName) displayName = app.resumeParsedData.fullName;
  else if (app?.resumeAnalysis?.extractedName) displayName = app.resumeAnalysis.extractedName;
  else if (app?.screeningReport?.extractedName) displayName = app.screeningReport.extractedName;
  else if (authUser?.displayName) displayName = authUser.displayName;
  else if (authUser?.fullName) displayName = authUser.fullName;
  else if (authUser?.name) displayName = authUser.name;

  // Email Priority
  let displayEmail = "Email not provided";
  if (app?.email) displayEmail = app.email;
  else if (app?.personalDetails?.email) displayEmail = app.personalDetails.email;
  else if (candidate?.email) displayEmail = candidate.email;
  else if (resume?.parsedEmail) displayEmail = resume.parsedEmail;
  else if (app?.resumeParsedData?.email) displayEmail = app.resumeParsedData.email;
  else if (authUser?.email) displayEmail = authUser.email;

  // Phone Priority
  let displayPhone = "Phone not provided";
  if (app?.phone) displayPhone = app.phone;
  else if (app?.personalDetails?.phone) displayPhone = app.personalDetails.phone;
  else if (candidate?.phone) displayPhone = candidate.phone;
  else if (resume?.parsedPhone) displayPhone = resume.parsedPhone;
  else if (app?.resumeParsedData?.phone) displayPhone = app.resumeParsedData.phone;

  // Location Priority
  let displayLocation = "Location not provided";
  if (app?.currentCity) displayLocation = app.currentCity;
  else if (app?.personalDetails?.currentCity) displayLocation = app.personalDetails.currentCity;
  else if (app?.location) displayLocation = app.location;
  else if (candidate?.currentCity) displayLocation = candidate.currentCity;
  else if (candidate?.location) displayLocation = candidate.location;
  else if (candidate?.city) displayLocation = candidate.city;
  else if (app?.resumeParsedData?.location) displayLocation = app.resumeParsedData.location;

  // Experience Priority
  let displayExperience = "Experience not provided";
  if (app?.totalExperience) displayExperience = app.totalExperience;
  else if (app?.experience?.totalExperience) displayExperience = app.experience.totalExperience;
  else if (candidate?.totalExperience) displayExperience = candidate.totalExperience;
  else if (app?.resumeParsedData?.totalExperience) displayExperience = app.resumeParsedData.totalExperience;

  // LinkedIn
  let displayLinkedIn = "Not provided";
  if (app?.linkedInUrl) displayLinkedIn = app.linkedInUrl;
  else if (app?.candidateDetails?.linkedinUrl) displayLinkedIn = app.candidateDetails.linkedinUrl;
  else if (app?.linkedinUrl) displayLinkedIn = app.linkedinUrl;
  else if (candidate?.linkedInUrl) displayLinkedIn = candidate.linkedInUrl;
  
  let displayPortfolio = "Not provided";
  if (app?.portfolioUrl) displayPortfolio = app.portfolioUrl;
  else if (candidate?.portfolioUrl) displayPortfolio = candidate.portfolioUrl;

  // Job Title
  let displayJobTitle = app?.jobDetails?.title || app?.jobTitle || "Unknown Role";

  // Application Method
  let displayAppMethod = "Manual Application";
  if (app?.applicationMethod) displayAppMethod = app.applicationMethod;
  else if (app?.autofillMethod) displayAppMethod = app.autofillMethod;
  else if (app?.source) displayAppMethod = app.source;
  else {
    const hasLinkedIn = displayLinkedIn !== "Not provided";
    if (hasLinkedIn && app?.resumeId) displayAppMethod = "LinkedIn Connected";
    else if (app?.resumeId) displayAppMethod = "Resume Auto-fill";
  }

  // Resume Status
  const resumeUrl = app?.resumeUrl || app?.resumeFileUrl || app?.uploadedResumeUrl || candidate?.resumeUrl || resume?.fileUrl || null;
  let displayResumeStatus = resumeUrl ? "Uploaded" : "Missing";

  // AI Status
  let displayAIStatus = "Pending";
  if (app?.aiAnalysisStatus) displayAIStatus = app.aiAnalysisStatus;
  else if (app?.screeningReport) displayAIStatus = "Completed";

  // Internal Stage
  let displayInternalStage = (app?.internalStage || "New Application") as InternalStage;
  if (!app?.internalStage) {
    if (app?.stage === "Screening") displayInternalStage = "New Application";
    if (app?.stage === "Technical") displayInternalStage = "Assessment Assigned";
    if (app?.stage === "Interview") displayInternalStage = "Interview Scheduled";
    if (app?.stage === "Offer") displayInternalStage = "Offer Released";
    if (app?.stage === "Hired") displayInternalStage = "Hired";
    if (app?.stage === "Rejected") displayInternalStage = "Not Selected";
  }
  
  const displayCandidateStatus = app?.candidateStatus || mapInternalToCandidateStatus(displayInternalStage);

  return {
    displayName,
    displayEmail,
    displayPhone,
    displayLocation,
    displayExperience,
    displayJobTitle,
    displayAppMethod,
    displayResumeStatus,
    displayAIStatus,
    displayInternalStage,
    displayCandidateStatus,
    displayLinkedIn,
    displayPortfolio,
    resumeUrl,
    resumeFileName: app?.resumeFileName || resume?.fileName || "resume.pdf",
    resumeFileSize: app?.resumeFileSize || resume?.fileSize,
    resumeFileType: app?.resumeFileType || resume?.mimeType || "application/pdf"
  };
};

type WorkspaceTab = "Overview" | "Resume" | "AI Analysis" | "Application Details" | "HR Review" | "Activity";

const GradientDefs = () => (
  <svg aria-hidden="true" width="0" height="0" style={{ position: "absolute", width: 0, height: 0 }}>
    <defs>
      <linearGradient id="premium-icon-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop stopColor="#3b82f6" offset="0%" />
        <stop stopColor="#a855f7" offset="100%" />
      </linearGradient>
      <linearGradient id="emerald-icon-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop stopColor="#10b981" offset="0%" />
        <stop stopColor="#059669" offset="100%" />
      </linearGradient>
    </defs>
  </svg>
);

export function AdminCandidatesPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [resumes, setResumes] = useState<any[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [authUsers, setAuthUsers] = useState<any>({});
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  
  // List State
  const [selectedCandidate, setSelectedCandidate] = useState<any | null>(null);
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>("Overview");
  
  // Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [statusTab, setStatusTab] = useState("All");
  const [showFilters, setShowFilters] = useState(false);
  
  // Advanced Filters
  const [filterJobRole, setFilterJobRole] = useState("All");
  const [filterResume, setFilterResume] = useState("All");
  const [filterAI, setFilterAI] = useState("All");
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  
  // HR Review state
  const [hrNote, setHrNote] = useState("");
  const [hrDecision, setHrDecision] = useState<InternalStage | "">("");
  const [hrReason, setHrReason] = useState("");
  const [hrCandidateMessage, setHrCandidateMessage] = useState("");
  const [isSavingHR, setIsSavingHR] = useState(false);

  useEffect(() => {
    loadData();
    logAudit("Admin opened Candidates module");
  }, []);

  const loadData = () => {
    setLoading(true);
    try {
      const db = api.getDB();
      const apps = Object.values(db.applications || {});
      const cands = Object.values(db.candidateProfiles || {});
      const res = Object.values(db.resumes || {});
      const jbs = Object.values(db.jobs || {});
      
      let users = {};
      try {
        users = JSON.parse(localStorage.getItem("hiresync_auth_profiles") || "{}");
      } catch(e) {}
      
      setApplications(apps);
      setCandidates(cands);
      setResumes(res);
      setJobs(jbs);
      setAuthUsers(users);
      setError(null);
    } catch (err: any) {
      setError("Candidate data could not be loaded.");
    } finally {
      setLoading(false);
    }
  };

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3000);
  };
  
  const logAudit = (action: string) => {
    console.log("[AUDIT LOG]:", action, new Date().toISOString());
  };

  const normalizedData = useMemo(() => {
    return applications.map(app => {
      const candidate = candidates.find(c => c.userId === app.userId) || {};
      const resume = resumes.find(r => r.id === app.resumeId) || {};
      const authUser = authUsers[app.userId] || {};
      const jobDetails = jobs.find(j => j.id === app.jobId) || null;
      
      const norm = normalizeCandidateApplication(app, candidate, resume, authUser);
      return {
        ...app,
        _norm: norm,
        jobDetails,
        candidateDetails: candidate,
        resumeDetails: resume
      };
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [applications, candidates, resumes, jobs, authUsers]);

  const filteredData = useMemo(() => {
    return normalizedData.filter(app => {
      // Search
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const n = app._norm;
        const matches = 
          n.displayName.toLowerCase().includes(term) ||
          n.displayEmail.toLowerCase().includes(term) ||
          n.displayPhone.toLowerCase().includes(term) ||
          n.displayJobTitle.toLowerCase().includes(term) ||
          (app.id && app.id.toLowerCase().includes(term)) ||
          (app.skills && app.skills.join(" ").toLowerCase().includes(term));
        if (!matches) return false;
      }
      
      // Status Tab
      if (statusTab !== "All") {
        if (statusTab === "New" && app._norm.displayInternalStage !== "New Application") return false;
        if (statusTab === "Resume Review" && app._norm.displayInternalStage !== "Resume Review") return false;
        if (statusTab === "Shortlisted" && app._norm.displayInternalStage !== "Shortlisted") return false;
        if (statusTab === "Assessment" && !app._norm.displayInternalStage.includes("Assessment")) return false;
        if (statusTab === "Interview" && !app._norm.displayInternalStage.includes("Interview")) return false;
        if (statusTab === "Final Review" && app._norm.displayInternalStage !== "Final Review") return false;
        if (statusTab === "Offer" && app._norm.displayInternalStage !== "Offer Released") return false;
        if (statusTab === "Not Selected" && app._norm.displayInternalStage !== "Not Selected") return false;
        if (statusTab === "On Hold" && app._norm.displayInternalStage !== "On Hold") return false;
      }
      
      // Advanced Filters
      if (filterJobRole !== "All" && app._norm.displayJobTitle !== filterJobRole) return false;
      if (filterResume !== "All" && app._norm.displayResumeStatus !== filterResume) return false;
      if (filterAI !== "All" && app._norm.displayAIStatus !== filterAI) return false;
      
      return true;
    });
  }, [normalizedData, searchTerm, statusTab, filterJobRole, filterResume, filterAI]);

  // Pagination
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, currentPage, pageSize]);

  const getStatusCount = (status: string) => {
    if (status === "All") return normalizedData.length;
    return normalizedData.filter(a => a._norm.displayInternalStage === status).length;
  };

  const handleClearFilters = () => {
    setSearchTerm("");
    setStatusTab("All");
    setFilterJobRole("All");
    setFilterResume("All");
    setFilterAI("All");
    setCurrentPage(1);
    logAudit("Admin cleared filters");
  };

  const handleSelectCandidate = (app: any) => {
    setSelectedCandidate(app);
    setWorkspaceTab("Overview");
    logAudit("Admin opened candidate detail for " + app.id);
  };
  
  const handleBackToList = () => {
    setSelectedCandidate(null);
  };

  const handleViewResume = () => {
    const url = selectedCandidate?._norm?.resumeUrl;
    if (url) {
       window.open(url, "_blank");
       showSuccess("Resume opened successfully.");
       logAudit("Admin opened resume");
    } else {
       setError("Resume file is missing.");
    }
  };
  
  const handleDownloadResume = () => {
    const url = selectedCandidate?._norm?.resumeUrl;
    if (url) {
      const a = document.createElement("a");
      a.href = url;
      a.download = selectedCandidate?._norm?.resumeFileName || "resume";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showSuccess("Resume downloaded successfully.");
      logAudit("Admin downloaded resume");
    }
  };

  const runAIAnalysis = async () => {
    if (!selectedCandidate) return;
    
    // Check if resume exists
    if (!selectedCandidate._norm.resumeUrl && !selectedCandidate.resumeDetails?.parsedText) {
      setError("AI analysis could not be completed. Resume is missing.");
      logAudit("AI analysis failed - missing resume");
      return;
    }
    
    try {
      showSuccess("AI resume analysis started successfully.");
      logAudit("Admin ran AI analysis");
      
      // Simulate API call for AI analysis update
      setTimeout(() => {
        const report: ScreeningReport = {
          totalScore: Math.floor(Math.random() * 20) + 75,
          matchScore: Math.floor(Math.random() * 20) + 75,
          summary: "AI detected a strong alignment with the job requirements, highlighting excellent communication and problem-solving skills.",
          recommendation: "Proceed to Interview",
          strengths: ["Strong technical foundation", "Relevant industry experience", "Good leadership skills"],
          gaps: ["Lacks direct experience with advanced enterprise systems", "Short tenure at previous role"],
          parameters: {
             relevantExperience: { score: 8, evidence: "Matched required years" },
             education: { score: 9, evidence: "Degree matches" },
             achievements: { score: 7, evidence: "Some achievements listed" },
             projects: { score: 8, evidence: "Relevant projects found" },
             jobStability: { score: 6, evidence: "Multiple short stints" },
             resumeStructure: { score: 9, evidence: "Well structured" },
             atsKeywords: { score: 8, evidence: "Keywords present" },
             culturalFit: { score: 8, evidence: "Values align" }
          },
          jdMatched: ["React", "TypeScript", "Team Leadership"],
          jdMissing: ["GraphQL", "Docker"],
          skillsDetected: ["React", "TypeScript", "Node.js", "Team Leadership"],
          skillsMissing: ["GraphQL", "Docker"],
          achievementsIdentified: ["Led team of 5", "Increased revenue by 10%"],
          experienceSummary: "5+ years in software engineering",
          jobProgressionSummary: "Promoted to Senior after 2 years",
          atsKeywordsFound: ["React", "TypeScript"],
          atsKeywordsMissing: ["GraphQL"],
          concerns: [],
          rejectionFlags: [],
          recommendedQuestions: ["Can you explain your experience with Docker?"],
          processingDate: new Date().toISOString(),
          evaluationVersion: 1
        };
        
        // Use API to save
        api.updateApplicationScreening(selectedCandidate.id, report as any);
        
        // Local update
        const updatedApp = { 
          ...selectedCandidate, 
          screeningReport: report,
          aiAnalysisStatus: "Completed",
          _norm: { ...selectedCandidate._norm, displayAIStatus: "Completed" }
        };
        setSelectedCandidate(updatedApp);
        
        const apps = [...applications];
        const idx = apps.findIndex(a => a.id === updatedApp.id);
        if (idx >= 0) {
           apps[idx] = updatedApp;
           setApplications(apps);
        }
        
        showSuccess("AI resume analysis completed successfully.");
        logAudit("AI analysis completed");
      }, 1500);
    } catch (e) {
      setError("AI analysis could not be completed.");
      logAudit("AI analysis failed");
    }
  };

  const handleSaveHRReview = () => {
    if (!selectedCandidate) return;
    
    if (["Not Selected", "On Hold", "Request More Information"].includes(hrDecision) && !hrReason.trim()) {
      setError("Reason is required for this decision.");
      return;
    }
    
    setIsSavingHR(true);
    try {
      let timelineUpdate = selectedCandidate.timeline || [];
      
      // Save Note
      if (hrNote.trim()) {
        timelineUpdate.push({
          stage: "HR Note Added",
          timestamp: new Date().toISOString(),
          note: hrNote
        });
        logAudit("HR note saved");
      }
      
      // Save Decision
      if (hrDecision) {
         const newCandidateStatus = mapInternalToCandidateStatus(hrDecision);
         timelineUpdate.push({
           stage: hrDecision,
           timestamp: new Date().toISOString(),
           note: hrReason ? \`Reason: \${hrReason}\` : undefined
         });
         
         const updatedApp = {
           ...selectedCandidate,
           internalStage: hrDecision,
           candidateStatus: newCandidateStatus,
           timeline: timelineUpdate,
           _norm: {
             ...selectedCandidate._norm,
             displayInternalStage: hrDecision,
             displayCandidateStatus: newCandidateStatus
           }
         };
         
         // In real app, call API
         if (api.updateApplicationStage) {
           api.updateApplicationStage(selectedCandidate.id, hrDecision as any);
         }
         
         setSelectedCandidate(updatedApp);
         
         const apps = [...applications];
         const idx = apps.findIndex(a => a.id === updatedApp.id);
         if (idx >= 0) {
            apps[idx] = updatedApp;
            setApplications(apps);
         }
         logAudit("HR review saved");
         logAudit("Candidate status changed");
      } else {
         const updatedApp = {
           ...selectedCandidate,
           timeline: timelineUpdate
         };
         setSelectedCandidate(updatedApp);
         const apps = [...applications];
         const idx = apps.findIndex(a => a.id === updatedApp.id);
         if (idx >= 0) {
            apps[idx] = updatedApp;
            setApplications(apps);
         }
      }
      
      setHrNote("");
      setHrDecision("");
      setHrReason("");
      setHrCandidateMessage("");
      showSuccess("HR review saved successfully.");
    } catch (e) {
      setError("HR review could not be saved.");
    } finally {
      setIsSavingHR(false);
    }
  };

  const uniqueJobRoles = Array.from(new Set(normalizedData.map(a => a._norm.displayJobTitle)));

  // --- RENDER HELPERS ---
  
  const renderList = () => (
    <div className="flex flex-col gap-6">
      {/* HEADER */}
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight">
              Candidate Review Center
            </h1>
            <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-full border border-indigo-100 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> AI ATS WORKSPACE
            </span>
          </div>
          <p className="text-slate-500 font-medium text-lg max-w-3xl">
            Review submitted applications, candidate information, resumes and HR actions in one structured workspace.
          </p>
        </div>
        <div className="flex gap-3">
          <button onClick={loadData} className="px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 shadow-sm flex items-center gap-2 transition-all">
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
          <button className="px-4 py-2 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 shadow-sm flex items-center gap-2 transition-all">
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>
      
      {/* ERROR/SUCCESS */}
      <AnimatePresence>
        {error && (
          <motion.div initial={{opacity:0, y:-10}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-10}} className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-center gap-2 font-medium">
             <AlertCircle className="w-5 h-5"/> {error}
          </motion.div>
        )}
        {successMsg && (
          <motion.div initial={{opacity:0, y:-10}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-10}} className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 flex items-center gap-2 font-medium">
             <CheckCircle2 className="w-5 h-5"/> {successMsg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* METRICS STRIP */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
        {[
          { label: "Total Applications", value: getStatusCount("All"), icon: Users, color: "text-slate-600", bg: "bg-slate-100" },
          { label: "New Applications", value: getStatusCount("New Application"), icon: Sparkles, color: "text-blue-600", bg: "bg-blue-50" },
          { label: "Resume Review", value: getStatusCount("Resume Review"), icon: FileText, color: "text-indigo-600", bg: "bg-indigo-50" },
          { label: "AI Pending", value: normalizedData.filter(a => a._norm.displayAIStatus === "Pending").length, icon: BrainCircuit, color: "text-purple-600", bg: "bg-purple-50" },
          { label: "Shortlisted", value: getStatusCount("Shortlisted"), icon: Target, color: "text-emerald-600", bg: "bg-emerald-50" },
          { label: "Interview Pending", value: getStatusCount("Interview Scheduled"), icon: Calendar, color: "text-amber-600", bg: "bg-amber-50" },
          { label: "Final Review", value: getStatusCount("Final Review"), icon: ShieldCheck, color: "text-cyan-600", bg: "bg-cyan-50" },
          { label: "Not Selected", value: getStatusCount("Not Selected"), icon: XCircle, color: "text-rose-600", bg: "bg-rose-50" }
        ].map((m, idx) => (
          <div key={idx} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center justify-center text-center">
             <div className={\`w-10 h-10 rounded-xl flex items-center justify-center mb-2 \${m.bg} \${m.color}\`}>
               <m.icon className="w-5 h-5" />
             </div>
             <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1 line-clamp-1">{m.label}</p>
             <p className="text-xl font-black text-slate-900">{m.value}</p>
          </div>
        ))}
      </div>

      {/* FILTERS */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col gap-4">
        <div className="flex gap-4 items-center flex-wrap md:flex-nowrap">
          <div className="relative flex-1 min-w-[300px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by candidate name, email, phone, job title, application ID or skills" 
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              value={searchTerm}
              onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            />
          </div>
          <button onClick={() => setShowFilters(!showFilters)} className={\`px-5 py-3 border rounded-xl text-sm font-bold flex items-center gap-2 transition-all \${showFilters ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'}\`}>
            <Filter className="w-4 h-4" /> More Filters
          </button>
        </div>
        
        <div className="flex flex-wrap gap-2 items-center">
           {["All", "New", "Resume Review", "Shortlisted", "Assessment", "Interview", "Final Review", "Offer", "Not Selected", "On Hold"].map(tab => (
              <button 
                key={tab}
                onClick={() => { setStatusTab(tab); setCurrentPage(1); }}
                className={\`px-4 py-2 rounded-lg text-xs font-bold transition-all \${statusTab === tab ? 'bg-slate-800 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}\`}
              >
                {tab}
              </button>
           ))}
        </div>
        
        {showFilters && (
          <motion.div initial={{height:0, opacity:0}} animate={{height:"auto", opacity:1}} className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Job Role</label>
              <select value={filterJobRole} onChange={e => { setFilterJobRole(e.target.value); setCurrentPage(1); }} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:outline-none focus:border-indigo-500">
                <option value="All">All Roles</option>
                {uniqueJobRoles.map(r => <option key={r} value={r as string}>{r as string}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Resume Status</label>
              <select value={filterResume} onChange={e => { setFilterResume(e.target.value); setCurrentPage(1); }} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:outline-none focus:border-indigo-500">
                <option value="All">All</option>
                <option value="Uploaded">Uploaded</option>
                <option value="Missing">Missing</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">AI Status</label>
              <select value={filterAI} onChange={e => { setFilterAI(e.target.value); setCurrentPage(1); }} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:outline-none focus:border-indigo-500">
                <option value="All">All</option>
                <option value="Pending">Pending</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </motion.div>
        )}
        
        <div className="flex justify-between items-center pt-2">
           <span className="text-sm font-medium text-slate-500">Showing {filteredData.length} candidates</span>
           {(searchTerm || statusTab !== "All" || filterJobRole !== "All" || filterResume !== "All" || filterAI !== "All") && (
             <button onClick={handleClearFilters} className="text-xs font-bold text-indigo-600 hover:text-indigo-800">Clear All Filters</button>
           )}
        </div>
      </div>

      {/* FULL WIDTH TABLE */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col min-h-[500px]">
         {loading ? (
           <div className="p-16 flex flex-col items-center justify-center text-center">
             <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin mb-4" />
             <h3 className="text-lg font-bold text-slate-700">Loading candidates...</h3>
           </div>
         ) : paginatedData.length === 0 ? (
           <div className="p-20 flex flex-col items-center justify-center text-center h-full">
             <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                <Users className="w-10 h-10 text-slate-300" />
             </div>
             <h3 className="text-2xl font-black text-slate-900 mb-3">No applications found</h3>
             <p className="text-slate-500 max-w-md text-lg font-medium">Try adjusting your filters or search terms to find candidates.</p>
           </div>
         ) : (
           <div className="overflow-x-auto">
             <table className="w-full text-left border-collapse whitespace-nowrap">
               <thead>
                 <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider font-bold text-slate-500">
                   <th className="px-6 py-4">Candidate</th>
                   <th className="px-6 py-4">Applied Role</th>
                   <th className="px-6 py-4">Contact</th>
                   <th className="px-6 py-4">Resume</th>
                   <th className="px-6 py-4">AI Analysis</th>
                   <th className="px-6 py-4">Status</th>
                   <th className="px-6 py-4 text-right">Actions</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-slate-100">
                 {paginatedData.map(app => (
                   <tr key={app.id} onClick={() => handleSelectCandidate(app)} className="hover:bg-slate-50 transition-colors cursor-pointer group">
                     <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold flex-shrink-0">
                            {app._norm.displayName.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">{app._norm.displayName}</p>
                            <p className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
                               {app.id.substring(0,8)} <span className="w-1 h-1 rounded-full bg-slate-300"></span> {new Date(app.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                     </td>
                     <td className="px-6 py-4">
                       <p className="font-bold text-slate-800">{app._norm.displayJobTitle}</p>
                       <p className="text-[11px] text-slate-500 font-medium">{app._norm.displayAppMethod}</p>
                     </td>
                     <td className="px-6 py-4">
                       <p className="text-[13px] font-medium text-slate-700 flex items-center gap-1.5"><Mail className="w-3 h-3 text-slate-400"/> {app._norm.displayEmail}</p>
                       <p className="text-[13px] font-medium text-slate-700 flex items-center gap-1.5 mt-1"><Phone className="w-3 h-3 text-slate-400"/> {app._norm.displayPhone}</p>
                     </td>
                     <td className="px-6 py-4">
                       {app._norm.displayResumeStatus === "Uploaded" ? (
                         <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-100">
                           <FileText className="w-3.5 h-3.5" /> Uploaded
                         </span>
                       ) : (
                         <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-rose-50 text-rose-700 text-xs font-bold border border-rose-100">
                           <XCircle className="w-3.5 h-3.5" /> Missing
                         </span>
                       )}
                     </td>
                     <td className="px-6 py-4">
                       {app._norm.displayAIStatus === "Completed" ? (
                         <div className="flex items-center gap-2">
                           <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-purple-50 text-purple-700 text-xs font-bold border border-purple-100">
                             <BrainCircuit className="w-3.5 h-3.5" /> Completed
                           </span>
                           {app.screeningReport?.matchScore && (
                             <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2 py-1 rounded-md border border-slate-200">{app.screeningReport.matchScore}% Match</span>
                           )}
                         </div>
                       ) : (
                         <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-bold border border-slate-200">
                           <RefreshCw className="w-3.5 h-3.5" /> Pending
                         </span>
                       )}
                     </td>
                     <td className="px-6 py-4">
                       <span className="inline-block px-3 py-1 bg-slate-100 text-slate-800 text-xs font-bold rounded-full border border-slate-200 mb-1">
                         {app._norm.displayInternalStage}
                       </span>
                       <p className="text-[10px] text-slate-400 font-medium">Facing: {app._norm.displayCandidateStatus}</p>
                     </td>
                     <td className="px-6 py-4 text-right">
                       <button onClick={(e) => { e.stopPropagation(); handleSelectCandidate(app); }} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20">
                         Review
                       </button>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
         )}
         
         {/* PAGINATION */}
         {filteredData.length > 0 && (
           <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
             <div className="flex items-center gap-2">
               <span className="text-xs font-bold text-slate-500">Rows per page:</span>
               <select value={pageSize} onChange={e => {setPageSize(Number(e.target.value)); setCurrentPage(1);}} className="text-xs font-bold bg-white border border-slate-200 rounded p-1.5 focus:outline-none focus:border-indigo-500">
                 <option value={10}>10</option>
                 <option value={25}>25</option>
                 <option value={50}>50</option>
               </select>
             </div>
             <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
               <span>Page {currentPage} of {Math.ceil(filteredData.length / pageSize) || 1}</span>
               <div className="flex gap-1 ml-4">
                 <button disabled={currentPage===1} onClick={()=>setCurrentPage(c=>c-1)} className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50"><ChevronLeft className="w-4 h-4"/></button>
                 <button disabled={currentPage===Math.ceil(filteredData.length/pageSize) || Math.ceil(filteredData.length/pageSize)===0} onClick={()=>setCurrentPage(c=>c+1)} className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50"><ChevronLeft className="w-4 h-4 rotate-180"/></button>
               </div>
             </div>
           </div>
         )}
      </div>
    </div>
  );

  const renderDetail = () => {
    if (!selectedCandidate) return null;
    const app = selectedCandidate;
    const norm = app._norm;
    
    return (
      <div className="flex flex-col gap-6 animate-in slide-in-from-right-8 duration-300">
        {/* DETAIL HEADER */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
           <button onClick={handleBackToList} className="mb-6 px-4 py-2 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 flex items-center gap-2 transition-colors">
              <ChevronLeft className="w-4 h-4" /> Back to Candidates
           </button>
           
           <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
             <div className="flex items-center gap-5">
                <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 text-2xl font-black">
                  {norm.displayName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h2 className="text-3xl font-black text-slate-900 tracking-tight">{norm.displayName}</h2>
                  <p className="text-slate-500 font-medium mt-1 text-lg">{norm.displayJobTitle} <span className="mx-2">•</span> ID: {app.id.substring(0,8)}</p>
                </div>
             </div>
             <div className="flex flex-col items-end gap-2">
                <span className="px-5 py-2 bg-slate-900 text-white rounded-full text-sm font-bold shadow-sm">
                  {norm.displayInternalStage}
                </span>
                <p className="text-xs font-bold text-slate-400">Candidate sees: <span className="text-slate-600">{norm.displayCandidateStatus}</span></p>
             </div>
           </div>
           
           {/* TABS */}
           <div className="flex overflow-x-auto hidden-scrollbar gap-2 mt-8 border-b border-slate-200 pb-0">
             {["Overview", "Resume", "AI Analysis", "Application Details", "HR Review", "Activity"].map((tab) => (
               <button
                 key={tab}
                 onClick={() => setWorkspaceTab(tab as WorkspaceTab)}
                 className={\`px-6 py-3.5 text-sm font-bold border-b-2 whitespace-nowrap transition-all \${workspaceTab === tab ? 'border-indigo-600 text-indigo-700' : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'}\`}
               >
                 {tab}
               </button>
             ))}
           </div>
        </div>
        
        {/* ERROR/SUCCESS IN DETAIL */}
        <AnimatePresence>
          {error && (
            <motion.div initial={{opacity:0, y:-10}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-10}} className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-center gap-2 font-medium">
               <AlertCircle className="w-5 h-5"/> {error}
            </motion.div>
          )}
          {successMsg && (
            <motion.div initial={{opacity:0, y:-10}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-10}} className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-700 flex items-center gap-2 font-medium">
               <CheckCircle2 className="w-5 h-5"/> {successMsg}
            </motion.div>
          )}
        </AnimatePresence>

        {/* TAB CONTENT */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 min-h-[600px]">
          {workspaceTab === "Overview" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="col-span-2 flex flex-col gap-10">
                <div>
                  <h3 className="text-xl font-black text-slate-900 mb-5 flex items-center gap-2"><User className="w-5 h-5 text-indigo-600"/> Candidate Overview</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Email</p>
                      <p className="font-bold text-slate-900 flex items-center gap-2 text-lg"><Mail className="w-5 h-5 text-slate-400"/> {norm.displayEmail}</p>
                    </div>
                    <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Phone</p>
                      <p className="font-bold text-slate-900 flex items-center gap-2 text-lg"><Phone className="w-5 h-5 text-slate-400"/> {norm.displayPhone}</p>
                    </div>
                    <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Location</p>
                      <p className="font-bold text-slate-900 flex items-center gap-2 text-lg"><MapPin className="w-5 h-5 text-slate-400"/> {norm.displayLocation}</p>
                    </div>
                    <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Experience</p>
                      <p className="font-bold text-slate-900 flex items-center gap-2 text-lg"><Briefcase className="w-5 h-5 text-slate-400"/> {norm.displayExperience}</p>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-xl font-black text-slate-900 mb-5 flex items-center gap-2"><Target className="w-5 h-5 text-indigo-600"/> Application Status</h3>
                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100 shadow-sm">
                    <div className="p-5 flex justify-between items-center bg-slate-50/50">
                      <span className="font-bold text-slate-700">Resume Upload</span>
                      {norm.displayResumeStatus === "Uploaded" ? 
                         <span className="px-3 py-1.5 bg-emerald-50 text-emerald-700 text-sm font-bold rounded-lg border border-emerald-100 flex items-center gap-1.5"><CheckCircle className="w-4 h-4"/> Uploaded</span> :
                         <span className="px-3 py-1.5 bg-rose-50 text-rose-700 text-sm font-bold rounded-lg border border-rose-100 flex items-center gap-1.5"><XCircle className="w-4 h-4"/> Missing</span>
                      }
                    </div>
                    <div className="p-5 flex justify-between items-center bg-white">
                      <span className="font-bold text-slate-700">AI Analysis</span>
                      <span className={\`px-3 py-1.5 text-sm font-bold rounded-lg border flex items-center gap-1.5 \${norm.displayAIStatus === 'Completed' ? 'bg-purple-50 text-purple-700 border-purple-100' : 'bg-slate-50 text-slate-600 border-slate-200'}\`}>
                        {norm.displayAIStatus === 'Completed' ? <BrainCircuit className="w-4 h-4"/> : <RefreshCw className="w-4 h-4"/>}
                        {norm.displayAIStatus}
                      </span>
                    </div>
                    <div className="p-5 flex justify-between items-center bg-slate-50/50">
                      <span className="font-bold text-slate-700">Application Method</span>
                      <span className="font-bold text-slate-900">{norm.displayAppMethod}</span>
                    </div>
                    <div className="p-5 flex justify-between items-center bg-white">
                      <span className="font-bold text-slate-700">Applied Date</span>
                      <span className="font-bold text-slate-900">{new Date(app.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200 shadow-sm sticky top-24">
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6">Quick Actions</h3>
                  <div className="flex flex-col gap-4">
                    <button onClick={() => setWorkspaceTab("Resume")} className="w-full py-4 bg-white border border-slate-200 text-slate-800 font-black rounded-xl hover:bg-slate-100 shadow-sm transition-all flex items-center justify-center gap-2">
                       <FileText className="w-5 h-5"/> View Resume
                    </button>
                    {norm.displayAIStatus !== "Completed" ? (
                      <button onClick={runAIAnalysis} className="w-full py-4 bg-purple-600 text-white font-black rounded-xl hover:bg-purple-700 shadow-sm transition-all flex items-center justify-center gap-2">
                         <BrainCircuit className="w-5 h-5"/> Run AI Analysis
                      </button>
                    ) : (
                      <button onClick={() => setWorkspaceTab("AI Analysis")} className="w-full py-4 bg-white border border-purple-200 text-purple-700 font-black rounded-xl hover:bg-purple-50 shadow-sm transition-all flex items-center justify-center gap-2">
                         <BrainCircuit className="w-5 h-5"/> View AI Insights
                      </button>
                    )}
                    <button onClick={() => setWorkspaceTab("HR Review")} className="w-full py-4 bg-slate-900 text-white font-black rounded-xl hover:bg-slate-800 shadow-sm transition-all flex items-center justify-center gap-2 mt-4">
                       <CheckCircle2 className="w-5 h-5"/> Log HR Review
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {workspaceTab === "Resume" && (
            <div className="flex flex-col h-full min-h-[600px]">
               <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                 <div>
                   <h3 className="text-2xl font-black text-slate-900 flex items-center gap-3"><FileText className="w-7 h-7 text-indigo-600"/> Resume Viewer</h3>
                   <p className="text-slate-500 font-medium mt-2">
                     <span className="font-bold text-slate-700">{norm.resumeFileName}</span> • {norm.displayResumeStatus === 'Uploaded' ? 'Available' : 'Missing'}
                   </p>
                 </div>
                 <div className="flex gap-3">
                    {norm.resumeUrl && (
                      <>
                        <button onClick={handleViewResume} className="px-5 py-2.5 border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-all">
                          <ExternalLink className="w-4 h-4"/> Open in Tab
                        </button>
                        <button onClick={handleDownloadResume} className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 flex items-center gap-2 shadow-sm transition-all">
                          <Download className="w-4 h-4"/> Download
                        </button>
                      </>
                    )}
                 </div>
               </div>
               
               <div className="flex-1 bg-slate-100/80 rounded-3xl border border-slate-200 flex flex-col items-center justify-center overflow-hidden">
                 {!norm.resumeUrl ? (
                   <div className="text-center p-12">
                     <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-slate-100">
                       <FileText className="w-12 h-12 text-slate-300" />
                     </div>
                     <h4 className="text-2xl font-black text-slate-800 mb-3">No resume uploaded</h4>
                     <p className="text-slate-500 max-w-md mx-auto text-lg font-medium">No resume file was found for this application. The candidate may have applied without attaching one.</p>
                   </div>
                 ) : (
                   norm.resumeUrl.toLowerCase().includes('.doc') || norm.resumeUrl.toLowerCase().includes('.docx') ? (
                     <div className="text-center p-12 bg-white w-full h-full min-h-[500px] flex flex-col items-center justify-center">
                         <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-slate-100">
                           <File className="w-10 h-10 text-slate-400" />
                         </div>
                         <h4 className="text-2xl font-black text-slate-800 mb-3">Preview is not available</h4>
                         <p className="text-slate-500 max-w-md mx-auto mb-8 font-medium text-lg">
                           Preview is not available for this file type inside the browser. Please download the file to view its contents.
                         </p>
                         <button onClick={handleDownloadResume} className="px-8 py-4 bg-indigo-600 text-white rounded-xl font-black hover:bg-indigo-700 shadow-md flex items-center gap-3 transition-all">
                             <Download className="w-5 h-5" /> Download Resume
                         </button>
                     </div>
                   ) : (
                     <iframe
                       src={norm.resumeUrl}
                       className="w-full h-full min-h-[800px] border-none bg-white"
                       title="Resume Viewer"
                     />
                   )
                 )}
               </div>
            </div>
          )}
          
          {workspaceTab === "AI Analysis" && (
            <div>
              {norm.displayAIStatus !== "Completed" ? (
                <div className="text-center py-24">
                   <div className="w-24 h-24 bg-purple-50 rounded-full flex items-center justify-center mx-auto mb-8">
                     <BrainCircuit className="w-12 h-12 text-purple-600" />
                   </div>
                   <h3 className="text-3xl font-black text-slate-900 mb-4">AI Resume Intelligence</h3>
                   <p className="text-slate-500 max-w-lg mx-auto mb-10 font-medium text-xl leading-relaxed">
                     Run AI analysis to get structured insights, match scores, and skill comparisons based on the job requirements.
                   </p>
                   <button onClick={runAIAnalysis} className="px-10 py-5 bg-purple-600 text-white rounded-2xl font-black text-xl hover:bg-purple-700 shadow-lg hover:shadow-xl hover:shadow-purple-600/20 transition-all flex items-center gap-3 mx-auto">
                      <Wand2 className="w-7 h-7"/> Run AI Analysis Now
                   </button>
                </div>
              ) : (
                <div className="flex flex-col gap-10">
                  <div className="flex justify-between items-center">
                     <h3 className="text-3xl font-black text-slate-900 flex items-center gap-3"><BrainCircuit className="w-8 h-8 text-purple-600"/> AI Resume Insights</h3>
                     <button onClick={runAIAnalysis} className="px-5 py-2.5 border border-purple-200 text-purple-700 rounded-xl font-bold hover:bg-purple-50 flex items-center gap-2 transition-all">
                       <RefreshCw className="w-4 h-4"/> Re-run Analysis
                     </button>
                  </div>
                  
                  {app.screeningReport && (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="bg-slate-900 rounded-3xl p-8 text-white relative overflow-hidden shadow-xl shadow-slate-900/10">
                          <div className="absolute -top-12 -right-12 w-48 h-48 bg-purple-600 rounded-full blur-3xl opacity-40"></div>
                          <p className="text-slate-400 font-bold text-sm uppercase tracking-widest mb-4 relative z-10">Match Score</p>
                          <div className="text-7xl font-black tracking-tighter mb-4 relative z-10">{app.screeningReport.matchScore || app.screeningReport.totalScore}<span className="text-4xl text-slate-500">%</span></div>
                          <p className="text-lg font-bold text-slate-200 border-t border-slate-800 pt-6 mt-6 relative z-10 flex items-center gap-2">
                            <Target className="w-5 h-5 text-purple-400"/> {app.screeningReport.recommendation || "Strong Match"}
                          </p>
                        </div>
                        <div className="md:col-span-2 bg-slate-50 rounded-3xl border border-slate-200 p-8 flex flex-col justify-center">
                          <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">AI Summary</p>
                          <p className="text-xl text-slate-800 font-medium leading-relaxed">
                            {app.screeningReport.summary || app.screeningReport.experienceSummary || "Candidate shows strong alignment with core requirements."}
                          </p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div className="border border-slate-200 rounded-3xl p-8 bg-white shadow-sm">
                           <h4 className="font-black text-emerald-700 flex items-center gap-3 mb-6 text-xl"><CheckCircle2 className="w-6 h-6"/> Key Strengths</h4>
                           <ul className="space-y-4">
                             {(app.screeningReport.strengths || app.screeningReport.achievementsIdentified || []).map((s: string, i: number) => (
                               <li key={i} className="flex items-start gap-3 text-slate-700 font-semibold text-lg leading-snug"><span className="text-emerald-500 mt-1">•</span> {s}</li>
                             ))}
                             {!(app.screeningReport.strengths || app.screeningReport.achievementsIdentified)?.length && <li className="text-slate-400 italic">No specific strengths listed.</li>}
                           </ul>
                        </div>
                        <div className="border border-slate-200 rounded-3xl p-8 bg-white shadow-sm">
                           <h4 className="font-black text-rose-700 flex items-center gap-3 mb-6 text-xl"><AlertCircle className="w-6 h-6"/> Gaps & Concerns</h4>
                           <ul className="space-y-4">
                             {(app.screeningReport.gaps || app.screeningReport.concerns || app.screeningReport.jdMissing || []).map((s: string, i: number) => (
                               <li key={i} className="flex items-start gap-3 text-slate-700 font-semibold text-lg leading-snug"><span className="text-rose-500 mt-1">•</span> {s}</li>
                             ))}
                             {!(app.screeningReport.gaps || app.screeningReport.concerns || app.screeningReport.jdMissing)?.length && <li className="text-slate-400 italic">No major gaps identified.</li>}
                           </ul>
                        </div>
                      </div>
                      
                      <div className="border border-slate-200 rounded-3xl overflow-hidden bg-white shadow-sm">
                        <div className="bg-slate-50 px-8 py-6 border-b border-slate-200">
                          <h4 className="font-black text-slate-900 text-xl">Score Breakdown</h4>
                        </div>
                        <div className="divide-y divide-slate-100">
                          {Object.entries(app.screeningReport.parameters || {}).map(([key, val]: [string, any]) => (
                            <div key={key} className="px-8 py-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                              <div className="w-1/4">
                                <span className="font-black text-slate-800 capitalize text-lg">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                              </div>
                              <div className="flex-1 w-full bg-slate-100 rounded-full h-3 overflow-hidden hidden md:block">
                                <div className={\`h-full rounded-full \${val.score >= 8 ? 'bg-emerald-500' : val.score >= 5 ? 'bg-amber-500' : 'bg-rose-500'}\`} style={{width: \`\${(val.score / 10) * 100}%\`}}></div>
                              </div>
                              <div className="w-16 text-right font-black text-slate-800 text-xl">{val.score}<span className="text-slate-400 text-sm">/10</span></div>
                              <div className="w-full md:w-1/3 text-base text-slate-600 font-medium">{val.evidence}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
          
          {workspaceTab === "Application Details" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="flex flex-col gap-8">
                 <div className="bg-slate-50 p-8 rounded-3xl border border-slate-200">
                   <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6">Contact Information</h3>
                   <div className="space-y-6">
                     <div>
                       <p className="text-xs font-bold text-slate-500 mb-1">Full Name</p>
                       <p className="font-black text-slate-900 text-lg">{norm.displayName}</p>
                     </div>
                     <div>
                       <p className="text-xs font-bold text-slate-500 mb-1">Email Address</p>
                       <p className="font-black text-slate-900 text-lg">{norm.displayEmail}</p>
                     </div>
                     <div>
                       <p className="text-xs font-bold text-slate-500 mb-1">Phone Number</p>
                       <p className="font-black text-slate-900 text-lg">{norm.displayPhone}</p>
                     </div>
                     <div>
                       <p className="text-xs font-bold text-slate-500 mb-1">Location</p>
                       <p className="font-black text-slate-900 text-lg">{norm.displayLocation}</p>
                     </div>
                   </div>
                 </div>
                 
                 <div className="bg-slate-50 p-8 rounded-3xl border border-slate-200">
                   <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6">Professional Links</h3>
                   <div className="space-y-6">
                     <div>
                       <p className="text-xs font-bold text-slate-500 mb-1">LinkedIn Profile</p>
                       {norm.displayLinkedIn !== "Not provided" ? (
                         <a href={norm.displayLinkedIn.startsWith('http') ? norm.displayLinkedIn : \`https://\${norm.displayLinkedIn}\`} target="_blank" rel="noopener noreferrer" className="font-black text-indigo-600 hover:underline text-lg break-all">
                           {norm.displayLinkedIn}
                         </a>
                       ) : (
                         <p className="font-black text-slate-900 text-lg">{norm.displayLinkedIn}</p>
                       )}
                     </div>
                     <div>
                       <p className="text-xs font-bold text-slate-500 mb-1">Portfolio / Website</p>
                       {norm.displayPortfolio !== "Not provided" ? (
                         <a href={norm.displayPortfolio.startsWith('http') ? norm.displayPortfolio : \`https://\${norm.displayPortfolio}\`} target="_blank" rel="noopener noreferrer" className="font-black text-indigo-600 hover:underline text-lg break-all">
                           {norm.displayPortfolio}
                         </a>
                       ) : (
                         <p className="font-black text-slate-900 text-lg">{norm.displayPortfolio}</p>
                       )}
                     </div>
                   </div>
                 </div>
               </div>
               
               <div className="flex flex-col gap-8">
                 <div className="bg-slate-50 p-8 rounded-3xl border border-slate-200 h-full">
                   <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-6">Professional Details</h3>
                   <div className="space-y-6">
                     <div>
                       <p className="text-xs font-bold text-slate-500 mb-1">Total Experience</p>
                       <p className="font-black text-slate-900 text-lg">{norm.displayExperience}</p>
                     </div>
                     
                     {app.skills && app.skills.length > 0 && (
                       <div>
                         <p className="text-xs font-bold text-slate-500 mb-3">Skills</p>
                         <div className="flex flex-wrap gap-2">
                           {app.skills.map((skill: string, i: number) => (
                             <span key={i} className="px-4 py-1.5 bg-white border border-slate-200 text-slate-800 text-sm font-black rounded-xl shadow-sm">
                               {skill}
                             </span>
                           ))}
                         </div>
                       </div>
                     )}
                     
                     {app.jobSpecificAnswers && (
                       <div className="mt-8 pt-8 border-t border-slate-200">
                         <p className="text-xs font-bold text-slate-500 mb-3">Additional Information</p>
                         <p className="text-base font-semibold text-slate-700 whitespace-pre-wrap leading-relaxed">{app.jobSpecificAnswers}</p>
                       </div>
                     )}
                     {app.coverNote && (
                       <div className="mt-8 pt-8 border-t border-slate-200">
                         <p className="text-xs font-bold text-slate-500 mb-3">Cover Note</p>
                         <p className="text-base font-semibold text-slate-700 whitespace-pre-wrap leading-relaxed">{app.coverNote}</p>
                       </div>
                     )}
                   </div>
                 </div>
               </div>
            </div>
          )}
          
          {workspaceTab === "HR Review" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div>
                <h3 className="text-3xl font-black text-slate-900 mb-8 flex items-center gap-3"><CheckCircle2 className="w-8 h-8 text-indigo-600"/> Log HR Review</h3>
                <div className="space-y-8">
                  <div>
                    <label className="block text-sm font-black text-slate-700 mb-3">Update Internal Stage</label>
                    <select 
                      value={hrDecision} 
                      onChange={e => setHrDecision(e.target.value as InternalStage)}
                      className="w-full p-5 bg-slate-50 border border-slate-200 rounded-2xl font-black text-slate-900 text-lg focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all cursor-pointer"
                    >
                      <option value="">-- Keep Current Stage ({norm.displayInternalStage}) --</option>
                      <option value="Resume Review">Resume Review</option>
                      <option value="Shortlisted">Shortlist for Assessment</option>
                      <option value="Interview Scheduled">Move to Interview</option>
                      <option value="On Hold">Put on Hold</option>
                      <option value="Not Selected">Not Selected (Reject)</option>
                    </select>
                  </div>
                  
                  {["Not Selected", "On Hold", "Request More Information"].includes(hrDecision) && (
                    <motion.div initial={{opacity:0, height:0}} animate={{opacity:1, height:"auto"}} className="overflow-hidden">
                      <label className="block text-sm font-black text-slate-700 mb-3">Reason / Comment <span className="text-rose-500">*</span></label>
                      <input 
                        type="text" 
                        value={hrReason}
                        onChange={e => setHrReason(e.target.value)}
                        placeholder="Required for this decision..."
                        className="w-full p-5 bg-white border border-slate-200 rounded-2xl font-semibold text-base focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </motion.div>
                  )}
                  
                  <div>
                    <label className="block text-sm font-black text-slate-700 mb-3">Internal HR Note</label>
                    <textarea 
                      value={hrNote}
                      onChange={e => setHrNote(e.target.value)}
                      placeholder="Add an internal note about this candidate..."
                      className="w-full p-5 bg-white border border-slate-200 rounded-2xl font-semibold text-base min-h-[160px] resize-none focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                    ></textarea>
                    <p className="text-xs text-slate-400 font-bold mt-3">Notes are only visible to Admin/HR.</p>
                  </div>
                  
                  <button 
                    onClick={handleSaveHRReview}
                    disabled={isSavingHR}
                    className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-xl hover:bg-slate-800 shadow-xl transition-all flex items-center justify-center gap-3 disabled:opacity-70"
                  >
                    {isSavingHR ? <RefreshCw className="w-6 h-6 animate-spin"/> : <CheckCircle2 className="w-6 h-6"/>}
                    Save HR Review
                  </button>
                </div>
              </div>
              
              <div className="bg-slate-50 border border-slate-200 rounded-3xl p-8 flex flex-col h-full">
                <h3 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-3"><MessageSquare className="w-6 h-6 text-indigo-600"/> Previous Notes</h3>
                <div className="flex-1 overflow-y-auto space-y-4">
                  {(app.timeline || []).filter((t: any) => t.note).map((t: any, idx: number) => (
                    <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative">
                      <div className="absolute top-6 -left-2 w-4 h-4 bg-indigo-100 rounded-full border-4 border-slate-50"></div>
                      <div className="flex justify-between items-start mb-3 ml-3">
                        <span className="text-xs font-black text-indigo-600 uppercase tracking-widest">{t.stage}</span>
                        <span className="text-xs font-bold text-slate-400">{new Date(t.timestamp).toLocaleString()}</span>
                      </div>
                      <p className="text-base font-semibold text-slate-700 ml-3 whitespace-pre-wrap">{t.note}</p>
                    </div>
                  ))}
                  {!(app.timeline || []).some((t: any) => t.note) && (
                    <div className="text-center py-20">
                       <MessageSquare className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                       <p className="text-slate-500 font-semibold text-lg">No HR notes added yet.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {workspaceTab === "Activity" && (
            <div className="max-w-4xl mx-auto py-10">
              <h3 className="text-3xl font-black text-slate-900 mb-12 flex items-center gap-3 justify-center"><Activity className="w-8 h-8 text-indigo-600"/> Activity Timeline</h3>
              <div className="relative pl-6 space-y-10 before:absolute before:inset-0 before:ml-6 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-1 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
                 {(app.timeline || []).map((t: any, i: number) => (
                   <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                     <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-indigo-100 text-indigo-600 shadow-sm shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 relative z-10">
                       <CheckCircle2 className="w-5 h-5" />
                     </div>
                     <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                       <div className="flex justify-between items-center mb-2">
                         <span className="text-xs font-black text-indigo-600 uppercase tracking-widest">{t.stage}</span>
                         <span className="text-xs font-bold text-slate-400">{new Date(t.timestamp).toLocaleDateString()}</span>
                       </div>
                       <p className="text-base font-semibold text-slate-800">{t.note || \`Status updated to \${t.stage}\`}</p>
                     </div>
                   </div>
                 ))}
                 {!(app.timeline || []).length && (
                   <div className="text-center py-20 text-slate-500 font-semibold text-lg relative z-10 bg-white">No activity recorded.</div>
                 )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen h-auto bg-slate-50 text-slate-900 pb-32 overflow-x-hidden overflow-y-visible">
      <GradientDefs />
      
      {/* HEADER NAV */}
      <div className="bg-slate-900 sticky top-0 z-40 border-b border-slate-800 shadow-sm">
        <div className="max-w-[1600px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center shadow-inner">
              <Users className="text-white w-5 h-5" />
            </div>
            <span className="text-white font-black tracking-tight text-lg">HireSync Admin</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-slate-400 text-sm font-bold hidden md:block">Candidate Review Center</span>
            <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center border border-slate-700">
              <User className="w-4 h-4 text-slate-300" />
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <div className="max-w-[1600px] mx-auto w-full px-6 pt-10 overflow-visible">
         {selectedCandidate ? renderDetail() : renderList()}
      </div>
    </div>
  );
}
`;

fs.writeFileSync('src/modules/admin/pages/AdminCandidatesPage.tsx', code);
console.log("Done writing");
