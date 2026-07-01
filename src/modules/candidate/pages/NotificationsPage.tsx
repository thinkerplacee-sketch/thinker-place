// @ts-nocheck
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mail, MessageSquareText, FileText, Send, User, Reply 
} from 'lucide-react';
import { api, Communication, CommunicationThread, Job } from '../../../lib/db';
import { useAuth } from '../../../hooks/useAuth';
import { AppBackgroundShell, PremiumGlassCard, PremiumEmptyState } from '../../../components/AccountModuleShared';

export function NotificationsPage() {
  const { profile: authProfile } = useAuth();
  const userId = authProfile?.uid || 'guest';
  
  const [inboxThreads, setInboxThreads] = useState<(CommunicationThread & { job?: Job })[]>([]);
  const [communications, setCommunications] = useState<Record<string, Communication[]>>({});
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    loadData();
    const handleDbUpdate = () => loadData();
    window.addEventListener('db_updated', handleDbUpdate);
    return () => window.removeEventListener('db_updated', handleDbUpdate);
  }, [userId]);

  const loadData = () => {
    const userThreads = api.getCommunicationThreadsByCandidate(userId);
    const jobs = api.getJobs();
    
    const enrichedThreads = userThreads.map(t => ({
      ...t,
      job: jobs.find(j => j.id === t.jobId)
    }));
    
    setInboxThreads(enrichedThreads);
    
    const commsMap: Record<string, Communication[]> = {};
    for (const t of enrichedThreads) {
        commsMap[t.id] = api.getCommunicationsByThread(t.id).filter(c => 
            !c.messageType.includes("Internal")
        );
    }
    setCommunications(commsMap);
  };

  const handleSendReply = () => {
     if (!selectedThreadId || !replyText.trim()) return;

     api.createCommunication({
         threadId: selectedThreadId,
         senderId: userId,
         senderName: authProfile?.name || 'Candidate',
         senderRole: 'candidate',
         message: replyText,
         messageType: 'Candidate Reply'
     });

     setReplyText('');
     window.dispatchEvent(new Event('db_updated'));
  };

  const selectedThread = inboxThreads.find(t => t.id === selectedThreadId);

  return (
    <AppBackgroundShell>
      <div className="max-w-6xl mx-auto space-y-8 pb-16 mt-4">
        
        <PremiumGlassCard hoverLift={false}>
            <h1 className="text-3xl md:text-4xl font-heading font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-indigo-600 dark:from-white dark:to-cyan-400 tracking-tight">Messages</h1>
            <p className="text-sm text-slate-500 dark:text-cyan-100/60 mt-2 font-medium">Communicate with HR and track your correspondence.</p>
        </PremiumGlassCard>

        <PremiumGlassCard className="p-0 overflow-hidden">
            <div className="flex flex-col md:flex-row h-[600px]">
                
                {/* Thread List Sidebar */}
                <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-700/50 bg-slate-50/50 dark:bg-slate-800/30 overflow-y-auto">
                    <div className="p-4 border-b border-slate-200 dark:border-slate-700/50 sticky top-0 bg-slate-50/90 dark:bg-slate-800/90 backdrop-blur z-10 shrink-0">
                        <h3 className="font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
                            <Mail className="w-4 h-4 text-indigo-500 dark:text-cyan-400" />
                            Inbox Threads
                        </h3>
                    </div>
                    {inboxThreads.length === 0 ? (
                        <div className="p-8 text-center text-slate-400">
                            <MessageSquareText className="w-8 h-8 opacity-30 mx-auto mb-2" />
                            <p className="text-xs font-medium">No messages yet.</p>
                        </div>
                    ) : (
                        <div className="flex flex-col">
                            {inboxThreads.map(thread => (
                                <button 
                                    key={thread.id}
                                    onClick={() => setSelectedThreadId(thread.id)}
                                    className={`p-4 text-left border-b border-slate-100 dark:border-slate-700/30 transition-colors hover:bg-slate-100 dark:hover:bg-slate-700/50 ${selectedThreadId === thread.id ? 'bg-indigo-50 dark:bg-slate-700' : ''}`}
                                >
                                    <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">{thread.subject}</h4>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 truncate">
                                        {thread.job?.title || 'General Inquiry'}
                                    </p>
                                    <div className="flex justify-between items-center mt-2">
                                        <span className="text-[10px] uppercase font-bold text-indigo-600 dark:text-cyan-400 tracking-wider">
                                            {thread.status}
                                        </span>
                                        <span className="text-[10px] text-slate-400 whitespace-nowrap">
                                            {new Date(thread.updatedAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Main Chat Area */}
                <div className="flex-1 flex flex-col min-w-0 bg-white/50 dark:bg-transparent">
                    {selectedThread ? (
                        <>
                            <div className="p-6 border-b border-slate-200 dark:border-slate-700/50 bg-white/80 dark:bg-slate-800/80 backdrop-blur shrink-0">
                                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50">{selectedThread.subject}</h2>
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Regarding: {selectedThread.job?.title}</p>
                            </div>
                            
                            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                                {(communications[selectedThread.id] || []).map((msg, i) => (
                                    <div key={msg.id} className={`flex flex-col max-w-[85%] ${msg.senderRole === 'candidate' ? 'ml-auto items-end' : 'mr-auto items-start'}`}>
                                        <div className="flex items-center gap-2 mb-1.5 opacity-70 px-1">
                                            {msg.senderRole === 'candidate' ? (
                                                <>
                                                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">{new Date(msg.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                  <span className="text-[11px] font-black text-slate-700 dark:text-slate-300">You</span>
                                                </>
                                            ) : (
                                                <>
                                                  <span className="text-[11px] font-black text-slate-700 dark:text-slate-300">{msg.senderName}</span>
                                                  <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">{new Date(msg.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                </>
                                            )}
                                        </div>
                                        <div className={`p-4 rounded-2xl whitespace-pre-wrap text-sm shadow-sm ${
                                            msg.senderRole === 'candidate' 
                                            ? 'bg-indigo-600 dark:bg-cyan-600 text-white rounded-tr-sm' 
                                            : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-tl-sm'
                                        }`}>
                                            {msg.message}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="p-4 border-t border-slate-200 dark:border-slate-700/50 bg-slate-50/80 dark:bg-slate-800/80 backdrop-blur shrink-0">
                                <div className="flex gap-3">
                                    <textarea 
                                        value={replyText}
                                        onChange={e => setReplyText(e.target.value)}
                                        placeholder="Type your reply..."
                                        className="flex-1 h-12 min-h-[48px] max-h-32 p-3 text-sm rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500 dark:focus:border-cyan-400 resize-none transition-colors"
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && !e.shiftKey) {
                                                e.preventDefault();
                                                handleSendReply();
                                            }
                                        }}
                                    />
                                    <button 
                                        onClick={handleSendReply}
                                        disabled={!replyText.trim()}
                                        className="h-12 w-12 flex items-center justify-center bg-indigo-600 dark:bg-cyan-600 hover:bg-indigo-700 dark:hover:bg-cyan-500 disabled:opacity-50 text-white rounded-xl transition-colors shrink-0 shadow-sm"
                                    >
                                        <Send className="w-5 h-5 mx-0.5 mt-0.5" />
                                    </button>
                                </div>
                                <p className="text-[10px] text-center text-slate-400 dark:text-slate-500 mt-2 font-medium">Press Enter to send, Shift+Enter for new line.</p>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center p-12 text-center text-slate-400 dark:text-slate-500">
                            <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 border fill-white border-slate-200 dark:border-slate-700/50 shadow-sm rounded-full flex items-center justify-center mb-6">
                                <MessageSquareText className="w-8 h-8 opacity-50" />
                            </div>
                            <h3 className="text-xl font-bold font-heading text-slate-900 dark:text-slate-200 mb-2">Select a Message</h3>
                            <p className="max-w-xs font-medium text-sm">Choose a thread from the sidebar to view correspondence with HR.</p>
                        </div>
                    )}
                </div>
            </div>
        </PremiumGlassCard>

      </div>
    </AppBackgroundShell>
  );
}
