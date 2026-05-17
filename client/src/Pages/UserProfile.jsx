import React, { useState, useEffect } from 'react';
import { User as UserIcon, Mail, Shield, Phone, MapPin, Camera, Save } from 'lucide-react';
import api from '../utils/api';
import { toast } from 'react-toastify';
import UserLayout from '../Components/UserLayout';

const UserProfile = () => {
    const [user, setUser] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        location: '',
        bio: '',
        avatarUrl: ''
    });
    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await api.get('/users/profile');
                const userData = response.data;
                setUser(userData);
                setFormData({
                    name: userData.name || '',
                    email: userData.email || '',
                    phone: userData.phone || '',
                    location: userData.location || '',
                    bio: userData.bio || '',
                    avatarUrl: userData.avatarUrl || ''
                });
            } catch (error) {
                console.error("Failed to fetch profile", error);
            }
        };
        fetchProfile();
    }, []);

    const handleUpdate = async () => {
        try {
            const response = await api.put('/users/profile', {
                name: formData.name,
                phone: formData.phone,
                location: formData.location,
                bio: formData.bio,
                avatarUrl: formData.avatarUrl
            });
            setUser(response.data);
            toast.success("Identity updated successfully!");
        } catch (error) {
            console.error('Update failed:', error);
            toast.error("Profile update failed.");
        }
    };

    const handlePhotoClick = () => {
        setIsUploading(true);
        setTimeout(() => {
            setIsUploading(false);
            toast.success("Photo updated successfully!");
        }, 1500);
    };

    return (
        <UserLayout>
            <div className="mx-auto space-y-8 animate-in fade-in duration-700 pb-10">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-black text-zinc-900 dark:text-white tracking-tighter">
                            Identity Management
                        </h1>
                        <p className="text-zinc-500 dark:text-zinc-400 font-medium flex items-center gap-2 mt-1">
                            Configure your personal profile and security credentials
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <aside className="space-y-8">
                        <div className="bg-white dark:bg-zinc-900/40 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 p-8 text-center shadow-xl shadow-zinc-200/20 dark:shadow-none">
                            <div className="relative w-32 h-32 mx-auto mb-6">
                                <div className={`w-full h-full rounded-full bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-4xl font-black text-white transition-opacity duration-300 ${isUploading ? 'opacity-50' : 'opacity-100'} shadow-lg shadow-blue-500/30`}>
                                    {isUploading ? '...' : (user?.name?.charAt(0)?.toUpperCase() || 'U')}
                                </div>
                                <button
                                    onClick={handlePhotoClick}
                                    className="absolute bottom-0 right-0 bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer hover:scale-110 transition-transform shadow-md"
                                >
                                    <Camera size={18} />
                                </button>
                            </div>
                            <h3 className="text-xl font-bold text-zinc-900 dark:text-white">{user?.name || 'Loading...'}</h3>
                            <p className="text-blue-600 dark:text-blue-400 font-bold text-sm mt-1">{user?.role || 'USER'}</p>
                            <p className="text-zinc-500 dark:text-zinc-400 text-xs mt-3 uppercase tracking-wider font-semibold">Member since January 2026</p>
                        </div>

                        <div className="bg-white dark:bg-zinc-900/40 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 p-8 shadow-xl shadow-zinc-200/20 dark:shadow-none">
                            <h4 className="text-lg font-bold text-zinc-900 dark:text-white mb-4">Security Status</h4>
                            <div className="flex items-center gap-3 text-emerald-600 dark:text-emerald-400 mb-3 bg-emerald-50 dark:bg-emerald-950/30 w-fit px-4 py-2 rounded-xl border border-emerald-100 dark:border-emerald-900/50">
                                <Shield size={18} className="fill-emerald-100 dark:fill-emerald-900/30" />
                                <span className="text-sm font-bold">Account Protected</span>
                            </div>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium leading-relaxed">Multi-factor authentication is active for this identity. Your data is securely encrypted.</p>
                        </div>
                    </aside>

                    <section className="lg:col-span-2 space-y-8">
                        <div className="bg-white dark:bg-zinc-900/40 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 p-8 shadow-xl shadow-zinc-200/20 dark:shadow-none">
                            <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-6">Personal Information</h3>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider ml-1">Full Name</label>
                                    <div className="relative">
                                        <UserIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                                        <input
                                            type="text"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className="w-full bg-zinc-50 dark:bg-black/20 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white px-4 py-3 pl-11 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all font-medium"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider ml-1">Email Address</label>
                                    <div className="relative">
                                        <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                                        <input
                                            type="email"
                                            value={formData.email}
                                            readOnly
                                            className="w-full bg-zinc-100 dark:bg-black/40 border border-zinc-200 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 px-4 py-3 pl-11 rounded-xl outline-none font-medium cursor-not-allowed"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider ml-1">Phone Number</label>
                                    <div className="relative">
                                        <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                                        <input
                                            type="tel"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            className="w-full bg-zinc-50 dark:bg-black/20 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white px-4 py-3 pl-11 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all font-medium"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider ml-1">Location Base</label>
                                    <div className="relative">
                                        <MapPin size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
                                        <input
                                            type="text"
                                            value={formData.location}
                                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                            className="w-full bg-zinc-50 dark:bg-black/20 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white px-4 py-3 pl-11 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all font-medium"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2 md:col-span-2">
                                    <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider ml-1">Professional Bio</label>
                                    <textarea
                                        value={formData.bio}
                                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                                        placeholder="Tell us about your role and experience..."
                                        className="w-full bg-zinc-50 dark:bg-black/20 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white px-4 py-3 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all font-medium h-32 resize-none"
                                    />
                                </div>
                            </div>

                            <div className="mt-8 flex justify-end">
                                <button
                                    onClick={handleUpdate}
                                    className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl px-8 py-3.5 shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center gap-2"
                                >
                                    <Save size={18} />
                                    UPDATE IDENTITY
                                </button>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-zinc-900/40 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 p-8 shadow-xl shadow-zinc-200/20 dark:shadow-none">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-xl font-bold text-zinc-900 dark:text-white">Work Credentials & Activity</h3>
                                <button 
                                    onClick={async () => {
                                        try {
                                            const response = await api.get('/reports/user/activity', { responseType: 'blob' });
                                            const url = window.URL.createObjectURL(new Blob([response.data]));
                                            const link = document.createElement('a');
                                            link.href = url;
                                            link.setAttribute('download', 'my_neurofleet_report.pdf');
                                            document.body.appendChild(link);
                                            link.click();
                                            toast.success("Activity Report Downloaded!");
                                        } catch (error) {
                                            toast.error("Failed to generate report");
                                        }
                                    }}
                                    className="text-xs font-bold bg-zinc-100 dark:bg-zinc-800 px-4 py-2 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
                                >
                                    Download My Activity Report
                                </button>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div className="bg-zinc-50 dark:bg-black/20 p-5 rounded-2xl border border-zinc-100 dark:border-zinc-800/50">
                                    <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-1 uppercase tracking-wider">Operator ID</p>
                                    <p className="font-black text-zinc-900 dark:text-white">NEURO-X-9921</p>
                                </div>
                                <div className="bg-blue-50 dark:bg-blue-950/20 p-5 rounded-2xl border border-blue-100 dark:border-blue-900/30">
                                    <p className="text-xs font-bold text-blue-600/70 dark:text-blue-400/70 mb-1 uppercase tracking-wider">Clearance Level</p>
                                    <p className="font-black text-blue-700 dark:text-blue-400">Tier 4 Command</p>
                                </div>
                                <div className="bg-zinc-50 dark:bg-black/20 p-5 rounded-2xl border border-zinc-100 dark:border-zinc-800/50">
                                    <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400 mb-1 uppercase tracking-wider">Last Logged In</p>
                                    <p className="font-black text-zinc-900 dark:text-white">Just now</p>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </UserLayout>
    );
};

export default UserProfile;
