// @ts-nocheck
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
    Settings as SettingsIcon, ShieldCheck, Bell, SlidersHorizontal, User, Laptop2, PlugZap, Save
} from 'lucide-react';
import { AppBackgroundShell, PremiumGlassCard } from '../../../components/AccountModuleShared';
import { useAuth } from '../../../hooks/useAuth';
import { api } from '../../../lib/db';

export const SettingsPage = () => {
    const { profile } = useAuth();
    const [activeTab, setActiveTab] = useState('general');
    
    const tabs = [
        { id: 'general', label: 'General', icon: SlidersHorizontal },
        { id: 'account', label: 'Account', icon: User },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'security', label: 'Security', icon: ShieldCheck },
        { id: 'appearance', label: 'Appearance', icon: Laptop2 },
        { id: 'integrations', label: 'Integrations', icon: PlugZap }
    ];

    const handleTabChange = (id: string) => {
        setActiveTab(id);
        api.createAuditLog({
            actorId: profile?.uid || 'user', actorName: profile?.name || 'User', actorRole: 'Candidate', action: 'Settings Tab Opened',
            module: 'Settings', actionLabel: `Opened settings tab: ${id}`
        });
        window.dispatchEvent(new Event('db_updated'));
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'general':
                return <GeneralSettingsTab />;
            case 'account':
                return <AccountSettingsTab />;
            case 'notifications':
                return <NotificationsTab />;
            case 'security':
                return <SecuritySettingsTab />;
            case 'appearance':
                return <AppearanceSettingsTab />;
            case 'integrations':
                return <IntegrationsTab />;
            default:
                return null;
        }
    };

    return (
        <AppBackgroundShell>
            <div className="mb-8 max-w-6xl mx-auto pl-4">
                <h1 className="text-3xl font-heading font-bold text-slate-900 dark:text-white tracking-tight mb-2">Settings</h1>
                <p className="text-slate-500 dark:text-slate-400 font-medium">Manage your account preferences, notifications and platform options.</p>
            </div>

            <div className="flex flex-col md:flex-row gap-8 max-w-6xl mx-auto px-4">
                {/* Left Navigation */}
                <div className="w-full md:w-64 shrink-0">
                    <PremiumGlassCard className="p-4" flush>
                        <nav className="space-y-1">
                            {tabs.map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => handleTabChange(tab.id)}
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
                        </nav>
                    </PremiumGlassCard>
                </div>

                {/* Right Content Panel */}
                <div className="flex-1">
                    <PremiumGlassCard className="min-h-[500px] p-6 sm:p-8" flush>
                        <AnimatePresence mode="wait">
                             <motion.div
                                 key={activeTab}
                                 initial={{ opacity: 0, y: 10 }}
                                 animate={{ opacity: 1, y: 0 }}
                                 exit={{ opacity: 0, y: -10 }}
                                 transition={{ duration: 0.2 }}
                             >
                                 {renderTabContent()}
                             </motion.div>
                        </AnimatePresence>
                    </PremiumGlassCard>
                </div>
            </div>
        </AppBackgroundShell>
    );
};

const ToggleRow = ({ label, description, defaultChecked = false, onChange }: any) => (
    <div className="flex items-center justify-between py-4 border-b border-slate-100 dark:border-slate-800 last:border-0 last:pb-0 relative group">
        <div className="pr-8">
            <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-200">{label}</h4>
            {description && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{description}</p>}
        </div>
        <label className="relative inline-flex items-center cursor-pointer shrink-0">
            <input type="checkbox" className="sr-only peer" defaultChecked={defaultChecked} onChange={onChange} />
            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-indigo-500/20 rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
        </label>
    </div>
);

