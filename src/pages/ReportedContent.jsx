import { useState, useEffect } from 'react';
import { Flag } from 'lucide-react';
import { postApi } from '../api/post.api';
import { useToast } from '../context/ToastContext';
import { PostDetailsDrawer } from './posts/PostDetailsDrawer';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';

const SAMPLE_REPORTED_POSTS = [
  {
    id: 101,
    title: 'Vintage Clock',
    report_reason: 'Prohibited or illegal item',
    reporter_name: 'Omar H.',
    seller_name: 'Maryam F.',
    reports_count: 3,
    created_at: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
  },
  {
    id: 102,
    title: 'Office Telephone',
    report_reason: 'Scam or fraud',
    reporter_name: 'Noor S.',
    seller_name: 'Khalid R.',
    reports_count: 2,
    created_at: new Date(Date.now() - 2 * 86400 * 1000).toISOString(),
  },
  {
    id: 103,
    title: 'iPhone 15 Pro Max Replica',
    report_reason: 'Misleading information',
    reporter_name: 'Ahmed A.',
    seller_name: 'Tariq M.',
    reports_count: 5,
    created_at: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
  },
  {
    id: 104,
    title: 'Ergonomic Office Chair',
    report_reason: 'Spam or duplicate listing',
    reporter_name: 'Lina T.',
    seller_name: 'Hassan K.',
    reports_count: 1,
    created_at: new Date(Date.now() - 1 * 86400 * 1000).toISOString(),
  },
  {
    id: 105,
    title: 'Designer Handbag',
    report_reason: 'Offensive content',
    reporter_name: 'Sara K.',
    seller_name: 'Fatima Z.',
    reports_count: 4,
    created_at: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
  },
];

export default function ReportedContent() {
  const { showToast } = useToast();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchReportedPosts = async () => {
    setLoading(true);
    try {
      const res = await postApi.getAllPosts({ tab: 'reported', limit: 50 });
      const fetched = res.data?.posts || [];
      setPosts(fetched.length > 0 ? fetched : SAMPLE_REPORTED_POSTS);
    } catch (err) {
      setPosts(SAMPLE_REPORTED_POSTS);
      showToast(err?.response?.data?.error?.message || 'Failed to load reported posts', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportedPosts();
  }, []);

  const handleViewPost = async (post) => {
    try {
      const res = await postApi.getPostById(post.id);
      setSelectedPost(res.data || post);
    } catch {
      setSelectedPost(post);
    }
  };

  const handleDismiss = async (post) => {
    try {
      await postApi.dismissReports(post.id);
      showToast('Reports dismissed', 'success');
      setSelectedPost(null);
      fetchReportedPosts();
    } catch (err) {
      showToast(err?.response?.data?.error?.message || 'Failed to dismiss reports', 'error');
    }
  };

  const handleConfirmRemove = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await postApi.removePost(deleteTarget.id);
      showToast('Post removed successfully', 'success');
      setDeleteTarget(null);
      setSelectedPost(null);
      fetchReportedPosts();
    } catch (err) {
      showToast(err?.response?.data?.error?.message || 'Failed to remove post', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const formatTimeAgo = (dateStr) => {
    if (!dateStr) return '—';
    const diffMs = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 60) return `${Math.max(1, mins)}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  };

  return (
    <div className="space-y-6">
      {/* Tabs (Posts only) */}
      <div className="border-b border-white/[0.08] flex items-center gap-6">
        <button
          type="button"
          className="flex items-center gap-2 pb-3 text-[14px] font-medium font-['Outfit'] text-white border-b-2 border-[#EECF8F]"
        >
          <span>Posts</span>
          <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-red-500/90 text-white text-[11px] font-semibold">
            {posts.length}
          </span>
        </button>
      </div>

      {/* Table Container */}
      <div className="rounded-xl border border-white/[0.08] bg-[#121010] overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-stone-400 text-sm font-['Jost']">
            Loading reported posts...
          </div>
        ) : posts.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Flag className="w-8 h-8 text-stone-500 mx-auto" />
            <p className="text-white font-medium font-['Outfit']">All clear</p>
            <p className="text-stone-400 text-sm font-['Jost']">
              No reported items to review right now.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.08] text-[11px] uppercase tracking-wider text-stone-400 font-['Jost']">
                  <th className="py-3.5 px-5 font-medium">Listing Title</th>
                  <th className="py-3.5 px-4 font-medium">Reason</th>
                  <th className="py-3.5 px-4 font-medium">Author</th>
                  <th className="py-3.5 px-4 font-medium">About</th>
                  <th className="py-3.5 px-4 font-medium">Posted</th>
                  <th className="py-3.5 px-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-[13px] font-['Jost']">
                {posts.map((post) => (
                  <tr key={post.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-5 text-white font-medium">
                      {post.title}
                    </td>
                    <td className="py-4 px-4 text-stone-300">
                      {post.report_reason || post.category_name || 'Reported'}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#8C7A68] to-[#54483C] flex items-center justify-center text-white/90 text-xs font-medium shrink-0 border border-white/[0.08]">
                          {(post.reporter_name || post.seller_name || 'U').charAt(0).toUpperCase()}
                        </div>
                        <span className="text-stone-200">{post.reporter_name || 'User'}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-stone-300">
                      Seller: {post.seller_name || '—'}
                    </td>
                    <td className="py-4 px-4 text-stone-400">
                      {formatTimeAgo(post.created_at)}
                    </td>
                    <td className="py-4 px-5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleViewPost(post)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#46050D] hover:bg-[#5c0812] text-white text-xs font-medium cursor-pointer"
                        >
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDismiss(post)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-white/[0.15] text-stone-200 hover:bg-white/[0.06] text-xs font-medium cursor-pointer"
                        >
                          Dismiss
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(post)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-red-500/50 text-red-400 hover:bg-red-500/10 text-xs font-medium cursor-pointer"
                        >
                          Delete post
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Post Details Drawer */}
      <PostDetailsDrawer
        isOpen={Boolean(selectedPost)}
        onClose={() => setSelectedPost(null)}
        post={selectedPost}
        onRemove={(p) => setDeleteTarget(p)}
        onDismissReports={handleDismiss}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmRemove}
        loading={deleting}
        title="Remove Post"
        message={`Are you sure you want to remove "${deleteTarget?.title}"?`}
      />
    </div>
  );
}
