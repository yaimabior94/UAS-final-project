import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast, Skeleton } from '../components/UXComponents';
import ChatWindow from '../components/ChatWindow';

const JobDetail = () => {
    const { id } = useParams();
    const [job, setJob] = useState<any>(null);
    const { user } = useAuth();
    const [coverLetter, setCoverLetter] = useState('');
    const [resume, setResume] = useState<File | null>(null);
    const [isApplying, setIsApplying] = useState(false);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const { notify } = useToast();
    const [showChat, setShowChat] = useState(false);

    useEffect(() => {
        setLoading(true);
        api.get(`/jobs/${id}`)
            .then(res => setJob(res.data))
            .catch(err => {
                console.error(err);
                notify('Failed to load job details', 'error');
            })
            .finally(() => setLoading(false));
    }, [id]);

    const handleApply = async () => {
        if (!coverLetter.trim()) {
            notify('Please provide a cover letter', 'error');
            return;
        }

        setIsApplying(true);
        try {
            const formData = new FormData();
            formData.append('jobId', id!);
            formData.append('coverLetter', coverLetter);
            if (resume) {
                formData.append('resume', resume);
            }

            await api.post('/applications', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            notify('Application submitted successfully!', 'success');
            setTimeout(() => navigate('/dashboard'), 1500);
        } catch (err: any) {
            console.error('Application failed:', err);
            notify(err.response?.data?.message || 'Failed to apply', 'error');
        } finally {
            setIsApplying(false);
        }
    };

    if (loading) return (
        <div className="max-container pb-32 pt-10">
            <div className="flex flex-col lg:grid lg:grid-cols-12 gap-12">
                <div className="lg:col-span-8">
                    <div className="glass-panel p-12 md:p-20 space-y-8">
                        <Skeleton className="w-48 h-10 rounded-xl" />
                        <Skeleton className="w-full h-24 rounded-2xl" />
                        <div className="flex gap-4">
                            <Skeleton className="w-32 h-12 rounded-xl" />
                            <Skeleton className="w-32 h-12 rounded-xl" />
                        </div>
                        <Skeleton className="w-full h-64 rounded-2xl" />
                    </div>
                </div>
                <div className="lg:col-span-4">
                    <Skeleton className="w-full h-96 rounded-[2rem]" />
                </div>
            </div>
        </div>
    );

    if (!job) return (
        <div className="max-container py-40 text-center">
            <div className="text-8xl mb-8 opacity-20">🌫️</div>
            <h2 className="text-4xl font-black text-white mb-4">Opportunity Vanished</h2>
            <p className="text-slate-400 mb-10">We couldn't find the vacancy you're looking for.</p>
            <button onClick={() => navigate('/')} className="btn-primary px-10">Back to Discovery</button>
        </div>
    );

    return (
        <div className="max-container pb-32 pt-10">
            <div className="flex flex-col lg:grid lg:grid-cols-12 gap-12">
                {/* Main Content */}
                <div className="lg:col-span-8 animate-fade-in-up stagger-1">
                    <div className="glass-panel overflow-hidden p-12 md:p-20">
                        <div className="flex items-center gap-4 mb-10">
                            <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-slate-50 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 transition-all flex-center border border-slate-100 shadow-sm">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                            </button>
                            <span className="text-[10px] font-black tracking-[0.3em] text-indigo-500 uppercase">Opportunity Detail</span>
                        </div>

                        <h1 className="text-5xl md:text-8xl font-black text-white mb-10 leading-[0.9] tracking-tighter stagger-2 text-gradient-vivid">{job.title}</h1>

                        <div className="flex flex-wrap gap-6 items-center mb-20 stagger-3">
                            <div className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 font-black text-sm shadow-glow">
                                <span className="text-2xl">🏢</span> {job.company}
                            </div>
                            <div className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-white/5 border border-white/10 text-slate-400 font-bold text-sm shadow-premium">
                                <span className="text-2xl">📍</span> {job.location}
                            </div>
                            <div className="flex items-center gap-3 px-6 py-3 rounded-2xl bg-white/5 border border-white/10 text-slate-400 font-bold text-sm shadow-premium">
                                <span className="text-2xl">⏳</span> {job.type}
                            </div>
                        </div>

                        <div className="prose prose-slate max-w-none">
                            <h3 className="text-2xl font-black text-slate-900 mb-8 flex items-center gap-3">
                                <div className="w-1 h-8 bg-indigo-600 rounded-full"></div>
                                Role description and requirements
                            </h3>
                            <div className="text-xl text-slate-700 leading-relaxed whitespace-pre-line font-medium">
                                {job.description}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar/Actions */}
                <div className="lg:col-span-4 space-y-8 lg:sticky lg:top-28 h-fit">
                    <div className="animate-fade-in-up stagger-2">
                        <div className="glass-panel p-10 !bg-slate-900 shadow-2xl relative overflow-hidden group">
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 to-cyan-500/10 opacity-50 group-hover:opacity-100 transition-opacity duration-1000"></div>
                            <div className="relative z-10">
                                <div className="text-slate-300 text-[10px] font-black uppercase tracking-[0.2em] mb-4">Annual Compensation</div>
                                <div className="text-6xl font-black text-white tracking-tighter mb-2">{job.salary || '$120k'}</div>
                                <div className="text-xs text-indigo-400 font-black uppercase tracking-[0.2em] mb-10 stagger-1">✨ Priority Opportunity</div>

                                {user?.role === 'member' && (
                                    <div className="space-y-6">
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Express your interest</label>
                                            <textarea
                                                className="input-premium min-h-[180px] !bg-white/5 !border-white/10 !text-white !text-base focus:!border-indigo-500/50 focus-ring-glow"
                                                placeholder="What makes you the ideal candidate?"
                                                value={coverLetter}
                                                onChange={e => setCoverLetter(e.target.value)}
                                            />
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Attach Resume (PDF/DOCX/Images)</label>
                                            <div className="relative">
                                                <input
                                                    type="file"
                                                    onChange={e => setResume(e.target.files?.[0] || null)}
                                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                                                />
                                                <div className={`input-premium !bg-white/5 !border-white/10 !text-white flex items-center gap-3 transition-all ${resume ? 'border-indigo-500/50' : ''}`}>
                                                    <span className="text-xl">{resume ? '📄' : '📤'}</span>
                                                    <span className="text-sm truncate">
                                                        {resume ? resume.name : 'Choose a file...'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <button
                                            onClick={handleApply}
                                            disabled={isApplying}
                                            className="btn-premium btn-premium-primary w-full !py-5 uppercase tracking-widest shadow-xl shadow-indigo-500/20 glow-primary"
                                        >
                                            {isApplying ? 'Processing Application...' : 'Send Application'}
                                        </button>

                                        <div className="pt-4 border-t border-white/5">
                                            <button
                                                onClick={() => setShowChat(true)}
                                                className="w-full py-4 rounded-xl bg-white/5 border border-white/10 text-white font-bold text-sm hover:bg-white/10 transition-all flex items-center justify-center gap-3"
                                            >
                                                <span>💬</span> Chat with Recruiter
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {showChat && job.postedBy && (
                                    <ChatWindow
                                        receiverId={job.postedBy}
                                        receiverName={job.company}
                                        onClose={() => setShowChat(false)}
                                    />
                                )}

                                {!user && (
                                    <div className="text-center py-6">
                                        <h3 className="text-xl font-bold text-white mb-6">Ready to apply?</h3>
                                        <div className="flex flex-col gap-4">
                                            <button onClick={() => navigate('/login')} className="btn-premium btn-premium-primary w-full py-4">Sign In to Apply</button>
                                            <button onClick={() => navigate('/register')} className="btn-premium !bg-transparent !border-white/20 !text-white hover:!bg-white/10 w-full py-4">Create Account</button>
                                        </div>
                                    </div>
                                )}

                                {user?.role === 'admin' && (
                                    <div className="py-6 px-6 rounded-2xl bg-white/5 border border-white/10">
                                        <p className="text-indigo-400 font-black text-xs uppercase tracking-widest flex items-center gap-2">
                                            <span className="text-xl">🛠️</span> Admin Workspace
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default JobDetail;

