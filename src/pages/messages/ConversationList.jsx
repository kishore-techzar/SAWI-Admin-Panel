import { MessageSquare, Search, RefreshCw } from 'lucide-react';
import { getImageUrl } from '../../utils/image';
import { formatPreview, formatRelativeTime, initialsOf } from './messageHelpers';

const TABS = [
    { key: 'all', label: 'All' },
    { key: 'buying', label: 'Buying' },
    { key: 'selling', label: 'Selling' },
];

export default function ConversationList({
    conversations,
    counts,
    tab,
    onTabChange,
    search,
    onSearchChange,
    loading,
    selectedId,
    onSelect,
    pagination,
    onLoadMore,
    onRefresh,
}) {
    const empty = !loading && conversations.length === 0;

    return (
        <div className="rounded-2xl border border-[#ffffff14] bg-[#0D0C0C] flex flex-col h-[calc(100vh-230px)] min-h-[560px] overflow-hidden">
            {/* Header */}
            <div className="p-4 pb-3 border-b border-[#ffffff10]">
                <div className="flex items-center justify-between gap-3 mb-3">
                    <div>
                        <p className="text-[10px] uppercase tracking-[0.18em] text-[#EECF8F]/80 font-semibold">
                            Mobile Screen 1
                        </p>
                        <h2 className="text-lg font-semibold text-white font-['Outfit']">Messages</h2>
                    </div>
                    <button
                        type="button"
                        onClick={onRefresh}
                        title="Refresh conversations"
                        className="w-8 h-8 rounded-full border border-[#ffffff1a] bg-[#151515] text-stone-300 hover:text-white hover:border-[#EECF8F]/50 transition flex items-center justify-center"
                    >
                        <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                </div>

                {/* Tabs */}
                <div className="flex items-center gap-2 flex-wrap">
                    {TABS.map((item) => {
                        const isActive = tab === item.key;
                        const stat = counts?.[item.key] || { total: 0, unread: 0 };
                        return (
                            <button
                                key={item.key}
                                type="button"
                                onClick={() => onTabChange(item.key)}
                                className={`h-8 px-3.5 rounded-full text-xs font-medium border transition inline-flex items-center gap-1.5 ${
                                    isActive
                                        ? 'bg-[#EECF8F] text-[#1a0b0d] border-[#EECF8F] font-semibold'
                                        : 'bg-transparent text-stone-300 border-[#ffffff24] hover:border-[#EECF8F]/50 hover:text-white'
                                }`}
                            >
                                {item.label}
                                <span className={`text-[10px] ${isActive ? 'text-[#1a0b0d]/70' : 'text-stone-500'}`}>
                                    {stat.total ?? 0}
                                </span>
                                {stat.unread > 0 && item.key === tab && (
                                    <span
                                        className={`text-[10px] font-bold px-1.5 rounded-full ${
                                            isActive ? 'bg-[#46050D] text-white' : 'bg-[#46050D] text-white'
                                        }`}
                                    >
                                        {stat.unread}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Search */}
                <div className="relative mt-3">
                    <Search className="w-3.5 h-3.5 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search user, listing or message…"
                        className="w-full h-9 pl-8 pr-3 rounded-full bg-[#141414] border border-[#ffffff1a] text-xs text-white placeholder:text-stone-600 focus:outline-none focus:border-[#EECF8F]/50"
                    />
                </div>
            </div>

            {/* Rows */}
            <div className="flex-1 overflow-y-auto">
                {loading && conversations.length === 0 && (
                    <div className="p-6 text-center text-xs text-stone-500">Loading conversations…</div>
                )}

                {empty && (
                    <div className="h-full flex flex-col items-center justify-center text-center px-8 py-10">
                        <div className="w-14 h-14 rounded-full border border-[#ffffff14] bg-[#141414] flex items-center justify-center mb-3">
                            <MessageSquare className="w-6 h-6 text-[#EECF8F]/70" />
                        </div>
                        <p className="text-sm font-semibold text-white">No Messages Yet</p>
                        <p className="text-[11px] text-stone-500 mt-1 leading-relaxed">
                            When you message a seller or a buyer contacts you, chats will show up here.
                        </p>
                    </div>
                )}

                {conversations.map((conversation) => {
                    const counterpart = conversation.counterpart || {};
                    const listing = conversation.listing || {};
                    const lastMessage = conversation.last_message;
                    const isActive = Number(selectedId) === Number(conversation.id);
                    const avatar = getImageUrl(counterpart.avatar_url);
                    const unread = Number(conversation.unread_count || 0);

                    return (
                        <button
                            key={conversation.id}
                            type="button"
                            onClick={() => onSelect(conversation.id)}
                            className={`w-full text-left px-4 py-3.5 border-b border-[#ffffff0c] transition flex gap-3 ${
                                isActive ? 'bg-[#2a0308] border-l-2 border-l-[#EECF8F]' : 'hover:bg-[#151011]'
                            }`}
                        >
                            <div className="relative shrink-0">
                                <div className="w-11 h-11 rounded-full overflow-hidden border border-[#ffffff1a] bg-[#1a1a1a] flex items-center justify-center">
                                    {avatar ? (
                                        <img src={avatar} alt={counterpart.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <span className="text-xs font-bold text-[#EECF8F]">
                                            {initialsOf(counterpart.name)}
                                        </span>
                                    )}
                                </div>
                                {counterpart.is_active_now && (
                                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0D0C0C]" />
                                )}
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                    <p className="text-sm font-semibold text-white truncate">
                                        {counterpart.name || 'Unknown user'}
                                    </p>
                                    <span
                                        className={`shrink-0 text-[9px] font-semibold px-1.5 py-0.5 rounded-full border ${
                                            conversation.role === 'buyer'
                                                ? 'border-[#EECF8F]/60 text-[#EECF8F]'
                                                : 'border-emerald-400/40 text-emerald-300'
                                        }`}
                                    >
                                        {conversation.role === 'buyer' ? 'Buying' : 'Selling'}
                                    </span>
                                    <span className="ml-auto shrink-0 text-[10px] text-stone-500">
                                        {formatRelativeTime(conversation.last_message_at || conversation.updated_at)}
                                    </span>
                                </div>

                                <p className="text-[11px] text-stone-500 truncate mt-0.5">
                                    {listing.title || 'Listing'}
                                </p>

                                <div className="flex items-center gap-2 mt-0.5">
                                    <p
                                        className={`text-xs truncate flex-1 ${
                                            unread > 0 ? 'text-stone-100 font-medium' : 'text-stone-400'
                                        }`}
                                    >
                                        {formatPreview(lastMessage)}
                                    </p>
                                    {unread > 0 && (
                                        <span className="shrink-0 min-w-[18px] h-[18px] px-1 rounded-full bg-[#b3121f] text-white text-[10px] font-bold flex items-center justify-center">
                                            {unread > 99 ? '99+' : unread}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </button>
                    );
                })}

                {pagination && pagination.page < pagination.totalPages && (
                    <div className="p-3">
                        <button
                            type="button"
                            onClick={onLoadMore}
                            disabled={loading}
                            className="w-full h-9 rounded-lg border border-[#ffffff1a] text-xs text-stone-300 hover:text-white hover:bg-[#1c0205] transition disabled:opacity-50"
                        >
                            {loading ? 'Loading…' : 'Load more conversations'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