const GeneralSettingsTab = () => {
    const { profile } = useAuth();
    const [saving, setSaving] = useState(false);
    
    const handleSave = () => {
        setSaving(true);
        setTimeout(() => {
            setSaving(false);
            api.createAuditLog({
                actorId: profile?.uid || 'user', actorName: profile?.name || 'User', actorRole: 'Candidate', action: 'Settings Changed',
                module: 'Settings', actionLabel: 'General preferences updated.'
            });
            window.dispatchEvent(new Event('db_updated'));
            alert('General settings saved successfully.');
        }, 600);
    };
    
    return (
        <div>
            <div className="mb-8">
                <h3 className="font-bold text-slate-800 dark:text-white text-xl">General</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Basic preferences for your platform experience.</p>
            </div>
            
            <div className="space-y-6 max-w-3xl">
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                     <div>
                         <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 block">Language</label>
                         <select className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                             <option>English (US)</option>
                             <option>English (UK)</option>
                             <option>Spanish</option>
                         </select>
                     </div>
                     <div>
                         <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 block">Timezone</label>
                         <select className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                             <option>UTC</option>
                             <option>America/New_York (EST)</option>
                             <option>America/Los_Angeles (PST)</option>
                         </select>
                     </div>
                     <div>
                         <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 block">Date Format</label>
                         <select className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                             <option>MM/DD/YYYY</option>
                             <option>DD/MM/YYYY</option>
                             <option>YYYY-MM-DD</option>
                         </select>
                     </div>
                     <div>
                         <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 block">Time Format</label>
                         <select className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                             <option>12-hour (AM/PM)</option>
                             <option>24-hour</option>
                         </select>
                     </div>
                     <div>
                         <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 block">Default Landing Page</label>
                         <select className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                             <option>Dashboard</option>
                             <option>Tasks</option>
                         </select>
                     </div>
                     <div>
                         <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 block">Default Calendar View</label>
                         <select className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                             <option>Weekly View</option>
                             <option>Monthly View</option>
                             <option>Daily View</option>
                         </select>
                     </div>
                     <div className="sm:col-span-2">
                         <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 block">Default Analytics Range</label>
                         <select className="w-full sm:w-1/2 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                             <option>Last 30 Days</option>
                             <option>Last 7 Days</option>
                             <option>This Month</option>
                         </select>
                     </div>
                 </div>

                <div className="flex items-center justify-end gap-3 pt-8 mt-8 border-t border-slate-100 dark:border-slate-800">
                    <button className="px-5 py-2.5 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-sm">
                        Reset to Default
                    </button>
                    <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-70 text-white font-bold transition-all text-sm">
                        <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </div>
        </div>
    );
};

const AccountSettingsTab = () => {
    const { profile, role } = useAuth();
    return (
        <div>
            <div className="mb-8">
                <h3 className="font-bold text-slate-800 dark:text-white text-xl">Account</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Your basic profile and contact information.</p>
            </div>
            <div className="space-y-6 max-w-xl">
                <div>
                     <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 block">Full Name</label>
                     <input type="text" defaultValue={profile?.name || ''} className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100" />
                </div>
                <div>
                     <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 block">Email Address</label>
                     <input type="email" defaultValue={profile?.email || ''} readOnly className="w-full border border-slate-100 dark:border-slate-800 rounded-lg px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 text-slate-500 cursor-not-allowed" />
                </div>
                <div>
                     <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 block">Phone Number</label>
                     <input type="text" defaultValue="" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100" />
                </div>
                <div>
                     <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 block">Role</label>
                     <input type="text" defaultValue={role || 'User'} readOnly className="w-full border border-slate-100 dark:border-slate-800 rounded-lg px-4 py-2.5 text-sm bg-slate-50 dark:bg-slate-800 text-slate-500 cursor-not-allowed capitalize" />
                </div>
                {role === 'admin' && (
                    <div>
                         <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 block">Department</label>
                         <input type="text" defaultValue="Human Resources" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100" />
                    </div>
                )}
                <div>
                     <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 block">Work Location</label>
                     <input type="text" defaultValue="Headquarters" className="w-full border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100" />
                </div>
            </div>
            <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800">
                <button className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-sm">Save Changes</button>
            </div>
        </div>
    );
};

