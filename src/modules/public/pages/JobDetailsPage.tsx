import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapPin, Briefcase, Building2, ChevronLeft, ArrowRight, BrainCircuit, Sparkles, Target, CheckCircle2, AlertCircle, Share2 } from 'lucide-react';
import { api, Job } from '../../../lib/db';
import { useAuth } from '../../../hooks/useAuth';

export function JobDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const foundJob = api.getJobs().find(j => j.id === id);
    setJob(foundJob || null);
    setLoading(false);
  }, [id]);

  const handleApplyClick = () => {
    if (!job) return;
    if (!user) {
      sessionStorage.setItem('intendedAction', 'apply');
      sessionStorage.setItem('jobId', job.id);
      sessionStorage.setItem('jobTitle', job.title);
      sessionStorage.setItem('returnPath', `/candidate/apply/${job.id}`);
      navigate('/login');
    } else {
      navigate(`/candidate/apply/${job.id}`);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 min-h-screen flex items-center justify-center bg-transparent">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-white/60 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200 dark:border-slate-800 shadow-xl flex items-center justify-center mx-auto shadow-indigo-500/10 animate-pulse">
            <div className="w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-slate-500 font-bold text-sm">Reviewing requisition specifications...</p>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="flex-1 min-h-screen flex items-center justify-center bg-transparent">
        <div className="text-center max-w-md p-8 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl shadow-slate-200/50 dark:shadow-none">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Requisition Not Found</h2>
          <p className="text-slate-500 font-medium mb-6">The specified job post could not be retrieved. It may have been filled, deleted, or the database ID is incorrect.</p>
          <Link to="/careers" className="px-6 py-3 bg-slate-900 text-white font-bold rounded-xl transition-colors hover:bg-slate-800">
            Return to Board
          </Link>
        </div>
      </div>
    );
  }

  const skills = job.skills || [];

  return (
    <div className="flex flex-col w-full min-h-screen bg-transparent relative pb-32">
      
      {/* HEADER SECTION */}
      <div className="bg-transparent border-b border-transparent pt-32 pb-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/10 via-white/5 to-cyan-50/10 pointer-events-none" />
        
        <div className="max-w-[1000px] mx-auto px-6 relative z-10">
          <Link to="/careers" className="inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-indigo-600 transition-colors mb-8">
            <ChevronLeft className="w-4 h-4" /> Back to Careers
          </Link>

          <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3 mb-6">
                <div className="px-3 py-1.5 rounded-md bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold uppercase tracking-wider">
                  {job.department}
                </div>
              </div>
              
              <h1 className="text-4xl md:text-5xl font-display font-extrabold text-slate-900 tracking-tight leading-tight mb-6">
                {job.title}
              </h1>

              <div className="flex flex-wrap items-center gap-6 text-slate-600 font-medium">
                <span className="flex items-center gap-2"><MapPin className="w-5 h-5 text-slate-400" /> {job.location}</span>
                {job.employmentType && (
                  <span className="flex items-center gap-2"><Briefcase className="w-5 h-5 text-slate-400" /> {job.employmentType}</span>
                )}
                {job.workMode && (
                  <span className="flex items-center gap-2"><Building2 className="w-5 h-5 text-slate-400" /> {job.workMode}</span>
                )}
                {job.salaryRange && (
                  <span className="flex items-center gap-2"><Sparkles className="w-5 h-5 text-slate-400" /> {job.salaryRange}</span>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-3 min-w-[200px] shrink-0">
              {job.status !== 'Published' ? (
                <div className="w-full px-8 py-4 bg-slate-100 text-slate-500 rounded-2xl font-bold border border-slate-200 text-center text-lg">
                  This position is currently not accepting applications.
                </div>
              ) : (
                <button onClick={handleApplyClick} className="w-full px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold shadow-xl shadow-indigo-600/20 hover:bg-indigo-700 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-3 text-lg">
                  Apply for this Position <ArrowRight className="w-5 h-5" />
                </button>
              )}
              <button className="w-full px-8 py-4 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md text-slate-700 rounded-2xl font-bold shadow-sm border border-slate-200 hover:bg-slate-50 transition-colors flex items-center justify-center gap-3">
                <Share2 className="w-5 h-5" /> Share Role
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* CONTENT GRID */}
      <div className="max-w-[1000px] mx-auto px-6 mt-16 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          <div className="lg:col-span-2 space-y-16">
            
            <section className="prose prose-slate max-w-none">
              <h2 className="text-2xl font-display font-bold text-slate-900 mb-6 border-b border-slate-200 pb-4">Role Overview</h2>
              <p className="text-slate-600 text-lg leading-relaxed whitespace-pre-wrap">{job.description || job.jobSummary}</p>
              
              {job.keyResponsibilities && (
                <>
                  <h3 className="text-xl font-bold text-slate-900 mt-8 mb-4">Key Responsibilities</h3>
                  <div className="text-slate-600 text-lg leading-relaxed whitespace-pre-wrap">
                    {Array.isArray(job.keyResponsibilities) 
                      ? job.keyResponsibilities.map((resp, i) => <p key={i} className="mb-2">• {resp}</p>)
                      : <p>{job.keyResponsibilities}</p>
                    }
                  </div>
                </>
              )}
            </section>

            {skills.length > 0 && (
              <section>
                <h2 className="text-2xl font-display font-bold text-slate-900 mb-6 border-b border-slate-200 pb-4">Required Skills</h2>
                <div className="grid grid-cols-2 gap-4">
                  {skills.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-4 p-4 rounded-2xl bg-white/60 dark:bg-slate-900/60 backdrop-blur-md border border-slate-200/60 shadow-sm hover:border-indigo-200 transition-colors">
                      <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0 mt-0.5">
                        <Target className="w-4 h-4" />
                      </div>
                      <span className="text-slate-700 font-medium leading-relaxed">{item}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>


          <div className="space-y-8">
            <div className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-md p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none sticky top-24">
              <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-500" />
                Why Join Us
              </h3>
              
              <ul className="space-y-6">
                 {[
                   { title: 'Global Impact', desc: 'Build tools that shape the future of tech hiring worldwide.' },
                   { title: 'Continuous Growth', desc: 'Generous learning budgets and dedicated innovation time.' },
                   { title: 'Flexible Environment', desc: 'Remote-first culture with core collaboration hours.' },
                   { title: 'Competitive Rewards', desc: 'Top-tier compensation, equity, and comprehensive health.' },
                 ].map((perk, idx) => (
                   <li key={idx} className="relative flex items-start gap-4">
                     <div className="mt-1 flex-shrink-0 w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center">
                       <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                     </div>
                     <div>
                       <h4 className="font-bold text-slate-900 text-sm leading-tight mb-1">{perk.title}</h4>
                       <p className="text-xs text-slate-500 font-medium leading-relaxed">{perk.desc}</p>
                     </div>
                   </li>
                 ))}
              </ul>
            </div>
          </div>

        </div>
      </div>
      
      {/* STICKY BOTTOM APPLY BAR */}
      <motion.div 
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ delay: 0.5, type: 'spring', stiffness: 200, damping: 20 }}
        className="fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-xl border-t border-slate-200/60 p-4 md:p-6 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]"
      >
        <div className="max-w-[1000px] mx-auto px-2 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="hidden md:block">
            <h3 className="font-bold text-slate-900">{job.title}</h3>
            <p className="text-sm font-medium text-slate-500">{job.location}{job.salaryRange ? ` · ${job.salaryRange}` : ''}</p>
          </div>
          {job.status !== 'Published' ? (
             <div className="w-full md:w-auto px-10 py-4 bg-slate-100 text-slate-500 rounded-2xl font-bold text-center">
               Not accepting applications
             </div>
          ) : (
            <button onClick={handleApplyClick} className="w-full md:w-auto px-10 py-4 bg-slate-900 text-white rounded-2xl font-bold shadow-lg hover:bg-slate-800 transition-colors flex items-center justify-center gap-3">
               Apply for this Position <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </motion.div>

    </div>
  );
}
