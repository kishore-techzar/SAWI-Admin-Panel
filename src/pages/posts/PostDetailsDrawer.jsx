import { useState } from 'react';
import { X, Trash2, CheckCircle } from 'lucide-react';
import { SERVER_BASE_URL } from '../../api/axios';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';

export function PostDetailsDrawer({ isOpen, onClose, post, onRemove, onDismissReports }) {
    const [previewMedia, setPreviewMedia] = useState(null);

    if (!isOpen || !post) return null;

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
                    {/* Images & Video */}
                    {post.images?.length > 0 && (
                        <div className="grid grid-cols-3 gap-2">
                            {post.images.slice(0, 3).map((img) => {
                                const url = img.image_url.startsWith('http') ? img.image_url : `${SERVER_BASE_URL}${img.image_url}`;
                                const isVideo = /\.(mp4|mov|avi|mkv|webm)$/i.test(img.image_url);
                                return isVideo ? (
                                    <video
                                        key={img.id}
                                        src={url}
                                        onClick={() => setPreviewMedia({ url, isVideo: true })}
                                        className="w-full h-24 rounded-[10px] object-cover border border-white/[0.1] bg-stone-900 cursor-pointer hover:opacity-90"
                                    />
                                ) : (
                                    <img
                                        key={img.id}
                                        src={url}
                                        alt={post.title}
                                        onClick={() => setPreviewMedia({ url, isVideo: false })}
                                        className="w-full h-24 rounded-[10px] object-cover border border-white/[0.1] bg-stone-900 cursor-pointer hover:opacity-90"
                                    />
                                );
                            })}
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

            {/* Large Media Preview Modal */}
            {previewMedia && (
                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
                    onClick={() => setPreviewMedia(null)}
                >
                    <div
                        className="relative max-w-4xl w-full max-h-[85vh] flex items-center justify-center"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setPreviewMedia(null)}
                            className="absolute -top-10 right-0 p-2 rounded-full bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                        >
                            <X className="w-5 h-5" />
                        </button>
                        {previewMedia.isVideo ? (
                            <video
                                src={previewMedia.url}
                                controls
                                autoPlay
                                className="max-h-[80vh] w-full rounded-xl bg-black"
                            />
                        ) : (
                            <img
                                src={previewMedia.url}
                                alt={post.title}
                                className="max-h-[80vh] max-w-full rounded-xl object-contain"
                            />
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
