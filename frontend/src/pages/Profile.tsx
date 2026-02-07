import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { useToast } from '../components/UXComponents';

const Profile = () => {
    const { user, updateUser } = useAuth();
    const { notify } = useToast();
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);

    // Form State
    const [profileData, setProfileData] = useState({
        bio: user?.bio || '',
        skills: user?.skills || [],
        externalLinks: user?.externalLinks || { linkedin: '', portfolio: '', github: '' },
        avatar: user?.avatar || ''
    });

    const [skillInput, setSkillInput] = useState('');

    useEffect(() => {
        if (user) {
            setProfileData({
                bio: user.bio || '',
                skills: user.skills || [],
                externalLinks: user.externalLinks || { linkedin: '', portfolio: '', github: '' },
                avatar: user.avatar || ''
            });
        }
    }, [user]);

    const handleAddSkill = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && skillInput.trim()) {
            e.preventDefault();
            if (!profileData.skills.includes(skillInput.trim())) {
                setProfileData({ ...profileData, skills: [...profileData.skills, skillInput.trim()] });
            }
            setSkillInput('');
        }
    };

    const removeSkill = (skill: string) => {
        setProfileData({ ...profileData, skills: profileData.skills.filter(s => s !== skill) });
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            const res = await api.put('/users/profile', profileData);
            updateUser(res.data);
            notify('Profile updated successfully!', 'success');
            setIsEditing(false);
        } catch (err: any) {
            notify(err.response?.data?.message || 'Failed to update profile', 'error');
        } finally {
            setLoading(false);
        }
    };

    if (!user) return <div className="max-container py-40 text-center text-slate-400 font-bold">Please sign in to view your profile.</div>;

    return (
        <div className="max-container py-20 px-4">
            <div className="grid lg:grid-cols-12 gap-12">
                {/* Left Side: Avatar & Basic Info */}
                <div className="lg:col-span-4 space-y-8 animate-fade-in-up">
                    <div className="glass-panel p-10 text-center relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent opacity-50"></div>
                        <div className="relative z-10">
                            <div className="w-32 h-32 rounded-[2rem] bg-indigo-500/20 border-2 border-indigo-500/30 mx-auto mb-8 flex items-center justify-center text-5xl shadow-glow overflow-hidden">
                                {profileData.avatar ? (
                                    <img src={profileData.avatar} alt="Avatar" className="w-full h-full object-cover" />
                                ) : (
                                    <span>👤</span>
                                )}
                            </div>
                            <h2 className="text-3xl font-black text-white mb-2 tracking-tight">{user.username}</h2>
                            <span className="text-xs font-black uppercase tracking-[0.2em] text-indigo-400 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20">
                                {user.role}
                            </span>

                            <div className="mt-12 flex flex-col gap-4">
                                {profileData.externalLinks.linkedin && (
                                    <a href={profileData.externalLinks.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-indigo-500/30 transition-all text-slate-400 hover:text-white group">
                                        <span className="text-xl">🔗</span>
                                        <span className="text-sm font-bold flex-1 text-left">LinkedIn Profile</span>
                                    </a>
                                )}
                                {profileData.externalLinks.github && (
                                    <a href={profileData.externalLinks.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-indigo-500/30 transition-all text-slate-400 hover:text-white group">
                                        <span className="text-xl">💻</span>
                                        <span className="text-sm font-bold flex-1 text-left">GitHub</span>
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side: Details & Edit */}
                <div className="lg:col-span-8 animate-fade-in-up delay-200">
                    <div className="glass-panel p-10 md:p-16 space-y-12">
                        <header className="flex justify-between items-center">
                            <div>
                                <h1 className="text-4xl font-black text-white mb-2 tracking-tight">Professional Profile</h1>
                                <p className="text-slate-400 font-medium italic">Manage your digital presence and career details</p>
                            </div>
                            <button
                                onClick={() => setIsEditing(!isEditing)}
                                className={`px-8 py-3 rounded-xl font-black uppercase tracking-widest text-xs transition-all ${isEditing ? 'bg-red-500/10 text-red-400 border border-red-500/30' : 'btn-primary'}`}
                            >
                                {isEditing ? 'Cancel Edit' : 'Edit Profile'}
                            </button>
                        </header>

                        {isEditing ? (
                            <div className="space-y-10">
                                <div className="space-y-3">
                                    <label className="text-xs font-black uppercase tracking-widest text-indigo-400 ml-1">Professional Bio</label>
                                    <textarea
                                        className="input-premium focus-ring-glow min-h-[150px] resize-none"
                                        placeholder="Briefly describe your expertise and goals..."
                                        value={profileData.bio}
                                        onChange={e => setProfileData({ ...profileData, bio: e.target.value })}
                                    />
                                </div>

                                <div className="space-y-4">
                                    <label className="text-xs font-black uppercase tracking-widest text-indigo-400 ml-1">Core Competencies</label>
                                    <div className="flex flex-wrap gap-2 mb-4">
                                        {profileData.skills.map(skill => (
                                            <span key={skill} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 text-xs font-bold transition-all">
                                                {skill}
                                                <button onClick={() => removeSkill(skill)} className="hover:text-red-400">×</button>
                                            </span>
                                        ))}
                                    </div>
                                    <input
                                        type="text"
                                        placeholder="Add a skill (Press Enter)"
                                        className="input-premium focus-ring-glow"
                                        value={skillInput}
                                        onKeyDown={handleAddSkill}
                                        onChange={e => setSkillInput(e.target.value)}
                                    />
                                </div>

                                <div className="grid md:grid-cols-2 gap-8">
                                    <div className="space-y-3">
                                        <label className="text-xs font-black uppercase tracking-widest text-indigo-400 ml-1">LinkedIn URL</label>
                                        <input
                                            type="text"
                                            className="input-premium focus-ring-glow"
                                            value={profileData.externalLinks.linkedin}
                                            onChange={e => setProfileData({ ...profileData, externalLinks: { ...profileData.externalLinks, linkedin: e.target.value } })}
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-xs font-black uppercase tracking-widest text-indigo-400 ml-1">GitHub URL</label>
                                        <input
                                            type="text"
                                            className="input-premium focus-ring-glow"
                                            value={profileData.externalLinks.github}
                                            onChange={e => setProfileData({ ...profileData, externalLinks: { ...profileData.externalLinks, github: e.target.value } })}
                                        />
                                    </div>
                                </div>

                                <button
                                    onClick={handleSave}
                                    disabled={loading}
                                    className="btn-primary w-full !py-5 text-lg glow-primary uppercase tracking-widest font-black"
                                >
                                    {loading ? 'Saving Changes...' : 'Save Profile'}
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-12">
                                <div className="space-y-6">
                                    <h3 className="text-xl font-bold text-slate-200 flex items-center gap-3">
                                        <div className="w-1 h-6 bg-indigo-500 rounded-full"></div>
                                        About Me
                                    </h3>
                                    <p className="text-slate-400 leading-relaxed font-medium">
                                        {profileData.bio || 'Your professional bio will appear here. Tell us about your journey!'}
                                    </p>
                                </div>

                                <div className="space-y-6">
                                    <h3 className="text-xl font-bold text-slate-200 flex items-center gap-3">
                                        <div className="w-1 h-6 bg-cyan-500 rounded-full"></div>
                                        Skills & Expertise
                                    </h3>
                                    <div className="flex flex-wrap gap-3">
                                        {profileData.skills.length > 0 ? profileData.skills.map(skill => (
                                            <span key={skill} className="px-5 py-2.5 rounded-2xl bg-white/5 border border-white/10 text-slate-300 text-sm font-bold shadow-sm">
                                                {skill}
                                            </span>
                                        )) : (
                                            <p className="text-slate-500 italic">No skills listed yet.</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
