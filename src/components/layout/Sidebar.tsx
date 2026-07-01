import { motion } from "motion/react";
import { 
  Briefcase, 
  LayoutDashboard, 
  Users, 
  MessageSquare, 
  Calendar, 
  BarChart2, 
  Settings,
  Sparkles
} from "lucide-react";
import { cn } from "../../lib/utils";

const items = [
  { icon: LayoutDashboard, label: "Overview", active: true },
  { icon: Users, label: "Candidates" },
  { icon: Briefcase, label: "Jobs" },
  { icon: Calendar, label: "Interviews" },
  { icon: MessageSquare, label: "Messages" },
  { icon: BarChart2, label: "Analytics" },
];

export function Sidebar() {
  return (
    <aside className="w-64 h-screen fixed left-0 top-0 border-r border-white/60 bg-white/40 backdrop-blur-xl flex flex-col z-20">
      <div className="h-20 flex items-center px-6 border-b border-white/40">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-heading font-semibold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700">
            HireSync
          </span>
        </div>
      </div>
      
      <nav className="flex-1 py-6 px-4 space-y-1">
        {items.map((item) => (
          <button
            key={item.label}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 relative group",
              item.active 
                ? "text-indigo-600 bg-indigo-50/50" 
                : "text-slate-500 hover:text-slate-800 hover:bg-white/50"
            )}
          >
            {item.active && (
              <motion.div 
                layoutId="active-nav"
                className="absolute inset-0 bg-white rounded-xl border border-indigo-100/50 shadow-sm"
                initial={false}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            )}
            <item.icon className="w-5 h-5 relative z-10" />
            <span className="relative z-10">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-white/40">
        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-500 hover:text-slate-800 hover:bg-white/50 transition-colors">
          <Settings className="w-5 h-5" />
          <span>Settings</span>
        </button>
      </div>
    </aside>
  );
}
