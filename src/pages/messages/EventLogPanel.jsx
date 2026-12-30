import { useState } from 'react';
import { Activity, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';

const DIR_STYLES = {
    in: 'text-sky-300 border-sky-500/30 bg-sky-500/10',
    out: 'text-[#EECF8F] border-[#EECF8F]/30 bg-[#EECF8F]/10',
    ack: 'text-violet-300 border-violet-500/30 bg-violet-500/10',
    rest: 'text-emerald-300 border-emerald-500/30 bg-emerald-500/10',
    error: 'text-rose-300 border-rose-500/30 bg-rose-500/10',
    system: 'text-stone-400 border-stone-500/30 bg-stone-500/10',
};

const DIR_LABELS = {
    in: 'SOCKET IN',
    out: 'SOCKET OUT',
    ack: 'ACK',
    rest: 'REST',
    error: 'ERROR',
    system: 'LIFECYCLE',
};

const stringify = (payload) => {
    if (payload === undefined) return '';
    try {
        return JSON.stringify(payload, null, 2);
    } catch {
        return String(payload);
    }
};

export default function EventLogPanel({ events, onClear, socketStatus }) {
    const [expandedId, setExpandedId] = useState(null);
    const [collapsed, setCollapsed] = useState(false);

    return (
        <div className="rounded-2xl border border-[#ffffff14] bg-[#0D0C0C] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#ffffff10]">
                <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-[#EECF8F]" />
                    <div>
                        <p className="text-xs font-semibold text-white">Live socket / API event log</p>
                        <p className="text-[10px] text-stone-500">
                            {events.length} event{events.length === 1 ? '' : 's'} · socket {socketStatus}
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    <button
                        type="button"
                        onClick={onClear}
                        title="Clear log"
                        className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-[#1c0205] transition"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={() => setCollapsed((v) => !v)}
                        title={collapsed ? 'Expand' : 'Collapse'}
                        className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-[#1c0205] transition"
                    >
                        {collapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                    </button>
                </div>
            </div>

            {!collapsed && (
                <div className="max-h-[380px] overflow-y-auto divide-y divide-[#ffffff0a]">
                    {events.length === 0 && (
                        <div className="p-4 text-[11px] text-stone-500 leading-relaxed">
                            Interact with the list or chat to see realtime events here. Each entry shows the event
                            name and exact payload the mobile app receives.
                        </div>
                    )}
                    {events.map((entry) => {
                        const isOpen = expandedId === entry.id;
                        return (
                            <div key={entry.id} className="px-3 py-2">
                                <button
                                    type="button"
                                    onClick={() => setExpandedId(isOpen ? null : entry.id)}
                                    className="w-full flex items-center gap-2 text-left"
                                >
                                    <span
                                        className={`shrink-0 text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                                            DIR_STYLES[entry.dir] || DIR_STYLES.system
                                        }`}
                                    >
                                        {DIR_LABELS[entry.dir] || entry.dir}
                                    </span>
                                    <span className="text-[11px] font-mono text-stone-200 truncate flex-1">
                                        {entry.event}
                                    </span>
                                    <span className="shrink-0 text-[10px] text-stone-500">
                                        {new Date(entry.at).toLocaleTimeString('en-GB', {
                                            hour: '2-digit',
                                            minute: '2-digit',
                                            second: '2-digit',
                                        })}
                                    </span>
                                </button>
                                {isOpen && entry.payload !== undefined && (
                                    <pre className="mt-2 max-h-48 overflow-auto rounded-lg bg-[#060606] border border-[#ffffff10] p-2 text-[10px] leading-relaxed text-stone-300 font-mono whitespace-pre-wrap break-all">
                                        {stringify(entry.payload)}
                                    </pre>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
