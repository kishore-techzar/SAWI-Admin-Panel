import { useState, useEffect } from 'react';
import { Flag } from 'lucide-react';
import { postApi } from '../api/post.api';
import { useToast } from '../context/ToastContext';
import { PostDetailsDrawer } from './posts/PostDetailsDrawer';
import { DeleteConfirmModal } from '../components/DeleteConfirmModal';

export default function ReportedContent() {
  const { showToast } = useToast();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [dismissTarget, setDismissTarget] = useState(null);
  const [dismissing, setDismissing] = useState(false);

  const fetchReportedPosts = async () => {
    setLoading(true);
    try {
      const res = await postApi.getAllPosts({ tab: 'reported', limit: 50 });
      setPosts(res.data?.posts || []);
    } catch (err) {
      setPosts([]);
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

  const handleConfirmDismiss = async () => {
    if (!dismissTarget) return;
    setDismissing(true);
    try {
      await postApi.dismissReports(dismissTarget.id);
      showToast('Reports dismissed', 'success');
      setDismissTarget(null);
      setSelectedPost(null);
      fetchReportedPosts();
    } catch (err) {
      showToast(err?.response?.data?.error?.message || 'Failed to dismiss reports', 'error');
    } finally {
      setDismissing(false);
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
          <div className="max-h-[calc(100vh-260px)] overflow-y-auto overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-[#121010] z-10">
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
                  <tr
                    key={post.id}
                    onClick={() => handleViewPost(post)}
                    className="hover:bg-white/[0.04] transition-colors cursor-pointer"
                  >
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
                    <td className="py-4 px-5" onClick={(e) => e.stopPropagation()}>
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
                          onClick={() => setDismissTarget(post)}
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
        onDismissReports={(p) => setDismissTarget(p)}
      />

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmRemove}
        itemType="post"
        title="Delete Post?"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? This will remove the listing from the marketplace.`}
        confirmText="Delete Post"
      />

      {/* Dismiss Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={Boolean(dismissTarget)}
        onClose={() => setDismissTarget(null)}
        onConfirm={handleConfirmDismiss}
        title="Dismiss Reports?"
        description={`Are you sure you want to dismiss ${dismissTarget?.reports_count ?? 1} report(s) for "${dismissTarget?.title}"? The post will stay live.`}
        confirmText="Dismiss"
      />
    </div>
  );
}
