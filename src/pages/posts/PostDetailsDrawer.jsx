import { useState } from 'react';
import { X, Trash2, CheckCircle, Play } from 'lucide-react';
import { SERVER_BASE_URL } from '../../api/axios';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { MediaPreviewModal } from './MediaPreviewModal';

export function PostDetailsDrawer({ isOpen, onClose, post, onRemove, onDismissReports }) {
    // Index of the photo/video open in the preview modal (null = closed)
    const [previewIndex, setPreviewIndex] = useState(null);

    if (!isOpen || !post) return null;

    const media = (post.images || []).map((img) => ({
        id: img.id,
        url: img.image_url.startsWith('http') ? img.image_url : `${SERVER_BASE_URL}${img.image_url}`,
        isVideo: /\.(mp4|mov|avi|mkv|webm)$/i.test(img.image_url),
    }));

    return (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
            <div className="w-full max-w-[460px] bg-[#0D0C0C] border-l border-white/[0.12] h-full flex flex-col text-white shadow-2xl">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-white/[0.08]">
                    <h2 className="text-[18px] font-semibold font-['Outfit'] text-white">Post details</h2>
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-8 h-8 rounded-[8px] bg-white/[0.06] hover:bg-white/[0.12] flex items-center justify-center text-stone-300 cursor-pointer"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-6 space-y-5">
                    {/* Images & Videos (click to enlarge) */}
                    {media.length > 0 && (
                        <div className="grid grid-cols-3 gap-2">
                            {media.map((item, i) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => setPreviewIndex(i)}
                                    className="relative h-24 rounded-[10px] overflow-hidden border border-white/[0.1] bg-stone-900 cursor-pointer hover:border-[#EECF8F]/60"
                                >
                                    {item.isVideo ? (
                                        <>
                                            <video src={item.url} preload="metadata" muted className="w-full h-full object-cover" />
                                            <span className="absolute inset-0 flex items-center justify-center bg-black/30">
                                                <Play className="w-6 h-6 text-white fill-white" />
                                            </span>
                                        </>
                                    ) : (
                                        <img src={item.url} alt={post.title} className="w-full h-full object-cover" />
                                    )}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Title, Price, Status */}
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h3 className="text-[18px] font-semibold font-['Outfit'] text-white">{post.title}</h3>
                            <p className="text-[14px] text-[#EECF8F] font-medium mt-0.5">
                                {post.currency} {Number(post.price).toLocaleString()}
                            </p>
                        </div>
                        <Badge status={post.status === 'active' ? 'active' : post.status} />
                    </div>

                    {/* 4 Stat Cards */}
                    <div className="grid grid-cols-4 gap-2.5">
                        <div className="p-3 rounded-[10px] border border-white/[0.08] bg-white/[0.02]">
                            <p className="text-[16px] font-semibold text-white">{post.views_count ?? 0}</p>
                            <p className="text-[11px] text-stone-400">Views</p>
                        </div>
                        <div className="p-3 rounded-[10px] border border-white/[0.08] bg-white/[0.02]">
                            <p className="text-[16px] font-semibold text-white">{post.likes_count ?? 0}</p>
                            <p className="text-[11px] text-stone-400">Likes</p>
                        </div>
                        <div className="p-3 rounded-[10px] border border-white/[0.08] bg-white/[0.02]">
                            <p className="text-[16px] font-semibold text-white">{post.comments_count ?? 0}</p>
                            <p className="text-[11px] text-stone-400">Comments</p>
                        </div>
                        <div className="p-3 rounded-[10px] border border-white/[0.08] bg-white/[0.02]">
                            <p className="text-[16px] font-semibold text-red-400">{post.reports_count ?? 0}</p>
                            <p className="text-[11px] text-stone-400">Reports</p>
                        </div>
                    </div>

                    {/* Metadata */}
                    <div className="space-y-3 pt-2 border-t border-white/[0.08] text-[13px] font-['Jost']">
                        <div className="flex justify-between">
                            <span className="text-stone-400">Seller</span>
                            <span className="text-white font-medium">{post.seller_name}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-stone-400">Category</span>
                            <span className="text-white">
                                {post.category_name}
                                {post.subcategory_name ? ` · ${post.subcategory_name}` : ''}
                            </span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-stone-400">Posted</span>
                            <span className="text-white">
                                {new Date(post.created_at).toLocaleDateString('en-GB', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                })}
                            </span>
                        </div>
                    </div>

                    {/* Reports List */}
                    {post.reports?.length > 0 && (
                        <div className="space-y-2.5 pt-2 border-t border-white/[0.08]">
                            <p className="text-[11px] uppercase tracking-wider text-stone-400 font-['Outfit']">
                                Active Reports ({post.reports.length})
                            </p>
                            {post.reports.map((rep) => (
                                <div
                                    key={rep.id}
                                    className="p-3 rounded-[10px] border border-red-500/20 bg-red-500/10 text-[12px]"
                                >
                                    <p className="text-red-300 font-medium">{rep.reason}</p>
                                    {rep.details && <p className="text-stone-300 mt-1">{rep.details}</p>}
                                    <p className="text-stone-400 mt-1 text-[11px]">
                                        Reported by {rep.reporter_name || 'User'}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="p-5 border-t border-white/[0.08] flex gap-3">
                    <Button
                        type="button"
                        variant="danger"
                        size="md"
                        icon={Trash2}
                        onClick={() => onRemove(post)}
                        className="flex-1"
                    >
                        Remove Post
                    </Button>
                    {post.reports_count > 0 && (
                        <Button
                            type="button"
                            variant="secondary"
                            size="md"
                            icon={CheckCircle}
                            onClick={() => onDismissReports(post)}
                            className="flex-1"
                        >
                            Dismiss Reports
                        </Button>
                    )}
                </div>
            </div>

            {previewIndex !== null && (
                <MediaPreviewModal
                    media={media}
                    index={previewIndex}
                    title={post.title}
                    onChange={setPreviewIndex}
                    onClose={() => setPreviewIndex(null)}
                />
            )}
        </div>
    );
}
