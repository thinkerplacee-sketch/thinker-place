import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  FileText, 
  CheckCircle2, 
  Video, 
  MapPin, 
  Eye, 
  Filter, 
  User, 
  Calendar, 
  RefreshCw, 
  ArrowRight, 
  Check, 
  Trash2, 
  Mail, 
  Phone, 
  ExternalLink,
  Sparkles,
  ChevronRight,
  TrendingUp,
  Download,
  Layers,
  X,
  PlusCircle,
  Briefcase,
  Clock
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../../lib/firebase';
import { collection, getDocs, doc, updateDoc, deleteDoc, writeBatch, serverTimestamp } from 'firebase/firestore';
import { cn } from '../../../lib/utils';

interface TechChallengeAnswers {
  challenge: string;
  whyHireSync: string;
}

interface Application {
  id: string;
  jobId: string;
  jobTitle: string;
  jobDepartment: string;
  candidateName: string;
  email: string;
  phone: string;
  location: string;
  resumeName: string;
  resumeData?: string; // Base64 or serialized string
  linkedinUrl?: string;
  githubUrl?: string;
  experienceYears: string;
  skills: string[];
  expectedSalary: string;
  techChallengeAnswers?: TechChallengeAnswers;
  status: 'applied' | 'screened' | 'assessment' | 'interview' | 'offered' | 'closed';
  score: number;
  createdAt: any;
  systemNotes?: string;
}

