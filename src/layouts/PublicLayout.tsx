import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Briefcase, ArrowRight, Menu, X, Sparkles, Target } from 'lucide-react';
import { cn } from '../lib/utils';

export function PublicLayout() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col font-sans selection:bg-indigo-100 selection:text-indigo-900 relative">
      <div className="fixed inset-0 pointer-events-none z-0 dark:bg-[#030712] bg-[#f8fafc] transition-colors duration-700">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/80 via-white to-violet-50/80 dark:opacity-0 transition-opacity duration-700" />
          <div className="absolute inset-0 opacity-100 dark:opacity-0 pointer-events-none bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
          <div className="absolute inset-0 bg-gradient-to-br from-[#030712] via-[#0f172a] to-[#1e1b4b] opacity-0 dark:opacity-100 transition-opacity duration-700" />
          <div className="absolute inset-0 opacity-0 dark:opacity-100 pointer-events-none bg-[linear-gradient(to_right,#0ef_1px,transparent_1px),linear-gradient(to_bottom,#0ef_1px,transparent_1px)] bg-[size:32px_32px] opacity-[0.03]" />
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-200/40 dark:bg-indigo-600/10 blur-[140px] mix-blend-multiply dark:mix-blend-screen transition-colors duration-700 animate-[pulse_12s_ease-in-out_infinite]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-violet-200/40 dark:bg-cyan-600/10 blur-[120px] mix-blend-multiply dark:mix-blend-screen transition-colors duration-700 animate-[pulse_15s_ease-in-out_infinite_2s]" />
      </div>
      <header 
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          isScrolled 
            ? "h-16 bg-white/80 backdrop-blur-xl border-b border-slate-200/60 shadow-sm" 
            : "h-20 bg-transparent"
        )}
      >
        <div className="max-w-[1400px] mx-auto px-6 md:px-8 h-full flex items-center justify-between relative">
          <Link to="/" className="flex items-center gap-3 group z-10">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 relative overflow-hidden">
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              <Target className="w-5 h-5 relative z-10" />
            </div>
            <span className="font-display font-bold text-xl text-slate-900 tracking-tight">ThinkerPlace ARMS</span>
          </Link>
          
          <nav className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 hidden md:flex items-center gap-8">
            <Link to="/" className="text-sm font-bold text-slate-600 hover:text-indigo-600 transition-colors">Home</Link>
          </nav>

          <div className="hidden md:flex items-center gap-4 z-10">
            <Link to="/login" className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:text-slate-900 transition-colors">Sign In</Link>
          </div>

          <button 
            className="md:hidden w-10 h-10 flex items-center justify-center text-slate-600"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 bg-white/95 backdrop-blur-3xl pt-24 px-6 pb-6 flex flex-col md:hidden"
          >
            <nav className="flex flex-col gap-6 text-2xl font-display font-bold mb-8">
              <Link to="/">Home</Link>
            </nav>
            <div className="mt-auto flex flex-col gap-4">
              <Link to="/login" className="w-full py-4 text-center rounded-2xl bg-slate-100 text-slate-900 font-bold">Sign In</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1 flex flex-col pt-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, filter: 'blur(10px)' }}
            animate={{ opacity: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, filter: 'blur(10px)' }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex-1 flex flex-col w-full"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="py-16 bg-white border-t border-slate-200/60 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-gradient-to-b from-indigo-50/50 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-[1400px] mx-auto px-6 md:px-8 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12 mb-12 border-b border-slate-100 pb-12">
            <div className="lg:col-span-2">
               <div className="flex items-center gap-3 mb-6">
                 <div className="w-8 h-8 rounded-lg bg-slate-900 flex items-center justify-center text-white">
                   <Target className="w-4 h-4" />
                 </div>
                 <span className="font-display font-bold text-lg text-slate-900 tracking-tight">ThinkerPlace ARMS</span>
               </div>
               <p className="text-sm font-bold tracking-widest text-[#132135] uppercase mb-3">THINK • CREATE • IMPLEMENT</p>
               <p className="text-[#0b0b0b] font-medium max-w-sm" style={{ fontFamily: 'Georgia' }}>
                 Building the future through STEM innovation, robotics, automation, and future-ready ecosystems.
               </p>
            </div>
            <div>
               <h4 className="font-bold text-slate-900 mb-6">Innovation Ecosystem</h4>
               <ul className="space-y-4">
                 <li><a href="#" className="text-sm text-[#62748e] hover:text-indigo-600 transition-colors">STEM Innovation</a></li>
                 <li><a href="#" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">Automation</a></li>
                 <li><a href="#" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">Future Learning Systems</a></li>
                 <li><a href="#" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">Research & Innovation</a></li>
                 <li><Link to="/careers" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">Careers</Link></li>
               </ul>
            </div>
             <div>
               <h4 className="font-bold text-slate-900 mb-6">ARMS Portal</h4>
               <ul className="space-y-4">
                 <li><Link to="/login" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">Sign In</Link></li>
                 <li><Link to="/register" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">Candidate Registration</Link></li>
                 <li><Link to="/careers" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">Job Openings</Link></li>
                 <li><Link to="/faq" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">FAQ</Link></li>
               </ul>
            </div>
             <div>
               <h4 className="font-bold text-slate-900 mb-6">Thinker Place</h4>
               <ul className="space-y-4">
                 <li><a href="https://thinkerplace.co/pages/about-us" target="_blank" rel="noopener noreferrer" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">About Thinker Place</a></li>
                 <li><Link to="/contact" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">Contact Us</Link></li>
                 <li><a href="https://thinkerplace.co" target="_blank" rel="noopener noreferrer" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">Official Website</a></li>
               </ul>
            </div>
          </div>
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs font-medium text-slate-400">&copy; {new Date().getFullYear()} ThinkerPlace ARMS. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <Link to="/privacy-consent" className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors">Privacy & Consent</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
