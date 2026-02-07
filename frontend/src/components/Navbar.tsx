import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import { Tooltip, MagneticButton } from './UXComponents';

const Navbar = () => {
    const { isAuthenticated, user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path: string) => location.pathname === path;

    return (
        <nav className={`fixed left-1/2 -translate-x-1/2 z-50 transition-all duration-500 ease-premium ${scrolled
            ? 'top-4 w-[90%] max-w-[1200px] py-3 px-6 !bg-slate-900/80 backdrop-blur-2xl shadow-2xl !rounded-full border-white/5'
            : 'top-8 w-[95%] max-w-[1400px] py-5 px-10 bg-transparent !rounded-3xl border-transparent'
            }`}>
            <div className="flex items-center justify-between">
                <MagneticButton>
                    <Link to="/" className="text-3xl font-black tracking-tighter text-white group flex items-center gap-3 no-underline">
                        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center group-hover:bg-indigo-500/20 group-hover:scale-110 group-hover:rotate-12 transition-all duration-500 border border-indigo-500/20 shadow-glow text-xl">✨</div>
                        <span className={`text-gradient-vivid italic transition-all duration-500 ${scrolled ? 'scale-90 origin-left' : ''}`}>Job</span>
                        <span className={`transition-all duration-500 ${scrolled ? 'scale-90 origin-left -ml-2' : ''}`}>Portal</span>
                    </Link>
                </MagneticButton>

                <div className="hidden md:flex items-center gap-10">
                    <Link
                        to="/"
                        className={`text-sm font-bold transition-all no-underline relative group ${isActive('/') ? 'text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                        Explore
                        <span className={`absolute -bottom-1 left-0 h-0.5 bg-indigo-500 transition-all duration-500 ${isActive('/') ? 'w-full shadow-glow' : 'w-0 group-hover:w-full'}`}></span>
                    </Link>
                    {isAuthenticated && (
                        <Link
                            to="/dashboard"
                            className={`text-sm font-bold transition-all no-underline relative group ${isActive('/dashboard') ? 'text-white' : 'text-slate-400 hover:text-white'}`}
                        >
                            My Workspace
                            <span className={`absolute -bottom-1 left-0 h-0.5 bg-indigo-500 transition-all duration-500 ${isActive('/dashboard') ? 'w-full shadow-glow' : 'w-0 group-hover:w-full'}`}></span>
                        </Link>
                    )}
                </div>

                <div className="flex items-center gap-6">
                    {isAuthenticated ? (
                        <div className="flex items-center gap-6">
                            <Link to="/profile" className="text-right hidden sm:block hover:opacity-80 transition-all no-underline">
                                <div className="text-[10px] text-indigo-400 font-black uppercase tracking-widest opacity-80">Welcome</div>
                                <div className="text-sm font-bold text-white tracking-tight">{user?.username}</div>
                            </Link>
                            <Tooltip content="Sign Out">
                                <button onClick={handleLogout} className="w-10 h-10 rounded-full flex items-center justify-center bg-white/5 border border-white/10 text-white hover:bg-white/10 hover:border-indigo-500/50 transition-all hover:scale-110">
                                    🚪
                                </button>
                            </Tooltip>
                        </div>
                    ) : (
                        <div className="flex items-center gap-6">
                            <Link to="/login" className="text-sm font-bold text-slate-400 hover:text-white transition-all no-underline">
                                Sign In
                            </Link>
                            <MagneticButton>
                                <Link to="/register" className="btn-primary !py-2.5 !px-8 text-sm !rounded-xl glow-primary">
                                    Join Now
                                </Link>
                            </MagneticButton>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;

