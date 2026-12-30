import { useCallback, useEffect, useRef, useState } from 'react';
/* eslint-disable react-hooks/set-state-in-effect -- this reference page intentionally
   resets its workspace state when the active mobile user / token changes. */
import { useToast } from '../../context/ToastContext';
import {
    clearMobileSession,
    getMobileSession,
    saveMobileSession,
    subscribeMobileSession,
} from '../../api/mobileSession';
import {
    getApiErrorMessage,
    messageApi,
    mobileAuthApi,
    refreshMobileToken,
} from '../../api/message.api';
import { createMessageSocket } from '../../realtime/messageSocket';
import MobileSessionPanel from './MobileSessionPanel';
import ConversationList from './ConversationList';
import ChatThread from './ChatThread';
import EventLogPanel from './EventLogPanel';
import ScreenApiMap from './ScreenApiMap';

const EMPTY_COUNTS = {
    all: { total: 0, unread: 0 },
    buying: { total: 0, unread: 0 },
    selling: { total: 0, unread: 0 },
};

export default function Messages() {
    const { showToast } = useToast();

    /* ---------------------------------- Session --------------------------------- */
    const [session, setSession] = useState(() => getMobileSession());
    const sessionRef = useRef(session);
    const [authBusy, setAuthBusy] = useState(false);

    useEffect(
        () =>
            subscribeMobileSession(() => {
                setSession(getMobileSession());
            }),
        []
    );

    /* --------------------------------- List state -------------------------------- */
    const [convTab, setConvTab] = useState('all');
    const [search, setSearch] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [conversations, setConversations] = useState([]);
    const conversationsRef = useRef(conversations);
    const [counts, setCounts] = useState(EMPTY_COUNTS);
    const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
    const [listLoading, setListLoading] = useState(false);
    const listRequestSeqRef = useRef(0);

    /* --------------------------------- Thread state ------------------------------- */
    const [selectedId, setSelectedId] = useState(null);
    const selectedIdRef = useRef(null);
    const [detail, setDetail] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [messages, setMessages] = useState([]);
    const [messagesLoading, setMessagesLoading] = useState(false);
    const [olderState, setOlderState] = useState({ hasMore: false, nextBeforeId: null, loading: false });
    const [pendingMessages, setPendingMessages] = useState([]);
    const [lastReadByOther, setLastReadByOther] = useState({});
    const [typingByConv, setTypingByConv] = useState({});
    const [quickReplies, setQuickReplies] = useState([]);
    const [sendMode, setSendMode] = useState('socket');
    const sendModeRef = useRef(sendMode);

    /* ------------------------------- Socket & events ------------------------------ */
    const [socketStatus, setSocketStatus] = useState('disconnected');
    const [events, setEvents] = useState([]);
    const socketRef = useRef(null);
    const typingSentRef = useRef({});
    const typingStopTimerRef = useRef(null);
    const typingRemoteTimerRef = useRef(null);

    const logEvent = useCallback((dir, event, payload) => {
        setEvents((prev) =>
            [
                {
                    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                    at: Date.now(),
                    dir,
                    event,
                    payload,
                },
                ...prev,
            ].slice(0, 100)
        );
    }, []);

    const reportError = useCallback(
        (err, fallback) => {
            const status = err?.response?.status;
            if (status === 401) {
                clearMobileSession();
                showToast('Mobile session expired. Log in again.', 'error');
                return;
            }
            showToast(getApiErrorMessage(err) || fallback || 'Request failed', 'error');
        },
        [showToast]
    );

    /* ------------------------------- Ref bridges ---------------------------------- */
    const refreshCountsRef = useRef(() => { });
    const refreshListRef = useRef(() => { });
    const fetchDetailRef = useRef(() => { });
    const loadMessagesRef = useRef(() => { });

    /* ------------------------------ Data fetching --------------------------------- */
    const refreshCounts = useCallback(async () => {
        if (!getMobileSession()?.accessToken) return;
        try {
            const data = await messageApi.unreadCounts();
            if (data?.counts) setCounts(data.counts);
        } catch {
            /* silent */
        }
    }, []);

    const fetchConversations = useCallback(
        async ({ page = 1, silent = false } = {}) => {
            if (!getMobileSession()?.accessToken) return;
            const seq = ++listRequestSeqRef.current;
            if (!silent) setListLoading(true);
            try {
                const data = await messageApi.listConversations({
                    tab: convTab,
                    search: debouncedSearch,
                    page,
                    limit: 20,
                });
                if (seq !== listRequestSeqRef.current) return;
                const rows = data?.conversations || [];
                setConversations((prev) =>
                    page === 1
                        ? rows
                        : [...prev, ...rows.filter((row) => !prev.some((p) => Number(p.id) === Number(row.id)))]
                );
                setCounts(data?.counts || EMPTY_COUNTS);
                setPagination(data?.pagination || { page: 1, totalPages: 1, total: rows.length });
                logEvent('rest', 'GET /conversations', {
                    tab: convTab,
                    search: debouncedSearch,
                    page,
                    total: data?.pagination?.total,
                    counts: data?.counts,
                });
            } catch (err) {
                if (seq === listRequestSeqRef.current) reportError(err, 'Failed to load conversations');
            } finally {
                if (seq === listRequestSeqRef.current) setListLoading(false);
            }
        },
        [convTab, debouncedSearch, logEvent, reportError]
    );

    const fetchDetail = useCallback(
        async (conversationId, { silent = false } = {}) => {
            if (!conversationId) return null;
            if (!silent) setDetailLoading(true);
            try {
                const data = await messageApi.getConversation(conversationId);
                if (Number(selectedIdRef.current) === Number(conversationId)) {
                    setDetail(data);
                    const rowData = { ...data };
                    delete rowData.permissions;
                    setConversations((prev) =>
                        prev.map((c) => (Number(c.id) === Number(conversationId) ? { ...c, ...rowData } : c))
                    );
                    logEvent('rest', 'GET /conversations/:id', {
                        conversation_id: Number(conversationId),
                        role: data?.role,
                        permissions: data?.permissions,
                        deal: data?.deal,
                    });
                }
                return data;
            } catch (err) {
                if (Number(selectedIdRef.current) === Number(conversationId)) {
                    if (err?.response?.status === 404) {
                        selectedIdRef.current = null;
                        setSelectedId(null);
                        setDetail(null);
                        setMessages([]);
                        showToast('Conversation not found', 'error');
                    } else if (!silent) {
                        reportError(err, 'Failed to load conversation');
                    }
                }
                return null;
            } finally {
                if (Number(selectedIdRef.current) === Number(conversationId)) setDetailLoading(false);
            }
        },
        [logEvent, reportError, showToast]
    );

    const loadMessages = useCallback(
        async (conversationId, { beforeId = null } = {}) => {
            const isOlder = Boolean(beforeId);
            if (isOlder) setOlderState((prev) => ({ ...prev, loading: true }));
            else {
                setMessagesLoading(true);
                setPendingMessages([]);
            }
            try {
                const data = await messageApi.getMessages(
                    conversationId,
                    isOlder ? { limit: 50, before_id: beforeId } : { limit: 50 }
                );
                const incoming = data?.messages || [];
                if (Number(selectedIdRef.current) === Number(conversationId)) {
                    setMessages((prev) => {
                        if (!isOlder) return incoming;
                        const existing = new Set(prev.map((m) => m.id));
                        return [...incoming.filter((m) => !existing.has(m.id)), ...prev];
                    });
                    setOlderState({
                        hasMore: Boolean(data?.has_more),
                        nextBeforeId: data?.next_before_id ?? null,
                        loading: false,
                    });
                    if (!isOlder) {
                        setConversations((prev) =>
                            prev.map((c) =>
                                Number(c.id) === Number(conversationId) ? { ...c, unread_count: 0 } : c
                            )
                        );
                        refreshCountsRef.current?.();
                    }
                }
                logEvent('rest', isOlder ? 'GET /messages?before_id=' : 'GET /messages', {
                    conversation_id: Number(conversationId),
                    count: incoming.length,
                    has_more: data?.has_more,
                    next_before_id: data?.next_before_id,
                    last_read_message_id: data?.last_read_message_id,
                });
            } catch (err) {
                setOlderState((prev) => ({ ...prev, loading: false }));
                if (!isOlder) reportError(err, 'Failed to load messages');
                else showToast(getApiErrorMessage(err), 'error');
            } finally {
                if (!isOlder) setMessagesLoading(false);
            }
        },
        [logEvent, reportError, showToast]
    );

    /* --------------------------------- Helpers ------------------------------------ */
    const appendMessageIfNew = useCallback((conversationId, message) => {
        if (!message || Number(conversationId) !== Number(selectedIdRef.current)) return;
        setMessages((prev) => {
            if (message.id != null && prev.some((m) => Number(m.id) === Number(message.id))) return prev;
            return [...prev, message];
        });
    }, []);

    /* ------------------------------- Ref bridges sync ------------------------------ */
    // Keep "latest callback" refs in sync without reading/writing refs during render.
    useEffect(() => {
        sessionRef.current = session;
        conversationsRef.current = conversations;
        sendModeRef.current = sendMode;
        refreshCountsRef.current = refreshCounts;
        refreshListRef.current = fetchConversations;
        fetchDetailRef.current = fetchDetail;
        loadMessagesRef.current = loadMessages;
    });

    /* --------------------------------- Effects ------------------------------------ */
    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300);
        return () => clearTimeout(timer);
    }, [search]);

    // Reset workspace + load quick replies whenever the logged-in mobile user changes.
    useEffect(() => {
        selectedIdRef.current = null;
        setSelectedId(null);
        setDetail(null);
        setDetailLoading(false);
        setMessages([]);
        setMessagesLoading(false);
        setPendingMessages([]);
        setOlderState({ hasMore: false, nextBeforeId: null, loading: false });
        setLastReadByOther({});
        setTypingByConv({});
        setConversations([]);
        setPagination({ page: 1, totalPages: 1, total: 0 });
        setEvents([]);
        typingSentRef.current = {};

        if (!session?.user?.id) {
            setCounts(EMPTY_COUNTS);
            setQuickReplies([]);
            return;
        }

        let cancelled = false;
        messageApi
            .quickReplies()
            .then((data) => {
                if (!cancelled) setQuickReplies(data?.quick_replies || []);
            })
            .catch(() => { });
        return () => {
            cancelled = true;
        };
    }, [session?.user?.id]);

    // Fetch list on login and whenever tab / debounced search changes.
    useEffect(() => {
        if (!session?.user?.id) return;
        fetchConversations({ page: 1 });
    }, [session?.user?.id, fetchConversations]);

    // Socket lifecycle: reconnect whenever the access token changes (login / refresh).
    useEffect(() => {
        const token = session?.accessToken;
        if (!token) {
            setSocketStatus('disconnected');
            return undefined;
        }

        const socket = createMessageSocket(token);
        socketRef.current = socket;
        setSocketStatus('connecting');
        logEvent('system', 'socket:connecting', { transport: 'websocket' });

        const handleConnect = () => {
            setSocketStatus('connected');
            logEvent('system', 'connect', { socket_id: socket.id });
        };
        const handleDisconnect = (reason) => {
            setSocketStatus('disconnected');
            logEvent('system', 'disconnect', { reason });
        };
        const handleConnectError = (err) => {
            setSocketStatus('error');
            logEvent('error', 'connect_error', err?.data || { message: err?.message });
        };

        socket.on('connect', handleConnect);
        socket.on('disconnect', handleDisconnect);
        socket.on('connect_error', handleConnectError);

        socket.on('session:ready', (payload) => logEvent('in', 'session:ready', payload));

        socket.on('message:new', (payload = {}) => {
            logEvent('in', 'message:new', payload);
            const cid = Number(payload.conversation_id);
            const message = payload.message;
            if (!cid || !message) return;

            const myId = Number(sessionRef.current?.user?.id);
            const mine =
                message.sender_id !== null &&
                message.sender_id !== undefined &&
                Number(message.sender_id) === myId;

            if (cid === Number(selectedIdRef.current)) {
                appendMessageIfNew(cid, message);
                setTypingByConv((prev) => {
                    if (!prev[cid]) return prev;
                    const next = { ...prev };
                    delete next[cid];
                    return next;
                });
                if (!mine && message.type !== 'system') {
                    socket.emit('message:read', { conversation_id: cid }, (ack) =>
                        logEvent('ack', 'message:read ack', ack)
                    );
                }
            }

            const exists = conversationsRef.current.some((c) => Number(c.id) === cid);
            if (exists) {
                setConversations((prev) => {
                    const idx = prev.findIndex((c) => Number(c.id) === cid);
                    if (idx === -1) return prev;
                    const row = {
                        ...prev[idx],
                        last_message: message,
                        last_message_at: message.created_at,
                        updated_at: message.created_at,
                    };
                    if (cid === Number(selectedIdRef.current)) {
                        row.unread_count = 0;
                    } else if (!mine && message.type !== 'system') {
                        row.unread_count = Number(row.unread_count || 0) + 1;
                    }
                    const next = prev.filter((_, i) => i !== idx);
                    next.unshift(row);
                    return next;
                });
            } else {
                refreshListRef.current?.({ silent: true });
            }
            if (!mine) refreshCountsRef.current?.();
        });

        socket.on('conversation:updated', (payload = {}) => {
            logEvent('in', 'conversation:updated', payload);
            const cid = Number(payload.conversation_id);
            if (!cid) return;
            if (payload.is_blocked !== undefined) {
                setConversations((prev) =>
                    prev.map((c) =>
                        Number(c.id) === cid ? { ...c, is_blocked: Boolean(payload.is_blocked) } : c
                    )
                );
                if (cid === Number(selectedIdRef.current)) fetchDetailRef.current(cid, { silent: true });
            }
            if (payload.last_message) {
                setConversations((prev) =>
                    prev.map((c) =>
                        Number(c.id) === cid
                            ? {
                                ...c,
                                last_message: payload.last_message,
                                last_message_at:
                                    payload.last_message_at || payload.last_message.created_at,
                            }
                            : c
                    )
                );
            }
        });

        socket.on('conversation:new', (payload = {}) => {
            logEvent('in', 'conversation:new', payload);
            refreshListRef.current?.({ silent: true });
        });

        socket.on('conversation:deleted', (payload = {}) => {
            logEvent('in', 'conversation:deleted', payload);
            const cid = Number(payload.conversation_id);
            setConversations((prev) => prev.filter((c) => Number(c.id) !== cid));
            if (Number(selectedIdRef.current) === cid) {
                selectedIdRef.current = null;
                setSelectedId(null);
                setDetail(null);
                setMessages([]);
                setPendingMessages([]);
            }
            refreshCountsRef.current?.();
        });

        socket.on('message:read', (payload = {}) => {
            logEvent('in', 'message:read', payload);
            const cid = Number(payload.conversation_id);
            const myId = Number(sessionRef.current?.user?.id);
            if (!cid) return;
            if (Number(payload.user_id) === myId) {
                setConversations((prev) =>
                    prev.map((c) => (Number(c.id) === cid ? { ...c, unread_count: 0 } : c))
                );
                refreshCountsRef.current?.();
            } else {
                setLastReadByOther((prev) => ({
                    ...prev,
                    [cid]: Math.max(Number(prev[cid] || 0), Number(payload.last_read_message_id || 0)),
                }));
            }
        });

        socket.on('deal:updated', (payload = {}) => {
            logEvent('in', 'deal:updated', payload);
            const cid = Number(payload.conversation_id);
            if (!cid) return;
            setConversations((prev) =>
                prev.map((c) => {
                    if (Number(c.id) !== cid) return c;
                    const next = { ...c };
                    if (payload.deal) next.deal = payload.deal;
                    if (payload.listing?.status) {
                        next.listing = { ...c.listing, status: payload.listing.status };
                    }
                    return next;
                })
            );
            if (cid === Number(selectedIdRef.current)) fetchDetailRef.current(cid, { silent: true });
        });

        socket.on('presence:update', (payload = {}) => {
            logEvent('in', 'presence:update', payload);
            const uid = Number(payload.user_id);
            const patchCounterpart = (counterpart) =>
                counterpart && Number(counterpart.id) === uid
                    ? {
                        ...counterpart,
                        is_active_now: Boolean(payload.is_active_now),
                        last_active_at: payload.last_active_at ?? counterpart.last_active_at,
                    }
                    : counterpart;
            setConversations((prev) =>
                prev.map((c) => ({ ...c, counterpart: patchCounterpart(c.counterpart) }))
            );
            setDetail((prev) =>
                prev ? { ...prev, counterpart: patchCounterpart(prev.counterpart) } : prev
            );
        });

        socket.on('typing:start', (payload = {}) => {
            logEvent('in', 'typing:start', payload);
            const cid = Number(payload.conversation_id);
            if (!cid || Number(payload.user_id) === Number(sessionRef.current?.user?.id)) return;
            setTypingByConv((prev) => ({ ...prev, [cid]: Number(payload.user_id) }));
            clearTimeout(typingRemoteTimerRef.current);
            typingRemoteTimerRef.current = setTimeout(() => {
                setTypingByConv((prev) => {
                    if (!prev[cid]) return prev;
                    const next = { ...prev };
                    delete next[cid];
                    return next;
                });
            }, 4000);
        });

        socket.on('typing:stop', (payload = {}) => {
            logEvent('in', 'typing:stop', payload);
            const cid = Number(payload.conversation_id);
            if (!cid) return;
            setTypingByConv((prev) => {
                if (!prev[cid]) return prev;
                const next = { ...prev };
                delete next[cid];
                return next;
            });
        });

        socket.on('user:blocked', (payload = {}) => {
            logEvent('in', 'user:blocked', payload);
            if (selectedIdRef.current) fetchDetailRef.current(selectedIdRef.current, { silent: true });
            refreshListRef.current?.({ silent: true });
        });

        return () => {
            clearTimeout(typingStopTimerRef.current);
            clearTimeout(typingRemoteTimerRef.current);
            typingSentRef.current = {};
            socket.removeAllListeners();
            socket.disconnect();
            socketRef.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [session?.accessToken]);

    /* --------------------------------- Handlers ----------------------------------- */
    const handleLogin = async ({ email, password }) => {
        setAuthBusy(true);
        try {
            const data = await mobileAuthApi.login({ email, password });
            saveMobileSession({
                user: data.user,
                accessToken: data.accessToken,
                refreshToken: data.refreshToken,
            });
            showToast(`Logged in as ${data.user?.name || 'mobile user'}`, 'success');
        } catch (err) {
            showToast(getApiErrorMessage(err), 'error');
        } finally {
            setAuthBusy(false);
        }
    };

    const handleAdoptToken = async (token, onDone) => {
        setAuthBusy(true);
        try {
            const user = await mobileAuthApi.adoptAccessToken(token);
            saveMobileSession({ user, accessToken: token, refreshToken: null });
            showToast(`Using token for ${user?.name || 'user'}`, 'success');
            onDone?.();
        } catch (err) {
            showToast(getApiErrorMessage(err), 'error');
        } finally {
            setAuthBusy(false);
        }
    };

    const handleLogoutUser = async () => {
        const current = getMobileSession();
        setAuthBusy(true);
        try {
            if (current?.refreshToken) await mobileAuthApi.logout(current.refreshToken);
        } catch {
            /* ignore */
        } finally {
            clearMobileSession();
            setAuthBusy(false);
            showToast('Mobile user logged out', 'info');
        }
    };

    const handleRefreshToken = async () => {
        setAuthBusy(true);
        try {
            await refreshMobileToken();
            showToast('Access token refreshed', 'success');
        } catch (err) {
            showToast(getApiErrorMessage(err), 'error');
        } finally {
            setAuthBusy(false);
        }
    };

    const handleSelectConversation = async (conversationId) => {
        if (Number(selectedIdRef.current) === Number(conversationId)) return;
        selectedIdRef.current = conversationId;
        setSelectedId(conversationId);
        setDetail(null);
        setMessages([]);
        setPendingMessages([]);
        setOlderState({ hasMore: false, nextBeforeId: null, loading: false });
        setTypingByConv((prev) => {
            if (!prev[conversationId]) return prev;
            const next = { ...prev };
            delete next[conversationId];
            return next;
        });
        await Promise.allSettled([
            fetchDetailRef.current(conversationId),
            loadMessagesRef.current(conversationId),
        ]);
    };

    const handleRefreshSelected = useCallback(async () => {
        const cid = Number(selectedIdRef.current);
        if (!cid) return;
        await Promise.allSettled([
            fetchDetailRef.current(cid, { silent: true }),
            loadMessagesRef.current(cid),
        ]);
        refreshListRef.current?.({ silent: true });
    }, []);

    const handleConversationDeleted = useCallback(() => {
        const cid = Number(selectedIdRef.current);
        selectedIdRef.current = null;
        setSelectedId(null);
        setDetail(null);
        setMessages([]);
        setPendingMessages([]);
        if (cid) setConversations((prev) => prev.filter((c) => Number(c.id) !== cid));
        refreshCountsRef.current?.();
    }, []);

    const handleLoadOlder = useCallback(() => {
        const cid = Number(selectedIdRef.current);
        if (!cid || !olderState.hasMore || olderState.loading || !olderState.nextBeforeId) return;
        loadMessagesRef.current(cid, { beforeId: olderState.nextBeforeId });
    }, [olderState]);

    const handleLoadMore = useCallback(() => {
        if (pagination.page < pagination.totalPages) {
            fetchConversations({ page: pagination.page + 1 });
        }
    }, [pagination, fetchConversations]);

    const emitTypingStop = useCallback(
        (conversationId) => {
            const cid = Number(conversationId || selectedIdRef.current);
            clearTimeout(typingStopTimerRef.current);
            if (!cid || !typingSentRef.current[cid]) return;
            typingSentRef.current[cid] = false;
            const socket = socketRef.current;
            if (socket?.connected) {
                socket.emit('typing:stop', { conversation_id: cid });
                logEvent('out', 'typing:stop', { conversation_id: cid });
            }
        },
        [logEvent]
    );

    const handleTypingStart = useCallback(() => {
        const cid = Number(selectedIdRef.current);
        const socket = socketRef.current;
        if (!cid || !socket?.connected) return;
        if (!typingSentRef.current[cid]) {
            typingSentRef.current[cid] = true;
            socket.emit('typing:start', { conversation_id: cid });
            logEvent('out', 'typing:start', { conversation_id: cid });
        }
        clearTimeout(typingStopTimerRef.current);
        typingStopTimerRef.current = setTimeout(() => emitTypingStop(cid), 1800);
    }, [emitTypingStop, logEvent]);

    const handleTypingStop = useCallback(() => emitTypingStop(selectedIdRef.current), [emitTypingStop]);

    const sendText = useCallback(
        async (rawText, forcedMode) => {
            const text = String(rawText || '').trim();
            const cid = Number(selectedIdRef.current);
            if (!text || !cid) return;
            const mode = forcedMode || sendModeRef.current;
            const socket = socketRef.current;

            if (mode === 'socket' && socket?.connected) {
                const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
                setPendingMessages((prev) => [...prev, { temp_id: tempId, text, status: 'sending' }]);
                const payload = { conversation_id: cid, text, temp_id: tempId };
                logEvent('out', 'message:send', payload);
                socket.timeout(10000).emit('message:send', payload, (timeoutErr, ack) => {
                    if (timeoutErr || !ack?.success) {
                        const errorMessage = ack?.error?.message || timeoutErr?.message || 'Send failed';
                        setPendingMessages((prev) =>
                            prev.map((p) =>
                                p.temp_id === tempId ? { ...p, status: 'failed', error: errorMessage } : p
                            )
                        );
                        logEvent('error', 'message:send ack', ack || { message: errorMessage });
                        showToast(errorMessage, 'error');
                        return;
                    }
                    logEvent('ack', 'message:send ack', ack);
                    setPendingMessages((prev) => prev.filter((p) => p.temp_id !== tempId));
                    appendMessageIfNew(cid, ack.data);
                });
                return;
            }

            try {
                const message = await messageApi.sendMessage(cid, { text });
                logEvent('rest', 'POST /conversations/:id/messages', {
                    conversation_id: cid,
                    message_id: message?.id,
                    text,
                });
                appendMessageIfNew(cid, message);
            } catch (err) {
                reportError(err, 'Failed to send message');
            }
        },
        [appendMessageIfNew, logEvent, reportError, showToast]
    );

    const handleRetryPending = useCallback(
        async (pending) => {
            setPendingMessages((prev) => prev.filter((p) => p.temp_id !== pending.temp_id));
            await sendText(pending.text, 'rest');
        },
        [sendText]
    );

    const handleSendImage = useCallback(
        async (file) => {
            const cid = Number(selectedIdRef.current);
            if (!cid || !file) return;
            try {
                const message = await messageApi.sendImage(cid, file);
                logEvent('rest', 'POST /conversations/:id/messages/image', {
                    conversation_id: cid,
                    message_id: message?.id,
                    image_url: message?.image_url,
                });
                appendMessageIfNew(cid, message);
                showToast('Image sent', 'success');
            } catch (err) {
                reportError(err, 'Failed to send image');
            }
        },
        [appendMessageIfNew, logEvent, reportError, showToast]
    );

    const typing = selectedId ? Boolean(typingByConv[selectedId]) : false;
    const lastReadByOtherId = selectedId ? Number(lastReadByOther[selectedId] || 0) : 0;

    /* ---------------------------------- Render ------------------------------------ */
    return (
        <div className="space-y-4">
            <MobileSessionPanel
                session={session}
                socketStatus={socketStatus}
                busy={authBusy}
                onLogin={handleLogin}
                onAdoptToken={handleAdoptToken}
                onLogout={handleLogoutUser}
                onRefreshToken={handleRefreshToken}
            />

            <div className="grid grid-cols-1 xl:grid-cols-[330px_minmax(0,1fr)_350px] gap-4 items-start">
                <ConversationList
                    conversations={conversations}
                    counts={counts}
                    tab={convTab}
                    onTabChange={(nextTab) => setConvTab(nextTab)}
                    search={search}
                    onSearchChange={setSearch}
                    loading={listLoading}
                    selectedId={selectedId}
                    onSelect={handleSelectConversation}
                    pagination={pagination}
                    onLoadMore={handleLoadMore}
                    onRefresh={() => fetchConversations({ page: 1 })}
                />

                <ChatThread
                    key={detail?.id || selectedId || 'empty'}
                    conversation={detail}
                    conversationLoading={detailLoading}
                    messages={messages}
                    pendingMessages={pendingMessages}
                    messagesLoading={messagesLoading}
                    olderState={olderState}
                    onLoadOlder={handleLoadOlder}
                    typing={typing}
                    lastReadByOtherId={lastReadByOtherId}
                    quickReplies={quickReplies}
                    sendMode={sendMode}
                    onSendModeChange={setSendMode}
                    socketConnected={socketStatus === 'connected'}
                    onSendText={(text) => sendText(text)}
                    onSendImage={handleSendImage}
                    onTypingStart={handleTypingStart}
                    onTypingStop={handleTypingStop}
                    onRetryPending={handleRetryPending}
                    onRefresh={handleRefreshSelected}
                    onDeleted={handleConversationDeleted}
                />

                {/* <div className="space-y-4">
                    <EventLogPanel
                        events={events}
                        onClear={() => setEvents([])}
                        socketStatus={socketStatus}
                    />
                    <ScreenApiMap />
                </div> */}
            </div>
        </div>
    );
}
