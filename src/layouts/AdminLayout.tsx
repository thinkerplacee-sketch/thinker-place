import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Users, 
  Briefcase, 
  FileText,
  UserPlus,
  BarChart3, 
  Bell, 
  LogOut,
  Target,
  ClipboardList,
  Search,
  CheckSquare,
  Code2,
  Video,
  Calendar,
  ShieldCheck,
  DollarSign,
  Gift,
  Mail,
  History,
  Settings,
  Bot,
  UserRound
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useAuth } from '../hooks/useAuth';

import { NotificationsPanel } from '../components/NotificationsPanel';

export function AdminLayout() {
  const { signOut } = useAuth();
  
  const navItems = [
    { to: "/admin/overview", icon: LayoutDashboard, label: "Admin Overview" },
    
    { to: "/admin/jobs", icon: Briefcase, label: "Jobs" },
    { to: "/admin/candidates", icon: Users, label: "Candidates" },
    { to: "/admin/pipeline", icon: Target, label: "Hiring Pipeline" },
    { to: "/admin/screening", icon: Search, label: "Screening" },
    { to: "/admin/assessments", icon: Code2, label: "Assessments" },
    { to: "/admin/interviews", icon: Video, label: "Interviews" },
    { to: "/admin/calendar", icon: Calendar, label: "Calendar" },
    { to: "/admin/decisions", icon: ShieldCheck, label: "Final Decisions" },
    { to: "/admin/verification", icon: ShieldCheck, label: "Verification" },
    { to: "/admin/compensation", icon: DollarSign, label: "Compensation" },
    { to: "/admin/offers", icon: Gift, label: "Offers" },
    { to: "/admin/pre-joining", icon: Briefcase, label: "Pre-Joining" },
    { to: "/admin/talent-pool", icon: UserPlus, label: "Talent Pool" },
    { to: "/admin/communications", icon: Mail, label: "Communications" },
    { to: "/admin/analytics", icon: BarChart3, label: "Analytics" },
    { to: "/admin/audit", icon: History, label: "Audit Logs" },
    { to: "/admin/profile", icon: UserRound, label: "My Profile" },
    { to: "/admin/settings", icon: Settings, label: "Settings" }
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      <aside className="w-64 border-r border-slate-200/60 bg-white shadow-[4px_0_24px_rgba(0,0,0,0.02)] flex flex-col z-50 h-screen sticky top-0 shrink-0">
        <div className="h-20 flex items-center px-6 border-b border-indigo-50 bg-white justify-between shrink-0">
           <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center text-white shadow-sm shadow-indigo-500/20">
                <Briefcase className="w-4 h-4" />
             </div>
             <div className="leading-tight">
               <span className="block font-display font-bold text-sm text-slate-900">ThinkerPlace</span>
               <span className="block text-[10px] font-bold text-indigo-500 uppercase tracking-widest">ARMS Admin</span>
             </div>
           </div>
        </div>

        <nav className="flex-1 py-6 px-4 space-y-0.5 overflow-y-auto hidden-scrollbar">
          <div className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
            Admin Suite <div className="h-px flex-1 bg-slate-100" />
          </div>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => cn(
                "flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold transition-all relative group",
                isActive ? "text-indigo-900 bg-indigo-50/80 border border-indigo-100 shadow-sm" : "text-slate-500 hover:text-slate-900 hover:bg-slate-50 border border-transparent"
              )}
            >
              {({ isActive }) => (
                <>
                  <item.icon className={cn("w-4 h-4 shrink-0", isActive ? "text-indigo-600" : "text-slate-400 group-hover:text-slate-600")} />
                  <span className="truncate">{item.label}</span>
                  {isActive && (
                    <motion.div 
                      layoutId="admin-indicator"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-indigo-500 rounded-r-full"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100 bg-slate-50/50 shrink-0">
          <button 
            onClick={() => signOut()}
            className="w-full flex items-center gap-2 justify-center px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-900 hover:bg-white border border-transparent hover:border-slate-200 shadow-sm rounded-lg transition-all"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 relative min-w-0 bg-slate-50 flex flex-col min-h-screen">
        <header className="h-20 bg-white/80 backdrop-blur-xl border-b border-slate-200/60 flex items-center justify-between px-8 z-40 sticky top-0 shrink-0">
           <h1 className="text-xl font-display font-bold text-slate-800">Admin Control Center</h1>
           <div className="flex flex-center gap-4">
              <NotificationsPanel role="admin" />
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
