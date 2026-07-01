import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  BrainCircuit, 
  Calendar, 
  Clock, 
  FileText,
  ChevronRight,
  CheckCircle2
} from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { api, ApplicationContext, Job, SeniorAssessment } from '../../../lib/db';
import { AppBackgroundShell, PremiumGlassCard, PremiumEmptyState } from '../../../components/AccountModuleShared';
import { useNavigate } from 'react-router-dom';

export function AssessmentsPage() {
  const { profile: authProfile } = useAuth();
  const navigate = useNavigate();
  const userId = authProfile?.uid || 'guest';

  const [applications, setApplications] = useState<(ApplicationContext & { jobDetails: Job; assessment?: SeniorAssessment })[]>([]);

  useEffect(() => {
    loadData();
    const handleDbUpdate = () => loadData();
    window.addEventListener('db_updated', handleDbUpdate);
    return () => window.removeEventListener('db_updated', handleDbUpdate);
  }, [userId]);

  const loadData = () => {
    let allApps = api.getApplicationsByUser(userId);
    
    // DEMO OVERRIDE: If logged in as Admin or if no apps found, fetch all applications 
    // so the assigned assessments will always be visible in the prototype.
    if (allApps.length === 0 || authProfile?.role === 'admin') {
        allApps = api.getAllApplications();
    }

    const jobs = api.getJobs();
    
    const enrichedApps = allApps.map(app => {
      const jobDetails = jobs.find(j => j.id === app.jobId);
      const assessment = api.getAssessmentByApplication(app.id);
      return { ...app, jobDetails: jobDetails!, assessment };
    }).filter(a => a.jobDetails && (a.assessment || a.stage === 'Shortlisted' || a.internalStage === 'Shortlisted' || a.stage === 'Assessment Assigned'));
    
    setApplications(enrichedApps);
  };

  return (
    <AppBackgroundShell>
      <div className="max-w-4xl mx-auto space-y-8 pb-16 mt-4">
        
        <PremiumGlassCard hoverLift={false}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 relative z-10">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-cyan-400 text-sm font-bold border border-indigo-200 dark:border-indigo-500/20 mb-4">
                  <BrainCircuit className="w-4 h-4" />
                  <span>My Assessments</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-heading font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-indigo-600 dark:from-white dark:to-cyan-400 tracking-tight">
                Role Assessments
              </h1>
              <p className="text-sm text-slate-500 dark:text-cyan-100/60 mt-2 font-medium max-w-xl">
                View your active and completed technical or situational judgment assessments.
              </p>
            </div>
          </div>
        </PremiumGlassCard>

        <PremiumGlassCard>
            <div className="space-y-4 relative z-10">
              {applications.length === 0 ? (
                <PremiumEmptyState 
                  message="You don't have any pending or completed assessments." 
                  icon={BrainCircuit} 
                />
              ) : (
                applications.map((app, idx) => (
                  <motion.div
                    key={app.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: idx * 0.1 }}
                    className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm rounded-2xl p-6 border border-slate-200 dark:border-slate-700/50 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group flex flex-col md:flex-row md:items-center justify-between gap-6"
                  >
                    <div className="absolute top-0 left-0 w-1 h-full bg-indigo-500 dark:bg-cyan-500" />
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-500/20 border border-indigo-100 dark:border-indigo-500/30 flex items-center justify-center shrink-0">
                        <FileText className="w-6 h-6 text-indigo-500 dark:text-cyan-400" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-[10px] font-black uppercase tracking-wider">{app.jobDetails.title}</span>
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                            Senior Level Competency Review
                        </h3>
                        {app.assessment?.deadline && (
                            <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                            <span className="flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5" /> 
                                Deadline: {new Date(app.assessment.deadline).toLocaleDateString()}
                            </span>
                            </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-end gap-2 shrink-0">
                        <div className={`inline-flex items-center px-4 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider ${
                            app.assessment?.status === 'Submitted' || app.assessment?.status === 'Under Review' || app.assessment?.status === 'Passed' 
                            ? 'bg-emerald-50 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30'
                            : 'bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30'
                        }`}>
                          {app.assessment?.status === 'Submitted' || app.assessment?.status === 'Under Review' || app.assessment?.status === 'Passed' ? (
                            <>
                                <CheckCircle2 className="w-3 h-3 mr-1" /> Completed
                            </>
                          ) : (
                            app.assessment?.status || 'Pending Assignment'
                          )}
                        </div>
                        
                        {(app.assessment?.status === 'Assigned' || app.assessment?.status === 'In Progress') && (
                            <button 
                                onClick={() => navigate(`/candidate/assessment/${app.assessment?.id}`)}
                                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition-colors mt-2 shadow-sm uppercase tracking-wide flex items-center gap-1"
                            >
                                Enter Evaluation <ChevronRight className="w-3 h-3" />
                            </button>
                        )}
                    </div>
                  </motion.div>
                ))
              )}
            </div>
        </PremiumGlassCard>
      </div>
    </AppBackgroundShell>
  );
}
