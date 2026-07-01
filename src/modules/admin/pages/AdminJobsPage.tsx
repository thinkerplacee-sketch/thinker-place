import React, { useState, useEffect } from 'react';
import { api, Job } from '../../../lib/db';
import { v4 as uuidv4 } from 'uuid';
import { 
  Briefcase, Plus, Edit3, XCircle, FileText, Sparkles, CheckCircle, 
  ArrowLeft, RefreshCw, Archive, Target, Wand2, Play, Copy, LayoutDashboard, Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AppBackgroundShell, PremiumModuleHero, PremiumGlassCard, PremiumIcon } from '../../../components/AccountModuleShared';

const LOCATIONS = ['Pune', 'Mumbai', 'Bengaluru', 'Delhi', 'Hyderabad', 'Remote', 'Hybrid', 'Other'];
const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Internship', 'Contract', 'Freelance', 'Temporary'];
const WORK_MODES = ['On-site', 'Hybrid', 'Remote'];

const EXPERIENCE_LEVELS = [
  'Fresher', '0–6 months', '0–1 year', '1–2 years', '2–3 years', 
  '3–5 years', '5–7 years', '7+ years', '10+ years'
];

const ROLE_LEVELS = ['Entry Level', 'Junior', 'Mid Level', 'Senior', 'Lead', 'Manager', 'Internship'];

const EDUCATION_LEVELS = [
  'Any Graduate', 'B.Com', 'BBA', 'B.Sc', 'B.Tech / B.E.', 
  'MBA / PGDM', 'M.Sc', 'Diploma', '12th Pass', 
  'Relevant certification or experience', 'Other'
];

