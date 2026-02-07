import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { useToast } from '../components/UXComponents';

const Register = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<'admin' | 'member'>('member');
    const navigate = useNavigate();
    const { notify } = useToast();
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await api.post('/auth/register', { username, password, role });
            notify('Account created successfully! Please sign in.', 'success');
            navigate('/login');
        } catch (err: any) {
            const msg = err.response?.data?.message || 'Registration failed. Please try again.';
            setError(msg);
            notify(msg, 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-container flex items-center justify-center min-h-[80vh] py-20 px-4">
            <div className="glass-panel w-full max-w-[1000px] grid md:grid-cols-2 overflow-hidden animate-fade-in-up border-white/5 shadow-premium">
                {/* Visual Side */}
                <div className="hidden md:flex relative flex-col justify-center p-16 bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-cyan-500/10 border-r border-white/5 overflow-hidden">
                    <div className="relative z-10">
                        <div className="w-20 h-20 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-4xl mb-10 shadow-glow animate-float">
                            ✨
                        </div>
                        <h2 className="text-5xl font-black text-white mb-8 tracking-tighter leading-none">
                            Start Your <br />
                            <span className="text-gradient-vivid italic">Journey</span>
                        </h2>
                        <p className="text-lg text-slate-400 font-medium leading-relaxed mb-10">
                            Discover a world of opportunities. Create your professional profile and connect with top employers today.
                        </p>
                        <ul className="space-y-6">
                            <li className="flex items-center gap-4 text-xs font-black uppercase tracking-widest text-indigo-400">
                                <div className="w-6 h-6 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                                </div>
                                Verified Job Listings
                            </li>
                            <li className="flex items-center gap-4 text-xs font-black uppercase tracking-widest text-cyan-400">
                                <div className="w-6 h-6 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                                </div>
                                Direct Communication
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Form Side */}
                <div className="p-12 md:p-16 relative flex flex-col justify-center bg-indigo-500/[0.02]">
                    <header className="mb-12">
                        <h2 className="text-4xl font-black text-white mb-3 tracking-tight">Create Account</h2>
                        <p className="text-slate-400 font-medium">Join our community of professionals.</p>
                    </header>

                    {error && (
                        <div className="mb-8 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-bold flex items-center gap-3 animate-pulse">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="space-y-3">
                            <label className="text-xs font-black text-indigo-400 uppercase tracking-widest ml-1">Username</label>
                            <input
                                type="text"
                                className="input-premium focus-ring-glow"
                                placeholder="Choose a username"
                                value={username}
                                onChange={e => setUsername(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-3">
                            <label className="text-xs font-black text-indigo-400 uppercase tracking-widest ml-1">Password</label>
                            <input
                                type="password"
                                className="input-premium focus-ring-glow"
                                placeholder="••••••••"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-4">
                            <label className="text-xs font-black text-indigo-400 uppercase tracking-widest ml-1">Account Purpose</label>
                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    type="button"
                                    onClick={() => setRole('member')}
                                    className={`py-3 px-4 rounded-xl font-bold transition-all text-xs tracking-widest uppercase border ${role === 'member' ? 'bg-indigo-500 text-white border-indigo-400 shadow-glow' : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'}`}
                                >
                                    Finding Work
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setRole('admin')}
                                    className={`py-3 px-4 rounded-xl font-bold transition-all text-xs tracking-widest uppercase border ${role === 'admin' ? 'bg-indigo-500 text-white border-indigo-400 shadow-glow' : 'bg-white/5 text-slate-400 border-white/10 hover:bg-white/10'}`}
                                >
                                    Hiring Talent
                                </button>
                            </div>
                        </div>
                        <button type="submit" className="btn-primary w-full !py-5 text-lg mt-6 glow-primary disabled:opacity-50" disabled={loading}>
                            {loading ? (
                                <div className="flex items-center justify-center gap-3">
                                    <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                                    <span>Processing...</span>
                                </div>
                            ) : 'Join Now'}
                        </button>
                    </form>

                    <footer className="mt-12 text-center">
                        <p className="text-slate-400 font-medium">
                            Already dynamic?{' '}
                            <Link to="/login" className="text-indigo-400 font-black hover:text-indigo-300 transition-colors underline underline-offset-4">Sign in</Link>
                        </p>
                    </footer>
                </div>
            </div>
        </div>
    );
};

export default Register;

