import { X, Ban, CheckCircle, BadgeCheck } from 'lucide-react';
import { Badge } from '../../components/Badge';
import { Button } from '../../components/Button';
import { SERVER_BASE_URL } from '../../api/axios';

/**
 * Slide-Over Drawer for User Details matching Figma Spec:
 * - width: 456px
 * - background: #111111
 * - border-left: 1px solid rgba(255, 255, 255, 0.16)
 */
export const UserDetailsDrawer = ({
  isOpen,
  onClose,
  user,
  loading,
  onSuspendClick,
  onReinstateClick,
  onViewAllPosts,
  showActions = true,
}) => {
  if (!isOpen) return null;

  const userName = user?.name || 'User';
  const joinedDate = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '—';

  const statusLabel = user?.status
    ? user.status.charAt(0).toUpperCase() + user.status.slice(1)
    : 'Active';

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Panel (456px width) */}
      <div className="relative z-10 w-full max-w-[456px] h-full bg-[#111111] border-l border-white/[0.16] flex flex-col justify-between shadow-2xl">
        {/* Top Header */}
        <div className="h-[72px] px-7 flex items-center justify-between border-b border-dashed border-white/[0.12] shrink-0">
          <h2 className="text-[20px] font-medium text-white font-['Outfit']">
            User Details
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-[8px] border border-white/[0.12] bg-white/[0.03] hover:bg-white/[0.08] flex items-center justify-center text-stone-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-7 py-6 space-y-6">
          {loading ? (
            <div className="py-16 text-center text-stone-400 text-sm font-['Jost']">
              Loading user details...
            </div>
          ) : user ? (
            <>
              {/* Profile Header (height 64px, gap 16px) */}
              <div className="flex items-center gap-4 min-h-[64px]">
                {user.avatar_url ? (
                  <img
                    src={user.avatar_url.startsWith('http') ? user.avatar_url : `${SERVER_BASE_URL}${user.avatar_url}`}
                    referrerPolicy="no-referrer"
                    alt={userName}
                    className="w-16 h-16 rounded-full object-cover border border-[#8C7A68]/40 shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#8C7A68] to-[#54483C] flex items-center justify-center text-white text-xl font-medium shrink-0 border border-white/[0.12]">
                    {userName.charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="flex flex-col gap-1.5">
                  <h3 className="inline-flex items-center gap-2 text-[23.4px] leading-none font-normal text-white font-['Outfit']">
                    {userName}
                    {user?.profile_completed_at && (
                      <BadgeCheck className="w-5 h-5 text-emerald-400 shrink-0" title="Profile Completed" />
                    )}
                  </h3>
                  <div className="flex items-center gap-2 text-[12px] text-[#8E8E93] font-['Jost']">
                    <span>Member since {joinedDate}</span>
                    <span>·</span>
                    <Badge status={statusLabel} />
                  </div>
                </div>
              </div>

              {/* 4 Stats Boxes */}
              <div className="grid grid-cols-4 gap-2.5">
                <div className="rounded-[12px] border border-white/[0.08] bg-white/[0.02] px-3 py-2.5 flex flex-col gap-1">
                  <span className="text-[16px] font-medium text-white font-['Outfit']">
                    {user.live_posts_count ?? 0}
                  </span>
                  <span className="text-[11px] text-[#8E8E93] font-['Jost']">
                    Live posts
                  </span>
                </div>
                <div className="rounded-[12px] border border-white/[0.08] bg-white/[0.02] px-3 py-2.5 flex flex-col gap-1">
                  <span className="text-[16px] font-medium text-white font-['Outfit']">
                    {user.sold_posts_count ?? 0}
                  </span>
                  <span className="text-[11px] text-[#8E8E93] font-['Jost']">
                    Sold
                  </span>
                </div>
                <div className="rounded-[12px] border border-white/[0.08] bg-white/[0.02] px-3 py-2.5 flex flex-col gap-1">
                  <span className="text-[16px] font-medium text-white font-['Outfit']">
                    {user.rating ?? '—'}
                  </span>
                  <span className="text-[11px] text-[#8E8E93] font-['Jost']">
                    Rating
                  </span>
                </div>
                <div className="rounded-[12px] border border-white/[0.08] bg-white/[0.02] px-3 py-2.5 flex flex-col gap-1">
                  <span className="text-[16px] font-medium text-white font-['Outfit']">
                    {user.reviewsCount ?? 0}
                  </span>
                  <span className="text-[11px] text-[#8E8E93] font-['Jost']">
                    Reviews
                  </span>
                </div>
              </div>

              {/* SIGN-UP DETAILS */}
              <div className="space-y-1">
                <h4 className="text-[11px] uppercase tracking-wider text-[#8E8E93] font-['Jost'] mb-2">
                  SIGN-UP DETAILS
                </h4>

                <div className="flex items-center justify-between py-2.5 border-b border-white/[0.06] text-[13px] font-['Jost']">
                  <span className="text-[#8E8E93]">Email</span>
                  <span className="text-white">{user.email}</span>
                </div>
                <div className="flex items-center justify-between py-2.5 border-b border-white/[0.06] text-[13px] font-['Jost']">
                  <span className="text-[#8E8E93]">Phone</span>
                  <span className="text-white">{user.phone || '—'}</span>
                </div>
                <div className="flex items-center justify-between py-2.5 border-b border-white/[0.06] text-[13px] font-['Jost']">
                  <span className="text-[#8E8E93]">Location</span>
                  <span className="text-white">
                    {[user.address_line1, user.area_name, user.city, user.emirate].filter(Boolean).join(', ') || '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2.5 border-b border-white/[0.06] text-[13px] font-['Jost']">
                  <span className="text-[#8E8E93]">Reports against user</span>
                  <span className="text-white">{user.reportsCount ?? 0}</span>
                </div>
              </div>

              {/* Suspension Reason Alert (if suspended) */}
              {user.suspension_reason && (
                <div className="p-3 rounded-[10px] bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-['Jost']">
                  <strong>Suspension Reason:</strong> {user.suspension_reason}
                </div>
              )}

              {/* LATEST POSTS */}
              <div className="space-y-2">
                <h4 className="text-[11px] uppercase tracking-wider text-[#8E8E93] font-['Jost']">
                  LATEST POSTS
                </h4>

                {(user.latest_posts || user.latestPosts || []).length > 0 ? (
                  <div className="divide-y divide-white/[0.06]">
                    {(user.latest_posts || user.latestPosts || []).slice(0, 3).map((post) => (
                      <div
                        key={post.id}
                        className="py-2.5 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-[8px] bg-white/[0.06] overflow-hidden shrink-0">
                            {(post.primary_image || post.image_url) && (
                              <img
                                src={`${SERVER_BASE_URL}${post.primary_image || post.image_url}`}
                                alt={post.title}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <span className="text-[13px] text-white font-['Jost']">
                            {post.title}
                          </span>
                        </div>
                        <span className="text-[12px] text-[#8E8E93] font-['Jost'] shrink-0">
                          {post.status} · AED {post.price?.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[13px] text-[#8E8E93] py-2 font-['Jost']">
                    No posts yet
                  </p>
                )}
              </div>
            </>
          ) : null}
        </div>

        {/* Bottom Action Footer */}
        {user && (
          <div className="px-7 py-4 border-t border-dashed border-white/[0.12] flex items-center gap-3 shrink-0">
            {showActions && (
              user.status === 'suspended' ? (
                <Button
                  type="button"
                  variant="secondary"
                  icon={CheckCircle}
                  className="flex-1 border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10"
                  onClick={() => onReinstateClick(user.id)}
                >
                  Reinstate User
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="secondary"
                  icon={Ban}
                  className="flex-1 border-rose-500/40 text-rose-400 hover:bg-rose-500/10"
                  onClick={() => onSuspendClick(user)}
                >
                  Suspend User
                </Button>
              )
            )}

            <Button
              type="button"
              className="flex-1 bg-[#46050D] hover:bg-[#5E0712] text-white"
              onClick={() => onViewAllPosts?.(user)}
            >
              View all posts
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

