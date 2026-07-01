import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    UserRound, ShieldCheck, SlidersHorizontal, History, MonitorSmartphone, KeyRound, Save, Camera, Building2, MapPin, Globe, Clock, Phone
} from 'lucide-react';
import { 
    AppBackgroundShell 
} from '../../../components/AccountModuleShared';
import { useAuth } from '../../../hooks/useAuth';
import { api } from '../../../lib/db';

export function MyProfilePage() {
    const { profile: authProfile } = useAuth();
    const userId = authProfile?.uid || 'guest';
    const email = authProfile?.email || '';
    const role = authProfile?.role || 'candidate';

    const [activeTab, setActiveTab] = useState('personal');
    
    const tabs = [
        { id: 'personal', label: 'Personal Details', icon: UserRound },
        { id: 'security', label: 'Security', icon: ShieldCheck },
        { id: 'preferences', label: 'Preferences', icon: SlidersHorizontal },
        { id: 'activity', label: 'Activity', icon: History }
    ];

    const [userProfile, setUserProfile] = useState<any>({});
    
    useEffect(() => {
        const existing = api.getCandidateProfile(userId);
        if (existing) {
            setUserProfile(existing);
        } else {
            setUserProfile({
                userId,
                fullName: authProfile?.name || 'Unknown User',
                email: email,
                role: role,
                timezone: 'UTC',
                language: 'English',
            });
        }
    }, [userId, authProfile, email, role]);

    const renderTabContent = () => {
        switch (activeTab) {
            case 'personal':
                return <PersonalDetailsTab profile={userProfile} role={role} onSave={(p: any) => {
                    setUserProfile(p);
                    // Also save to database
                    if (role === 'candidate' || (role as string) === 'user') {
                        api.saveCandidateProfile(p);
                    }
                }} />;
            case 'security':
                return <SecurityTab />;
            case 'preferences':
                return <PreferencesTab />;
            case 'activity':
                return <ActivityTab />;
            default:
                return null;
        }
    };

    return (
        <AppBackgroundShell>
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-heading font-bold text-slate-900 dark:text-white tracking-tight mb-2">My Profile</h1>
                <p className="text-slate-500 dark:text-slate-400 font-medium max-w-2xl">Manage your personal details, account information and profile preferences.</p>
            </div>

            <div className="flex flex-col lg:flex-row gap-8">
                {/* Left Side: Profile Summary Card */}
                <div className="w-full lg:w-80 shrink-0">
                    <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-slate-200 dark:border-slate-700/50 rounded-2xl overflow-hidden shadow-sm p-6 sticky top-8">
                        <div className="flex flex-col items-center flex-start text-center">
                            <div className="relative mb-4 group cursor-pointer">
                                <div className="w-24 h-24 rounded-full bg-indigo-100 dark:bg-indigo-900/40 border-4 border-white dark:border-slate-700 flex items-center justify-center text-3xl font-bold text-indigo-600 dark:text-indigo-400">
                                    {userProfile.fullName?.substring(0, 2)?.toUpperCase() || 'US'}
                                </div>
                                <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    <Camera className="w-6 h-6 text-white" />
                                </div>
                            </div>
                            <h2 className="text-xl font-bold text-slate-900 dark:text-white">{userProfile.fullName || 'User Name'}</h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{userProfile.email}</p>
                            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                <Building2 className="w-3 h-3" />
                                {role === 'admin' ? 'Administrator' : 'Candidate'}
                            </div>
                        </div>

                        {/* Navigation Tabs (Vertical for Desktop, Horizontal for Mobile - though we can just keep vertical here) */}
                        <div className="mt-8 space-y-1">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                                        activeTab === tab.id 
                                        ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-400' 
                                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                                    }`}
                                >
                                    <tab.icon className={`w-5 h-5 ${activeTab === tab.id ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'}`} />
                                    {tab.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Side: Tab Content */}
                <div className="flex-1">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                            className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border border-slate-200 dark:border-slate-700/50 rounded-2xl p-6 sm:p-8 shadow-sm min-h-[500px]"
                        >
                            {renderTabContent()}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        </AppBackgroundShell>
    );
}

