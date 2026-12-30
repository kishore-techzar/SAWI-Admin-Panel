import { useState } from 'react';
import { ChevronDown, ChevronUp, Smartphone } from 'lucide-react';

const ROWS = [
    {
        screen: 'Messages list',
        rest: 'GET /conversations?tab=&search=&page= · GET /conversations/quick-replies',
        socket: 'message:new · conversation:updated · conversation:new · message:read · user:blocked · conversation:deleted',
    },
    {
        screen: 'Open chat thread',
        rest: 'GET /conversations/:id · GET /conversations/:id/messages?limit=50&before_id=',
        socket: 'emit conversation:join · emit message:read · listen presence:update · typing:start/stop',
    },
    {
        screen: 'Send message / image',
        rest: 'POST /conversations/:id/messages · POST /conversations/:id/messages/image',
        socket: 'emit message:send { conversation_id, text, temp_id } + Ack → server broadcasts message:new',
    },
    {
        screen: 'Chat menu (profile / block / delete)',
        rest: 'GET /users/:id/profile · POST|DELETE /conversations/:id/block · DELETE /conversations/:id',
        socket: 'user:blocked · conversation:updated { is_blocked }',
    },
    {
        screen: 'Mark sold (seller)',
        rest: 'POST /conversations/:id/deal/mark-sold { } (no final-price prompt in UI)',
        socket: 'message:new (system) · deal:updated { event: "marked_sold" }',
    },
    {
        screen: 'Review prompt (buyer)',
        rest: 'GET /reviews/pending · POST /conversations/:id/deal/review · POST /conversations/:id/deal/dismiss-review · POST /conversations/:id/deal/decline',
        socket: 'deal:updated { event: "reviewed" | "review_dismissed" | "declined" }',
    },
];

export default function ScreenApiMap() {
    const [open, setOpen] = useState(true);

    return (
        <div className="rounded-2xl border border-[#ffffff14] bg-[#0D0C0C] overflow-hidden">
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="w-full flex items-center justify-between px-4 py-3 border-b border-[#ffffff10]"
            >
                <span className="flex items-center gap-2 text-xs font-semibold text-white">
                    <Smartphone className="w-4 h-4 text-[#EECF8F]" />
                    Figma screen → API / socket map
                </span>
                {open ? (
                    <ChevronUp className="w-4 h-4 text-stone-400" />
                ) : (
                    <ChevronDown className="w-4 h-4 text-stone-400" />
                )}
            </button>

            {open && (
                <div className="divide-y divide-[#ffffff0a]">
                    {ROWS.map((row) => (
                        <div key={row.screen} className="px-4 py-2.5">
                            <p className="text-[11px] font-semibold text-[#EECF8F]">{row.screen}</p>
                            <p className="text-[10px] text-stone-400 mt-1 leading-relaxed break-words">
                                <span className="text-stone-500">REST:</span> {row.rest}
                            </p>
                            <p className="text-[10px] text-stone-400 mt-0.5 leading-relaxed break-words">
                                <span className="text-stone-500">SOCKET:</span> {row.socket}
                            </p>
                        </div>
                    ))}
                    <div className="px-4 py-2.5 text-[10px] text-stone-500 leading-relaxed">
                        Full handoff guide: <code className="text-stone-300">sawi_backend/docs/MESSAGING_API.md</code>{' '}
                        &amp; <code className="text-stone-300">docs/MOBILE_MESSAGING_HANDOFF.md</code>
                    </div>
                </div>
            )}
        </div>
    );
}