const NotificationsTab = () => {
    const { profile } = useAuth();
    
    const logToggle = () => {
        api.createAuditLog({
            actorId: profile?.uid || 'user', actorName: profile?.name || 'User', actorRole: 'Candidate', action: 'Notification Preference Changed',
            module: 'Settings', actionLabel: 'A notification toggle was updated.'
        });
        window.dispatchEvent(new Event('db_updated'));
    };

    return (
        <div>
            <div className="mb-8">
                <h3 className="font-bold text-slate-800 dark:text-white text-xl">Notifications</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Control which alerts you receive and via which channels.</p>
            </div>
            
            <div className="space-y-8 max-w-3xl">
                <div>
                     <h4 className="border-b border-slate-100 dark:border-slate-800 pb-2 text-sm font-bold text-slate-800 dark:text-white mb-4">Event Alerts</h4>
                     <div className="px-2">
                         <ToggleRow label="New application alerts" defaultChecked onChange={logToggle}/>
                         <ToggleRow label="Interview reminders" defaultChecked onChange={logToggle}/>
                         <ToggleRow label="Assessment reminders" defaultChecked onChange={logToggle}/>
                         <ToggleRow label="Verification updates" onChange={logToggle}/>
                         <ToggleRow label="Offer updates" defaultChecked onChange={logToggle}/>
                         <ToggleRow label="Pre-joining reminders" defaultChecked onChange={logToggle}/>
                         <ToggleRow label="Security alerts" defaultChecked onChange={logToggle}/>
                     </div>
                </div>

                <div className="pt-4">
                     <h4 className="border-b border-slate-100 dark:border-slate-800 pb-2 text-sm font-bold text-slate-800 dark:text-white mb-4">Delivery Channels</h4>
                     <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 px-2">
                          <label className="flex items-center gap-3 p-4 border border-slate-200 dark:border-slate-700 rounded-xl cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition">
                              <input type="checkbox" defaultChecked className="w-5 h-5 text-indigo-600 rounded border-slate-300" onChange={logToggle} />
                              <span className="text-sm font-bold text-slate-700 dark:text-slate-300">In-app notifications</span>
                          </label>
                          <label className="flex items-center gap-3 p-4 border border-slate-200 dark:border-slate-700 rounded-xl cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition">
                              <input type="checkbox" defaultChecked className="w-5 h-5 text-indigo-600 rounded border-slate-300" onChange={logToggle} />
                              <span className="text-sm font-bold text-slate-700 dark:text-slate-300">Email</span>
                          </label>
                          <label className="flex items-center gap-3 p-4 border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 rounded-xl opacity-60">
                              <input type="checkbox" disabled className="w-5 h-5 rounded border-slate-200" />
                              <div className="flex flex-col">
                                  <span className="text-sm font-bold text-slate-600 dark:text-slate-400">WhatsApp</span>
                                  <span className="text-[10px] uppercase font-bold text-slate-400">Not configured</span>
                              </div>
                          </label>
                          <label className="flex items-center gap-3 p-4 border border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 rounded-xl opacity-60">
                              <input type="checkbox" disabled className="w-5 h-5 rounded border-slate-200" />
                              <div className="flex flex-col">
                                  <span className="text-sm font-bold text-slate-600 dark:text-slate-400">SMS</span>
                                  <span className="text-[10px] uppercase font-bold text-slate-400">Not configured</span>
                              </div>
                          </label>
                     </div>
                </div>
            </div>
        </div>
    );
};

