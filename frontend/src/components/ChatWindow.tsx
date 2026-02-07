import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';

interface Message {
    id: string;
    senderId: string;
    content: string;
    timestamp: string;
}

const ChatWindow = ({ receiverId, receiverName, onClose }: { receiverId: string, receiverName: string, onClose: () => void }) => {
    const { user } = useAuth();
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        const fetchMessages = async () => {
            try {
                const res = await api.get(`/chat/history/${receiverId}`);
                setMessages(res.data);
                setLoading(false);
            } catch (err) {
                console.error('Failed to fetch messages:', err);
            }
        };

        fetchMessages();
        const interval = setInterval(fetchMessages, 3000); // Polling every 3s
        return () => clearInterval(interval);
    }, [receiverId]);

    useEffect(scrollToBottom, [messages]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;

        const content = input;
        setInput('');

        try {
            const res = await api.post('/chat/send', { receiverId, content });
            setMessages([...messages, res.data]);
        } catch (err) {
            console.error('Failed to send message:', err);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 w-[400px] h-[600px] glass-panel !p-0 flex flex-col z-[60] shadow-2xl animate-fade-in-up border-white/10 overflow-hidden">
            {/* Header */}
            <header className="bg-indigo-600 p-6 flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-xl">👤</div>
                    <div>
                        <h3 className="text-white font-bold leading-none">{receiverName}</h3>
                        <span className="text-[10px] text-indigo-200 uppercase tracking-widest font-black">Recruiter</span>
                    </div>
                </div>
                <button onClick={onClose} className="text-white/60 hover:text-white transition-all text-2xl">×</button>
            </header>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-900/50">
                {loading ? (
                    <div className="flex-center h-full text-slate-500 text-sm">Initializing encrypted tunnel...</div>
                ) : messages.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="text-4xl mb-4 opacity-20">💬</div>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Start the conversation</p>
                    </div>
                ) : (
                    messages.map((m) => (
                        <div key={m.id} className={`flex ${m.senderId === user?.id ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[80%] p-4 rounded-2xl text-sm font-medium ${m.senderId === user?.id
                                    ? 'bg-indigo-600 text-white rounded-tr-none'
                                    : 'bg-white/10 text-slate-200 border border-white/5 rounded-tl-none'
                                }`}>
                                {m.content}
                                <div className={`text-[9px] mt-2 opacity-50 ${m.senderId === user?.id ? 'text-right' : 'text-left'}`}>
                                    {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </div>
                            </div>
                        </div>
                    ))
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-4 bg-slate-900 border-t border-white/5 flex gap-2">
                <input
                    type="text"
                    placeholder="Type a message..."
                    className="flex-1 bg-white/5 border border-white/5 rounded-xl px-4 py-3 text-white text-sm focus:border-indigo-500/50 outline-none transition-all"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                />
                <button type="submit" className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center hover:bg-indigo-500 transition-all text-xl shadow-glow">
                    🚀
                </button>
            </form>
        </div>
    );
};

export default ChatWindow;
