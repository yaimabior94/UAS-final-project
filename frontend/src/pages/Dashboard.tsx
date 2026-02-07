import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useToast, DashboardSkeleton, PremiumEmptyState } from '../components/UXComponents';
import ChatWindow from '../components/ChatWindow';

const Dashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { notify } = useToast();
    const [applications, setApplications] = useState<any[]>([]);
    const [jobs, setJobs] = useState<any[]>([]);

    // New Job Form State
    const [newJob, setNewJob] = useState({ title: '', company: '', location: '', type: 'Full-time', description: '', salary: '', category: 'General' });
    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedApp, setSelectedApp] = useState<any>(null); // For Review Modal
    const [showDebug, setShowDebug] = useState(false); // For Debug View
    const [activeChat, setActiveChat] = useState<{ id: string, name: string } | null>(null);

    const fetchData = async () => {
        setLoading(true);
        setError('');
        try {
            if (user?.role === 'member') {
                const res = await api.get('/applications/my-applications');
                console.log('API Output (Applications):', res.data);
                setApplications(res.data);
            } else if (user?.role === 'admin') {
                const [jobsRes, appsRes] = await Promise.all([
                    api.get('/jobs'),
                    api.get('/applications')
                ]);
                console.log('API Output (Admin Jobs):', jobsRes.data);
                console.log('API Output (Admin Applications):', appsRes.data);
                setJobs(jobsRes.data);
                setApplications(appsRes.data);
            }
        } catch (err: any) {
            console.error(err);
            notify('Unable to fetch data. Please check your connection.', 'error');
            setError('Data fetch failed');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.altKey && e.key.toLowerCase() === 'd') {
                e.preventDefault();
                setShowDebug(prev => !prev);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [user]);

    const handleCreateJob = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await api.post('/jobs', newJob);
            setJobs([...jobs, res.data]);
            setShowForm(false);
            setNewJob({ title: '', company: '', location: '', type: 'Full-time', description: '', salary: '', category: 'General' });
            notify('Vacancy posted successfully!', 'success');
        } catch (err) {
            console.error(err);
            notify('Failed to create vacancy', 'error');
        }
    };

    const handleDeleteJob = async (id: string) => {
        if (!confirm('Are you sure you want to delete this job?')) return;
        try {
            await api.delete(`/jobs/${id}`);
            setJobs(jobs.filter(j => j.id !== id));
            notify('Vacancy removed', 'info');
        } catch (err) {
            console.error(err);
            notify('Failed to delete vacancy', 'error');
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status.toLowerCase()) {
            case 'pending': return 'badge-cyan';
            case 'accepted': return 'badge-cyan';
            case 'rejected': return 'badge-neutral';
            default: return 'badge-indigo';
        }
    };

    // Calculate stats for Member
    const memberStats = [
        { label: 'Total Applications', value: applications.length, color: 'indigo', icon: '📝' },
        { label: 'Pending Review', value: applications.filter(a => a.status === 'pending').length, color: 'cyan', icon: '⏳' },
        { label: 'Interviews', value: applications.filter(a => a.status === 'accepted').length, color: 'cyan', icon: '🤝' },
    ];

    // Calculate stats for Admin
    const adminStats = [
        { label: 'Active Vacancies', value: jobs.length, color: 'blue', icon: '💼' },
        { label: 'Total Applications', value: applications.length, color: 'violet', icon: '📝' },
        {
            label: 'Recent Interest', value: applications.filter(a => {
                const oneWeekAgo = new Date();
                oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
                return new Date(a.appliedAt) > oneWeekAgo;
            }).length, color: 'rose', icon: '🔥'
        },
    ];

    const stats = user?.role === 'member' ? memberStats : adminStats;

    const handleUpdateStatus = async (id: string, status: string) => {
        try {
            await api.patch(`/applications/${id}/status`, { status });
            notify(`Application ${status}`, 'success');
            // Refresh everything
            fetchData();
        } catch (err: any) {
            notify(err.response?.data?.message || 'Failed to update status', 'error');
        }
    };

    return (
        <div className="max-container animate-fade-in-up pb-20">
            {/* Header Section */}
            <header className="mb-12 pt-10">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <h1 className="text-4xl md:text-5xl font-extrabold heading-premium mb-3">
                            Hello, <span className="text-gradient-primary">{user?.username}</span>
                        </h1>
                        <p className="text-slate-400 text-lg">Here is what's happening with your profile today.</p>
                    </div>
                    <button
                        onClick={() => setShowDebug(!showDebug)}
                        className="px-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-indigo-500 transition-colors border border-slate-800 rounded-lg"
                    >
                        {showDebug ? 'Hide Output' : 'Show API Output'}
                    </button>
                </div>
            </header>

            {showDebug && (
                <div className="mb-12 animate-fade-in-up">
                    <div className="glass-panel p-8 !bg-slate-900 border-indigo-500/30 overflow-hidden">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-sm font-black uppercase tracking-widest text-indigo-400">Raw API Output</h3>
                            <span className="text-[10px] text-slate-500 font-mono">JSON.stringify(data, null, 2)</span>
                        </div>
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <h4 className="text-xs font-bold text-slate-500 uppercase">Jobs Data</h4>
                                <pre className="p-4 bg-slate-950 rounded-xl text-xs text-indigo-300 font-mono overflow-auto max-h-[300px] border border-white/5">
                                    {JSON.stringify(jobs, null, 2)}
                                </pre>
                            </div>
                            <div className="space-y-4">
                                <h4 className="text-xs font-bold text-slate-500 uppercase">Applications Data</h4>
                                <pre className="p-4 bg-slate-950 rounded-xl text-xs text-cyan-300 font-mono overflow-auto max-h-[300px] border border-white/5">
                                    {JSON.stringify(applications, null, 2)}
                                </pre>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {loading ? (
                <DashboardSkeleton />
            ) : error ? (
                <div className="glass-panel py-24 text-center animate-fade-in-up border-indigo-500/20 bg-indigo-500/[0.02]">
                    <div className="text-7xl mb-8 opacity-50">⚠️</div>
                    <h3 className="text-2xl font-bold text-white mb-4">Data Fetch Failed</h3>
                    <p className="text-indigo-400 max-w-md mx-auto mb-6">{error}</p>
                    <button onClick={() => fetchData()} className="btn-premium btn-premium-primary px-8">
                        Retry Now
                    </button>
                </div>
            ) : (
                <div className="space-y-12">
                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 stagger-grid">
                        {stats.map((stat, index) => (
                            <div key={index} className={`glass-panel p-10 relative overflow-hidden group animate-fade-in-up stagger-${(index % 3) + 1} hover-lift`}>
                                <div className="relative z-10 flex justify-between items-start">
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-4">{stat.label}</p>
                                        <h3 className="text-6xl font-black text-slate-900 tracking-tighter">{stat.value}</h3>
                                    </div>
                                    <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center text-3xl group-hover:scale-110 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-all duration-500 shadow-sm">{stat.icon}</div>
                                </div>
                                <div className={`absolute -bottom-10 -right-10 w-40 h-40 rounded-full blur-[60px] transition-all duration-700 opacity-20 group-hover:opacity-40 ${stat.color === 'indigo' ? 'bg-indigo-500' : 'bg-cyan-500'}`}></div>
                            </div>
                        ))}
                    </div>

                    {user?.role === 'member' && (
                        <div className="glass-panel overflow-hidden border-white/5 shadow-2xl">
                            <div className="px-8 py-8 border-b border-white/5 bg-white/[0.02] flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div>
                                    <h2 className="text-2xl font-bold text-white mb-1">Application History</h2>
                                    <p className="text-slate-400 text-sm">Track the status of your submitted applications.</p>
                                </div>
                                <div className="flex gap-2">
                                    <span className="px-4 py-2 rounded-xl bg-white/5 text-slate-400 text-sm font-medium border border-white/5">
                                        Last 30 Days
                                    </span>
                                </div>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="bg-slate-900 text-white">
                                            <th className="px-8 py-5 text-left text-[10px] font-black uppercase tracking-widest border-b border-white/10">Applied Role</th>
                                            <th className="px-8 py-5 text-left text-[10px] font-black uppercase tracking-widest border-b border-white/10">Company Detail</th>
                                            <th className="px-8 py-5 text-left text-[10px] font-black uppercase tracking-widest border-b border-white/10">Time Stamped</th>
                                            <th className="px-8 py-5 text-left text-[10px] font-black uppercase tracking-widest border-b border-white/10">Decision Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {applications.map((app, index) => (
                                            <tr key={app.id} className={`hover:bg-white/[0.02] transition-colors group animate-fade-in-up stagger-${(index % 5) + 1}`}>
                                                <td className="px-8 py-6">
                                                    <div className="font-bold text-slate-900 text-lg group-hover:text-indigo-600 transition-colors">{app.jobTitle}</div>
                                                    <div className="flex items-center gap-3 mt-1">
                                                        <span className="text-xs text-slate-500">ID: #{app.id?.slice(0, 8) || 'N/A'}</span>
                                                        {app.resumeUrl && (
                                                            <a href={`http://localhost:3000${app.resumeUrl}`} target="_blank" rel="noreferrer" className="text-[10px] font-black uppercase text-indigo-500 hover:text-indigo-700 transition-colors">
                                                                View My Document
                                                            </a>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-sm">🏢</div>
                                                        <span className="text-slate-300 font-medium">{app.company}</span>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6 text-center">
                                                    <span className={`badge ${getStatusBadge(app.status)} inline-block min-w-[100px]`}>
                                                        {app.status}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-6 text-right text-slate-400 font-mono text-sm">
                                                    {new Date(app.appliedAt).toLocaleDateString()}
                                                </td>
                                            </tr>
                                        ))}
                                        {applications.length === 0 && (
                                            <tr>
                                                <td colSpan={4} className="px-8 py-10">
                                                    <PremiumEmptyState
                                                        title="No Applications Yet"
                                                        message="You haven't applied to any jobs. Start exploring elite opportunities!"
                                                        actionLabel="Find Opportunities"
                                                        onAction={() => navigate('/')}
                                                        type="history"
                                                    />
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {user?.role === 'admin' && (
                        <div className="space-y-8">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                <div>
                                    <h2 className="text-2xl font-bold heading-premium text-white">Vacancy Management</h2>
                                    <p className="text-slate-400 mt-1">Create and manage job listings for the platform.</p>
                                </div>
                                <button
                                    onClick={() => setShowForm(!showForm)}
                                    className={`btn-premium ${showForm ? 'btn-premium-outline' : 'btn-premium-primary'} px-8`}
                                >
                                    {showForm ? 'Cancel Creation' : '+ Create New Vacancy'}
                                </button>
                            </div>

                            {showForm && (
                                <div className="glass-panel p-16 animate-fade-in-up border-indigo-500/10 !bg-slate-50/30">
                                    <h3 className="text-2xl font-black text-slate-900 mb-10 flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-xl shadow-lg shadow-indigo-200">✨</div>
                                        Post New Vacancy
                                    </h3>
                                    <form onSubmit={handleCreateJob} className="space-y-8">
                                        <div className="grid md:grid-cols-2 gap-8">
                                            <div className="space-y-3">
                                                <label className="text-xs font-bold uppercase tracking-widest text-indigo-400 ml-1">Position Title</label>
                                                <input className="input-premium bg-slate-900/50 focus-ring-glow" value={newJob.title} onChange={e => setNewJob({ ...newJob, title: e.target.value })} placeholder="e.g. Senior Product Designer" required />
                                            </div>
                                            <div className="space-y-3">
                                                <label className="text-xs font-bold uppercase tracking-widest text-indigo-400 ml-1">Company Entity</label>
                                                <input className="input-premium bg-slate-900/50 focus-ring-glow" value={newJob.company} onChange={e => setNewJob({ ...newJob, company: e.target.value })} placeholder="e.g. Global Tech Solutions" required />
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                                            <div className="space-y-3">
                                                <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Location</label>
                                                <input className="input-premium bg-slate-900/50 focus-ring-glow" value={newJob.location} onChange={e => setNewJob({ ...newJob, location: e.target.value })} placeholder="e.g. New York, Hybrid" />
                                            </div>
                                            <div className="space-y-3">
                                                <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Engagement Type</label>
                                                <div className="relative">
                                                    <select className="input-premium bg-slate-900/50 appearance-none cursor-pointer" value={newJob.type} onChange={e => setNewJob({ ...newJob, type: e.target.value })}>
                                                        <option>Full-time</option>
                                                        <option>Part-time</option>
                                                        <option>Contract</option>
                                                        <option>Freelance</option>
                                                    </select>
                                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                                                </div>
                                            </div>
                                            <div className="space-y-3">
                                                <label className="text-xs font-bold uppercase tracking-widest text-cyan-500 ml-1">Annual Compensation</label>
                                                <input className="input-premium bg-slate-900/50 focus-ring-glow" value={newJob.salary} onChange={e => setNewJob({ ...newJob, salary: e.target.value })} placeholder="e.g. $120k - $150k" />
                                            </div>
                                            <div className="space-y-3">
                                                <label className="text-xs font-bold uppercase tracking-widest text-indigo-400 ml-1">Category</label>
                                                <div className="relative">
                                                    <select className="input-premium bg-slate-900/50 appearance-none cursor-pointer focus-ring-glow" value={newJob.category} onChange={e => setNewJob({ ...newJob, category: e.target.value })}>
                                                        <option>General</option>
                                                        <option>Technology</option>
                                                        <option>Design</option>
                                                        <option>Marketing</option>
                                                        <option>Management</option>
                                                        <option>Finance</option>
                                                    </select>
                                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">▼</div>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-1">Role Description</label>
                                            <textarea className="input-premium bg-slate-900/50 focus-ring-glow min-h-[150px] resize-none leading-relaxed" value={newJob.description} onChange={e => setNewJob({ ...newJob, description: e.target.value })} placeholder="Detailed requirements, responsibilities, and perks..." required></textarea>
                                        </div>
                                        <div className="pt-4 flex justify-end">
                                            <button className="btn-premium btn-premium-primary py-4 px-12 text-lg font-bold uppercase tracking-widest shadow-lg shadow-indigo-500/20">
                                                🚀 Launch Vacancy
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            )}

                            <div className="grid gap-6 stagger-grid">
                                {jobs.map((job, index) => (
                                    <div key={job.id} className={`glass-panel p-0 flex flex-col md:flex-row md:items-center justify-between hover:bg-white/[0.02] transition-all border-white/5 animate-fade-in-up stagger-${(index % 5) + 1} overflow-hidden group`}>
                                        <div className="p-8 flex items-center gap-6 flex-1">
                                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-2xl shadow-lg ${job.type === 'Full-time' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-cyan-500/10 text-cyan-400'}`}>
                                                {job.type === 'Full-time' ? '👔' : '⚡'}
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{job.title}</h3>
                                                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 mt-2">
                                                    <span className="font-bold text-slate-600 flex items-center gap-1">
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16m-4 0h10" /></svg>
                                                        {job.company}
                                                    </span>
                                                    <span className="w-1.5 h-1.5 rounded-full bg-slate-700"></span>
                                                    <span className="flex items-center gap-1">
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                                        {job.location}
                                                    </span>
                                                    <span className="w-1.5 h-1.5 rounded-full bg-slate-700"></span>
                                                    <span className={`badge ${job.type === 'Full-time' ? 'badge-indigo' : 'badge-cyan'} border-0`}>{job.type}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="p-8 md:pl-0 md:border-l border-white/5 flex items-center gap-4 justify-end md:justify-start">
                                            <div className="text-right mr-4 hidden md:block">
                                                <div className="text-white font-bold">{job.salary || 'Pro-rata'}</div>
                                                <div className="text-xs text-slate-500">Compensation</div>
                                            </div>
                                            <button onClick={() => handleDeleteJob(job.id)} className="p-3 rounded-xl bg-indigo-500/10 border border-transparent text-indigo-500 hover:bg-slate-800 hover:text-white transition-all hover:scale-110" title="Delete Vacancy">
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-20">
                                <div className="flex items-center justify-between mb-10">
                                    <h2 className="text-3xl font-black text-slate-900 tracking-tighter">Review Applications</h2>
                                    <div className="px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-widest border border-indigo-100">
                                        Incoming talent
                                    </div>
                                </div>

                                <div className="glass-panel overflow-hidden">
                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead>
                                                <tr className="bg-slate-900 text-white">
                                                    <th className="px-8 py-5 text-left text-[10px] font-black uppercase tracking-widest border-b border-white/10">Applicant</th>
                                                    <th className="px-8 py-5 text-left text-[10px] font-black uppercase tracking-widest border-b border-white/10">Applied For</th>
                                                    <th className="px-8 py-5 text-center text-[10px] font-black uppercase tracking-widest border-b border-white/10">Status</th>
                                                    <th className="px-8 py-5 text-right text-[10px] font-black uppercase tracking-widest border-b border-white/10">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100">
                                                {applications.map((app, index) => (
                                                    <tr key={app.id} className={`hover:bg-slate-50/50 transition-colors group animate-fade-in-up stagger-${(index % 5) + 1}`}>
                                                        <td className="px-8 py-6">
                                                            <div className="font-bold text-slate-900">User ID: {app.userId?.slice(0, 8) || 'Unknown'}...</div>
                                                            <div className="flex items-center gap-3 mt-1">
                                                                <span className="text-xs text-slate-500">Applied: {new Date(app.appliedAt).toLocaleDateString()}</span>
                                                                {app.resumeUrl && (
                                                                    <a href={`http://localhost:3000${app.resumeUrl}`} target="_blank" rel="noreferrer" className="text-[10px] font-black uppercase text-indigo-600 hover:text-indigo-800 transition-colors">
                                                                        View Resume
                                                                    </a>
                                                                )}
                                                            </div>
                                                        </td>
                                                        <td className="px-8 py-6">
                                                            <div className="font-medium text-slate-600 truncate max-w-[200px]">{app.jobTitle || 'Opportunity ID: ' + (app.jobId?.slice(0, 8) || 'N/A')}</div>
                                                            {app.coverLetter && (
                                                                <div className="mt-2 p-3 bg-slate-50 rounded-lg text-xs text-slate-500 border border-slate-100 max-w-[250px] line-clamp-3 italic">
                                                                    "{app.coverLetter}"
                                                                </div>
                                                            )}
                                                        </td>
                                                        <td className="px-8 py-6 text-center">
                                                            <span className={`badge ${getStatusBadge(app.status)}`}>{app.status}</span>
                                                        </td>
                                                        <td className="px-8 py-6 text-right">
                                                            {app.status === 'pending' ? (
                                                                <div className="flex items-center justify-end gap-3 scale-90 origin-right">
                                                                    <button
                                                                        onClick={() => setSelectedApp(app)}
                                                                        className="btn-premium !bg-indigo-50 !text-indigo-600 !py-2 !px-4 text-xs font-black uppercase tracking-widest border border-indigo-100 hover:!bg-indigo-600 hover:!text-white transition-all shadow-sm"
                                                                    >
                                                                        Review File
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleUpdateStatus(app.id, 'accepted')}
                                                                        className="btn-premium !bg-emerald-50 !text-emerald-600 !py-2 !px-4 text-xs font-black uppercase tracking-widest border border-emerald-100 hover:!bg-emerald-600 hover:!text-white transition-all shadow-sm"
                                                                    >
                                                                        Approve
                                                                    </button>
                                                                    <button
                                                                        onClick={() => setActiveChat({ id: app.userId, name: `Applicant` })}
                                                                        className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center hover:bg-indigo-500 hover:text-white transition-all border border-indigo-500/10"
                                                                        title="Chat with Applicant"
                                                                    >
                                                                        💬
                                                                    </button>
                                                                </div>
                                                            ) : (
                                                                <div className="text-xs font-black text-slate-400 uppercase tracking-widest italic pr-4">
                                                                    Resolution Finalized
                                                                </div>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                                {applications.length === 0 && (
                                                    <tr>
                                                        <td colSpan={4} className="px-8 py-20 text-center">
                                                            <div className="text-4xl mb-4 opacity-20">📥</div>
                                                            <div className="text-slate-400 font-bold uppercase tracking-widest text-xs">No pending applications</div>
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>

                            {selectedApp && (
                                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 animate-fade-in group">
                                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSelectedApp(null)}></div>
                                    <div className="relative w-full max-w-2xl glass-panel !bg-white p-12 shadow-premium animate-scale-up border-0">
                                        <button
                                            onClick={() => setSelectedApp(null)}
                                            className="absolute top-8 right-8 text-slate-400 hover:text-slate-900 transition-colors"
                                        >
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                        </button>

                                        <div className="mb-10">
                                            <div className="text-[10px] font-black tracking-[0.3em] text-indigo-500 uppercase mb-4">Candidate Review</div>
                                            <h2 className="text-4xl font-black text-slate-900 tracking-tighter mb-2">Application Details</h2>
                                            <p className="text-slate-500 font-bold">Applicant ID: {selectedApp.userId?.slice(0, 8) || 'Unknown'}...</p>
                                        </div>

                                        <div className="space-y-10">
                                            <div>
                                                <h3 className="text-xs font-black uppercase tracking-widest text-slate-900 mb-4 flex items-center gap-2">
                                                    <span className="w-1.5 h-4 bg-indigo-600 rounded-full"></span>
                                                    Cover Letter
                                                </h3>
                                                <div className="p-8 bg-slate-50 rounded-2xl border border-slate-100 text-slate-700 leading-relaxed text-lg italic shadow-inner">
                                                    "{selectedApp.coverLetter || "No cover letter provided."}"
                                                </div>
                                            </div>

                                            {selectedApp.resumeUrl && (
                                                <div>
                                                    <h3 className="text-xs font-black uppercase tracking-widest text-slate-900 mb-4">Attached Documents</h3>
                                                    <a
                                                        href={`http://localhost:3000${selectedApp.resumeUrl}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="flex items-center gap-4 p-6 rounded-2xl bg-indigo-50 border border-indigo-100 group/link hover:bg-indigo-600 transition-all duration-300 no-underline"
                                                    >
                                                        <div className="w-12 h-12 rounded-xl bg-white flex-center text-2xl shadow-sm group-hover/link:scale-110 transition-transform">📄</div>
                                                        <div>
                                                            <div className="font-bold text-indigo-900 group-hover/link:text-white transition-colors">Candidate_Resume.pdf</div>
                                                            <div className="text-xs text-indigo-400 group-hover/link:text-indigo-200 uppercase font-black tracking-widest">Click to preview file</div>
                                                        </div>
                                                    </a>
                                                </div>
                                            )}

                                            <div className="pt-10 border-t border-slate-100 flex items-center gap-4">
                                                <button
                                                    onClick={() => { handleUpdateStatus(selectedApp.id, 'accepted'); setSelectedApp(null); }}
                                                    className="btn-premium btn-premium-primary flex-1 py-5 uppercase font-black tracking-widest shadow-lg shadow-indigo-100 hover:scale-105 transition-transform"
                                                >
                                                    Approve Candidate
                                                </button>
                                                <button
                                                    onClick={() => setActiveChat({ id: selectedApp.userId, name: `Applicant` })}
                                                    className="w-14 h-14 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center hover:bg-indigo-500 hover:text-white transition-all border border-indigo-500/10 text-xl"
                                                    title="Chat with Applicant"
                                                >
                                                    💬
                                                </button>
                                                <button
                                                    onClick={() => { handleUpdateStatus(selectedApp.id, 'rejected'); setSelectedApp(null); }}
                                                    className="btn-premium !bg-slate-100 !text-slate-900 border-0 flex-1 py-5 uppercase font-black tracking-widest hover:!bg-rose-50 hover:!text-rose-600 transition-all font-bold"
                                                >
                                                    Decline
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}

            {activeChat && (
                <ChatWindow
                    receiverId={activeChat.id}
                    receiverName={activeChat.name}
                    onClose={() => setActiveChat(null)}
                />
            )}
        </div>
    );
};

export default Dashboard;
