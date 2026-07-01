import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Trash2, 
  Briefcase, 
  MapPin, 
  Building2, 
  Search, 
  X, 
  AlertCircle, 
  Sparkles, 
  CheckCircle,
  FileText,
  Edit3
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../../lib/firebase';
import { collection, getDocs, addDoc, deleteDoc, doc, setDoc } from 'firebase/firestore';
import { INDIA_CITIES } from '../../../lib/indiaCities';
import { cn } from '../../../lib/utils';

export interface Job {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  salary: string;
  match: number;
  description: string;
  responsibilities?: string[];
  requirements?: string[];
}

export function JobsManagementPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDepartment, setActiveDepartment] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form states
  const [formTitle, setFormTitle] = useState('');
  const [formDept, setFormDept] = useState('Engineering');
  const [formLocation, setFormLocation] = useState('');
  const [formType, setFormType] = useState('Full-time');
  const [formSalary, setFormSalary] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formResponsibilities, setFormResponsibilities] = useState('');
  const [formRequirements, setFormRequirements] = useState('');
  
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const departments = ['All', 'Engineering', 'R&D', 'Product', 'Design', 'Operations'];

  useEffect(() => {
    fetchJobs();
  }, []);

  async function fetchJobs() {
    setLoading(true);
    try {
      const querySnapshot = await getDocs(collection(db, 'jobs'));
      const loadedJobs: Job[] = [];
      querySnapshot.forEach((docSnap) => {
        loadedJobs.push({ id: docSnap.id, ...docSnap.data() } as Job);
      });
      setJobs(loadedJobs);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'jobs');
    } finally {
      setLoading(false);
    }
  }

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle || !formLocation || !formSalary || !formDesc) {
      setError('Please fill in all required fields.');
      return;
    }
    setPosting(true);
    setError(null);

    // Split items by line for lists
    const responsibilities = formResponsibilities
      ? formResponsibilities.split('\n').map(r => r.trim()).filter(Boolean)
      : [
          "Take total ownership of the role outcomes and build beautiful workflows.",
          "Collaborate extensively within cross-functional teams.",
          "Optimize operational metrics and track overall performance."
        ];

    const requirements = formRequirements
      ? formRequirements.split('\n').map(r => r.trim()).filter(Boolean)
      : [
          "Relevant experience in the specified domain.",
          "Strong communication skills and collaborative, energetic posture.",
          "Practical problem-solving mind and focus on precision."
        ];

    // Find if we are editing and want to preserve match percent
    const existingJob = isEditMode && editingJobId ? jobs.find(j => j.id === editingJobId) : null;
    const matchVal = existingJob ? (existingJob.match ?? 90) : (Math.floor(Math.random() * 21) + 80);

    const jobData: Omit<Job, 'id'> = {
      title: formTitle,
      department: formDept,
      location: formLocation,
      type: formType,
      salary: formSalary,
      match: matchVal,
      description: formDesc,
      responsibilities,
      requirements
    };

    try {
      if (isEditMode && editingJobId) {
        // Edit existing job
        await setDoc(doc(db, 'jobs', editingJobId), jobData);
        const updated: Job = { id: editingJobId, ...jobData };
        setJobs((prev) => prev.map(j => j.id === editingJobId ? updated : j));
        setSuccess('Job requisition updated successfully!');
      } else {
        // Create new job
        const docRef = await addDoc(collection(db, 'jobs'), jobData);
        const created: Job = { id: docRef.id, ...jobData };
        setJobs((prev) => [created, ...prev]);
        setSuccess('Job requisition posted successfully!');
      }
      
      // Reset form
      setFormTitle('');
      setFormLocation('');
      setFormSalary('');
      setFormDesc('');
      setFormResponsibilities('');
      setFormRequirements('');
      setIsModalOpen(false);
      setIsEditMode(false);
      setEditingJobId(null);

      setTimeout(() => {
        setSuccess(null);
      }, 4000);
    } catch (err) {
      setError(isEditMode ? 'Failed to update job requisition in Firestore.' : 'Failed to create job requisition in Firestore.');
      handleFirestoreError(err, isEditMode ? OperationType.UPDATE : OperationType.CREATE, 'jobs');
    } finally {
      setPosting(false);
    }
  };

  const handleEditClick = (job: Job) => {
    setIsEditMode(true);
    setEditingJobId(job.id);
    setFormTitle(job.title);
    setFormDept(job.department);
    setFormLocation(job.location);
    setFormType(job.type);
    setFormSalary(job.salary);
    setFormDesc(job.description);
    setFormResponsibilities(job.responsibilities ? job.responsibilities.join('\n') : '');
    setFormRequirements(job.requirements ? job.requirements.join('\n') : '');
    setError(null);
    setIsModalOpen(true);
  };

  const handleWipeAllJobs = async () => {
    if (!window.confirm('WARNING: Are you sure you want to delete and FLASH ALL job requisitions from Firestore? This will completely empty the job board live and cannot be undone!')) {
      return;
    }
    setLoading(true);
    try {
      // Find all loaded jobs and delete them one by one
      const deletePromises = jobs.map(j => deleteDoc(doc(db, 'jobs', j.id)));
      await Promise.all(deletePromises);
      setJobs([]);
      setSuccess('All dummy/mock data successfully flashed and deleted from Firestore!');
      setTimeout(() => setSuccess(null), 4000);
    } catch (err) {
      setError('An error occurred while flashing job requisitions.');
      handleFirestoreError(err, OperationType.DELETE, 'jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteJob = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this job requisition? It will be removed immediately from the board.')) {
      return;
    }
    setDeletingId(id);
    try {
      await deleteDoc(doc(db, 'jobs', id));
      setJobs((prev) => prev.filter(j => j.id !== id));
      setSuccess('Job requisition deleted successfully.');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'jobs');
    } finally {
      setDeletingId(null);
    }
  };

  const filteredJobs = jobs.filter(job => 
    (activeDepartment === 'All' || job.department === activeDepartment) &&
    (job.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
     job.location.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="flex-1 flex flex-col font-sans">
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900 flex items-center gap-3">
            <Briefcase className="w-8 h-8 text-indigo-600" />
            Job Requisitions
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Create, manage, and publish real-time team requisitions connected directly to Cloud Firestore.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {jobs.length > 0 && (
            <button
              onClick={handleWipeAllJobs}
              className="px-5 py-3 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl font-bold text-sm active:scale-95 transition-all flex items-center gap-2"
              title="Flash all dummy/mock data permanently from the database"
            >
              <Trash2 className="w-4 h-4" /> Flash All Data
            </button>
          )}
          <button
            onClick={() => {
              setIsEditMode(false);
              setEditingJobId(null);
              setFormTitle('');
              setFormLocation('');
              setFormSalary('');
              setFormDesc('');
              setFormResponsibilities('');
              setFormRequirements('');
              setError(null);
              setIsModalOpen(true);
            }}
            className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm shadow-md shadow-indigo-600/10 hover:shadow-indigo-600/20 active:scale-95 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Post a Requisition
          </button>
        </div>
      </div>

      {/* FEEDBACK STATUS */}
      <AnimatePresence>
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl flex items-center gap-2.5 mb-6 text-sm font-semibold shadow-sm"
          >
            <CheckCircle className="w-5 h-5 text-emerald-500" />
            {success}
          </motion.div>
        )}
      </AnimatePresence>

      {/* SEARCH AND FILTERS */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm mb-8 space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 flex items-center gap-3 px-4 py-2.5 bg-slate-50 border border-slate-200/80 rounded-xl focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 focus-within:bg-white transition-all">
            <Search className="w-5 h-5 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search requisitions by title or location..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent border-none focus:outline-none text-slate-950 font-medium placeholder:font-normal placeholder:text-slate-400"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 bg-slate-50 p-2 rounded-xl mt-4">
          {departments.map((dept) => (
            <button
              key={dept}
              onClick={() => setActiveDepartment(dept)}
              className={cn(
                "relative px-4 py-1.5 rounded-lg text-xs font-bold transition-colors z-10",
                activeDepartment === dept 
                  ? "text-indigo-700" 
                  : "text-slate-600 hover:text-slate-800"
              )}
            >
              {activeDepartment === dept && (
                <motion.div
                  layoutId="jobsTab"
                  className="absolute inset-0 bg-white rounded-lg shadow-sm border border-slate-200/60 -z-10"
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}
              {dept}
            </button>
          ))}
        </div>
      </div>

      {/* LISTINGS CONTAINER */}
      <div className="flex-1">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white border border-slate-200 border-dashed rounded-3xl">
            <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4" />
            <p className="text-slate-500 font-medium text-sm">Loading job board requisitions...</p>
          </div>
        ) : filteredJobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-20 px-4 bg-white border border-slate-200 border-dashed rounded-3xl">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center mb-4">
              <Briefcase className="w-6 h-6 text-indigo-500" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">No Requisitions Found</h3>
            <p className="text-slate-500 text-sm max-w-sm mt-1">
              There are no job requisitions currently listed. Create one to list it live on the candidate careers page.
            </p>
            <button
              onClick={() => {
                setIsEditMode(false);
                setEditingJobId(null);
                setFormTitle('');
                setFormLocation('');
                setFormSalary('');
                setFormDesc('');
                setFormResponsibilities('');
                setFormRequirements('');
                setError(null);
                setIsModalOpen(true);
              }}
              className="mt-6 px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-100 rounded-xl text-xs font-bold transition-all"
            >
              Post First Requisition
            </button>
          </div>
        ) : (
          <motion.div layout className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <AnimatePresence mode="popLayout">
            {filteredJobs.map((job) => (
              <motion.div 
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                key={job.id}
                className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-slate-100 border border-slate-200 rounded text-slate-600">
                      {job.department}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleEditClick(job)}
                        className="p-2 text-slate-400 hover:text-indigo-600 bg-slate-50 hover:bg-indigo-50 rounded-xl border border-transparent hover:border-indigo-100 transition-all"
                        title="Edit Requisition & JD Skills"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteJob(job.id)}
                        disabled={deletingId === job.id}
                        className="p-2 text-slate-400 hover:text-rose-500 bg-slate-50 hover:bg-rose-50 rounded-xl border border-transparent hover:border-rose-100 transition-all"
                        title="Delete Requisition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <h3 className="font-bold text-lg text-slate-900 group-hover:text-indigo-600 transition-colors mb-2">
                    {job.title}
                  </h3>
                  <p className="text-slate-500 text-sm line-clamp-2 font-medium mb-4">
                    {job.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-500">
                  <div className="flex flex-wrap gap-x-4 gap-y-2">
                    <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {job.location}</span>
                    <span className="flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5" /> {job.salary}</span>
                  </div>
                  <span className="text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded">
                    {job.type}
                  </span>
                </div>
              </motion.div>
            ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* CREATE REQUISITION MODAL */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className="bg-white rounded-3xl w-full max-w-lg overflow-hidden border border-slate-200 shadow-2xl relative"
            >
              <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                <div>
                  <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2">
                    {isEditMode ? <Edit3 className="w-5 h-5 text-indigo-600" /> : <Plus className="w-5 h-5 text-indigo-600" />}
                    {isEditMode ? 'Edit Requisition & JD Skills' : 'Post New Requisition'}
                  </h3>
                  <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mt-1">Cloud Firestore Workspace</p>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {error && (
                <div className="px-6 pt-4">
                  <div className="p-3 bg-rose-50 border border-rose-100 text-rose-800 rounded-xl text-xs font-semibold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-500" />
                    {error}
                  </div>
                </div>
              )}

              <form onSubmit={handleCreateJob} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Job Title <span className="text-rose-500">*</span></label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g. Senior Machine Learning Engineer"
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm font-medium text-slate-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Department</label>
                    <select
                      value={formDept}
                      onChange={(e) => setFormDept(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm font-medium text-slate-900"
                    >
                      {departments.slice(1).map((dept) => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Type</label>
                    <select
                      value={formType}
                      onChange={(e) => setFormType(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm font-medium text-slate-900"
                    >
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Internship">Internship</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Location <span className="text-rose-500">*</span></label>
                    <select
                      required
                      value={formLocation}
                      onChange={(e) => setFormLocation(e.target.value)}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm font-medium text-slate-900"
                    >
                      <option value="">Select a City of India</option>
                      {formLocation && !INDIA_CITIES.includes(formLocation) && (
                        <option value={formLocation}>{formLocation}</option>
                      )}
                      {INDIA_CITIES.map((city) => (
                        <option key={city} value={city}>{city}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700">Salary Range <span className="text-rose-500">*</span></label>
                    <input
                      type="text"
                      required
                      value={formSalary}
                      onChange={(e) => setFormSalary(e.target.value)}
                      placeholder="e.g. $140k - $170k"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm font-medium text-slate-900"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700">Description <span className="text-rose-500">*</span></label>
                  <textarea
                    required
                    rows={4}
                    value={formDesc}
                    onChange={(e) => setFormDesc(e.target.value)}
                    placeholder="Provide a brief overview of the job role and department expectations..."
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm font-medium resize-none text-slate-900"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex justify-between">
                    <span>Core Responsibilities</span>
                    <span className="text-[10px] text-slate-400 font-normal">One item per line (Optional)</span>
                  </label>
                  <textarea
                    rows={3}
                    value={formResponsibilities}
                    onChange={(e) => setFormResponsibilities(e.target.value)}
                    placeholder="e.g. Design and deploy production-grade LLM workflows.&#13;Architect semantic search and vector database integrations."
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm font-medium resize-none text-slate-900"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex justify-between">
                    <span>Key Requirements</span>
                    <span className="text-[10px] text-slate-400 font-normal">One item per line (Optional)</span>
                  </label>
                  <textarea
                    rows={3}
                    value={formRequirements}
                    onChange={(e) => setFormRequirements(e.target.value)}
                    placeholder="e.g. 5+ years of software engineering experience.&#13;Strong familiarity with TypeScript or Python."
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-sm font-medium resize-none text-slate-900"
                  />
                </div>

                <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-bold transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={posting}
                    className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold transition-all disabled:opacity-55 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-indigo-600/15"
                  >
                    {posting ? (isEditMode ? 'Saving Changes...' : 'Publishing...') : (isEditMode ? 'Save Changes' : 'Publish Job')}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
