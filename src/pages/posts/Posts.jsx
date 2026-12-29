import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'react-router-dom';
import { Search, MoreVertical } from 'lucide-react';
import { postApi } from '../../api/post.api';
import { SERVER_BASE_URL } from '../../api/axios';
import { Badge } from '../../components/Badge';
import { Table } from '../../components/Table';
import { useToast } from '../../context/ToastContext';
import { PostDetailsDrawer } from './PostDetailsDrawer';

export default function Posts() {
    const [searchParams] = useSearchParams();
    const { showToast } = useToast();
    const [posts, setPosts] = useState([]);
    const [counts, setCounts] = useState({ all: 0, live: 0, sold: 0, reported: 0 });
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('all');
    const [search, setSearch] = useState(() => searchParams.get('search') || '');
    const [sortBy, setSortBy] = useState('newest');
    const [currentPage, setCurrentPage] = useState(1);
    const [pagination, setPagination] = useState({ total: 0, totalPages: 1, limit: 10 });

    const [openMenuId, setOpenMenuId] = useState(null);
    const [menuPos, setMenuPos] = useState({ top: 0, right: 0, openUp: false });
    const [selectedPost, setSelectedPost] = useState(null);
    const menuRef = useRef(null);

    const fetchPosts = async (page = 1) => {
        try {
            setLoading(true);
            const res = await postApi.getAllPosts({
                tab: activeTab,
                search: search.trim() || undefined,
                sort_by: sortBy,
                page,
                limit: 10,
            });
            setPosts(res.data?.posts || []);
            setCounts(res.data?.counts || { all: 0, live: 0, sold: 0, reported: 0 });
            setPagination(res.data?.pagination || { total: 0, totalPages: 1, limit: 10 });
            setCurrentPage(page);
        } catch (err) {
            showToast(err.response?.data?.error?.message || 'Failed to load posts', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timer = setTimeout(() => fetchPosts(1), 250);
        return () => clearTimeout(timer);
    }, [activeTab, search, sortBy]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setOpenMenuId(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleViewDetails = async (postId) => {
        try {
            const res = await postApi.getPostById(postId);
            setSelectedPost(res.data);
        } catch (err) {
            showToast('Failed to load post details', 'error');
        }
    };

    const handleRemovePost = async (post) => {
        if (!window.confirm(`Remove "${post.title}"? This action cannot be undone.`)) return;
        try {
            await postApi.removePost(post.id);
            showToast('Post removed successfully', 'success');
            setSelectedPost(null);
            fetchPosts(currentPage);
        } catch (err) {
            showToast(err.response?.data?.error?.message || 'Failed to remove post', 'error');
        }
    };

    const handleDismissReports = async (post) => {
        try {
            await postApi.dismissReports(post.id);
            showToast('Reports dismissed', 'success');
            setSelectedPost(null);
            fetchPosts(currentPage);
        } catch (err) {
            showToast('Failed to dismiss reports', 'error');
        }
    };

    const tabs = [
        { key: 'all', label: 'All', count: counts.all },
        { key: 'live', label: 'Live', count: counts.live },
        { key: 'sold', label: 'Sold', count: counts.sold },
        { key: 'reported', label: 'Reported', count: counts.reported, isDanger: true },
    ];

    const columns = [
        {
            key: 'post',
            label: 'POST',
            render: (post) => (
                <div className="flex items-center gap-3">
                    {post.primary_image ? (
                        <img src={post.primary_image.startsWith('http') ? post.primary_image : `${SERVER_BASE_URL}${post.primary_image}`} alt={post.title} className="w-9 h-9 rounded-[8px] object-cover border border-white/[0.1] shrink-0" />
                    ) : (
                        <div className="w-9 h-9 rounded-[8px] bg-white/[0.06] shrink-0" />
                    )}
                    <div>
                        <p className="text-[13px] font-medium text-white">{post.title}</p>
                        <p className="text-[11px] text-stone-400">{post.category_name}</p>
                    </div>
                </div>
            ),
        },
        { key: 'seller', label: 'SELLER', render: (post) => <span className="text-stone-300">{post.seller_name}</span> },
        { key: 'price', label: 'PRICE', render: (post) => <span className="text-white font-medium">{post.currency} {Number(post.price).toLocaleString()}</span> },
        { key: 'status', label: 'STATUS', render: (post) => <Badge status={post.status === 'active' ? 'active' : post.status} /> },
        { key: 'likes', label: 'LIKES', render: (post) => <span className="text-stone-300">{post.likes_count ?? 0}</span> },
        { key: 'reports', label: 'REPORTS', render: (post) => post.reports_count > 0 ? <span className="text-red-400 font-medium">{post.reports_count} reports</span> : <span className="text-stone-500">—</span> },
        { key: 'posted', label: 'POSTED', render: (post) => <span className="text-stone-400">{new Date(post.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span> },
        {
            key: 'actions',
            label: '',
            className: 'w-[48px] text-right',
            render: (post) => (
                <div className="relative inline-block text-left" onClick={(e) => e.stopPropagation()}>
                    <button type="button" onClick={(e) => { if (openMenuId === post.id) { setOpenMenuId(null); return; } const rect = e.currentTarget.getBoundingClientRect(); const openUp = window.innerHeight - rect.bottom < 112; setMenuPos({ top: openUp ? rect.top - 8 : rect.bottom + 8, right: window.innerWidth - rect.right, openUp }); setOpenMenuId(post.id); }} className="w-8 h-8 rounded-[8px] bg-white/[0.08] hover:bg-white/[0.16] flex items-center justify-center ml-auto text-stone-300 cursor-pointer"><MoreVertical className="w-4 h-4" /></button>
                    {openMenuId === post.id && createPortal(<div ref={menuRef} style={{ position: 'fixed', top: menuPos.top, right: menuPos.right, transform: menuPos.openUp ? 'translateY(-100%)' : 'none' }} className="z-[1000] w-[148px] rounded-[12px] border border-white/[0.14] bg-[#0D0C0C] p-3 flex flex-col gap-2.5 text-left shadow-2xl"><button type="button" onClick={() => { setOpenMenuId(null); handleViewDetails(post.id); }} className="text-[13px] text-stone-200 hover:text-[#EECF8F] text-left cursor-pointer">View details</button><button type="button" onClick={() => { setOpenMenuId(null); handleRemovePost(post); }} className="text-[13px] text-red-400 hover:text-red-300 text-left cursor-pointer">Remove post</button></div>, document.body)}
                </div>
            ),
        },
    ];

    return (
        <div className="space-y-5">
            {/* Search & Sort Controls */}
            <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[240px] max-w-[360px]">
                    <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by title, seller name or email"
                        className="w-full h-[38px] pl-10 pr-4 rounded-[8px] bg-white/[0.04] border border-white/[0.1] text-[13px] text-white placeholder:text-stone-500 focus:outline-none focus:border-[#EECF8F]/50"
                    />
                </div>

                <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="h-[38px] px-3 rounded-[8px] bg-[#141313] border border-white/[0.1] text-[13px] text-stone-200"
                >
                    <option value="newest">Sort: Newest</option>
                    <option value="oldest">Sort: Oldest</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="price_asc">Price: Low to High</option>
                </select>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-5 border-b border-white/[0.08] pb-2.5">
                {tabs.map((t) => (
                    <button
                        key={t.key}
                        type="button"
                        onClick={() => setActiveTab(t.key)}
                        className={`text-[13px] font-['Outfit'] flex items-center gap-1.5 pb-1 border-b-2 transition-colors cursor-pointer ${activeTab === t.key
                            ? 'border-[#EECF8F] text-white font-medium'
                            : 'border-transparent text-stone-400 hover:text-stone-200'
                            }`}
                    >
                        <span>{t.label}</span>
                        <span
                            className={`text-[11px] px-1.5 py-0.2 rounded-full ${t.isDanger && t.count > 0
                                ? 'bg-red-500/20 text-red-400'
                                : 'text-stone-400'
                                }`}
                        >
                            {t.count}
                        </span>
                    </button>
                ))}
            </div>

            <Table
                columns={columns}
                data={posts}
                loading={loading}
                emptyMessage="No posts found"
                onRowClick={(post) => handleViewDetails(post.id)}
                pagination={{ currentPage, totalPages: pagination.totalPages, totalItems: pagination.total, itemsPerPage: pagination.limit, onPageChange: (p) => fetchPosts(p) }}
            />

            {/* Side Drawer */}
            <PostDetailsDrawer
                isOpen={Boolean(selectedPost)}
                onClose={() => setSelectedPost(null)}
                post={selectedPost}
                onRemove={handleRemovePost}
                onDismissReports={handleDismissReports}
            />
        </div>
    );
}
