import { useLayoutEffect, useRef, useState } from 'react';
import {
    AlertTriangle,
    Ban,
    Check,
    CheckCheck,
    ChevronRight,
    Image as ImageIcon,
    Lock,
    MoreHorizontal,
    RefreshCw,
    Send,
    ShieldCheck,
    Star,
    Trash2,
    UserRound,
    X,
} from 'lucide-react';
import { getImageUrl } from '../../utils/image';
import { getApiErrorMessage, messageApi } from '../../api/message.api';
import { useToast } from '../../context/ToastContext';
import {
    formatDayLabel,
    formatPrice,
    formatTime,
    initialsOf,
    presenceLabel,
} from './messageHelpers';
import UserProfileModal from './UserProfileModal';

const isVideoPath = (value) => /\.(mp4|webm|mov)(\?.*)?$/i.test(String(value || ''));

function MediaThumb({ path, alt, className = '' }) {
    const url = getImageUrl(path);
    if (!url) {
        return (
            <div className={`bg-[#1a1a1a] flex items-center justify-center ${className}`}>
                <ImageIcon className="w-4 h-4 text-stone-600" />
            </div>
        );
    }
    if (isVideoPath(path)) {
        return <video src={url} muted playsInline className={`object-cover ${className}`} />;
    }
    return <img src={url} alt={alt} className={`object-cover ${className}`} />;
}

