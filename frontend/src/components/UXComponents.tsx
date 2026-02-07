import { useState, useEffect, createContext, useContext, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

// --- Page Transition Wrapper ---
export const PageTransition = ({ children }: { children: React.ReactNode }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
        >
            {children}
        </motion.div>
    );
};

// --- Premium Empty State ---
export const PremiumEmptyState = ({
    title,
    message,
    actionLabel,
    onAction,
    type = 'search'
}: {
    title: string,
    message: string,
    actionLabel?: string,
    onAction?: () => void,
    type?: 'search' | 'apps' | 'history'
}) => {
    const assetMap = {
        search: '/src/assets/empty_state_search.webp',
        apps: '/src/assets/empty_state_apps.webp',
        history: '/src/assets/empty_state_apps.webp'
    };

    return (
        <PageTransition>
            <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="relative mb-10 w-64 h-64 animate-float">
                    <div className="absolute inset-0 bg-indigo-500/20 blur-[60px] rounded-full"></div>
                    <img
                        src={assetMap[type]}
                        alt="Empty State"
                        className="relative z-10 w-full h-full object-contain drop-shadow-2xl"
                    />
                </div>
                <h3 className="text-3xl font-black text-white mb-4 tracking-tight">{title}</h3>
                <p className="text-slate-400 font-medium max-w-md mx-auto mb-10 leading-relaxed">
                    {message}
                </p>
                {actionLabel && (
                    <button
                        onClick={onAction}
                        className="btn-premium-primary shadow-glow px-12"
                    >
                        {actionLabel}
                    </button>
                )}
            </div>
        </PageTransition>
    );
};

// --- Loading Bar ---
export const PageProgressBar = () => {
    const { pathname } = useLocation();
    const [progress, setProgress] = useState(0);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        setVisible(true);
        setProgress(30);
        const timer = setTimeout(() => {
            setProgress(100);
            setTimeout(() => {
                setVisible(false);
                setProgress(0);
            }, 400);
        }, 100);
        return () => clearTimeout(timer);
    }, [pathname]);

    if (!visible) return null;

    return (
        <div className="fixed top-0 left-0 right-0 z-[200] h-1 pointer-events-none">
            <div
                className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 transition-all duration-500 ease-out shadow-[0_0_15px_rgba(99,102,241,0.6)]"
                style={{ width: `${progress}%` }}
            />
        </div>
    );
};

// --- Toast System ---
type ToastType = 'success' | 'error' | 'info';

interface Toast {
    id: number;
    message: string;
    type: ToastType;
}

interface ToastContextType {
    notify: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
    const [toasts, setToasts] = useState<Toast[]>([]);

    const notify = (message: string, type: ToastType = 'success') => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 3500);
    };

    return (
        <ToastContext.Provider value={{ notify }}>
            {children}
            <div className="fixed bottom-10 right-10 z-[100] flex flex-col gap-4 pointer-events-none">
                <AnimatePresence>
                    {toasts.map(toast => (
                        <motion.div
                            key={toast.id}
                            initial={{ opacity: 0, x: 50, scale: 0.9 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8, x: 20 }}
                            className={`pointer-events-auto flex items-center gap-4 px-8 py-5 rounded-[20px] shadow-2xl border backdrop-blur-xl ${toast.type === 'success' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' :
                                    toast.type === 'error' ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' :
                                        'bg-indigo-500/10 border-indigo-500/30 text-indigo-400'
                                }`}
                        >
                            <span className="text-2xl">
                                {toast.type === 'success' ? '✨' : toast.type === 'error' ? '⚡' : '🔮'}
                            </span>
                            <p className="font-bold text-sm tracking-tight">{toast.message}</p>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </ToastContext.Provider>
    );
};

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) throw new Error('useToast must be used within ToastProvider');
    return context;
};

// --- Skeleton Components ---
export const Skeleton = ({ className }: { className?: string }) => (
    <div className={`bg-white/[0.03] overflow-hidden relative rounded-2xl ${className}`}>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/[0.05] to-transparent animate-shimmer" style={{ backgroundSize: '200% 100%' }}></div>
    </div>
);

export const JobCardSkeleton = () => (
    <div className="glass-panel p-10 h-full flex flex-col gap-6 opacity-40">
        <div className="flex justify-between items-start">
            <Skeleton className="w-16 h-16 rounded-2xl" />
            <Skeleton className="w-24 h-8 rounded-full" />
        </div>
        <div className="space-y-4">
            <Skeleton className="w-3/4 h-12" />
            <Skeleton className="w-1/2 h-6" />
        </div>
        <div className="flex gap-3 pt-6">
            <Skeleton className="w-24 h-10" />
            <Skeleton className="w-24 h-10" />
        </div>
    </div>
);

// --- Scroll To Top ---
export const ScrollToTop = () => {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const toggleVisible = () => setVisible(window.pageYOffset > 500);
        window.addEventListener('scroll', toggleVisible);
        return () => window.removeEventListener('scroll', toggleVisible);
    }, []);

    const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

    return (
        <AnimatePresence>
            {visible && (
                <motion.button
                    initial={{ opacity: 0, y: 20, scale: 0.8 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 20, scale: 0.8 }}
                    onClick={scrollToTop}
                    className="fixed bottom-10 left-10 z-[90] w-14 h-14 rounded-2xl bg-indigo-500 text-white flex-center shadow-glow transition-all hover:scale-110"
                    title="Scroll to Top"
                >
                    <span className="text-2xl">↑</span>
                </motion.button>
            )}
        </AnimatePresence>
    );
};

export const DashboardSkeleton = () => (
    <div className="space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Skeleton className="h-44 rounded-[32px]" />
            <Skeleton className="h-44 rounded-[32px]" />
            <Skeleton className="h-44 rounded-[32px]" />
        </div>
        <div className="glass-panel p-12 space-y-8 h-96">
            <Skeleton className="w-64 h-10" />
            <div className="space-y-6">
                <Skeleton className="w-full h-16" />
                <Skeleton className="w-full h-16" />
                <Skeleton className="w-full h-16" />
            </div>
        </div>
    </div>
);

// --- Tooltip ---
export const Tooltip = ({ children, content }: { children: React.ReactNode, content: string }) => {
    const [visible, setVisible] = useState(false);

    return (
        <div
            className="relative inline-block"
            onMouseEnter={() => setVisible(true)}
            onMouseLeave={() => setVisible(false)}
        >
            {children}
            <AnimatePresence>
                {visible && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 5, scale: 0.95 }}
                        className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 px-4 py-2 rounded-xl bg-slate-900 border border-white/10 backdrop-blur-xl text-white text-[10px] font-black uppercase tracking-[0.2em] whitespace-nowrap z-[110] shadow-2xl"
                    >
                        {content}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 w-3 h-3 bg-slate-900 border-r border-b border-white/10 rotate-45 -mt-1.5"></div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

// --- Magnetic Button ---
export const MagneticButton = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => {
    const btnRef = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState({ x: 0, y: 0 });

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!btnRef.current) return;
        const { left, top, width, height } = btnRef.current.getBoundingClientRect();
        const x = (e.clientX - (left + width / 2)) * 0.35;
        const y = (e.clientY - (top + height / 2)) * 0.35;
        setPosition({ x, y });
    };

    const handleMouseLeave = () => setPosition({ x: 0, y: 0 });

    return (
        <motion.div
            ref={btnRef}
            className={`inline-block ${className}`}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            animate={{ x: position.x, y: position.y }}
            transition={{ type: 'spring', stiffness: 150, damping: 15, mass: 0.1 }}
        >
            {children}
        </motion.div>
    );
};
