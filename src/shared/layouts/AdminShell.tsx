import React from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sidebar } from "../../components/layout/Sidebar";
import { Header } from "../../components/layout/Header";

interface AdminShellProps {
  children: React.ReactNode;
}

export function AdminShell({ children }: AdminShellProps) {
  return (
    <div className="min-h-screen flex text-slate-800 bg-transparent selection:bg-primary-100 selection:text-primary-900">
      <Sidebar />
      <div className="flex-1 ml-64 flex flex-col min-h-screen relative z-10 transition-all duration-300">
        <Header />
        <main className="flex-1 px-8 pb-12 pt-4">
          <AnimatePresence mode="wait">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-7xl mx-auto"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