const PersonalDetailsTab = ({ profile, role, onSave }: any) => {
    const [formData, setFormData] = useState({
        ...profile,
        phone: profile.phone || '',
        city: profile.city || '',
        timezone: profile.timezone || 'UTC',
        language: profile.language || 'English',
        department: profile.department || '',
        designation: profile.designation || ''
    });

    useEffect(() => {
        if (profile) {
            setFormData(prev => ({
                ...prev,
                ...profile,
                phone: profile.phone || prev.phone || '',
                city: profile.city || prev.city || '',
                timezone: profile.timezone || prev.timezone || 'UTC',
                language: profile.language || prev.language || 'English',
                department: profile.department || prev.department || '',
                designation: profile.designation || prev.designation || ''
            }));
        }
    }, [profile]);
    
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState('');

    const handleSave = () => {
        setSaving(true);
        setTimeout(() => {
            onSave(formData);
            setSaving(false);
            setSuccess('Profile detail updated successfully.');
            setTimeout(() => setSuccess(''), 3000);
        }, 600);
    };

    return (
        <div>
            <div className="mb-6 border-b border-slate-100 dark:border-slate-700/50 pb-6">
                <h3 className="font-bold text-slate-800 dark:text-white text-xl">Personal Details</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Update your basic profile information and preferences.</p>
            </div>
            
            <div className="space-y-6 max-w-3xl">
                {success && <div className="p-3 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-lg text-sm font-medium">{success}</div>}
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 block">Full Name</label>
                        <input type="text" value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors" />
                    </div>
                    <div>
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 flex items-center justify-between block">
                            Email Address 
                            <span className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500">Read Only</span>
                        </label>
                        <input type="email" value={formData.email} readOnly className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800/50 text-slate-500 cursor-not-allowed" />
                    </div>
                    <div>
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 block flex items-center gap-2"><Phone className="w-4 h-4"/> Phone Number</label>
                        <input type="tel" value={formData.phone} placeholder="+1 234 567 8900" onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors" />
                    </div>
                    <div>
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 block flex items-center gap-2"><MapPin className="w-4 h-4" /> Location</label>
                        <input type="text" value={formData.city} placeholder="San Francisco, CA" onChange={e => setFormData({...formData, city: e.target.value})} className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors" />
                    </div>
                    <div>
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 block flex items-center gap-2"><Clock className="w-4 h-4" /> Timezone</label>
                        <select value={formData.timezone} onChange={e => setFormData({...formData, timezone: e.target.value})} className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors">
                            <option value="UTC">UTC (Coordinated Universal Time)</option>
                            <option value="EST">EST (Eastern Standard Time)</option>
                            <option value="PST">PST (Pacific Standard Time)</option>
                            <option value="IST">IST (Indian Standard Time)</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 block flex items-center gap-2"><Globe className="w-4 h-4" /> Preferred Language</label>
                        <select value={formData.language} onChange={e => setFormData({...formData, language: e.target.value})} className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors">
                            <option value="English">English</option>
                            <option value="Spanish">Spanish</option>
                            <option value="French">French</option>
                            <option value="German">German</option>
                        </select>
                    </div>
                </div>

                {role === 'admin' && (
                    <div className="pt-6 border-t border-slate-100 dark:border-slate-700/50">
                        <h4 className="text-sm font-bold text-slate-800 dark:text-white mb-4">Organizational Role</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 block">Designation</label>
                                <input type="text" value={formData.designation} onChange={e => setFormData({...formData, designation: e.target.value})} className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors" />
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2 block">Department</label>
                                <input type="text" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors" />
                            </div>
                        </div>
                    </div>
                )}

                <div className="flex justify-end pt-4 mt-6">
                    <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-medium transition-all shadow-sm">
                        <Save className="w-4 h-4 opacity-80" /> {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    );
};

const SecurityTab = () => {
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });

    const handleUpdatePassword = () => {
        if (!passwords.current || !passwords.new || !passwords.confirm) {
            setError('Please fill in all password fields.');
            setSuccess('');
            return;
        }
        if (passwords.new !== passwords.confirm) {
            setError('New passwords do not match.');
            setSuccess('');
            return;
        }
        
        setError('');
        setSaving(true);
        setTimeout(() => {
            setSaving(false);
            setSuccess('Password updated successfully.');
            setPasswords({ current: '', new: '', confirm: '' });
            setTimeout(() => setSuccess(''), 4000);
        }, 800);
    };

    const handleSignOutAll = () => {
        if (window.confirm('Are you sure you want to sign out of all other active sessions?')) {
            alert('Successfully signed out of all other devices.');
        }
    };

    return (
        <div>
            <div className="mb-6 border-b border-slate-100 dark:border-slate-700/50 pb-6">
                <h3 className="font-bold text-slate-800 dark:text-white text-xl">Security Settings</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage your password, authentication options and view active sessions.</p>
            </div>

            <div className="space-y-8 max-w-3xl">
                {/* Change Password */}
                <div className="bg-slate-50/50 dark:bg-slate-800/30 rounded-2xl border border-slate-100 dark:border-slate-700/50 p-6">
                    <div className="flex items-start gap-4 mb-6">
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                            <KeyRound className="w-5 h-5" />
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-800 dark:text-slate-200">Change Password</h4>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">A strong password helps prevent unauthorized access to your account.</p>
                        </div>
                    </div>
                    
                    <div className="space-y-4 max-w-md">
                        {error && <div className="p-3 bg-red-50 text-red-600 border border-red-200 rounded-lg text-sm font-medium">{error}</div>}
                        {success && <div className="p-3 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-lg text-sm font-medium">{success}</div>}
                        
                        <div>
                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block mb-1.5">Current Password</label>
                            <input type="password" value={passwords.current} onChange={e => setPasswords({...passwords, current: e.target.value})} placeholder="••••••••" className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors" />
                        </div>
                        <div>
                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block mb-1.5">New Password</label>
                            <input type="password" value={passwords.new} onChange={e => setPasswords({...passwords, new: e.target.value})} placeholder="••••••••" className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors" />
                        </div>
                        <div>
                            <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block mb-1.5">Confirm New Password</label>
                            <input type="password" value={passwords.confirm} onChange={e => setPasswords({...passwords, confirm: e.target.value})} placeholder="••••••••" className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors" />
                        </div>
                        <button onClick={handleUpdatePassword} disabled={saving} className="px-5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-medium text-sm transition-all hover:opacity-90 disabled:opacity-70 disabled:cursor-not-allowed">
                            {saving ? 'Updating...' : 'Update Password'}
                        </button>
                    </div>
                </div>

                {/* Two-Factor Auth */}
                <div className="bg-slate-50/50 dark:bg-slate-800/30 rounded-2xl border border-emerald-100 dark:border-emerald-900/30 p-6 flex flex-col sm:flex-row gap-6 justify-between items-start sm:items-center">
                    <div className="flex items-start gap-4">
                        <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
                            <ShieldCheck className="w-5 h-5" />
                        </div>
                        <div>
                            <h4 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">Two-Factor Authentication <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400">Enabled</span></h4>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Extra layer of security for your account.</p>
                        </div>
                    </div>
                    <button className="px-4 py-2 rounded-xl bg-white border border-slate-200 dark:bg-slate-800 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-medium text-sm hover:bg-slate-50 dark:hover:bg-slate-700 shrink-0">
                        Manage 2FA
                    </button>
                </div>

                {/* Active Sessions */}
                <div>
                    <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-4">Active Sessions</h4>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-700/50 shadow-sm relative overflow-hidden">
                            <div className="absolute top-0 right-0 px-2 py-1 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold rounded-bl-lg">CURRENT SESSION</div>
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-center text-slate-500">
                                    <MonitorSmartphone className="w-5 h-5" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-800 dark:text-slate-200">Mac OS • Chrome</p>
                                    <p className="text-xs text-slate-500 mt-0.5">San Francisco, CA • Active now</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="mt-4 text-right">
                        <button onClick={handleSignOutAll} className="text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer">
                            Sign out of all other sessions
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const PreferencesTab = () => {
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState('');

    const handleSave = () => {
        setSaving(true);
        setTimeout(() => {
            setSaving(false);
            setSuccess('Preferences saved successfully.');
            setTimeout(() => setSuccess(''), 3000);
        }, 600);
    };

    return (
        <div>
            <div className="mb-6 border-b border-slate-100 dark:border-slate-700/50 pb-6">
                <h3 className="font-bold text-slate-800 dark:text-white text-xl">Preferences</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Customize your platform experience and communication settings.</p>
            </div>

            <div className="space-y-6 max-w-3xl">
                {success && <div className="p-3 bg-emerald-50 text-emerald-600 border border-emerald-200 rounded-lg text-sm font-medium mb-4">{success}</div>}
                
                {/* Display Preferences */}
                <div className="bg-slate-50/50 dark:bg-slate-800/30 rounded-2xl border border-slate-100 dark:border-slate-700/50 p-6 space-y-6">
                    <div>
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-4 tracking-wide uppercase">Display Settings</h4>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Interface Theme</p>
                                    <p className="text-xs text-slate-500 mt-0.5">Choose your preferred visual style</p>
                                </div>
                                <select className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 focus:outline-none">
                                    <option>System Default</option>
                                    <option>Light Mode</option>
                                    <option>Dark Mode</option>
                                </select>
                            </div>
                            <div className="h-px bg-slate-100 dark:bg-slate-700/50 w-full" />
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Reduce Motion</p>
                                    <p className="text-xs text-slate-500 mt-0.5">Minimize UI animations for performance</p>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" className="sr-only peer" />
                                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Notifications Preferences */}
                <div className="bg-slate-50/50 dark:bg-slate-800/30 rounded-2xl border border-slate-100 dark:border-slate-700/50 p-6 space-y-6">
                    <div>
                        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-4 tracking-wide uppercase">Communication Channels</h4>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Email Notifications</p>
                                    <p className="text-xs text-slate-500 mt-0.5">Receive alerts and updates via email</p>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" defaultChecked className="sr-only peer" />
                                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
                                </label>
                            </div>
                            <div className="h-px bg-slate-100 dark:bg-slate-700/50 w-full" />
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300">In-App Alerts</p>
                                    <p className="text-xs text-slate-500 mt-0.5">Show notifications within the application</p>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" defaultChecked className="sr-only peer" />
                                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end pt-4">
                    <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-70 text-white font-medium transition-all shadow-sm">
                        <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Preferences'}
                    </button>
                </div>
            </div>
        </div>
    );
};