const SecuritySettingsTab = () => {
    const { profile } = useAuth();
    
    return (
        <div>
            <div className="mb-8">
                <h3 className="font-bold text-slate-800 dark:text-white text-xl">Security</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage passwords, sessions and security controls.</p>
            </div>
            <div className="space-y-4 max-w-3xl">
                <div className="flex items-center justify-between p-5 border border-slate-200 dark:border-slate-700 rounded-xl hover:border-indigo-200 dark:hover:border-indigo-500/30 transition">
                    <div>
                        <p className="font-bold text-slate-900 dark:text-slate-100 text-sm">Change password</p>
                        <p className="text-sm text-slate-500 mt-0.5">Update your account password</p>
                    </div>
                    <button className="px-5 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">Update</button>
                </div>
                <div className="flex items-center justify-between p-5 border border-slate-200 dark:border-slate-700 rounded-xl hover:border-indigo-200 dark:hover:border-indigo-500/30 transition">
                    <div>
                        <p className="font-bold text-slate-900 dark:text-slate-100 text-sm">Two-step verification</p>
                        <p className="text-sm text-slate-500 mt-0.5">Add an extra layer of security</p>
                    </div>
                    <button className="px-5 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">Enable</button>
                </div>
                <div className="flex items-center justify-between p-5 border border-slate-200 dark:border-slate-700 rounded-xl hover:border-indigo-200 dark:hover:border-indigo-500/30 transition">
                    <div>
                        <p className="font-bold text-slate-900 dark:text-slate-100 text-sm">Active sessions</p>
                        <p className="text-sm text-slate-500 mt-0.5">Review devices logged into your account</p>
                    </div>
                    <button className="px-5 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">View</button>
                </div>
                <div className="flex items-center justify-between p-5 border border-rose-200 dark:border-rose-900/50 bg-rose-50/50 dark:bg-rose-900/10 rounded-xl">
                    <div>
                        <p className="font-bold text-rose-800 dark:text-rose-200 text-sm">Sign out from other devices</p>
                        <p className="text-sm text-rose-600/80 dark:text-rose-400 mt-0.5">Force immediate logout on all other sessions</p>
                    </div>
                    <button className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-sm font-bold shadow-sm">Sign Out All</button>
                </div>
            </div>
            <div className="mt-8 pt-8">
                <h4 className="font-bold text-slate-900 dark:text-white mb-4">Security Activity</h4>
                <div className="p-5 border border-slate-200 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                     <p className="text-sm text-slate-500 text-center font-medium">No recent security alerts.</p>
                </div>
            </div>
        </div>
    );
};

const AppearanceSettingsTab = () => {
    const { profile } = useAuth();
    
    const logToggle = () => {
        api.createAuditLog({
            actorId: profile?.uid || 'user', actorName: profile?.name || 'User', actorRole: 'Candidate', action: 'Appearance Setting Changed',
            module: 'Settings', actionLabel: 'An appearance setting was updated.'
        });
        window.dispatchEvent(new Event('db_updated'));
    };

    return (
        <div>
            <div className="mb-8">
                <h3 className="font-bold text-slate-800 dark:text-white text-xl">Appearance</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Customize the interface design and layout.</p>
            </div>
            
            <div className="space-y-8 max-w-3xl">
                <div>
                     <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-3 block">Theme Preference</label>
                     <div className="flex flex-col sm:flex-row gap-4">
                         <label className="flex-1 cursor-pointer">
                             <input type="radio" name="theme" className="sr-only peer" onChange={logToggle} />
                             <div className="p-4 text-center border-2 border-slate-200 dark:border-slate-700 rounded-xl peer-checked:border-indigo-600 peer-checked:bg-indigo-50 dark:peer-checked:bg-indigo-500/10 hover:border-indigo-300">
                                 <p className="text-sm font-bold text-slate-700 dark:text-slate-300">Light</p>
                             </div>
                         </label>
                         <label className="flex-1 cursor-pointer">
                             <input type="radio" name="theme" className="sr-only peer" onChange={logToggle} />
                             <div className="p-4 text-center border-2 border-slate-200 dark:border-slate-700 rounded-xl peer-checked:border-indigo-600 peer-checked:bg-indigo-50 dark:peer-checked:bg-indigo-500/10 hover:border-indigo-300">
                                 <p className="text-sm font-bold text-slate-700 dark:text-slate-300">Dark</p>
                             </div>
                         </label>
                         <label className="flex-1 cursor-pointer">
                             <input type="radio" name="theme" className="sr-only peer" defaultChecked onChange={logToggle} />
                             <div className="p-4 text-center border-2 border-slate-200 dark:border-slate-700 rounded-xl peer-checked:border-indigo-600 peer-checked:bg-indigo-50 dark:peer-checked:bg-indigo-500/10 hover:border-indigo-300">
                                 <p className="text-sm font-bold text-slate-700 dark:text-slate-300">System</p>
                             </div>
                         </label>
                     </div>
                </div>

                <div className="border border-slate-200 dark:border-slate-700 rounded-xl px-4 divide-y divide-slate-100 dark:divide-slate-800">
                    <ToggleRow label="Reduce motion" description="Minimize interface animations for accessibility" onChange={logToggle}/>
                    <ToggleRow label="Compact layout" description="Reduce padding between elements to show more data" onChange={logToggle}/>
                </div>

                <div>
                     <label className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 block">Sidebar Default</label>
                     <select onChange={logToggle} className="w-full sm:w-1/2 border border-slate-200 dark:border-slate-700 rounded-lg px-4 py-2.5 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100">
                         <option>Expanded</option>
                         <option>Collapsed</option>
                     </select>
                </div>
            </div>
        </div>
    );
};

