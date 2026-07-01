import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, ArrowRight } from 'lucide-react';

export function AdminAIInterviewsPage() {
  const navigate = useNavigate();

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50 relative items-center justify-center">
      <div className="max-w-xl w-full p-12 bg-white/70 backdrop-blur-[22px] rounded-[24px] border border-slate-200/50 shadow-lg text-center">
        <Bot className="w-20 h-20 text-indigo-400 mx-auto mb-6" />
        <h1 className="text-3xl font-display font-bold text-slate-900 mb-4">Interviews Consolidated</h1>
        <p className="text-lg text-slate-600 mb-8 font-medium">
          AI Interviews are now managed inside the main Interviews module for a unified command center experience.
        </p>
        <button 
          onClick={() => navigate('/admin/interviews')}
          className="px-8 py-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl text-lg font-bold shadow-md shadow-indigo-500/25 transition-all flex items-center justify-center gap-3 mx-auto"
        >
          Open Interviews Module <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
