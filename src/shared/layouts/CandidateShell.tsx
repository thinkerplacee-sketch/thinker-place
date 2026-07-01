import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Header } from "../../components/layout/Header"; // A unified header could be used, or a candidate specific one

interface CandidateShellProps {
  children: React.ReactNode;
}

export function CandidateShell({ children }: CandidateShellProps) {
  return (
    <div className="min-h-screen flex flex-col text-slate-800 bg-transparent selection:bg-primary-100 selection:text-primary-900">
      {/* Candidate-specific top bar can go here in the future - using a simple layout for foundation */}
      <header className="h-20 px-6 md:px-12 flex items-center justify-between sticky top-0 z-50 bg-white/50 backdrop-blur-xl border-b border-white/60 w-full transition-all duration-300">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-primary-500 to-accent-cyan flex flex-col items-center justify-center text-white shadow-lg shadow-primary-500/20">
             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
          </div>
          <span className="font-display font-semibold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700">
            HireSyncr
          </span>
        </div>
      </header>

      <main className="flex-1 flex flex-col w-full relative">
        <AnimatePresence mode="wait">
          <motion.div
            initial={{ opacity: 0, filter: "blur(10px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, filter: "blur(10px)" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="w-full flex-1 flex flex-col"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