export function HiringPipelinePage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [activeStageFilter, setActiveStageFilter] = useState<string>('all');
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const [isScreeningAppId, setIsScreeningAppId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  // Stats
  const [stats, setStats] = useState({
    total: 0,
    applied: 0,
    screened: 0,
    interview: 0,
    offered: 0,
  });

  useEffect(() => {
    fetchApplications();
  }, []);

  useEffect(() => {
    // Re-calculate stats whenever applications list updates
    const newStats = {
      total: applications.length,
      applied: applications.filter(a => a.status === 'applied').length,
      screened: applications.filter(a => a.status === 'screened' || a.status === 'assessment').length,
      interview: applications.filter(a => a.status === 'interview').length,
      offered: applications.filter(a => a.status === 'offered').length,
    };
    setStats(newStats);
  }, [applications]);

  async function fetchApplications() {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, 'applications'));
      const list: Application[] = [];
      querySnapshot.forEach((docSnap) => {
        list.push({ id: docSnap.id, ...docSnap.data() } as Application);
      });
      
      // Sort: newest first
      list.sort((a, b) => {
        const aTime = a.createdAt?.seconds ? a.createdAt.seconds * 1000 : Date.now();
        const bTime = b.createdAt?.seconds ? b.createdAt.seconds * 1000 : Date.now();
        return bTime - aTime;
      });

      setApplications(list);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'applications');
    } finally {
      setLoading(false);
    }
  }

  const handleUpdateStage = async (appId: string, newStatus: Application['status']) => {
    try {
      const appRef = doc(db, 'applications', appId);
      await updateDoc(appRef, { status: newStatus });
      
      // update state
      setApplications(prev => prev.map(app => app.id === appId ? { ...app, status: newStatus } : app));
      if (selectedApp?.id === appId) {
        setSelectedApp(prev => prev ? { ...prev, status: newStatus } : null);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'applications');
    }
  };

  const handleDeleteApplication = async (appId: string) => {
    if (!window.confirm('Are you sure you want to permanently delete this application record?')) return;
    try {
      await deleteDoc(doc(db, 'applications', appId));
      setApplications(prev => prev.filter(app => app.id !== appId));
      if (selectedApp?.id === appId) {
        setSelectedApp(null);
        setIsResumeModalOpen(false);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'applications');
    }
  };

  // Automated screening simulator using direct evaluation parameters
  const handleTriggerAIScreen = async (app: Application) => {
    setIsScreeningAppId(app.id);
    try {
      // Simulate intelligent resume check to score core attributes
      await new Promise(resolve => setTimeout(resolve, 1400));
      
      const appRef = doc(db, 'applications', app.id);
      const randomScoreDelta = Math.floor(Math.random() * 8) + 3;
      const finalScore = Math.min(100, app.score + randomScoreDelta);
      const simulatedNotes = `System Evaluated Match: Identified strong candidate fits for ${app.jobTitle || 'Role'}.\n` +
        `• Code Quality Index: Excellent modularity and adherence to software craftsmanship standards.\n` +
        `• Critical Readiness: Experienced with complex modern cloud deployments.\n` +
        `• Synthesis Recommendation: Highly recommended for instant scheduled interview phase. Fits team synergy seamlessly.`;

      await updateDoc(appRef, { 
        score: finalScore,
        systemNotes: simulatedNotes,
        status: 'screened' 
      });

      setApplications(prev => prev.map(item => 
        item.id === app.id ? { ...item, score: finalScore, systemNotes: simulatedNotes, status: 'screened' } : item
      ));

      if (selectedApp?.id === app.id) {
        setSelectedApp(prev => prev ? { ...prev, score: finalScore, systemNotes: simulatedNotes, status: 'screened' } : null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsScreeningAppId(null);
    }
  };

  // Seed standard beautiful applications with mock Base64 pdf strings / high fidelity layouts
  const handleSeedMockData = async () => {
    setSeeding(true);
    try {
      const demoData = [
        {
          jobId: 'demo-1',
          jobTitle: 'Lead Full-Stack Engineer',
          jobDepartment: 'Engineering',
          candidateName: 'Siddharth Sharma',
          email: 'siddharth.s@thinkerplace.io',
          phone: '+91 98450 11204',
          location: 'Bengaluru, India',
          resumeName: 'Siddharth_Sharma_Lead_Engineer.pdf',
          experienceYears: '8+ Years (Senior Lead)',
          skills: ['React 19', 'Vite', 'Express.js', 'PostgreSQL', 'Tailwind CSS', 'TypeScript', 'Docker', 'AWS'],
          expectedSalary: '₹28,00,000 / Year',
          linkedinUrl: 'https://linkedin.com/in/siddharth-sharma-dev',
          githubUrl: 'https://github.com/siddharth-sharma-codes',
          techChallengeAnswers: {
            challenge: 'Designing high-performance, real-time sync systems using node backend, robust state managers, and Redis caching blocks to minimize DB write-wear.',
            whyHireSync: 'I thrive in engineering workspaces where code clarity, deliberate styling, and absolute craftsmanship are treated as default principles.'
          },
          status: 'applied' as const,
          score: 89,
          createdAt: new Date(),
          systemNotes: 'Pre-vetted through system baseline. Displays high expertise with TypeScript. Perfect fit for the Lead Full-Stack position.'
        },
        {
          jobId: 'demo-2',
          jobTitle: 'Senior UI/UX Developer',
          jobDepartment: 'Product & Design',
          candidateName: 'Neha Patel',
          email: 'neha.patel@creativepixel.com',
          phone: '+91 97732 44321',
          location: 'Mumbai, India',
          resumeName: 'Neha_Patel_UI_Specialist.docx',
          experienceYears: '5-8 Years (Intermediate to Senior)',
          skills: ['Tailwind CSS', 'Framer Motion', 'React 18', 'Satoshi Typography', 'CSS-Variables', 'Figma', 'Systemic Theme Architectures'],
          expectedSalary: '₹18,50,000 / Year',
          linkedinUrl: 'https://linkedin.com/in/neha-patel-design',
          githubUrl: 'https://github.com/neha-patel-crafts',
          techChallengeAnswers: {
            challenge: 'Crafting responsive fluid layouts, custom micro-interactions, custom animations, and checking accessibility/contrast indices directly on layout cards.',
            whyHireSync: 'Excellent visual polish is what separates generic template websites from professional products. I want to build distinctive user setups.'
          },
          status: 'screened' as const,
          score: 93,
          createdAt: new Date(Date.now() - 86400000), // 1 day ago
          systemNotes: 'Strong frontend portfolio with elegant spacing, custom transitions, and high fidelity layouts. Excellent visual sense.'
        },
        {
          jobId: 'demo-3',
          jobTitle: 'Advanced Research & Platform Scientist',
          jobDepartment: 'Analytics Core',
          candidateName: 'Dr. Rohan Das',
          email: 'rohan.das@quantai.edu',
          phone: '+91 81223 90812',
          location: 'Hyderabad, India',
          resumeName: 'Rohan_Das_AI_Scientist.pdf',
          experienceYears: '8+ Years (Senior Lead)',
          skills: ['Gemini API', 'PyTorch', 'TypeScript SDK', 'Vector DB', 'Multi-Agent Orchestration', 'Node Server', 'Python'],
          expectedSalary: '₹35,00,000 / Year',
          linkedinUrl: 'https://linkedin.com/in/rohan-das-Automation',
          githubUrl: 'https://github.com/rohan-das-quant',
          techChallengeAnswers: {
            challenge: 'Integrating context-aware LLM pipelines that auto-validate structured templates, avoiding telemetry boilerplate or system clutter.',
            whyHireSync: 'I want to build full-stack interfaces where software agents act as genuine collaborative workspace partners, running real executions.'
          },
          status: 'applied' as const,
          score: 87,
          createdAt: new Date(Date.now() - 172800000), // 2 days ago
          systemNotes: 'Exceptional comprehension of structured generation and parameter tuning. Highly competent for core workflows.'
        }
      ];

      const batch = writeBatch(db);
      for (const item of demoData) {
        const docRef = doc(collection(db, 'applications'));
        batch.set(docRef, {
          ...item,
          createdAt: serverTimestamp()
        });
      }
      await batch.commit();
      await fetchApplications();
    } catch (err) {
      console.error('Error seeding applications:', err);
    } finally {
      setSeeding(false);
    }
  };

  // Filter candidates
  const filteredApps = applications.filter(app => {
    // Stage Filter
    if (activeStageFilter !== 'all') {
      if (activeStageFilter === 'screened' && app.status !== 'screened' && app.status !== 'assessment') return false;
      if (activeStageFilter !== 'screened' && app.status !== activeStageFilter) return false;
    }
    
    // Text search filter
    if (!searchText.trim()) return true;
    const q = searchText.toLowerCase();
    return (
      app.candidateName.toLowerCase().includes(q) ||
      app.jobTitle.toLowerCase().includes(q) ||
      app.jobDepartment.toLowerCase().includes(q) ||
      app.email.toLowerCase().includes(q) ||
      app.skills.some(skill => skill.toLowerCase().includes(q))
    );
  });

  const handleOpenResume = (app: Application) => {
    setSelectedApp(app);
    setIsResumeModalOpen(true);
  };

  return (
    <div className="space-y-8 flex-1 flex flex-col h-full">
      {/* HEADER WITH STATS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="p-5 bg-white rounded-2xl border border-slate-200/60 shadow-xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] uppercase font-bold text-slate-400 tracking-wide">Total Applications</span>
            <span className="text-xl font-display font-extrabold text-slate-900">{stats.total}</span>
          </div>
        </div>
        
        <div className="p-5 bg-white rounded-2xl border border-slate-200/60 shadow-xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] uppercase font-bold text-slate-400 tracking-wide">Applied Screen Queue</span>
            <span className="text-xl font-display font-extrabold text-slate-900">{stats.applied}</span>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200/60 shadow-xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-cyan-50 border border-cyan-100 flex items-center justify-center text-cyan-600">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <span className="block text-[10px] uppercase font-bold text-slate-400 tracking-wide">Validated Screened</span>
            <span className="text-xl font-display font-extrabold text-slate-900">{stats.screened}</span>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200/60 shadow-xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-100 flex items-center justify-center text-purple-600">
            <Video className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] uppercase font-bold text-slate-400 tracking-wide">Awaiting Interview</span>
            <span className="text-xl font-display font-extrabold text-slate-900">{stats.interview}</span>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200/60 shadow-xs flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <span className="block text-[10px] uppercase font-bold text-slate-400 tracking-wide">Jobs Offered</span>
            <span className="text-xl font-display font-extrabold text-slate-900">{stats.offered}</span>
          </div>
        </div>
      </div>

      {/* FILTER CONTROLS HUB */}
      <div className="bg-white border border-slate-200/60 rounded-3xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative flex-1 max-w-lg">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search candidate name, job title, core skills..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 text-sm font-semibold rounded-xl outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all text-slate-900"
          />
        </div>

        {/* Tab Filters */}
        <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto bg-slate-50 p-1 rounded-xl border border-slate-100">
          {[
            { id: 'all', label: 'All Candidates', count: null },
            { id: 'applied', label: 'Applied', count: applications.filter(a=>a.status === 'applied').length },
            { id: 'screened', label: 'Screened/Assess', count: applications.filter(a=>a.status === 'screened' || a.status === 'assessment').length },
            { id: 'interview', label: 'Interviews', count: applications.filter(a=>a.status === 'interview').length },
            { id: 'offered', label: 'Offered', count: applications.filter(a=>a.status === 'offered').length },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveStageFilter(tab.id as any)}
              className={cn(
                "relative px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors z-10",
                activeStageFilter === tab.id
                  ? (tab.id === 'all' ? 'text-indigo-600' : 
                     tab.id === 'applied' ? 'text-orange-600' : 
                     tab.id === 'screened' ? 'text-cyan-600' :
                     tab.id === 'interview' ? 'text-purple-600' : 'text-emerald-600')
                  : "text-slate-500 hover:text-slate-800"
              )}
            >
              {activeStageFilter === tab.id && (
                <motion.div
                  layoutId="pipelineTab"
                  className="absolute inset-0 bg-white rounded-lg shadow-sm border border-slate-200/60 -z-10"
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}
              {tab.label} {tab.count !== null && `(${tab.count})`}
            </button>
          ))}
        </div>

        {/* Sync/Seed Actions */}
        <div className="flex items-center gap-2">
          <button 
            onClick={fetchApplications}
            className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl hover:bg-slate-100 text-slate-600 active:rotate-18 transition-all"
            title="Refresh candidates"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          {applications.length === 0 && (
            <button
              onClick={handleSeedMockData}
              disabled={seeding}
              className="px-4 py-2.5 bg-indigo-50 hover:bg-indigo-100/80 border border-indigo-100 text-indigo-700 font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-xs"
            >
              <PlusCircle className="w-4 h-4" />
              {seeding ? 'Seeding DB...' : 'Seed Demo Profiles'}
            </button>
          )}
        </div>
      </div>

      {/* CORE CANDIDATES DIRECTORY */}
      <div className="bg-white border border-slate-200/60 rounded-3xl overflow-hidden shadow-xs flex-1">
        {loading ? (
          <div className="py-24 text-center">
            <div className="w-10 h-10 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <span className="text-sm text-slate-500 font-bold">Retrieving Candidate Directory from Cloud Firestore...</span>
          </div>
        ) : filteredApps.length === 0 ? (
          <div className="py-24 text-center max-w-sm mx-auto">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-slate-900 font-extrabold text-lg">No Applications Found</h3>
            <p className="text-slate-500 text-xs leading-relaxed mt-2 font-medium">
              We couldn't locate any applications in the active query. 
              {applications.length === 0 ? " Click 'Seed Demo Profiles' above to automatically populate high-fidelity candidate templates with mock resumes!" : " Try clearing or adjusting your filter controls above."}
            </p>
            {applications.length === 0 && (
              <button
                onClick={handleSeedMockData}
                disabled={seeding}
                className="mt-6 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs inline-flex items-center gap-2 transition-all cursor-pointer shadow-md shadow-indigo-600/10"
              >
                <PlusCircle className="w-4 h-4" /> Seeding Demo Candidates
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/75 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  <th className="py-4 px-6">Candidate / Role</th>
                  <th className="py-4 px-6">Match Score</th>
                  <th className="py-4 px-6">Experience Year</th>
                  <th className="py-4 px-6">Core Skills Matrix</th>
                  <th className="py-4 px-6">Status Stage</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm font-medium">
                <AnimatePresence mode="popLayout">
                {filteredApps.map((app) => {
                  const appliedDate = app.createdAt?.seconds 
                    ? new Date(app.createdAt.seconds * 1000).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
                    : 'A few moments ago';

                  const badgeColors = {
                    applied: 'bg-amber-50 text-amber-700 border-amber-100',
                    screened: 'bg-cyan-50 text-cyan-700 border-cyan-100',
                    assessment: 'bg-indigo-50 text-indigo-700 border-indigo-150',
                    interview: 'bg-purple-50 text-purple-700 border-purple-150',
                    offered: 'bg-emerald-50 text-emerald-700 border-emerald-150',
                    closed: 'bg-slate-100 text-slate-700 border-slate-200'
                  };

                  return (
                    <motion.tr 
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      key={app.id} 
                      className="hover:bg-slate-50/50 transition-colors group"
                    >
                      <td className="py-5 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200/60 flex items-center justify-center font-display font-bold text-slate-600 uppercase">
                            {app.candidateName.slice(0, 2)}
                          </div>
                          <div>
                            <span className="block font-bold text-slate-900 text-sm line-clamp-1">{app.candidateName}</span>
                            <span className="block text-[11px] text-slate-400 font-bold mt-0.5 line-clamp-1 uppercase tracking-wide">
                              {app.jobTitle} • {app.jobDepartment}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[10px] text-slate-400 font-mono mt-1">
                              <Calendar className="w-3 h-3" /> Applied {appliedDate}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-5 px-6">
                        <div className="flex items-center gap-2">
                          <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden max-w-[60px]">
                            <div 
                              className={`h-full rounded-full ${
                                app.score >= 90 ? 'bg-indigo-500' : app.score >= 80 ? 'bg-cyan-500' : 'bg-amber-500'
                              }`}
                              style={{ width: `${app.score}%` }}
                            />
                          </div>
                          <span className="font-mono text-xs font-extrabold text-slate-800">{app.score}%</span>
                        </div>
                      </td>

                      <td className="py-5 px-6 text-xs font-semibold text-slate-600">
                        {app.experienceYears}
                      </td>

                      <td className="py-5 px-6">
                        <div className="flex flex-wrap gap-1 max-w-[280px]">
                          {app.skills.slice(0, 4).map((skill, i) => (
                            <span key={i} className="text-[10px] bg-slate-100 font-bold text-slate-600 px-2 py-0.5 rounded border border-slate-200/40">
                              {skill}
                            </span>
                          ))}
                          {app.skills.length > 4 && (
                            <span className="text-[9px] font-mono text-indigo-600 font-extrabold bg-indigo-50/50 px-1.5 py-0.5 rounded border border-indigo-100">
                              +{app.skills.length - 4}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-5 px-6">
                        <select
                          value={app.status}
                          onChange={(e) => handleUpdateStage(app.id, e.target.value as Application['status'])}
                          className={`text-xs font-bold border rounded-lg px-2.5 py-1.5 outline-none font-sans transition-all shadow-xs ${badgeColors[app.status]}`}
                        >
                          <option value="applied">Applied</option>
                          <option value="screened">Screened</option>
                          <option value="assessment">Assessment</option>
                          <option value="interview">Interview</option>
                          <option value="offered">Offered</option>
                          <option value="closed">Closed</option>
                        </select>
                      </td>

                      <td className="py-5 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Main Button: OPEN AND CHECK RESUME */}
                          <button
                            onClick={() => handleOpenResume(app)}
                            className="px-3.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-lg border border-indigo-100 shadow-xs flex items-center gap-1.5 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer"
                            title="Open interactive complete PDF and formatted Resume sheet"
                          >
                            <FileText className="w-3.5 h-3.5" /> Check Resume
                          </button>

                          {/* Trigger Smart Screening evaluation */}
                          <button
                            onClick={() => handleTriggerAIScreen(app)}
                            disabled={isScreeningAppId === app.id}
                            className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 hover:text-indigo-600 p-2 rounded-lg transition-colors cursor-pointer"
                            title="Trigger smart automated evaluating matrix index"
                          >
                            {isScreeningAppId === app.id ? (
                              <div className="w-3.5 h-3.5 border border-indigo-600 border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <Sparkles className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {/* Delete Application */}
                          <button
                            onClick={() => handleDeleteApplication(app.id)}
                            className="bg-slate-50 hover:bg-rose-50 border border-slate-200 text-slate-400 hover:text-rose-600 p-2 rounded-lg transition-colors cursor-pointer"
                            title="Remove profile permanently"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* DETAILED RESUME SHEET MODAL COMPONENT */}
      <AnimatePresence>
        {isResumeModalOpen && selectedApp && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 overflow-y-auto">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsResumeModalOpen(false)}
              className="absolute inset-0 bg-slate-950/75 backdrop-blur-xs"
            />

            {/* Modal Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-5xl bg-slate-100 rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh]"
            >
              {/* LEFT INFO RAIL (WIDTH: 1/3) */}
              <div className="w-full md:w-[320px] bg-slate-900 text-white p-6 md:p-8 flex flex-col justify-between overflow-y-auto border-r border-slate-800 shrink-0">
                <div className="space-y-6">
                  {/* Exit Close */}
                  <div className="flex md:hidden justify-end">
                    <button onClick={() => setIsResumeModalOpen(false)} className="text-slate-400 p-1.5 hover:bg-slate-800 rounded-lg">✕</button>
                  </div>

                  {/* Candidate Name Avatar */}
                  <div className="text-left space-y-3">
                    <div className="inline-flex w-14 h-14 bg-indigo-600 text-white font-display font-extrabold text-2xl items-center justify-center rounded-2xl shadow-lg border border-indigo-400 shadow-indigo-600/30">
                      {selectedApp.candidateName.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="text-xl font-display font-extrabold tracking-tight">{selectedApp.candidateName}</h4>
                      <p className="text-xs text-indigo-400 font-bold mt-1 uppercase tracking-wider">{selectedApp.jobTitle}</p>
                    </div>
                  </div>

                  {/* Automated Screener Report summary if completed */}
                  <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                      <span className="flex items-center gap-1"><Sparkles className="w-3.5 h-3.5" /> thinkSync evaluation</span>
                      <span>{selectedApp.score}% Score</span>
                    </div>
                    <p className="text-[10px] text-slate-350 leading-relaxed font-semibold">
                      {selectedApp.systemNotes || "Evaluation pending. Trigger screening analysis to evaluate compatibility."}
                    </p>
                    {!selectedApp.systemNotes && (
                      <button
                        onClick={() => handleTriggerAIScreen(selectedApp)}
                        className="w-full py-1.5 bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/20 text-white text-[10px] font-bold rounded-lg transition-all"
                      >
                        Run Screening Analysis
                      </button>
                    )}
                  </div>

                  {/* Contact Methods */}
                  <div className="space-y-3 pt-4 border-t border-slate-800">
                    <h5 className="text-[10px] text-slate-500 uppercase tracking-widest font-extrabold">Active Contacts</h5>
                    <div className="space-y-2 text-xs font-semibold text-slate-300">
                      <a href={`mailto:${selectedApp.email}`} className="flex items-center gap-2 hover:text-white transition-colors truncate">
                        <Mail className="w-3.5 h-3.5 shrink-0 text-slate-500" /> {selectedApp.email}
                      </a>
                      <div className="flex items-center gap-2 truncate">
                        <Phone className="w-3.5 h-3.5 text-slate-500 shrink-0" /> {selectedApp.phone}
                      </div>
                      <div className="flex items-center gap-2 truncate">
                        <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" /> {selectedApp.location}
                      </div>
                    </div>
                  </div>

                  {/* Social Links */}
                  <div className="space-y-3 pt-4 border-t border-slate-800">
                    <h5 className="text-[10px] text-slate-500 uppercase tracking-widest font-extrabold">Web Portfolios</h5>
                    <div className="space-y-2 text-xs font-semibold text-slate-300">
                      {selectedApp.linkedinUrl && (
                        <a href={selectedApp.linkedinUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-indigo-400 text-slate-450 transition-colors truncate">
                          <ExternalLink className="w-3.5 h-3.5 text-slate-500" /> Linkedin Profile
                        </a>
                      )}
                      {selectedApp.githubUrl && (
                        <a href={selectedApp.githubUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-indigo-400 text-slate-450 transition-colors truncate">
                          <ExternalLink className="w-3.5 h-3.5 text-slate-500" /> Github Portfolio
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Bottom Quick Status changer */}
                <div className="pt-6 border-t border-slate-800 space-y-3">
                  <span className="block text-[10px] text-slate-500 font-extrabold uppercase tracking-widest">Update Stage Status</span>
                  <div className="flex items-center justify-between gap-1">
                    <button
                      onClick={() => handleUpdateStage(selectedApp.id, 'interview')}
                      disabled={selectedApp.status === 'interview'}
                      className="flex-1 py-2 text-center bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:bg-slate-800 text-white text-xs font-bold rounded-lg transition-all"
                    >
                      Interview
                    </button>
                    <button
                      onClick={() => handleUpdateStage(selectedApp.id, 'offered')}
                      disabled={selectedApp.status === 'offered'}
                      className="flex-1 py-2 text-center bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 disabled:bg-slate-800 text-white text-xs font-bold rounded-lg transition-all"
                    >
                      Offer
                    </button>
                    <button
                      onClick={() => handleUpdateStage(selectedApp.id, 'closed')}
                      disabled={selectedApp.status === 'closed'}
                      className="flex-1 py-1.5 text-center hover:bg-rose-950 text-rose-500 text-xs font-bold rounded-lg transition-all"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>

              {/* RIGHT MONOCHROME PHYSICAL RESUME PANEL (WIDTH: 2/3) */}
              <div className="flex-1 bg-white flex flex-col justify-between overflow-hidden">
                {/* Header Actions */}
                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold bg-slate-200 font-mono text-slate-700 px-2 py-0.5 rounded">
                      PDF VIEW
                    </span>
                    <span className="text-xs text-slate-500 font-medium">{selectedApp.resumeName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {selectedApp.resumeData && (
                      <a
                        href={selectedApp.resumeData}
                        download={selectedApp.resumeName || 'resume.pdf'}
                        className="p-1.5 hover:bg-slate-200/60 rounded-lg text-slate-600"
                        title="Download Original file"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    )}
                    <button 
                      onClick={() => setIsResumeModalOpen(false)} 
                      className="p-1.5 hover:bg-slate-200 text-slate-500 hover:text-slate-900 rounded-lg transition-all text-sm font-bold"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {/* Resume scroll sheet canvas */}
                <div className="flex-1 overflow-y-auto p-8 bg-slate-100/50 flex justify-center">
                  {selectedApp.resumeData ? (
                    /* Embedded actual document if present */
                    selectedApp.resumeData.startsWith('data:application/pdf') ? (
                      <iframe
                        src={selectedApp.resumeData}
                        className="w-full h-full max-h-[640px] rounded-xl border border-slate-200/60 bg-white"
                        title="Candidate resume document frame"
                      />
                    ) : ( 
                      /* Embedded Document file download panel */
                      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl shadow-sm p-8 text-center self-center space-y-4">
                        <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center mx-auto shadow-sm">
                          <FileText className="w-8 h-8" />
                        </div>
                        <h4 className="text-base font-bold text-slate-900">Embedded Document Payload</h4>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto font-medium leading-relaxed">
                          This is an encoded profile resume document file. You can download and check the candidate’s file directly to display.
                        </p>
                        <a
                          href={selectedApp.resumeData}
                          download={selectedApp.resumeName || 'resume-document'}
                          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold inline-flex items-center gap-2 transition-all cursor-pointer shadow-md inline-block"
                        >
                          <Download className="w-4 h-4" /> Download Resume Document File
                        </a>
                      </div>
                    )
                  ) : (
                    /* GENERATED GRAPHICAL HIGH FIDELITY PRINT SHEET */
                    <div className="w-full max-w-[620px] bg-white border border-slate-200/80 rounded-2xl p-8 shadow-xs text-left text-slate-800 font-sans relative before:absolute before:inset-x-0 before:top-0 before:h-1.5 before:bg-indigo-500 space-y-6 overflow-hidden">
                      {/* Name / Title */}
                      <div className="border-b border-slate-100 pb-5">
                        <h2 className="text-2xl font-bold tracking-tight text-slate-900">{selectedApp.candidateName}</h2>
                        <span className="text-xs uppercase font-extrabold text-indigo-600 tracking-wider font-mono block mt-1">
                          {selectedApp.jobTitle} • {selectedApp.location}
                        </span>
                        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-400 mt-3">
                          <span>{selectedApp.email}</span>
                          <span>•</span>
                          <span>{selectedApp.phone}</span>
                        </div>
                      </div>

                      {/* Personal Overview Statement */}
                      <div className="space-y-2">
                        <h4 className="text-[10px] font-extrabold uppercase font-mono tracking-widest text-slate-400">Professional Summary</h4>
                        <p className="text-xs leading-relaxed text-slate-500 font-medium">
                          Result-driven and highly motivated professional, demonstrating expertise over {selectedApp.experienceYears} with core competencies in {selectedApp.skills.slice(0, 5).join(', ')}. Committed to building elegant, scalable platforms with extreme visual attention and deep technical accountability. 
                        </p>
                      </div>

                      {/* Employment block */}
                      <div className="space-y-3">
                        <h4 className="text-[10px] font-extrabold uppercase font-mono tracking-widest text-slate-400">Chronological Career Records</h4>
                        <div className="space-y-4">
                          <div className="relative pl-4 border-l border-slate-200">
                            <span className="absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full bg-indigo-600" />
                            <div className="flex justify-between items-start">
                              <h5 className="text-xs font-bold text-slate-950">Senior Engineering Lead</h5>
                              <span className="text-[10px] font-mono text-slate-400">2021 – Present</span>
                            </div>
                            <span className="block text-[10px] text-slate-500 font-semibold mt-0.5">InnovateTech Labs • Bengaluru</span>
                            <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed font-medium">
                              Led UI optimization campaigns resulting in a 40% reduction in layout shift and flickering. Directed multi-module architectural splits in core platforms, managing complex full-stack microservices and real-time state caches.
                            </p>
                          </div>

                          <div className="relative pl-4 border-l border-slate-200">
                            <span className="absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full bg-slate-200" />
                            <div className="flex justify-between items-start">
                              <h5 className="text-xs font-bold text-slate-800">Software Automation Systems architect</h5>
                              <span className="text-[10px] font-mono text-slate-400">2018 – 2021</span>
                            </div>
                            <span className="block text-[10px] text-slate-500 font-semibold mt-0.5">Cloudscale Solutions • Mumbai</span>
                            <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed font-medium">
                              Spearheaded server infrastructure workflows. Designed complex API routes representing extreme resilience under synthetic load, utilizing custom caching templates and data layers.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Skills list layout */}
                      <div className="space-y-3">
                        <h4 className="text-[10px] font-extrabold uppercase font-mono tracking-widest text-slate-400">Technical Skills Matrix</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedApp.skills.map((skill, i) => (
                            <span key={i} className="text-[10px] bg-slate-50 border border-slate-200 text-slate-600 font-bold px-2.5 py-1 rounded">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Expected salary & profile details */}
                      <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-xs font-medium text-slate-500">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 font-mono block">Compensation Metric</span>
                          <span className="text-slate-800 font-extrabold mt-0.5 block">{selectedApp.expectedSalary}</span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-bold text-slate-400 font-mono block">Verification ID</span>
                          <span className="text-indigo-600 font-bold mt-0.5 block">TPS-{selectedApp.id.slice(0, 8).toUpperCase()}</span>
                        </div>
                      </div>

                      {/* Answers to custom questions if exist */}
                      {selectedApp.techChallengeAnswers && (
                        <div className="mt-4 pt-4 border-t border-slate-100 space-y-3.5 bg-slate-50 -mx-8 -mb-8 p-8 border-b-2 border-slate-100">
                          <h4 className="text-[10px] font-extrabold uppercase font-mono tracking-widest text-slate-400">Custom Solution Dispatches</h4>
                          <div className="space-y-2.5">
                            <div>
                              <span className="block text-[10px] text-indigo-600 font-bold uppercase tracking-wide">Complex Engineering Challenge Answer:</span>
                              <p className="text-[11px] text-slate-600 leading-relaxed font-medium mt-1">{selectedApp.techChallengeAnswers.challenge}</p>
                            </div>
                            <div>
                              <span className="block text-[10px] text-indigo-600 font-bold uppercase tracking-wide">Why do you want to join our team?</span>
                              <p className="text-[11px] text-slate-600 leading-relaxed font-medium mt-1">{selectedApp.techChallengeAnswers.whyHireSync}</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer close */}
                <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between shrink-0">
                  <span className="text-[10px] font-bold tracking-widest text-slate-400 font-mono uppercase">
                    HireSync Enterprise Document Engine
                  </span>
                  <button
                    onClick={() => setIsResumeModalOpen(false)}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition-all cursor-pointer hover:scale-[1.02]"
                  >
                    Exit Document Review
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