const IntegrationsTab = () => {
    const { role, profile } = useAuth();
    
    const integrations = [
        { name: 'Email', desc: 'Email service is not connected yet.', state: 'Needs Setup' },
        { name: 'WhatsApp', desc: 'Connect WhatsApp to send interview reminders.', state: 'Not Connected' },
        { name: 'SMS', desc: 'SMS integration requires verification.', state: 'Needs Setup' },
        { name: 'Google Calendar', desc: 'Sync interview schedules directly.', state: 'Connected' },
        { name: 'Google Drive', desc: 'Google Drive is used to store interview recordings.', state: 'Connected' },
        { name: 'E-signature', desc: 'Requires premium account.', state: 'Error' },
        { name: 'AI Assistant', desc: 'Candidate resume parsing and analysis.', state: 'Connected' }
    ];

    const handleTest = () => {
        api.createAuditLog({
            actorId: profile?.uid || 'user', actorName: profile?.name || 'User', actorRole: 'Candidate', action: 'Integration Status Checked',
            module: 'Settings', actionLabel: 'Candidate checked integration status.'
        });
        alert('This integration is not connected yet.');
    };

    return (
        <div>
            <div className="mb-8">
                <h3 className="font-bold text-slate-800 dark:text-white text-xl">Integrations</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Connect third-party apps and utilities.</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4 max-w-4xl">
                {integrations.map((i) => (
                    <div key={i.name} className="border border-slate-200 dark:border-slate-700 rounded-2xl p-5 flex flex-col justify-between hover:shadow-sm transition">
                        <div>
                            <div className="flex justify-between items-start mb-2">
                                <h4 className="font-bold text-slate-900 dark:text-white text-sm">{i.name}</h4>
                                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${i.state === 'Connected' ? 'bg-emerald-100 text-emerald-800' : i.state === 'Error' ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}`}>
                                    {i.state}
                                </span>
                            </div>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">{i.desc}</p>
                        </div>
                        <div className="flex gap-2">
                            {i.state === 'Connected' ? (
                                <>
                                    <button className="flex-1 py-2 px-3 border border-slate-200 dark:border-slate-600 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">Manage</button>
                                    <button onClick={handleTest} className="flex-1 py-2 px-3 border border-slate-200 dark:border-slate-600 rounded-lg text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">Test Connection</button>
                                </>
                            ) : (
                                <button className="w-full py-2 px-3 bg-indigo-50 dark:bg-indigo-500/10 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 text-indigo-700 dark:text-indigo-400 rounded-lg text-sm font-bold transition">Connect</button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
            
            {role === 'admin' && (
                <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-700">
                    <h4 className="font-bold text-slate-900 dark:text-white mb-2">Advanced Setup</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">Manage raw credentials, webhooks, and restricted technical configurations. Use caution.</p>
                    <button className="px-5 py-2.5 border border-rose-200 text-rose-600 hover:bg-rose-50 rounded-lg text-sm font-bold transition">Open Advanced Technical Menu</button>
                </div>
            )}
        </div>
    );
};
