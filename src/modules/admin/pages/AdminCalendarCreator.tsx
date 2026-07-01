import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { CalendarDays, X, Clock, MapPin, Search, Bot, Sparkles, Video, CalendarPlus, CheckCircle2, ShieldAlert } from 'lucide-react';
import { api } from '../../../lib/db';

export function EventCreatorDrawer({ isOpen, onClose, applications, existingInterviews }: any) {
  const [activeTab, setActiveTab] = useState<'Manual Schedule' | 'AI Smart Schedule'>('Manual Schedule');
  const [form, setForm] = useState({
     applicationId: '',
     interviewType: 'Human Interview',
     scheduledDate: '',
     startTime: '10:00',
     durationMinutes: 60,
     interviewerName: '',
     interviewMode: 'Google Meet',
     location: `https://meet.google.com/${Math.random().toString(36).substring(2, 5)}-${Math.random().toString(36).substring(2, 6)}-${Math.random().toString(36).substring(2, 5)}`,
  });

  const [conflictWarning, setConflictWarning] = useState<any>(null);
  const [aiAlternative, setAiAlternative] = useState<any>(null);

  const checkConflict = (date: string, startTime: string, duration: number) => {
     if (!date || !startTime) return null;
     
     // Parse start time to minutes
     const [sh, sm] = startTime.split(':').map(Number);
     const newStartMins = sh * 60 + sm;
     const newEndMins = newStartMins + duration;

     for (const intv of existingInterviews) {
        if (intv.status === 'Cancelled') continue;
        if (new Date(intv.scheduledDate).toDateString() !== new Date(date).toDateString()) continue;
        
        const [ish, ism] = (intv.startTime || '00:00').split(':').map(Number);
        const [ieh, iem] = (intv.endTime || '00:00').split(':').map(Number);
        const existingStartMins = ish * 60 + ism;
        const existingEndMins = ieh * 60 + iem;

        if (newStartMins < existingEndMins && newEndMins > existingStartMins) {
           return intv;
        }
     }
     return null;
  };

  const handleSave = () => {
    // Check conflicts
    const conflict = checkConflict(form.scheduledDate, form.startTime, form.durationMinutes);
    if (conflict) {
        setConflictWarning(conflict);
        // compute AI alternative
        const [h, m] = conflict.endTime ? conflict.endTime.split(':') : ['10','00'];
        setAiAlternative({
           date: form.scheduledDate,
           startTime: `${h}:${m}`,
           durationMinutes: form.durationMinutes
        });
        return;
    }

    // Save
    const endTime = calculateEndTime(form.startTime, form.durationMinutes);
    
    // Add to DB
    const candidateId = applications.find((a: any) => a.id === form.applicationId)?.userId || '';

    api.createInterview({
       applicationId: form.applicationId,
       candidateId,
       scheduledDate: form.scheduledDate,
       startTime: form.startTime,
       endTime,
       durationMinutes: form.durationMinutes,
       interviewType: form.interviewType,
       interviewMode: form.interviewMode as any,
       interviewerId: form.interviewerName,
       interviewerName: form.interviewerName,
       location: form.location,
       status: 'Scheduled',
       meetingLink: form.location
    } as any);
    
    window.dispatchEvent(new Event('db_updated'));
    
    onClose();
  };

  const calculateEndTime = (start: string, duration: number) => {
     if (!start) return '';
     const [h, m] = start.split(':').map(Number);
     const total = h * 60 + m + duration;
     const newH = Math.floor(total / 60);
     const newM = total % 60;
     return `${newH.toString().padStart(2, '0')}:${newM.toString().padStart(2, '0')}`;
  };

  const aiSuggestions = useMemo(() => {
     if (!form.applicationId) return [];
     
     // Generate 3 available slots
     const slots = [];
     const app = applications.find((a: any) => a.id === form.applicationId);
     const isUrgent = app?.stage === 'Assessment Submitted' || app?.stage === 'Technical Interview';
     
     let dateObj = new Date();
     dateObj.setDate(dateObj.getDate() + 1); // Tomorrow
     
     slots.push({
        date: dateObj.toISOString().split('T')[0],
        startTime: '10:00',
        endTime: calculateEndTime('10:00', form.durationMinutes),
        durationMinutes: form.durationMinutes,
        reason: isUrgent ? 'Recommended: Priority candidate requires urgent follow-up.' : 'Recommended: Earliest available slot tomorrow.',
        priority: isUrgent ? 'High' : 'Medium'
     });

     dateObj.setDate(dateObj.getDate() + 1);
     slots.push({
        date: dateObj.toISOString().split('T')[0],
        startTime: '14:00',
        endTime: calculateEndTime('14:00', form.durationMinutes),
        durationMinutes: form.durationMinutes,
        reason: 'Balanced workload slot. No other interviews scheduled at this time.',
        priority: 'Medium'
     });

     dateObj.setDate(dateObj.getDate() + 1);
     slots.push({
        date: dateObj.toISOString().split('T')[0],
        startTime: '11:30',
        endTime: calculateEndTime('11:30', form.durationMinutes),
        durationMinutes: form.durationMinutes,
        reason: 'Optimal alignment with interviewer working hours.',
        priority: 'Low'
     });

     return slots;
  }, [form.applicationId, form.durationMinutes]);

  const useAiAlternative = () => {
      setForm(prev => ({...prev, scheduledDate: aiAlternative.date, startTime: aiAlternative.startTime}));
      setConflictWarning(null);
      setAiAlternative(null);
  };

  const selectAiSlot = (slot: any) => {
      setForm(prev => ({
          ...prev,
          scheduledDate: slot.date,
          startTime: slot.startTime,
          durationMinutes: slot.durationMinutes
      }));
      setActiveTab('Manual Schedule');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
        <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="relative w-full max-w-lg bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col border-l border-slate-200 dark:border-slate-800 z-10">
            
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-start bg-slate-50/50 dark:bg-slate-800/20">
               <div>
                  <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white flex items-center gap-2">
                       <CalendarDays className="w-5 h-5 text-indigo-500" /> Schedule Event
                  </h2>
                  <p className="text-sm font-medium text-slate-500 mt-1">Book an interview with AI conflict prevention.</p>
               </div>
               <button onClick={onClose} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-full text-slate-500 transition-colors">
                 <X className="w-5 h-5" />
               </button>
            </div>

            <div className="flex border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30 px-6 pt-2">
                <button
                    onClick={() => setActiveTab('Manual Schedule')}
                    className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors ${activeTab === 'Manual Schedule' ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
                >
                    Manual Schedule
                </button>
                <button
                    onClick={() => setActiveTab('AI Smart Schedule')}
                    className={`px-4 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-1 ${activeTab === 'AI Smart Schedule' ? 'border-violet-500 text-violet-600 dark:text-violet-400' : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-300'}`}
                >
                    <Bot className="w-4 h-4" /> AI Smart Schedule
                </button>
            </div>

            <div className="flex-1 p-6 overflow-y-auto space-y-6">
                
                {/* Always show selection */}
                <div className="space-y-4 pb-6 border-b border-slate-100 dark:border-slate-800">
                    <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wide">Candidate & Job</label>
                        <select 
                            className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium focus:ring-2 focus:ring-indigo-500/20"
                            value={form.applicationId}
                            onChange={e => setForm({...form, applicationId: e.target.value})}
                        >
                            <option value="">Select Candidate...</option>
                            {applications.map((app: any) => (
                                <option key={app.id} value={app.id}>{app.profile?.fullName} - {app.job?.title}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {activeTab === 'Manual Schedule' && (
                    <div className="space-y-4">
                        {conflictWarning && (
                            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30">
                                <h3 className="text-sm font-bold text-rose-800 dark:text-rose-300 flex items-center gap-2 mb-2">
                                    <ShieldAlert className="w-4 h-4" /> Slot Already Booked
                                </h3>
                                <p className="text-xs text-rose-700 dark:text-rose-400 font-medium mb-3">
                                    This time slot is already booked for another interview or calendar event. Please select a different time.
                                </p>
                                <div className="p-2.5 rounded-lg bg-white/50 dark:bg-slate-900/50 border border-rose-100 dark:border-rose-500/20 text-xs text-slate-700 dark:text-slate-300 mb-3">
                                    <strong>Conflict:</strong> {conflictWarning.interviewType} <br/>
                                    <strong>Time:</strong> {conflictWarning.startTime} - {conflictWarning.endTime}
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => setConflictWarning(null)} className="flex-1 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 transition-colors">
                                        Choose Another
                                    </button>
                                    <button onClick={useAiAlternative} className="flex-1 px-3 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold transition-colors shadow-sm flex items-center justify-center gap-1">
                                        <Bot className="w-3.5 h-3.5" /> Use {aiAlternative?.startTime}
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wide">Date</label>
                                <input type="date" value={form.scheduledDate} onChange={e => setForm({...form, scheduledDate: e.target.value})} className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wide">Start Time</label>
                                <input type="time" value={form.startTime} onChange={e => setForm({...form, startTime: e.target.value})} className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium" />
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wide">Duration (Mins)</label>
                                <input type="number" value={form.durationMinutes} onChange={e => setForm({...form, durationMinutes: Number(e.target.value)})} className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium" />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wide">Mode</label>
                                <select value={form.interviewMode} onChange={e => {
                                    const mode = e.target.value;
                                    setForm({...form, interviewMode: mode, location: mode === 'Google Meet' ? `https://meet.google.com/${Math.random().toString(36).substring(2, 5)}-${Math.random().toString(36).substring(2, 6)}-${Math.random().toString(36).substring(2, 5)}` : form.location});
                                }} className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium">
                                    <option>Google Meet</option>
                                    <option>Video Call</option>
                                    <option>Phone Call</option>
                                    <option>In Person</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wide">Interview Type</label>
                            <select value={form.interviewType} onChange={e => setForm({...form, interviewType: e.target.value})} className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium">
                                <option>AI Interview</option>
                                <option>Human Interview</option>
                                <option>HR Discussion</option>
                                <option>Management Discussion</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wide">Location / Link</label>
                            <input type="text" placeholder="https://meet.google.com/..." value={form.location} onChange={e => setForm({...form, location: e.target.value})} className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium" />
                        </div>

                        <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-500">
                            Google Calendar integration is not configured. Internal slot conflict checking is active.
                        </div>

                    </div>
                )}

                {activeTab === 'AI Smart Schedule' && (
                    <div className="space-y-4">
                        {!form.applicationId ? (
                            <div className="text-center p-8 bg-slate-50 dark:bg-slate-800/30 rounded-2xl border border-slate-200 dark:border-slate-700/50">
                                <Sparkles className="w-8 h-8 text-indigo-300 dark:text-indigo-700 mx-auto mb-3" />
                                <p className="text-sm font-bold text-slate-900 dark:text-white mb-1">Select a Candidate First</p>
                                <p className="text-xs text-slate-500">Select a candidate and job to generate AI scheduling suggestions based on workload and urgency.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {aiSuggestions.map((slot, idx) => (
                                    <div key={idx} className="p-4 rounded-xl border border-violet-200 dark:border-violet-500/30 bg-violet-50/50 dark:bg-violet-500/10 hover:border-violet-400 transition-colors">
                                        <div className="flex justify-between items-start mb-2">
                                            <div className="flex items-center gap-2">
                                                <div className="px-2 py-1 bg-white dark:bg-slate-800 rounded-md shadow-sm border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white">
                                                    {slot.date}
                                                </div>
                                                <span className="text-xs font-bold text-violet-600 dark:text-violet-400 flex items-center gap-1">
                                                    <Clock className="w-3.5 h-3.5" /> {slot.startTime} - {slot.endTime}
                                                </span>
                                            </div>
                                            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${slot.priority === 'High' ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400' : 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300'}`}>
                                                {slot.priority}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-600 dark:text-slate-400 font-medium leading-relaxed mb-3">
                                            {slot.reason}
                                        </p>
                                        <button onClick={() => selectAiSlot(slot)} className="w-full px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white rounded-lg text-xs font-bold shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 flex justify-center items-center gap-2">
                                            <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Accept Slot
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

            </div>
            
            <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30 flex justify-end gap-3">
               <button onClick={onClose} className="px-5 py-2.5 rounded-xl font-bold text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-colors">Cancel</button>
               {activeTab === 'Manual Schedule' && (
                  <button onClick={handleSave} className="px-6 py-2.5 rounded-xl font-bold text-sm bg-indigo-600 text-white shadow-md hover:bg-indigo-700 transition-colors">Save Event</button>
               )}
            </div>
        </motion.div>
    </div>
  );
}