export function AdminJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [activeTab, setActiveTab] = useState('All');
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  // AI or Manual
  const [creationMode, setCreationMode] = useState<'manual' | 'ai'>('manual');
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const [formData, setFormData] = useState<Partial<Job>>({
    numberOfOpenings: 1,
    requiredSkills: [],
    preferredSkills: []
  });
  
  const [skillInput, setSkillInput] = useState('');
  const [prefSkillInput, setPrefSkillInput] = useState('');
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    loadData();
    const handleDbUpdate = () => loadData();
    window.addEventListener('db_updated', handleDbUpdate);
    return () => window.removeEventListener('db_updated', handleDbUpdate);
  }, []);

  const loadData = () => setJobs(api.getAllJobs());

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleCreateNewJob = () => {
    setFormData({ numberOfOpenings: 1, requiredSkills: [], preferredSkills: [] });
    setCreationMode('manual');
    setAiPrompt('');
    setIsFormOpen(true);
  };

  const handleEditJob = (job: Job) => {
    setFormData({ ...job });
    setCreationMode('manual');
    setIsFormOpen(true);
  };

  const handleAIGenerate = async () => {
    if(!aiPrompt.trim()) return;
    setIsGenerating(true);
    try {
      const response = await fetch('/api/requirement/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawInput: aiPrompt })
      });
      const data = await response.json();
      if (data.status === 'success') {
        const gen = data.data;
        setFormData({
          ...formData,
          title: gen.jobTitle || '',
          department: gen.department || '',
          numberOfOpenings: gen.numberOfOpenings || 1,
          location: gen.location || '',
          employmentType: EMPLOYMENT_TYPES.includes(gen.employmentType) ? gen.employmentType : 'Full-time',
          workMode: WORK_MODES.includes(gen.workplaceType) ? gen.workplaceType : 'Hybrid',
          experienceRequired: gen.requiredExperience || '',
          roleLevel: gen.roleLevel || '',
          educationRequired: gen.educationRequirement || '',
          jobSummary: gen.jobSummary || '',
          keyResponsibilities: gen.responsibilities?.join('\n') || '',
          requiredSkills: gen.requiredSkills || [],
          preferredSkills: gen.preferredSkills || []
        });
        setCreationMode('manual');
        showToast('AI Form filled successfully. Please review.');
      } else {
        showToast(data.error || 'Failed to generate from AI.');
      }
    } catch (e) {
      console.error(e);
      showToast('Network error while generating AI content.');
    } finally {
      setIsGenerating(false);
    }
  };

  const enhanceJobField = (field: keyof Job) => {
    if (!formData[field] || typeof formData[field] !== 'string') return;
    setTimeout(() => {
      let suffix = '\n\n[AI Suggestion]\n- Enhanced professionally to attract top talent.';
      setFormData(prev => ({ ...prev, [field]: prev[field] + suffix }));
      showToast('AI suggestion applied successfully.');
    }, 800);
  };

  const handleSaveJob = (e: React.FormEvent) => {
    e.preventDefault();
    const requiredFields = ['title', 'department', 'numberOfOpenings', 'location', 'workMode', 'jobSummary', 'keyResponsibilities'];
    const missing = requiredFields.filter(f => !formData[f as keyof Job]);
    if (missing.length > 0 || !formData.requiredSkills || formData.requiredSkills.length === 0) {
      showToast('Please complete required fields and add at least one skill.');
      return;
    }

    if (formData.id) {
       api.updateJob(formData.id, formData);
       showToast('Job updated successfully.');
    } else {
       api.createJob(formData as Job);
       showToast('Job created successfully.');
    }
    setIsFormOpen(false);
    loadData();
  };

  const updateJobStatus = (id: string, status: string, message: string) => {
    api.updateJobStatus(id, status as any);
    if (status === 'Published') api.updateJob(id, { publishedAt: new Date().toISOString() });
    showToast(message);
    loadData();
  };

  const handlePublish = (id: string) => {
    const job = jobs.find(j => j.id === id);
    if (!job) return;
    const requiredFields = ['title', 'department', 'numberOfOpenings', 'location', 'workMode', 'jobSummary', 'keyResponsibilities'];
    const missing = requiredFields.filter(f => !job[f as keyof Job]);
    if (missing.length > 0 || !job.requiredSkills || job.requiredSkills.length === 0) {
      showToast(`Please complete required fields: ${missing.length > 0 ? missing.join(', ') : 'Add at least one required skill'} before publishing.`);
      return;
    }
    
    updateJobStatus(id, 'Published', 'Job published successfully. It is now live on the careers page.');
  };

  const handleSkillKeyDown = (e: React.KeyboardEvent, type: 'req' | 'pref') => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addSkill(type);
    }
  };

  const addSkill = (type: 'req' | 'pref') => {
    if (type === 'req' && skillInput.trim()) {
      if (!formData.requiredSkills?.includes(skillInput.trim())) {
        setFormData(p => ({ ...p, requiredSkills: [...(p.requiredSkills || []), skillInput.trim()] }));
      }
      setSkillInput('');
    } else if (type === 'pref' && prefSkillInput.trim()) {
      if (!formData.preferredSkills?.includes(prefSkillInput.trim())) {
        setFormData(p => ({ ...p, preferredSkills: [...(p.preferredSkills || []), prefSkillInput.trim()] }));
      }
      setPrefSkillInput('');
    }
  };

  const removeSkill = (index: number, type: 'req' | 'pref') => {
    if (type === 'req') setFormData(p => ({ ...p, requiredSkills: p.requiredSkills?.filter((_, i) => i !== index) }));
    else setFormData(p => ({ ...p, preferredSkills: p.preferredSkills?.filter((_, i) => i !== index) }));
  };

  const filteredJobs = jobs.filter(j => activeTab === 'All' ? true : j.status === activeTab);

  return (
    <AppBackgroundShell>
      <AnimatePresence>
        {toastMessage && (
          <motion.div initial={{ opacity: 0, y: 50, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 50, scale: 0.9 }} className="fixed bottom-6 right-6 bg-emerald-600 text-white px-6 py-4 rounded-2xl shadow-xl shadow-emerald-500/20 font-bold flex items-center gap-3 z-[9999] border border-emerald-400">
            <CheckCircle className="w-5 h-5" /> {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {!isFormOpen ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <PremiumModuleHero 
                title="Jobs Management" 
                subtitle="Create, manage, and publish open positions effortlessly." 
                badgeText="Job Postings" 
                badgeIcon={Briefcase} 
                actions={
                    <button onClick={handleCreateNewJob} className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-2xl transition-all shadow-lg shadow-indigo-500/25 flex items-center gap-2 group border border-indigo-500">
                      <Plus className="w-5 h-5 group-hover:scale-110 transition-transform" /> Add New Job
                    </button>
                } 
            />

            <PremiumGlassCard className="!p-0 overflow-hidden" hoverLift={false}>
                <div className="flex items-center gap-2 p-6 border-b border-slate-200/50 dark:border-slate-700/50 overflow-x-auto custom-scrollbar">
                    {['All', 'Draft', 'Published', 'Closed', 'Archived'].map(tab => (
                        <button key={tab} onClick={() => setActiveTab(tab)} className={`px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-all ${activeTab === tab ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25' : 'bg-slate-100 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700/50'}`}>
                            {tab}
                        </button>
                    ))}
                </div>

                <div className="overflow-x-auto custom-scrollbar">
                    <table className="w-full text-left text-sm whitespace-nowrap">
                        <thead className="bg-slate-50/50 dark:bg-slate-800/20 text-slate-500 dark:text-slate-400 font-medium">
                            <tr>
                                <th className="px-8 py-5 border-b border-slate-200/50 dark:border-slate-700/50">Job Title & Dept</th>
                                <th className="px-8 py-5 border-b border-slate-200/50 dark:border-slate-700/50">Location & Type</th>
                                <th className="px-8 py-5 border-b border-slate-200/50 dark:border-slate-700/50">Status</th>
                                <th className="px-8 py-5 border-b border-slate-200/50 dark:border-slate-700/50 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/50">
                            {filteredJobs.length === 0 ? (
                                <tr><td colSpan={4} className="px-8 py-16 text-center text-slate-500 font-medium">No jobs found in this category.</td></tr>
                            ) : (
                                filteredJobs.map(job => (
                                    <tr key={job.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                                        <td className="px-8 py-5">
                                            <div className="font-bold text-slate-900 dark:text-white text-base">{job.title || 'Untitled Job'}</div>
                                            <div className="text-slate-500 dark:text-slate-400 mt-1">{job.department}</div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="font-medium text-slate-700 dark:text-slate-300">{job.location}</div>
                                            <div className="text-slate-500 dark:text-slate-400 mt-1">{job.workMode || 'Remote'}</div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className={`px-4 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs uppercase tracking-wider rounded-xl border border-slate-200 dark:border-slate-700 ${job.status === 'Published' && '!bg-emerald-50 !text-emerald-700 !border-emerald-200 dark:!bg-emerald-500/10 dark:!text-emerald-400 dark:!border-emerald-500/20'} ${job.status === 'Closed' && '!bg-rose-50 !text-rose-700 !border-rose-200 dark:!bg-rose-500/10 dark:!text-rose-400 dark:!border-rose-500/20'}`}>
                                                {job.status}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5 text-right space-x-2">
                                            <button onClick={() => handleEditJob(job)} className="p-2.5 text-indigo-600 hover:bg-indigo-100 dark:text-indigo-400 dark:hover:bg-indigo-500/20 rounded-xl transition-colors" title="Edit">
                                                <Edit3 className="w-5 h-5" />
                                            </button>
                                            {job.status === 'Draft' && (
                                                <button onClick={() => handlePublish(job.id)} className="p-2.5 text-emerald-600 hover:bg-emerald-100 dark:text-emerald-400 dark:hover:bg-emerald-500/20 rounded-xl transition-colors" title="Publish">
                                                    <Play className="w-5 h-5" />
                                                </button>
                                            )}
                                            {(job.status === 'Published' || job.status === 'Draft') && (
                                                <button onClick={() => updateJobStatus(job.id, 'Archived', 'Job archived successfully.')} className="p-2.5 text-slate-500 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-800 rounded-xl transition-colors" title="Archive">
                                                    <Archive className="w-5 h-5" />
                                                </button>
                                            )}
                                            {job.status === 'Published' && (
                                                <>
                                                    <button onClick={() => { navigator.clipboard.writeText(window.location.origin + '/job/' + job.id); showToast('Link copied!'); }} className="p-2.5 text-indigo-600 hover:bg-indigo-100 dark:text-indigo-400 dark:hover:bg-indigo-500/20 rounded-xl transition-colors" title="Copy Link">
                                                        <Copy className="w-5 h-5" />
                                                    </button>
                                                    <button onClick={() => updateJobStatus(job.id, 'Closed', 'Job closed successfully.')} className="p-2.5 text-rose-600 hover:bg-rose-100 dark:text-rose-400 dark:hover:bg-rose-500/20 rounded-xl transition-colors" title="Close Job">
                                                        <XCircle className="w-5 h-5" />
                                                    </button>
                                                </>
                                            )}
                                            {job.status === 'Closed' && (
                                                <button onClick={() => updateJobStatus(job.id, 'Draft', 'Job reopened as Draft.')} className="p-2.5 text-emerald-600 hover:bg-emerald-100 dark:text-emerald-400 dark:hover:bg-emerald-500/20 rounded-xl transition-colors" title="Reopen as Draft">
                                                    <RefreshCw className="w-5 h-5" />
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </PremiumGlassCard>
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <button onClick={() => setIsFormOpen(false)} className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white mb-8 border border-slate-200 dark:border-slate-700 rounded-xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm transition-all hover:shadow-md">
                <ArrowLeft className="w-5 h-5" /> Back to Jobs
            </button>
            
            <PremiumModuleHero 
                title={formData.id ? "Edit Job" : "Add New Job"} 
                subtitle="Define role details and generate requirements with AI to publish your opening." 
                badgeText="Job Builder" 
                badgeIcon={LayoutDashboard} 
            />

            {!formData.id && (
                <PremiumGlassCard>
                    <div className="flex flex-col py-6 space-y-6 relative z-10 border-b border-slate-100 dark:border-slate-800/80 mb-8">
                        <div className="flex items-center gap-4">
                            <PremiumIcon icon={Sparkles} color="violet" />
                            <h2 className="text-xl font-heading font-bold text-slate-900 dark:text-white">AI Co-pilot Form Filler</h2>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-400">Describe the role briefly in plain English, and our AI will automatically fill out the job requirements, summary, and technical skills below. You can manually tweak the fields after generation.</p>
                        <div className="w-full relative shadow-sm rounded-2xl">
                            <textarea rows={3} value={aiPrompt} onChange={e => setAiPrompt(e.target.value)} placeholder="e.g., We need a Senior Frontend React Developer in Bangalore with 5 years experience..." className="w-full bg-white dark:bg-slate-900/50 border border-slate-300 dark:border-slate-700/80 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none transition-shadow" />
                        </div>
                        <div className="flex justify-end">
                            <button type="button" onClick={handleAIGenerate} disabled={isGenerating || !aiPrompt.trim()} className="px-8 py-3 bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white text-sm font-bold rounded-xl transition-all shadow-md shadow-indigo-500/25 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                                {isGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                                {isGenerating ? 'Generating Profile...' : 'Auto-Fill Form'}
                            </button>
                        </div>
                    </div>
                </PremiumGlassCard>
            )}

            <form onSubmit={handleSaveJob} className="space-y-8 pb-24 relative z-10">
                <PremiumGlassCard hoverLift={false}>
                    <div className="flex items-center gap-4 mb-8 border-b border-slate-100 dark:border-slate-800/80 pb-6">
                        <PremiumIcon icon={Briefcase} className="scale-90" />
                        <h2 className="text-2xl font-bold font-heading text-slate-900 dark:text-white">Basic Job Details</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Job Title *</label>
                            <input required type="text" value={formData.title || ''} onChange={e => setFormData(p => ({ ...p, title: e.target.value }))} className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/50 rounded-xl px-5 py-3.5 text-sm focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all shadow-sm" placeholder="e.g. Senior Product Manager" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Department *</label>
                            <input required type="text" value={formData.department || ''} onChange={e => setFormData(p => ({ ...p, department: e.target.value }))} className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/50 rounded-xl px-5 py-3.5 text-sm focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all shadow-sm" placeholder="e.g. Engineering, Sales" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Location *</label>
                            <select required value={formData.location || ''} onChange={e => setFormData(p => ({ ...p, location: e.target.value }))} className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/50 rounded-xl px-5 py-3.5 text-sm focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all shadow-sm">
                                <option value="">Select location...</option>
                                {LOCATIONS.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Number of Openings *</label>
                            <input required type="number" min="1" value={formData.numberOfOpenings || 1} onChange={e => setFormData(p => ({ ...p, numberOfOpenings: parseInt(e.target.value) }))} className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/50 rounded-xl px-5 py-3.5 text-sm focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all shadow-sm" />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2">Work Mode *</label>
                            <select required value={formData.workMode || ''} onChange={e => setFormData(p => ({ ...p, workMode: e.target.value }))} className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/50 rounded-xl px-5 py-3.5 text-sm focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all shadow-sm">
                                <option value="">Select work mode...</option>
                                {WORK_MODES.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                        </div>
                    </div>
                </PremiumGlassCard>

                    <PremiumGlassCard hoverLift={false}>
                        <div className="flex items-center gap-4 mb-8 border-b border-slate-100 dark:border-slate-800/80 pb-6">
                            <PremiumIcon icon={FileText} className="scale-90" color="cyan" />
                            <h2 className="text-2xl font-bold font-heading text-slate-900 dark:text-white">Job Description</h2>
                        </div>
                        <div className="space-y-8">
                            <div>
                                <div className="flex justify-between items-center mb-3">
                                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Job Summary *</label>
                                    <button type="button" onClick={() => enhanceJobField('jobSummary')} className="text-sm text-indigo-600 dark:text-indigo-400 font-bold flex items-center gap-1.5 hover:text-indigo-700 transition-colors bg-white dark:bg-slate-800 shadow-sm px-4 py-2 rounded-xl border border-indigo-200 dark:border-indigo-500/30"><Zap className="w-4 h-4" /> AI Enhance</button>
                                </div>
                                <textarea required rows={5} value={formData.jobSummary || ''} onChange={e => setFormData(p => ({ ...p, jobSummary: e.target.value }))} className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/50 rounded-2xl px-6 py-4 text-sm focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all resize-none shadow-sm" placeholder="Provide a brief overview of the role..." />
                            </div>
                            <div>
                                <div className="flex justify-between items-center mb-3">
                                    <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">Key Responsibilities *</label>
                                    <button type="button" onClick={() => enhanceJobField('keyResponsibilities')} className="text-sm text-indigo-600 dark:text-indigo-400 font-bold flex items-center gap-1.5 hover:text-indigo-700 transition-colors bg-white dark:bg-slate-800 shadow-sm px-4 py-2 rounded-xl border border-indigo-200 dark:border-indigo-500/30"><Zap className="w-4 h-4" /> AI Enhance</button>
                                </div>
                                <textarea required rows={6} value={(formData.keyResponsibilities as any) || ''} onChange={e => setFormData(p => ({ ...p, keyResponsibilities: e.target.value as any }))} className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700/50 rounded-2xl px-6 py-4 text-sm focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all resize-none shadow-sm" placeholder="Use clear bullet points..." />
                            </div>
                        </div>
                    </PremiumGlassCard>

                    <PremiumGlassCard hoverLift={false}>
                        <div className="flex items-center gap-4 mb-8 border-b border-slate-100 dark:border-slate-800/80 pb-6">
                            <PremiumIcon icon={Sparkles} className="scale-90" color="sky" />
                            <h2 className="text-2xl font-bold font-heading text-slate-900 dark:text-white">Skills Matrix</h2>
                        </div>
                        <div className="space-y-10">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">Required Skills *</label>
                                <div className="flex flex-wrap gap-2.5 mb-4">
                                    {formData.requiredSkills?.map((sk, i) => (
                                        <span key={i} className="px-5 py-2 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-sm font-bold rounded-xl flex items-center gap-2 border border-indigo-200 dark:border-indigo-500/30 shadow-sm">
                                            {sk} <XCircle className="w-4 h-4 cursor-pointer hover:text-indigo-500 transition-colors" onClick={() => removeSkill(i, 'req')} />
                                        </span>
                                    ))}
                                </div>
                                <div className="flex items-center gap-3 w-full md:w-2/3">
                                    <input type="text" value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={(e) => handleSkillKeyDown(e, 'req')} className="flex-1 bg-white dark:bg-slate-900/80 border border-slate-300 dark:border-slate-600 rounded-xl px-5 py-3.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all shadow-sm" placeholder="Type a skill and press Enter..." />
                                    <button type="button" onClick={() => addSkill('req')} className="px-8 py-3.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 text-white rounded-xl text-sm font-bold transition-all shadow-md">Add Skill</button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">Preferred Skills (Optional)</label>
                                <div className="flex flex-wrap gap-2.5 mb-4">
                                    {formData.preferredSkills?.map((sk, i) => (
                                        <span key={i} className="px-5 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-sm font-bold rounded-xl flex items-center gap-2 border border-slate-200 dark:border-slate-700 shadow-sm">
                                            {sk} <XCircle className="w-4 h-4 cursor-pointer hover:text-slate-500 transition-colors" onClick={() => removeSkill(i, 'pref')} />
                                        </span>
                                    ))}
                                </div>
                                <div className="flex items-center gap-3 w-full md:w-2/3">
                                    <input type="text" value={prefSkillInput} onChange={e => setPrefSkillInput(e.target.value)} onKeyDown={(e) => handleSkillKeyDown(e, 'pref')} className="flex-1 bg-white dark:bg-slate-900/80 border border-slate-300 dark:border-slate-600 rounded-xl px-5 py-3.5 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all shadow-sm" placeholder="Type a skill and press Enter..." />
                                    <button type="button" onClick={() => addSkill('pref')} className="px-8 py-3.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600 text-white rounded-xl text-sm font-bold transition-all shadow-md">Add Skill</button>
                                </div>
                            </div>
                        </div>
                    </PremiumGlassCard>

                    <div className="flex justify-end gap-4 sticky bottom-6 z-50">
                        <PremiumGlassCard className="!p-4 flex gap-4 w-full md:w-auto shadow-2xl items-center justify-center border !border-indigo-500/40 backdrop-blur-xl" hoverLift={false}>
                            <button type="button" onClick={() => setIsFormOpen(false)} className="px-8 py-3.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold rounded-xl transition-all shadow-sm border border-slate-200 dark:border-slate-700">Cancel</button>
                            <button type="submit" className="px-10 py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold rounded-xl shadow-[0_8px_20px_rgba(79,70,229,0.4)] transition-all flex items-center gap-3 border border-indigo-400/50">
                                <CheckCircle className="w-5 h-5" /> Save Job
                            </button>
                        </PremiumGlassCard>
                    </div>
                </form>
        </motion.div>
      )}
    </AppBackgroundShell>
  );
}