const ActivityTab = () => (
    <div>
        <div className="mb-6 border-b border-slate-100 dark:border-slate-700/50 pb-6 flex items-center justify-between">
            <div>
                <h3 className="font-bold text-slate-800 dark:text-white text-xl">Account Activity</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Recent actions and security events.</p>
            </div>
            <button className="text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-1.5 bg-white dark:bg-slate-800">
                Refresh
            </button>
        </div>
         
        <div className="max-w-3xl">
             <div className="relative border-l border-slate-200 dark:border-slate-700 ml-4 space-y-8 pb-4">
                 {[
                     { action: 'Logged in successfully', ip: '192.168.1.1 (Mac OS Setup)', time: '2 hours ago', icon: ShieldCheck, success: true },
                     { action: 'Updated profile preferences', time: '1 day ago', icon: SlidersHorizontal, success: true },
                     { action: 'Changed account password', time: '42 days ago', icon: KeyRound, success: true },
                     { action: 'Logged in successfully', ip: 'Unknown Device (Mobile)', time: '45 days ago', icon: ShieldCheck, success: true },
                     { action: 'Account created', time: '3 months ago', icon: UserRound, success: true },
                 ].map((log, i) => (
                     <div key={i} className="relative pl-6">
                         <div className="absolute -left-[18px] top-1 w-9 h-9 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-500 shadow-sm z-10">
                             <log.icon className="w-4 h-4" />
                         </div>
                         <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-700/50 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                             <div className="flex justify-between items-start">
                                 <div>
                                     <h4 className="font-bold text-slate-800 dark:text-slate-200 text-sm">{log.action}</h4>
                                     {log.ip && <p className="text-xs text-slate-500 mt-1">{log.ip}</p>}
                                 </div>
                                 <span className="text-xs font-medium text-slate-500">{log.time}</span>
                             </div>
                         </div>
                     </div>
                 ))}
             </div>
        </div>
    </div>
);

