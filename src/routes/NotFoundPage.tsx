import React from 'react';
import { motion } from 'motion/react';
import { FileQuestion, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <div className="w-24 h-24 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-sm">
          <FileQuestion className="w-12 h-12" />
        </div>
        <h1 className="text-8xl font-display font-black text-slate-200 mb-4">404</h1>
        <h2 className="text-3xl font-display font-bold text-slate-900 mb-4">Page Not Found</h2>
        <p className="text-slate-600 mb-8 max-w-md mx-auto">
          The page you are looking for does not exist or has been moved. Check the URL or navigate back to the home page.
        </p>
        <Link 
          to="/" 
          className="inline-flex px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold border border-transparent shadow-lg hover:bg-indigo-700 transition-all hover:scale-105 active:scale-95 items-center justify-center gap-2"
        >
          <Home className="w-5 h-5" /> Return Home
        </Link>
      </motion.div>
    </div>
  );
}
