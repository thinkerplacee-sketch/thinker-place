import React, { useState } from 'react';
import { Bell, Check, Zap, Info, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

export function NotificationsPanel({ role }: { role: 'admin' | 'candidate' }) {
    const [isOpen, setIsOpen] = useState(false);
    
    // Hardcoded demo notifications since there's no DB notification table yet, but making it look real based on requirements
    const [notifications, setNotifications] = useState([
        { id: 1, type: 'alert', label: 'New AI Interview Completed', message: 'Candidate John Doe finished AI Interview for Sr. Frontend Eng.', time: '10m ago', read: false, link: role === 'admin' ? '/admin/ai-interviews' : '' },
        { id: 2, type: 'info', label: 'Offer Accepted', message: 'Sarah Smith accepted your offer for Product Manager.', time: '1h ago', read: false, link: role === 'admin' ? '/admin/offers' : '' },
        { id: 3, type: 'system', label: 'Database Backup', message: 'Weekly automated system backup completed successfully.', time: '2d ago', read: true, link: '' },
    ]);

    if (role === 'candidate') {
        // Different demo notifications for candidates
        notifications[0] = { id: 1, type: 'alert', label: 'Interview Scheduled', message: 'Your human interview for Frontend Engineer is confirmed for tomorrow.', time: '2h ago', read: false, link: '/candidate/dashboard' };
        notifications[1] = { id: 2, type: 'info', label: 'Offer Received', message: 'You have a new offer awaiting your review!', time: '1d ago', read: false, link: '/candidate/offer' };
    }

    const unreadCount = notifications.filter(n => !n.read).length;

    const markAllRead = () => {
        setNotifications(notifications.map(n => ({ ...n, read: true })));
    };

    return (
        <div className="relative">
            <button onClick={() => setIsOpen(!isOpen)} className="relative p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && <span className="absolute top-1 right-1.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white ring-1 ring-rose-500" />}
            </button>

            {isOpen && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl shadow-slate-200/50 border border-slate-200 overflow-hidden z-50">
                        <div className="p-3 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h3 className="text-sm font-bold text-slate-800">Notifications</h3>
                            {unreadCount > 0 && (
                                <button onClick={markAllRead} className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1">
                                    <Check className="w-3 h-3"/> Mark all read
                                </button>
                            )}
                        </div>
                        <div className="max-h-96 overflow-y-auto">
                            {notifications.length > 0 ? notifications.map(notif => (
                                <Link onClick={() => setIsOpen(false)} to={notif.link || '#'} key={notif.id} className={`p-4 border-b border-slate-100 block transition-colors ${notif.read ? 'bg-white opacity-70' : 'bg-blue-50/30 hover:bg-blue-50/50'}`}>
                                    <div className="flex gap-3 items-start">
                                        <div className={`p-2 rounded-full shrink-0 ${notif.read ? 'bg-slate-100 text-slate-500' : 'bg-indigo-100 text-indigo-600'}`}>
                                            {notif.type === 'alert' ? <Zap className="w-4 h-4" /> : 
                                             notif.type === 'info' ? <Info className="w-4 h-4" /> : 
                                             <Clock className="w-4 h-4" />}
                                        </div>
                                        <div className="space-y-1">
                                            <p className={`text-sm ${notif.read ? 'text-slate-700' : 'text-slate-900 font-bold'}`}>{notif.label}</p>
                                            <p className="text-xs text-slate-500 leading-relaxed">{notif.message}</p>
                                            <p className="text-[10px] uppercase font-bold text-slate-400 mt-2 tracking-wider">{notif.time}</p>
                                        </div>
                                    </div>
                                </Link>
                            )) : (
                                <div className="p-8 text-center text-slate-400 text-sm">No new notifications</div>
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
