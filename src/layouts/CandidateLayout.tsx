import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutDashboard, FileText, Users, Bell, LogOut, Settings, User, BrainCircuit, Calendar, ShieldCheck, Mail, CheckCircle, Briefcase } from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../hooks/useAuth';
import { NotificationsPanel } from '../components/NotificationsPanel';

export function CandidateLayout() {
  const { profile, user, signOut } = useAuth();
  
  const userName = profile?.name || user?.displayName || 'Jane Smith';
  const userEmail = profile?.email || user?.email || 'jane.smith@example.com';
  const userInitials = userName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const navItems = [
    { to: "/candidate/dashboard", icon: LayoutDashboard, label: "Candidate Home" },
    { to: "/candidate/applications", icon: FileText, label: "Application Status" },
    { to: "/candidate/profile", icon: User, label: "Profile & Resume" },
    { to: "/candidate/assessments", icon: BrainCircuit, label: "Assessment" },
    { to: "/candidate/interviews", icon: Calendar, label: "Interview" },
    { to: "/candidate/verification", icon: ShieldCheck, label: "Verification" },
    { to: "/candidate/offer", icon: Briefcase, label: "Offer" },
    { to: "/candidate/pre-joining", icon: CheckCircle, label: "Pre-Joining" },
    { to: "/candidate/messages", icon: Mail, label: "Messages" },
    { to: "/candidate/settings", icon: Settings, label: "Settings" },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans">
      {/* Sidebar */}
      <aside className="w-64 border-r border-slate-200/60 bg-white shadow-[4px_0_24px_rgba(0,0,0,0.02)] flex flex-col z-20 h-screen sticky top-0 shrink-0">
        <div className="h-20 flex items-center px-6 border-b border-cyan-50 justify-between shrink-0">
           <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-500 to-cyan-600 flex items-center justify-center text-white shadow-sm shadow-cyan-500/20">
                <Users className="w-4 h-4" />
             </div>
             <div className="leading-tight">
               <span className="block font-display font-bold text-sm text-slate-900">ThinkerPlace</span>
               <span className="block text-[10px] font-bold text-cyan-600 uppercase tracking-widest">ARMS Portal</span>
             </div>
           </div>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all relative group",
                isActive ? "text-cyan-700 bg-cyan-50/80" : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
              )}
            >
              {({ isActive }) => (
                <>
                  <item.icon className={cn("w-4 h-4 shrink-0", isActive ? "text-cyan-600" : "text-slate-400 group-hover:text-slate-600")} />
                  <span className="truncate">{item.label}</span>
                  {isActive && (
                    <motion.div 
                      layoutId="candidate-indicator"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-cyan-500 rounded-r-full"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100 shrink-0">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 mb-2">
            <div className="w-8 h-8 rounded-full bg-cyan-100 text-cyan-600 flex items-center justify-center font-bold text-xs uppercase shrink-0">
              {userInitials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">{userName}</p>
              <p className="text-[10px] text-slate-500 truncate">{userEmail}</p>
            </div>
          </div>
          <button 
            onClick={() => signOut()}
            className="w-full flex items-center gap-2 justify-center px-4 py-2 text-xs font-bold text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative min-w-0 bg-slate-50 flex flex-col min-h-screen">
        <header className="h-20 bg-white/80 backdrop-blur-xl border-b border-slate-200/60 flex items-center justify-between px-8 z-40 sticky top-0 shrink-0">
           <h1 className="text-xl font-display font-bold text-slate-800">Candidate Workspace</h1>
           <div className="flex items-center gap-4">
              <NotificationsPanel role="candidate" />
           </div>
        </header>
        
        <div className="min-h-[calc(100vh-5rem)] flex flex-col w-full">
          <AnimatePresence mode="wait">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="flex-1 flex flex-col w-full relative"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