export default function ChatThread({
    conversation,
    conversationLoading,
    messages,
    pendingMessages,
    messagesLoading,
    olderState,
    onLoadOlder,
    typing,
    lastReadByOtherId,
    quickReplies,
    sendMode,
    onSendModeChange,
    socketConnected,
    onSendText,
    onSendImage,
    onTypingStart,
    onTypingStop,
    onRetryPending,
    onRefresh,
    onDeleted,
}) {
    const { showToast } = useToast();

    const [input, setInput] = useState('');
    const [menuOpen, setMenuOpen] = useState(false);
    const [busyAction, setBusyAction] = useState(null);
    const [reviewOpen, setReviewOpen] = useState(false);
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [markSold, setMarkSold] = useState({ open: false, price: '', submitting: false });
    const [profileState, setProfileState] = useState({ open: false, loading: false, data: null });

    const scrollRef = useRef(null);
    const preserveScrollRef = useRef(null);
    const fileInputRef = useRef(null);

    const counterpart = conversation?.counterpart || {};
    const listing = conversation?.listing || {};
    const deal = conversation?.deal || null;
    const permissions = conversation?.permissions || {};
    const isBlocked = Boolean(conversation?.is_blocked);
    const blockedByMe = Boolean(conversation?.is_blocked_by_me);
    const blockedByOther = Boolean(conversation?.is_blocked_by_other);

    /* ------------------------------ Scroll handling ----------------------------- */
    useLayoutEffect(() => {
        const el = scrollRef.current;
        if (!el) return;
        if (preserveScrollRef.current) {
            const { height, top } = preserveScrollRef.current;
            preserveScrollRef.current = null;
            el.scrollTop = el.scrollHeight - height + top;
            return;
        }
        el.scrollTop = el.scrollHeight;
    }, [messages, pendingMessages, conversation?.id]);

    /* --------------------------------- Actions ---------------------------------- */
    const handleSend = () => {
        const text = input.trim();
        if (!text) return;
        setInput('');
        onTypingStop();
        onSendText(text);
    };

    const handleInputChange = (event) => {
        const value = event.target.value;
        setInput(value);
        if (value.trim()) onTypingStart();
        else onTypingStop();
    };

    const handleKeyDown = (event) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            handleSend();
        }
    };

    const handleLoadOlder = () => {
        const el = scrollRef.current;
        if (el) {
            preserveScrollRef.current = { height: el.scrollHeight, top: el.scrollTop };
        }
        onLoadOlder();
    };

    const handlePickImage = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;
        setBusyAction('image');
        try {
            await onSendImage(file);
        } finally {
            setBusyAction(null);
        }
    };

    const handleViewProfile = async () => {
        setMenuOpen(false);
        if (!counterpart.id) return;
        setProfileState({ open: true, loading: true, data: null });
        try {
            const data = await messageApi.getUserProfile(counterpart.id);
            setProfileState({ open: true, loading: false, data });
        } catch (err) {
            setProfileState({ open: false, loading: false, data: null });
            showToast(getApiErrorMessage(err), 'error');
        }
    };

    const handleToggleBlock = async () => {
        setMenuOpen(false);
        setBusyAction('block');
        try {
            if (blockedByMe) {
                await messageApi.unblockConversationUser(conversation.id);
                showToast(`Unblocked ${counterpart.name || 'user'}`, 'success');
            } else {
                await messageApi.blockConversationUser(conversation.id);
                showToast(`Blocked ${counterpart.name || 'user'}`, 'success');
            }
            onRefresh();
        } catch (err) {
            showToast(getApiErrorMessage(err), 'error');
        } finally {
            setBusyAction(null);
        }
    };

    const handleUnblockFooter = async () => {
        setBusyAction('block');
        try {
            await messageApi.unblockConversationUser(conversation.id);
            showToast(`Unblocked ${counterpart.name || 'user'}`, 'success');
            onRefresh();
        } catch (err) {
            showToast(getApiErrorMessage(err), 'error');
        } finally {
            setBusyAction(null);
        }
    };

    const handleDelete = async () => {
        setMenuOpen(false);
        if (!window.confirm('Delete this chat for you? It reappears if a new message arrives.')) return;
        setBusyAction('delete');
        try {
            await messageApi.deleteConversation(conversation.id);
            showToast('Chat deleted', 'success');
            onDeleted();
        } catch (err) {
            showToast(getApiErrorMessage(err), 'error');
        } finally {
            setBusyAction(null);
        }
    };

    const handleMarkSold = async () => {
        setMarkSold((prev) => ({ ...prev, submitting: true }));
        try {
            const priceValue = markSold.price.trim();
            const payload = priceValue === '' ? {} : { final_price: Number(priceValue) };
            const data = await messageApi.markSold(conversation.id, payload);
            showToast(
                data.already_marked ? 'Item is already marked as sold' : 'Listing marked as sold',
                'success'
            );
            setMarkSold({ open: false, price: '', submitting: false });
            onRefresh();
        } catch (err) {
            showToast(getApiErrorMessage(err), 'error');
            setMarkSold((prev) => ({ ...prev, submitting: false }));
        }
    };

    const handleDismissReview = async () => {
        setBusyAction('dismiss');
        try {
            await messageApi.dismissReview(conversation.id);
            showToast('Review prompt dismissed', 'success');
            onRefresh();
        } catch (err) {
            showToast(getApiErrorMessage(err), 'error');
        } finally {
            setBusyAction(null);
        }
    };

    const handleDeclineDeal = async () => {
        if (!window.confirm("Confirm you didn't buy this item? The seller can mark it as sold again later.")) {
            return;
        }
        setBusyAction('decline');
        try {
            await messageApi.declineDeal(conversation.id, {});
            showToast('Deal declined', 'success');
            onRefresh();
        } catch (err) {
            showToast(getApiErrorMessage(err), 'error');
        } finally {
            setBusyAction(null);
        }
    };

    const handleSubmitReview = async () => {
        setBusyAction('review');
        try {
            await messageApi.submitReview(conversation.id, {
                rating,
                comment: comment.trim() || undefined,
            });
            showToast('Thanks for your review', 'success');
            setReviewOpen(false);
            setComment('');
            onRefresh();
        } catch (err) {
            showToast(getApiErrorMessage(err), 'error');
        } finally {
            setBusyAction(null);
        }
    };

    /* ------------------------------- Render states ------------------------------ */
    if (!conversation) {
        return (
            <div className="rounded-2xl border border-[#ffffff14] bg-[#0D0C0C] flex flex-col h-[calc(100vh-230px)] min-h-[560px] items-center justify-center text-center px-8">
                {conversationLoading ? (
                    <p className="text-xs text-stone-500">Opening conversation…</p>
                ) : (
                    <>
                        <div className="w-14 h-14 rounded-full border border-[#ffffff14] bg-[#141414] flex items-center justify-center mb-3">
                            <Send className="w-6 h-6 text-[#EECF8F]/70" />
                        </div>
                        <p className="text-sm font-semibold text-white">Select a conversation</p>
                        <p className="text-[11px] text-stone-500 mt-1 max-w-xs leading-relaxed">
                            Pick a chat from the list to see the mobile thread, listing card, deal &amp; review
                            prompts and live socket events.
                        </p>
                    </>
                )}
            </div>
        );
    }

    const isBuyer = conversation.role === 'buyer';
    const showReviewPrompt =
        Boolean(permissions.can_review) &&
        deal?.status === 'marked_sold' &&
        !deal?.review_dismissed &&
        !deal?.has_review;
    const showMarkSold = Boolean(permissions.can_mark_sold) && !isBlocked;

    return (
        <div className="rounded-2xl border border-[#ffffff14] bg-[#0D0C0C] flex flex-col h-[calc(100vh-230px)] min-h-[560px] overflow-hidden relative">
            {/* Chat header */}
            <div className="px-4 py-3 border-b border-[#ffffff10] flex items-center gap-3 relative">
                <div className="min-w-0 flex items-center gap-3 flex-1">
                    <div className="relative shrink-0">
                        <div className="w-10 h-10 rounded-full overflow-hidden border border-[#ffffff1a] bg-[#1a1a1a] flex items-center justify-center">
                            {counterpart.avatar_url ? (
                                <MediaThumb
                                    path={counterpart.avatar_url}
                                    alt={counterpart.name}
                                    className="w-full h-full"
                                />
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
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <p className="text-sm font-semibold text-white truncate">
                                {counterpart.name || 'Unknown user'}
                            </p>
                            <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-full border border-[#ffffff24] text-stone-400">
                                {isBuyer ? 'You are Buying' : 'You are Selling'} · #{conversation.id}
                            </span>
                        </div>
                        <p
                            className={`text-[11px] ${
                                counterpart.is_active_now ? 'text-emerald-400' : 'text-stone-500'
                            }`}
                        >
                            {presenceLabel(counterpart)}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => setMenuOpen((v) => !v)}
                    className="w-9 h-9 rounded-full border border-[#ffffff1a] bg-[#141414] text-stone-300 hover:text-white hover:border-[#EECF8F]/50 transition flex items-center justify-center shrink-0"
                    title="Chat menu"
                >
                    <MoreHorizontal className="w-4 h-4" />
                </button>

                {menuOpen && (
                    <>
                        <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                        <div className="absolute right-4 top-14 z-20 w-48 rounded-xl border border-[#ffffff1f] bg-[#120a0b] shadow-2xl py-1.5">
                            <button
                                type="button"
                                onClick={handleViewProfile}
                                className="w-full px-3.5 py-2 text-left text-xs text-stone-200 hover:bg-[#1f0609] flex items-center gap-2"
                            >
                                <UserRound className="w-3.5 h-3.5 text-stone-400" />
                                View Profile
                            </button>
                            <button
                                type="button"
                                onClick={handleToggleBlock}
                                disabled={busyAction === 'block'}
                                className={`w-full px-3.5 py-2 text-left text-xs hover:bg-[#1f0609] flex items-center gap-2 disabled:opacity-50 ${
                                    blockedByMe ? 'text-emerald-300' : 'text-[#ff6b6b]'
                                }`}
                            >
                                <Ban className="w-3.5 h-3.5" />
                                {blockedByMe ? 'Unblock User' : 'Block User'}
                            </button>
                            <button
                                type="button"
                                onClick={handleDelete}
                                disabled={busyAction === 'delete'}
                                className="w-full px-3.5 py-2 text-left text-xs text-[#ff6b6b] hover:bg-[#1f0609] flex items-center gap-2 disabled:opacity-50"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete Chat
                            </button>
                        </div>
                    </>
                )}
            </div>

            {/* Listing card */}
            <div className="px-4 pt-3">
                <div className="flex items-center gap-3 rounded-xl border border-[#ffffff1a] bg-[#141011] p-2.5">
                    <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 border border-[#ffffff12]">
                        <MediaThumb path={listing.primary_image} alt={listing.title} className="w-full h-full" />
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-white truncate">{listing.title}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                            <p className="text-xs font-semibold text-[#EECF8F]">
                                {formatPrice(listing.price, listing.currency)}
                            </p>
                            <span
                                className={`text-[9px] font-semibold px-1.5 py-0.5 rounded-full border ${
                                    listing.status === 'sold'
                                        ? 'border-rose-400/40 text-rose-300'
                                        : 'border-emerald-400/40 text-emerald-300'
                                }`}
                            >
                                {listing.status === 'sold' ? 'SOLD' : 'ACTIVE'}
                            </span>
                            <span className="text-[10px] text-stone-500">Listing #{listing.id}</span>
                        </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-stone-500 shrink-0" />
                </div>
            </div>

            {/* Deal / mark sold area */}
            {(deal || showMarkSold) && (
                <div className="px-4 pt-3 space-y-2">
                    {deal?.status === 'marked_sold' && (
                        <div className="rounded-xl border border-[#EECF8F]/30 bg-[#EECF8F]/5 px-3 py-2 text-[11px] text-[#f2dcae] flex items-start gap-2">
                            <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#EECF8F]" />
                            <span>
                                {isBuyer
                                    ? `${counterpart.name || 'Seller'} marked this item as sold to you.`
                                    : `You marked this item as sold to ${counterpart.name || 'buyer'}. Waiting for buyer confirmation.`}
                                {deal.final_price != null && (
                                    <> · Final price {formatPrice(deal.final_price, deal.currency)}</>
                                )}
                            </span>
                        </div>
                    )}

                    {deal?.status === 'declined' && (
                        <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 px-3 py-2 text-[11px] text-rose-200 flex items-start gap-2">
                            <AlertTriangle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                            <span>
                                Buyer confirmed they didn&apos;t buy this item.
                                {isBuyer ? '' : ' You can mark it as sold again.'}
                            </span>
                        </div>
                    )}

                    {deal?.status === 'completed' && (
                        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-3 py-2 text-[11px] text-emerald-200 flex items-start gap-2">
                            <ShieldCheck className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                            <span className="flex items-center gap-1.5 flex-wrap">
                                Deal completed.
                                {deal.review && (
                                    <>
                                        Review:
                                        <span className="inline-flex items-center gap-0.5 text-[#EECF8F]">
                                            <Star className="w-3 h-3 fill-[#EECF8F]" />
                                            {deal.review.rating}
                                        </span>
                                        {deal.review.comment ? `“${deal.review.comment}”` : ''}
                                    </>
                                )}
                            </span>
                        </div>
                    )}

                    {showReviewPrompt && !reviewOpen && (
                        <div className="rounded-xl border border-[#EECF8F]/35 bg-gradient-to-br from-[#1a0d0f] to-[#120809] p-3">
                            <p className="text-xs font-semibold text-white">
                                How Was Your Deal With {counterpart.name || 'the seller'}?
                            </p>
                            <p className="text-[11px] text-stone-400 mt-0.5">
                                Rate your purchase. Your review appears on {counterpart.name || 'the seller'}&apos;s
                                profile.
                            </p>
                            <div className="flex items-center gap-2 mt-2.5 flex-wrap">
                                <button
                                    type="button"
                                    onClick={() => setReviewOpen(true)}
                                    className="h-8 px-4 rounded-lg text-xs font-semibold bg-gradient-to-r from-[#7a101b] to-[#46050D] border border-[#EECF8F]/50 text-white hover:brightness-110 transition"
                                >
                                    Rate now
                                </button>
                                <button
                                    type="button"
                                    onClick={handleDismissReview}
                                    disabled={busyAction === 'dismiss'}
                                    className="h-8 px-4 rounded-lg text-xs font-medium border border-[#ffffff2a] text-stone-200 hover:bg-white/5 transition disabled:opacity-50"
                                >
                                    Not now
                                </button>
                                <button
                                    type="button"
                                    onClick={handleDeclineDeal}
                                    disabled={busyAction === 'decline'}
                                    className="h-8 px-2 text-xs text-stone-400 hover:text-rose-300 transition disabled:opacity-50"
                                >
                                    I didn&apos;t buy this item
                                </button>
                            </div>
                        </div>
                    )}

                    {showReviewPrompt && reviewOpen && (
                        <div className="rounded-xl border border-[#EECF8F]/35 bg-[#140c0d] p-3 space-y-2.5">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-semibold text-white">
                                    Rate Your Deal With {counterpart.name || 'the seller'}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => setReviewOpen(false)}
                                    className="text-stone-400 hover:text-white"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            </div>
                            <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((value) => (
                                    <button
                                        key={value}
                                        type="button"
                                        onClick={() => setRating(value)}
                                        title={`${value} star${value > 1 ? 's' : ''}`}
                                    >
                                        <Star
                                            className={`w-6 h-6 transition ${
                                                value <= rating
                                                    ? 'fill-[#EECF8F] text-[#EECF8F]'
                                                    : 'text-stone-600'
                                            }`}
                                        />
                                    </button>
                                ))}
                                <span className="text-[11px] text-stone-400 ml-2">{rating}.0</span>
                            </div>
                            <textarea
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                maxLength={500}
                                rows={2}
                                placeholder="Comment (optional, max 500 chars)"
                                className="w-full rounded-lg bg-[#0c0c0c] border border-[#ffffff1a] px-2.5 py-2 text-xs text-white placeholder:text-stone-600 focus:outline-none focus:border-[#EECF8F]/50 resize-none"
                            />
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={handleSubmitReview}
                                    disabled={busyAction === 'review'}
                                    className="h-8 px-4 rounded-lg text-xs font-semibold bg-gradient-to-r from-[#7a101b] to-[#46050D] border border-[#EECF8F]/50 text-white hover:brightness-110 transition disabled:opacity-50"
                                >
                                    {busyAction === 'review' ? 'Submitting…' : 'Submit review'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setReviewOpen(false)}
                                    className="h-8 px-3 rounded-lg text-xs text-stone-400 hover:text-white"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}

                    {showMarkSold && (
                        <div className="rounded-xl border border-[#ffffff1a] bg-[#141011] px-3 py-2.5 flex items-center justify-between gap-3">
                            <div>
                                <p className="text-xs font-medium text-white">Sold this item to this buyer?</p>
                                <p className="text-[10px] text-stone-500">
                                    Buyer will get the review prompt · POST /conversations/:id/deal/mark-sold
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() =>
                                    setMarkSold({
                                        open: true,
                                        price: String(deal?.final_price ?? listing.price ?? ''),
                                        submitting: false,
                                    })
                                }
                                className="h-8 px-3.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-[#7a101b] to-[#46050D] border border-[#EECF8F]/40 text-white hover:brightness-110 transition shrink-0"
                            >
                                Mark as sold
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
                {olderState?.hasMore && (
                    <div className="text-center">
                        <button
                            type="button"
                            onClick={handleLoadOlder}
                            disabled={olderState.loading}
                            className="text-[11px] text-[#EECF8F] hover:underline disabled:opacity-50"
                        >
                            {olderState.loading ? 'Loading older messages…' : 'Load older messages'}
                        </button>
                    </div>
                )}

                {messagesLoading && messages.length === 0 && (
                    <div className="text-center text-xs text-stone-500 py-6">Loading messages…</div>
                )}

                {!messagesLoading && messages.length === 0 && pendingMessages.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-center py-8">
                        <p className="text-sm font-semibold text-white">Say Hi To {counterpart.name || 'them'}</p>
                        <p className="text-[11px] text-stone-500 mt-1 max-w-xs leading-relaxed">
                            Ask about the item or pick a quick reply below.
                        </p>
                    </div>
                )}

                {messages.map((message, index) => {
                    const dayLabel = formatDayLabel(message.created_at);
                    const previousMessage = messages[index - 1];
                    const showDay =
                        !previousMessage ||
                        formatDayLabel(previousMessage.created_at) !== dayLabel;
                    const isSystem = message.type === 'system';
                    const mine = Boolean(message.is_mine);
                    const readByOther = mine && message.id <= Number(lastReadByOtherId || 0);

                    return (
                        <div key={`msg-${message.id}`}>
                            {showDay && (
                                <div className="flex items-center gap-3 my-3">
                                    <div className="h-px flex-1 bg-[#ffffff12]" />
                                    <span className="text-[10px] text-stone-500">{dayLabel}</span>
                                    <div className="h-px flex-1 bg-[#ffffff12]" />
                                </div>
                            )}

                            {isSystem ? (
                                <div className="flex justify-center my-2">
                                    <span className="text-[10px] text-stone-400 bg-[#ffffff0a] border border-[#ffffff14] rounded-full px-3 py-1 text-center">
                                        {message.text}
                                    </span>
                                </div>
                            ) : (
                                <div className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                                    <div
                                        className={`max-w-[78%] rounded-2xl px-3 py-2 border ${
                                            mine
                                                ? 'bg-gradient-to-br from-[#6a0914] to-[#46050D] border-[#8a1a25] rounded-br-md'
                                                : 'bg-[#1b1b1e] border-[#ffffff14] rounded-bl-md'
                                        }`}
                                    >
                                        {message.type === 'image' && message.image_url && (
                                            <a
                                                href={getImageUrl(message.image_url)}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="block mb-1.5"
                                            >
                                                <img
                                                    src={getImageUrl(message.image_url)}
                                                    alt="Attachment"
                                                    className="rounded-xl max-h-56 w-auto object-cover border border-[#ffffff14]"
                                                />
                                            </a>
                                        )}
                                        {message.text && (
                                            <p className="text-xs text-white whitespace-pre-wrap break-words leading-relaxed">
                                                {message.text}
                                            </p>
                                        )}
                                        <div
                                            className={`flex items-center gap-1 mt-1 text-[9px] ${
                                                mine ? 'text-stone-300/70 justify-end' : 'text-stone-500'
                                            }`}
                                        >
                                            <span>{formatTime(message.created_at)}</span>
                                            {mine &&
                                                (readByOther ? (
                                                    <CheckCheck
                                                        className="w-3 h-3 text-[#EECF8F]"
                                                        title="Read"
                                                    />
                                                ) : (
                                                    <Check className="w-3 h-3" title="Sent" />
                                                ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}

                {/* Optimistic (socket pending) messages */}
                {pendingMessages.map((pending) => (
                    <div key={pending.temp_id} className="flex justify-end">
                        <div
                            className={`max-w-[78%] rounded-2xl rounded-br-md px-3 py-2 border ${
                                pending.status === 'failed'
                                    ? 'bg-[#2a0d10] border-rose-500/50'
                                    : 'bg-gradient-to-br from-[#6a0914] to-[#46050D] border-[#8a1a25] opacity-80'
                            }`}
                        >
                            <p className="text-xs text-white whitespace-pre-wrap break-words leading-relaxed">
                                {pending.text}
                            </p>
                            <div className="flex items-center justify-end gap-1 mt-1 text-[9px]">
                                {pending.status === 'failed' ? (
                                    <button
                                        type="button"
                                        onClick={() => onRetryPending(pending)}
                                        className="text-rose-300 hover:text-rose-200 flex items-center gap-1"
                                    >
                                        <RefreshCw className="w-2.5 h-2.5" />
                                        {pending.error || 'Failed'} · Tap to retry
                                    </button>
                                ) : (
                                    <span className="text-stone-300/70">Sending…</span>
                                )}
                            </div>
                        </div>
                    </div>
                ))}

                {typing && (
                    <div className="flex justify-start">
                        <div className="rounded-2xl rounded-bl-md bg-[#1b1b1e] border border-[#ffffff14] px-3 py-2 text-[11px] text-stone-400 italic">
                            {counterpart.name || 'User'} is typing…
                        </div>
                    </div>
                )}
            </div>

            {/* Footer: blocked states or composer */}
            {blockedByMe ? (
                <div className="px-4 py-3 border-t border-[#ffffff10] flex items-center justify-between gap-3">
                    <p className="text-xs text-stone-300 flex items-center gap-2">
                        <Lock className="w-3.5 h-3.5 text-stone-500" />
                        You blocked {counterpart.name || 'this user'}.
                    </p>
                    <button
                        type="button"
                        onClick={handleUnblockFooter}
                        disabled={busyAction === 'block'}
                        className="h-9 px-5 rounded-lg text-xs font-semibold border border-[#ffffff3a] text-white hover:bg-white/5 transition disabled:opacity-50"
                    >
                        Unblock
                    </button>
                </div>
            ) : blockedByOther || isBlocked ? (
                <div className="px-4 py-3 border-t border-[#ffffff10]">
                    <p className="text-xs text-rose-300 flex items-center gap-2">
                        <Ban className="w-3.5 h-3.5" />
                        {counterpart.name || 'This user'} has blocked you. You can&apos;t send messages.
                    </p>
                </div>
            ) : (
                <div className="border-t border-[#ffffff10] px-4 py-3 space-y-2.5">
                    {isBuyer && (
                        <div className="rounded-lg border border-[#EECF8F]/25 bg-[#EECF8F]/5 px-3 py-2 text-[10px] text-stone-300 flex items-start gap-2">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#EECF8F] mt-0.5 shrink-0" />
                            Meet in a public place and check the item before paying. Never send money in advance.
                        </div>
                    )}

                    {quickReplies.length > 0 && !input.trim() && (
                        <div className="flex items-center gap-2 flex-wrap">
                            {quickReplies.map((reply) => (
                                <button
                                    key={reply}
                                    type="button"
                                    onClick={() => onSendText(reply)}
                                    className="h-7 px-3 rounded-full border border-[#ffffff24] text-[11px] text-stone-200 hover:border-[#EECF8F]/60 hover:text-white transition"
                                >
                                    {reply}
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="flex items-center gap-2">
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/avif,image/heic"
                            className="hidden"
                            onChange={handlePickImage}
                        />
                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={busyAction === 'image'}
                            title="Send image"
                            className="w-10 h-10 rounded-full border border-[#ffffff1a] bg-[#141414] text-stone-300 hover:text-white hover:border-[#EECF8F]/50 transition flex items-center justify-center shrink-0 disabled:opacity-50"
                        >
                            <ImageIcon className="w-4 h-4" />
                        </button>

                        <textarea
                            value={input}
                            onChange={handleInputChange}
                            onKeyDown={handleKeyDown}
                            onBlur={onTypingStop}
                            rows={1}
                            placeholder="Message..."
                            className="flex-1 min-h-[42px] max-h-28 resize-none rounded-xl bg-[#141414] border border-[#ffffff1a] px-3.5 py-2.5 text-xs text-white placeholder:text-stone-600 focus:outline-none focus:border-[#EECF8F]/50"
                        />

                        <button
                            type="button"
                            onClick={handleSend}
                            disabled={!input.trim()}
                            title="Send"
                            className="w-10 h-10 rounded-full bg-gradient-to-br from-[#b3121f] to-[#6a0914] border border-[#EECF8F]/40 text-white flex items-center justify-center hover:brightness-110 transition shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </div>

                    <div className="flex items-center justify-between gap-3 text-[10px] text-stone-500">
                        <div className="flex items-center gap-1.5">
                            <span>Send via</span>
                            {['socket', 'rest'].map((mode) => (
                                <button
                                    key={mode}
                                    type="button"
                                    onClick={() => onSendModeChange(mode)}
                                    className={`px-2 py-0.5 rounded-full border transition ${
                                        sendMode === mode
                                            ? 'border-[#EECF8F]/60 text-[#EECF8F] bg-[#EECF8F]/10'
                                            : 'border-[#ffffff1a] text-stone-400 hover:text-stone-200'
                                    }`}
                                >
                                    {mode === 'socket' ? 'Socket (message:send)' : 'REST (POST /messages)'}
                                </button>
                            ))}
                        </div>
                        <span>
                            {sendMode === 'socket' && !socketConnected
                                ? 'Socket offline → falls back to REST'
                                : 'Enter to send · Shift+Enter new line'}
                        </span>
                    </div>
                </div>
            )}

            {/* Mark sold modal */}
            {markSold.open && (
                <div className="absolute inset-0 z-30 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="w-full max-w-xs rounded-2xl border border-[#ffffff1a] bg-[#120d0e] p-4 space-y-3">
                        <p className="text-sm font-semibold text-white">
                            Mark as sold to {counterpart.name || 'buyer'}?
                        </p>
                        <p className="text-[11px] text-stone-400 leading-relaxed">
                            Listing status becomes <span className="text-rose-300">sold</span>, a system message is
                            added and the buyer gets the review prompt.
                        </p>
                        <div>
                            <label className="block text-[11px] text-stone-400 mb-1">
                                Final price ({listing.currency || 'AED'})
                            </label>
                            <input
                                type="number"
                                min="0"
                                value={markSold.price}
                                onChange={(e) =>
                                    setMarkSold((prev) => ({ ...prev, price: e.target.value }))
                                }
                                className="w-full h-10 px-3 rounded-lg bg-[#0c0c0c] border border-[#ffffff1a] text-sm text-white focus:outline-none focus:border-[#EECF8F]/50"
                            />
                        </div>
                        <div className="flex items-center justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setMarkSold({ open: false, price: '', submitting: false })}
                                className="h-9 px-3 rounded-lg text-xs text-stone-300 hover:text-white"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={handleMarkSold}
                                disabled={markSold.submitting}
                                className="h-9 px-4 rounded-lg text-xs font-semibold bg-gradient-to-r from-[#7a101b] to-[#46050D] border border-[#EECF8F]/50 text-white hover:brightness-110 transition disabled:opacity-50"
                            >
                                {markSold.submitting ? 'Marking…' : 'Confirm'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <UserProfileModal
                open={profileState.open}
                loading={profileState.loading}
                profile={profileState.data}
                onClose={() => setProfileState({ open: false, loading: false, data: null })}
            />
        </div>
    );
}
