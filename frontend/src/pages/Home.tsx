import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { JobCardSkeleton, PremiumEmptyState } from '../components/UXComponents';

interface JobSummary {
    id: string;
    title: string;
    company: string;
    location: string;
    type: string;
    salary: string;
    category?: string;
}

const Home = () => {
    const [jobs, setJobs] = useState<JobSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Filter States
    const [filters, setFilters] = useState({
        search: '',
        location: '',
        type: '',
        category: ''
    });

    useEffect(() => {
        setLoading(true);
        const params = new URLSearchParams();
        if (filters.search) params.append('search', filters.search);
        if (filters.location) params.append('location', filters.location);
        if (filters.type) params.append('type', filters.type);
        if (filters.category) params.append('category', filters.category);

        api.get(`/jobs?${params.toString()}`)
            .then(res => {
                setJobs(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setError('Unable to reach the server. Please ensure the backend is running.');
                setLoading(false);
            });
    }, [filters]);

    return (
        <div className="pt-24 pb-20 relative">
            {/* Hero Section */}
            <div className="max-container mb-32 relative">
                <main className="rounded-[3rem] bg-indigo-500/5 overflow-hidden relative border border-white/5 shadow-premium px-8 py-32 text-center group backdrop-blur-3xl">
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/10 via-transparent to-cyan-500/10 opacity-50 group-hover:opacity-100 transition-opacity duration-1000"></div>
                    <div className="relative z-10 animate-fade-in-up">
                        <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-black uppercase tracking-[0.2em] mb-10 stagger-1 shadow-glow">
                            ✨ The Future of Work starts here
                        </div>
                        <h1 className="text-6xl md:text-8xl font-black text-white mb-8 tracking-tighter leading-[0.9] stagger-2">
                            Elevate Your <br />
                            <span className="text-gradient-vivid italic">Career Path</span>
                        </h1>
                        <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-12 font-medium leading-relaxed stagger-3">
                            Connect with industry leaders and discover elite opportunities tailored to your expertise. Your next definitive career move begins today.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-8 stagger-4">
                            <Link to="/register" className="btn-primary !py-5 !px-14 text-lg glow-primary">
                                Launch Your Profile
                            </Link>
                            <a href="#jobs" className="text-slate-400 hover:text-white font-bold text-lg flex items-center gap-2 transition-all group">
                                explore roles <span className="text-2xl mt-1 group-hover:translate-y-1 transition-transform">↓</span>
                            </a>
                        </div>
                    </div>

                    {/* Dynamic Visual Elements */}
                    <div className="absolute top-1/4 -left-20 w-80 h-80 bg-indigo-500/10 rounded-full blur-[100px] animate-pulse"></div>
                    <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-cyan-500/10 rounded-full blur-[120px] animate-pulse delay-700"></div>
                </main>
            </div>

            {/* Latest Vacancies */}
            <div id="jobs" className="max-container mt-40">
                <div className="mb-16">
                    <div className="flex flex-col lg:flex-row items-end justify-between gap-8">
                        <div>
                            <h2 className="text-5xl font-black text-white mb-4 tracking-tight">Prime Openings</h2>
                            <p className="text-slate-400 text-lg">Curated opportunities from top-tier organizations</p>
                        </div>
                        <div className="flex-1 max-w-4xl w-full">
                            <div className="glass-panel !p-2 flex flex-wrap lg:flex-nowrap gap-2 border-white/10 shadow-indigo-500/10">
                                <div className="flex-1 min-w-[200px] relative group">
                                    <input
                                        type="text"
                                        placeholder="Search roles, companies..."
                                        className="w-full bg-white/5 border border-white/5 rounded-xl py-3 px-10 text-white text-sm focus:bg-white/10 focus:border-indigo-500/50 transition-all focus-ring-glow outline-none"
                                        value={filters.search}
                                        onChange={e => setFilters({ ...filters, search: e.target.value })}
                                    />
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 opacity-30 group-focus-within:opacity-100 transition-opacity">🔍</span>
                                </div>
                                <div className="w-full lg:w-48 relative">
                                    <select
                                        className="w-full bg-white/5 border border-white/5 rounded-xl py-3 px-4 text-white text-sm appearance-none cursor-pointer focus:bg-white/10 focus:border-indigo-500/50 transition-all outline-none"
                                        value={filters.type}
                                        onChange={e => setFilters({ ...filters, type: e.target.value })}
                                    >
                                        <option value="">All Types</option>
                                        <option value="Full-time">Full-time</option>
                                        <option value="Contract">Contract</option>
                                        <option value="Part-time">Part-time</option>
                                        <option value="Remote">Remote</option>
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500 text-[10px]">▼</div>
                                </div>
                                <div className="w-full lg:w-48 relative">
                                    <select
                                        className="w-full bg-white/5 border border-white/5 rounded-xl py-3 px-4 text-white text-sm appearance-none cursor-pointer focus:bg-white/10 focus:border-indigo-500/50 transition-all outline-none"
                                        value={filters.category}
                                        onChange={e => setFilters({ ...filters, category: e.target.value })}
                                    >
                                        <option value="">All Categories</option>
                                        <option value="Technology">Technology</option>
                                        <option value="Design">Design</option>
                                        <option value="Marketing">Marketing</option>
                                        <option value="Management">Management</option>
                                        <option value="Finance">Finance</option>
                                    </select>
                                    <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500 text-[10px]">▼</div>
                                </div>
                                <button
                                    onClick={() => setFilters({ search: '', location: '', type: '', category: '' })}
                                    className="px-6 py-3 rounded-xl bg-white/5 hover:bg-red-500/10 border border-white/5 hover:border-red-500/30 text-slate-400 hover:text-red-400 transition-all font-black uppercase tracking-widest text-[10px]"
                                >
                                    Reset
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
                        <JobCardSkeleton />
                        <JobCardSkeleton />
                        <JobCardSkeleton />
                        <JobCardSkeleton />
                        <JobCardSkeleton />
                        <JobCardSkeleton />
                    </div>
                ) : error ? (
                    <div className="glass-panel border-indigo-500/10 p-16 text-center">
                        <div className="text-indigo-500 text-6xl mb-6">⚠️</div>
                        <h3 className="text-2xl font-bold text-white mb-4">Connection Issue</h3>
                        <p className="text-slate-400 mb-8 max-w-md mx-auto">{error}</p>
                        <button onClick={() => window.location.reload()} className="btn-primary !py-3 !px-10">
                            Try Again
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 stagger-grid">
                        {jobs.map((job, index) => (
                            <div key={job.id} className={`card-modern p-10 flex flex-col group h-full animate-fade-in-up stagger-${(index % 6) + 1} border-white/5 hover:border-indigo-500/30 hover-lift`}>
                                <div className="flex items-start justify-between mb-10">
                                    <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 shadow-premium">
                                        {job.type === 'Full-time' ? '👔' : '⚡'}
                                    </div>
                                    <span className={`text-[10px] font-black px-5 py-2 rounded-full uppercase tracking-widest border ${job.type === 'Full-time' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20 shadow-glow' : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                                        }`}>
                                        {job.type}
                                    </span>
                                </div>

                                <div className="mb-10 flex-1">
                                    <h3 className="text-2xl font-black text-white mb-4 group-hover:text-indigo-400 transition-colors leading-tight tracking-tight">
                                        {job.title}
                                    </h3>
                                    <p className="text-slate-400 font-bold mb-2 flex items-center gap-3">
                                        <span className="w-6 h-6 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-xs">🏢</span>
                                        {job.company}
                                    </p>
                                    <div className="flex items-center gap-4 text-xs text-slate-500 mt-8 font-bold uppercase tracking-wider">
                                        <span className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/5">
                                            📍 {job.location}
                                        </span>
                                        <span className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/5">
                                            💰 {job.salary || 'Competitive'}
                                        </span>
                                    </div>
                                </div>

                                <div className="pt-10 border-t border-white/5 flex items-center justify-between mt-auto">
                                    <Link to={`/jobs/${job.id}`} className="btn-primary !py-3 !px-8 !text-xs !rounded-xl !bg-indigo-600/20 hover:!bg-indigo-600 !border-indigo-500/30 font-black uppercase tracking-widest transition-all">
                                        View Details
                                    </Link>
                                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Featured</span>
                                </div>
                            </div>
                        ))}

                        {jobs.length === 0 && (
                            <div className="col-span-full">
                                <PremiumEmptyState
                                    title="No positions found"
                                    message="Check back later for new elite opportunities. We're constantly onboarding new partners."
                                    actionLabel="Refresh Discover"
                                    onAction={() => window.location.reload()}
                                    type="search"
                                />
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Home;

