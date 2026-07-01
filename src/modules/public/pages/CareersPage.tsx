import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Link } from "react-router-dom";
import {
  Search,
  MapPin,
  Briefcase,
  ChevronRight,
  BrainCircuit,
  Sparkles,
  SlidersHorizontal,
  Building2,
  ListPlus,
} from "lucide-react";
import { cn } from "../../../lib/utils";
import { api, Job } from "../../../lib/db";
import { INDIA_CITIES } from "../../../lib/indiaCities";

export function CareersPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  // minor HMR trigger
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeDepartment, setActiveDepartment] = useState("All");
  const [selectedLocation, setSelectedLocation] = useState("All Locations");

  const departments = [
    "All",
    "Engineering",
    "R&D",
    "Product",
    "Design",
    "Operations",
  ];

  useEffect(() => {
    // Load published jobs from local db implementation
    const allJobs = api.getJobs();
    const publishedJobs = allJobs.filter(j => j.status === 'Published' && (!j.applicationVisibility || j.applicationVisibility === 'Public Careers Page'));
    setJobs(publishedJobs);
    setLoading(false);
  }, []);

  // Multi-dimensional filter with deep matching across description, requirements, responsibilities and location
  const filteredJobs = jobs.filter((job) => {
    // 1. Department match
    const matchesDept = activeDepartment === "All" || job.department === activeDepartment;
    
    // 2. Location match with resilient substring checking for Indian cities
    const matchesLoc = selectedLocation === "All Locations" || (() => {
      if (!job.location) return false;
      const targetL = selectedLocation.toLowerCase();
      const jobL = job.location.toLowerCase();
      // Handle matches like "Bengaluru" with "Bengaluru, India" or vice-versa
      return jobL.includes(targetL) || targetL.includes(jobL);
    })();
    
    // 3. Multidimensional keyword match (highly relevant)
    const matchesQuery = !searchQuery.trim() || (() => {
      const q = searchQuery.toLowerCase();
      const titleMatch = job.title?.toLowerCase().includes(q);
      const deptMatch = job.department?.toLowerCase().includes(q);
      const locMatch = job.location?.toLowerCase().includes(q);
      const descMatch = job.description?.toLowerCase().includes(q);
      const typeMatch = job.employmentType?.toLowerCase().includes(q);
      
      const reqsMatch = job.skills?.some(r => r.toLowerCase().includes(q)) ?? false;
      
      return titleMatch || deptMatch || locMatch || descMatch || typeMatch || reqsMatch;
    })();

    return matchesDept && matchesLoc && matchesQuery;
  });

  return (
    <div className="flex flex-col w-full min-h-screen bg-transparent">
      {/* HERO SECTION */}
      <section className="relative pt-32 pb-24 overflow-hidden border-b border-slate-200/20 dark:border-slate-800/50 bg-transparent">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-50/10 to-transparent pointer-events-none" />

        <div className="max-w-[1400px] mx-auto px-6 md:px-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider mb-6">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> Join the team
            </div>
            <h1 className="text-5xl md:text-7xl font-display font-extrabold text-slate-900 tracking-tight leading-tight mb-6">
              Build the future of <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-cyan-500">
                recruitment.
              </span>
            </h1>
            <p className="text-xl text-slate-500 font-medium">
              Join an elite team of builders, researchers, and operators
              creating the world's most advanced automation hiring platform.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mt-12 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md p-4 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-lg shadow-slate-200/50 dark:shadow-none max-w-4xl flex flex-col md:flex-row gap-4 focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all"
          >
            <div className="flex-1 flex items-center gap-3 px-4 py-2 border-b md:border-b-0 md:border-r border-slate-100">
              <Search className="w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search by job title, department, skills or keywords..."
                className="w-full bg-transparent border-none focus:outline-none text-slate-900 font-semibold placeholder:font-normal placeholder:text-slate-400 text-sm"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            
            <div className="flex items-center gap-3 px-4 py-2 border-b md:border-b-0 md:border-r border-slate-100 min-w-[200px]">
              <MapPin className="w-5 h-5 text-indigo-500 shrink-0" />
              <div className="flex-1 flex flex-col items-start">
                <span className="text-[9px] font-bold text-slate-450 uppercase tracking-widest leading-none mb-0.5">Location</span>
                <select
                  className="w-full bg-transparent border-none focus:outline-none text-slate-800 font-bold p-0 text-sm cursor-pointer outline-none focus:ring-0 active:ring-0"
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                >
                  <option value="All Locations">All Locations</option>
                  {INDIA_CITIES.map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button 
              onClick={() => {
                // Focus and force filter triggers
                setSelectedLocation("All Locations");
                setSearchQuery("");
                setActiveDepartment("All");
              }}
              title="Reset all filters"
              className="px-6 py-4 bg-slate-100 text-slate-700 hover:bg-slate-250 text-xs font-bold rounded-2xl transition-colors w-full md:w-auto hover:text-slate-900"
            >
              Reset Filters
            </button>
          </motion.div>
        </div>
      </section>

      <section className="py-20 flex-1 relative z-20">
        <div className="max-w-[1400px] mx-auto px-6 md:px-8">
          <div className="flex flex-col lg:flex-row gap-12">
            {/* SIDEBAR FILTERS */}
            <div className="w-full lg:w-64 flex-shrink-0">
              <div className="sticky top-32">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-slate-900 flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4" /> Filters
                  </h3>
                </div>

                <div className="space-y-6">
                  <div>
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                      Departments
                    </h4>
                    <div className="flex flex-col gap-2">
                      {departments.map((dept) => (
                        <button
                          key={dept}
                          onClick={() => setActiveDepartment(dept)}
                          className={cn(
                            "flex items-center justify-between px-3 py-2 rounded-xl text-sm font-bold transition-colors text-left",
                            activeDepartment === dept
                              ? "bg-indigo-50 text-indigo-700"
                              : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                          )}
                        >
                          {dept}
                          {activeDepartment === dept && (
                            <CheckCircle className="w-4 h-4" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* JOB LISTINGS */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 cursor-default">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                    <ListPlus className="w-6 h-6 text-indigo-600" />
                    Open Positions
                  </h2>
                  <p className="text-slate-500 text-sm mt-1">
                    Explore current opportunities and apply for the role that matches your skills.
                  </p>
                </div>
                <div className="flex items-center gap-3 self-end sm:self-auto">
                  <span className="text-sm font-bold tracking-wide text-indigo-600 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-100">
                    {filteredJobs.length} roles found
                  </span>
                </div>
              </div>

              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((placeholderIdx) => (
                    <div
                      key={placeholderIdx}
                      className="bg-white p-6 rounded-3xl border border-slate-200/60 shadow-sm animate-pulse space-y-4"
                    >
                      <div className="flex gap-3">
                        <div className="w-16 h-5 rounded bg-slate-200" />
                        <div className="w-24 h-5 rounded bg-slate-100" />
                      </div>
                      <div className="h-6 w-1/2 rounded bg-slate-200" />
                      <div className="flex gap-4">
                        <div className="h-4 w-28 rounded bg-slate-100" />
                        <div className="h-4 w-24 rounded bg-slate-100" />
                        <div className="h-4 w-20 rounded bg-slate-100" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  <AnimatePresence mode="popLayout">
                    {filteredJobs.map((job) => (
                      <motion.div
                        key={job.id}
                        layout
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.3 }}
                      >
                        <Link
                          to={`/job/${job.id}`}
                          className="group block bg-white/60 dark:bg-slate-900/60 backdrop-blur-md p-6 rounded-3xl border border-slate-200/60 shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 hover:-translate-y-1 hover:border-indigo-200 transition-all relative overflow-hidden"
                        >
                          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-indigo-50 to-transparent rounded-bl-full opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                          <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between relative z-10">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-3 mb-2">
                                <div className="px-2.5 py-1 rounded-md bg-indigo-50 border border-indigo-100 text-indigo-700 text-[10px] font-bold uppercase tracking-wider">
                                  {job.department}
                                </div>
                              </div>
                              <h3 className="text-xl font-bold text-slate-900 mb-2 truncate group-hover:text-indigo-600 transition-colors">
                                {job.title}
                              </h3>
                              <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-slate-500">
                                <span className="flex items-center gap-1.5">
                                  <MapPin className="w-4 h-4" /> {job.location}
                                </span>
                                {job.employmentType && (
                                  <span className="flex items-center gap-1.5">
                                    <Briefcase className="w-4 h-4" /> {job.employmentType}
                                  </span>
                                )}
                                <span className="flex items-center gap-1.5">
                                  <Building2 className="w-4 h-4" /> {job.workMode} {job.experienceRequired ? `• ${job.experienceRequired}` : ''}
                                </span>
                              </div>
                            </div>

                            <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors flex-shrink-0">
                              <ChevronRight className="w-5 h-5" />
                            </div>
                          </div>
                        </Link>
                      </motion.div>
                    ))}
                    {filteredJobs.length === 0 && (
                      <div className="py-20 text-center bg-white/60 dark:bg-slate-900/60 backdrop-blur-md rounded-3xl border border-slate-200 border-dashed">
                        <Search className="w-10 h-10 text-slate-300 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-slate-900 mb-2">
                          {jobs.length === 0 ? "No open positions available" : "No exact matches found."}
                        </h3>
                        <p className="text-slate-500 font-medium max-w-md mx-auto">
                          {jobs.length === 0 ? "Please check back later for new opportunities." : "We couldn't find any roles matching your current search criteria. Try adjusting your filters."}
                        </p>
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function CheckCircle({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}
