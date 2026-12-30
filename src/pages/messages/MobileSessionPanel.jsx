import { useState } from 'react';
import { KeyRound, LogIn, LogOut, RefreshCw, UserRound, Wifi, WifiOff } from 'lucide-react';
import { getImageUrl } from '../../utils/image';

const STATUS_STYLES = {
    connected: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    connecting: 'bg-amber-500/10 text-amber-300 border-amber-500/30',
    error: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
    disconnected: 'bg-stone-500/10 text-stone-400 border-stone-500/30',
};

const STATUS_LABELS = {
    connected: 'Socket connected',
    connecting: 'Socket connecting…',
    error: 'Socket error',
    disconnected: 'Socket disconnected',
};

export default function MobileSessionPanel({
    session,
    socketStatus,
    busy,
    onLogin,
    onAdoptToken,
    onLogout,
    onRefreshToken,
}) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [manualToken, setManualToken] = useState('');
    const [showTokenInput, setShowTokenInput] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!email.trim() || !password) return;
        onLogin({ email: email.trim(), password });
    };

    const handleAdoptToken = () => {
        const token = manualToken.trim();
        if (!token) return;
        onAdoptToken(token, () => {
            setManualToken('');
            setShowTokenInput(false);
        });
    };

    if (session) {
        const user = session.user || {};
        const avatar = getImageUrl(user.avatar_url);
        return (
            <div className="rounded-2xl border border-[#ffffff14] bg-[#0D0C0C] p-4 flex flex-wrap items-center gap-4 justify-between">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-full overflow-hidden border border-[#EECF8F]/40 bg-[#1a0205] flex items-center justify-center shrink-0">
                        {avatar ? (
                            <img src={avatar} alt={user.name} className="w-full h-full object-cover" />
                        ) : (
                            <UserRound className="w-5 h-5 text-[#EECF8F]" />
                        )}
                    </div>
                    <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-sm font-semibold text-white truncate">
                                {user.name || 'Mobile user'}
                            </p>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border border-[#EECF8F]/40 text-[#EECF8F] bg-[#EECF8F]/10">
                                USER TOKEN · ID {user.id}
                            </span>
                            <span
                                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border inline-flex items-center gap-1 ${STATUS_STYLES[socketStatus] || STATUS_STYLES.disconnected
                                    }`}
                            >
                                {socketStatus === 'connected' ? (
                                    <Wifi className="w-3 h-3" />
                                ) : (
                                    <WifiOff className="w-3 h-3" />
                                )}
                                {STATUS_LABELS[socketStatus] || socketStatus}
                            </span>
                        </div>
                        <p className="text-xs text-stone-400 truncate">
                            {user.email || ''} · Using the mobile user token (separate from your admin login)
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={onRefreshToken}
                        disabled={busy}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-[#ffffff1f] text-stone-300 hover:text-white hover:bg-[#1c0205] transition disabled:opacity-50"
                    >
                        <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
                        Refresh token
                    </button>
                    <button
                        type="button"
                        onClick={onLogout}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-rose-500/30 text-rose-300 hover:bg-rose-500/10 transition"
                    >
                        <LogOut className="w-3.5 h-3.5" />
                        Logout user
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="rounded-2xl border border-[#ffffff14] bg-[#0D0C0C] p-4 space-y-3">
            <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                    <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                        <KeyRound className="w-4 h-4 text-[#EECF8F]" />
                        Mobile user session (needed for Messages APIs)
                    </h3>
                    <p className="text-xs text-stone-400 mt-1">
                        Messaging, deals, reviews and Socket.IO use a <b>USER</b> access token, not the admin token.
                        Log in with any mobile account to test the flow as buyer or seller.
                    </p>
                </div>
                <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border inline-flex items-center gap-1 ${STATUS_STYLES[socketStatus] || STATUS_STYLES.disconnected
                        }`}
                >
                    {STATUS_LABELS[socketStatus] || socketStatus}
                </span>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-2">
                <div className="flex-1 min-w-[200px]">
                    <label className="block text-[11px] text-stone-400 mb-1">Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="buyer@example.com"
                        autoComplete="off"
                        className="w-full h-10 px-3 rounded-lg bg-[#141414] border border-[#ffffff1a] text-sm text-white placeholder:text-stone-600 focus:outline-none focus:border-[#EECF8F]/60"
                    />
                </div>
                <div className="flex-1 min-w-[170px]">
                    <label className="block text-[11px] text-stone-400 mb-1">Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        autoComplete="off"
                        className="w-full h-10 px-3 rounded-lg bg-[#141414] border border-[#ffffff1a] text-sm text-white placeholder:text-stone-600 focus:outline-none focus:border-[#EECF8F]/60"
                    />
                </div>
                <button
                    type="submit"
                    disabled={busy}
                    className="h-10 px-4 rounded-lg text-xs font-semibold bg-gradient-to-r from-[#6a0914] to-[#46050D] border border-[#8a1a25] text-white hover:brightness-110 transition inline-flex items-center gap-2 disabled:opacity-50"
                >
                    <LogIn className="w-3.5 h-3.5" />
                    {busy ? 'Logging in…' : 'Login as mobile user'}
                </button>
                <button
                    type="button"
                    onClick={() => setShowTokenInput((v) => !v)}
                    className="h-10 px-3 rounded-lg text-xs font-medium border border-[#ffffff1f] text-stone-300 hover:text-white hover:bg-[#1c0205] transition"
                >
                    {showTokenInput ? 'Hide token input' : 'Paste access token'}
                </button>
            </form>

            {showTokenInput && (
                <div className="flex flex-wrap items-center gap-2">
                    <input
                        type="text"
                        value={manualToken}
                        onChange={(e) => setManualToken(e.target.value)}
                        placeholder="Paste bearer access token from Postman/login response"
                        className="flex-1 min-w-[260px] h-10 px-3 rounded-lg bg-[#141414] border border-[#ffffff1a] text-xs text-white placeholder:text-stone-600 focus:outline-none focus:border-[#EECF8F]/60 font-mono"
                    />
                    <button
                        type="button"
                        onClick={handleAdoptToken}
                        disabled={busy || !manualToken.trim()}
                        className="h-10 px-4 rounded-lg text-xs font-semibold border border-[#EECF8F]/50 text-[#EECF8F] hover:bg-[#EECF8F]/10 transition disabled:opacity-40"
                    >
                        Use token
                    </button>
                </div>
            )}

            <p className="text-[11px] text-stone-500 leading-relaxed">
                Test accounts in <code className="text-stone-400">sawi_db</code>:{' '}
                <span className="text-stone-300">rabiyathbeevi859@gmail.com</span> (id 3 · seller, owns listings 3 &amp; 5) ·{' '}
                <span className="text-stone-300">rabiyathbeevi2201@gmail.com</span> (id 14 · buyer, has chats on both listings) ·{' '}
                <span className="text-stone-300">selvasri866@gmail.com</span> (id 15 · no chats yet).
                Open two browser tabs / log in one after another to watch both sides update live.
            </p>
        </div>
    );
}
