import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, MoreVertical } from 'lucide-react';
import { postApi } from '../../api/post.api';
import { SERVER_BASE_URL } from '../../api/axios';
import { Badge } from '../../components/Badge';
import { Pagination } from '../../components/Pagination';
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

            {/* Table */}
            <div className="rounded-[12px] border border-white/[0.08] bg-white/[0.02] max-h-[calc(100vh-290px)] overflow-y-auto overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead className="sticky top-0 bg-[#0D0C0C] z-10">
                        <tr className="border-b border-white/[0.08] h-[38px] text-[11px] font-['Outfit'] text-[#8E8E93] uppercase tracking-wider">
                            <th className="px-4">POST</th>
                            <th className="px-4">SELLER</th>
                            <th className="px-4">PRICE</th>
                            <th className="px-4">STATUS</th>
                            <th className="px-4">LIKES</th>
                            <th className="px-4">REPORTS</th>
                            <th className="px-4">POSTED</th>
                            <th className="px-4 text-right"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] text-[13px] font-['Jost']">
                        {loading ? (
                            <tr>
                                <td colSpan={8} className="py-12 text-center text-stone-400">
                                    Loading posts...
                                </td>
                            </tr>
                        ) : posts.length === 0 ? (
                            <tr>
                                <td colSpan={8} className="py-12 text-center text-stone-400">
                                    No posts found
                                </td>
                            </tr>
                        ) : (
                            posts.map((post) => (
                                <tr
                                    key={post.id}
                                    onClick={() => handleViewDetails(post.id)}
                                    className="h-[58px] hover:bg-white/[0.03] cursor-pointer transition-colors"
                                >
                                    <td className="px-4">
                                        <div className="flex items-center gap-3">
                                            {post.primary_image ? (
                                                <img
                                                    src={
                                                        post.primary_image.startsWith('http')
                                                            ? post.primary_image
                                                            : `${SERVER_BASE_URL}${post.primary_image}`
                                                    }
                                                    alt={post.title}
                                                    className="w-9 h-9 rounded-[8px] object-cover border border-white/[0.1] bg-stone-900 shrink-0"
                                                />
                                            ) : (
                                                <div className="w-9 h-9 rounded-[8px] bg-white/[0.05] border border-white/[0.08] shrink-0" />
                                            )}
                                            <div>
                                                <p className="text-white font-medium font-['Outfit'] leading-tight">
                                                    {post.title}
                                                </p>
                                                <p className="text-[11px] text-stone-400">{post.category_name}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 text-stone-300">
                                        {post.seller_name}
                                    </td>
                                    <td className="px-4 text-white font-medium">
                                        {post.currency} {Number(post.price).toLocaleString()}
                                    </td>
                                    <td className="px-4">
                                        <Badge status={post.status === 'active' ? 'active' : post.status} />
                                    </td>
                                    <td className="px-4 text-stone-300">{post.likes_count ?? 0}</td>
                                    <td className="px-4">
                                        {post.reports_count > 0 ? (
                                            <span className="text-red-400 font-medium">{post.reports_count} reports</span>
                                        ) : (
                                            <span className="text-stone-500">—</span>
                                        )}
                                    </td>
                                    <td className="px-4 text-stone-400">
                                        {new Date(post.created_at).toLocaleDateString('en-GB', {
                                            day: 'numeric',
                                            month: 'short',
                                        })}
                                    </td>
                                    <td
                                        className="px-4 text-right relative"
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => setOpenMenuId(openMenuId === post.id ? null : post.id)}
                                            className="w-8 h-8 rounded-[8px] bg-white/[0.08] hover:bg-white/[0.16] flex items-center justify-center ml-auto text-stone-300 cursor-pointer"
                                        >
                                            <MoreVertical className="w-4 h-4" />
                                        </button>

                                        {openMenuId === post.id && (
                                            <div
                                                ref={menuRef}
                                                className="absolute right-4 top-[50px] z-40 w-[148px] rounded-[12px] border border-white/[0.14] bg-[#0D0C0C] p-3 flex flex-col gap-2.5 text-left shadow-2xl"
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setOpenMenuId(null);
                                                        handleViewDetails(post.id);
                                                    }}
                                                    className="text-[13px] text-stone-200 hover:text-[#EECF8F] text-left cursor-pointer"
                                                >
                                                    View details
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setOpenMenuId(null);
                                                        handleRemovePost(post);
                                                    }}
                                                    className="text-[13px] text-red-400 hover:text-red-300 text-left cursor-pointer"
                                                >
                                                    Remove post
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
                <Pagination
                    currentPage={currentPage}
                    totalPages={pagination.totalPages}
                    onPageChange={(p) => fetchPosts(p)}
                />
            )}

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
