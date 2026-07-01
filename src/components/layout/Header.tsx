import { Search, Bell, Command, Settings } from "lucide-react";
import { GlassCard } from "../ui/GlassCard";

export function Header() {
  return (
    <header className="h-20 px-8 flex items-center justify-between sticky top-0 z-10">
      <div className="flex-1" />
      <GlassCard className="flex items-center w-full max-w-md px-4 py-2 rounded-full hidden md:flex">
        <Search className="w-4 h-4 text-slate-400 mr-2" />
        <input 
          type="text" 
          placeholder="Search candidates, jobs, or workflows..." 
          className="bg-transparent border-none outline-none text-sm w-full text-slate-700 placeholder:text-slate-400"
        />
        <div className="flex flex-shrink-0 items-center justify-center px-1.5 py-0.5 rounded border border-slate-200 text-[10px] font-medium text-slate-400 ml-2 bg-slate-50">
          <Command className="w-3 h-3 mr-0.5" /> K
        </div>
      </GlassCard>
      
      <div className="flex-1 flex justify-end items-center gap-4">
        <button className="relative p-2 rounded-full text-slate-500 hover:bg-white/60 transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-500 rounded-full ring-2 ring-white"></span>
        </button>
        <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-100 to-cyan-50 border border-white shadow-sm flex items-center justify-center overflow-hidden">
          <img src="https://i.pravatar.cc/150?u=a042581f4e29026704d" alt="Profile" className="w-full h-full object-cover" />
        </div>
      </div>
    </header>
  );
}
