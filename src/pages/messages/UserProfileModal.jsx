import { X, Star, MapPin, ShieldCheck } from 'lucide-react';
import { getImageUrl } from '../../utils/image';
import { initialsOf, presenceLabel } from './messageHelpers';

export default function UserProfileModal({ open, loading, profile, onClose }) {
    if (!open) return null;

    const avatar = getImageUrl(profile?.avatar_url);

    return (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
            <div className="w-full max-w-md rounded-2xl border border-[#ffffff1a] bg-[#0D0C0C] shadow-2xl overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-[#ffffff10]">
                    <p className="text-sm font-semibold text-white">View Profile</p>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-[#1c0205]"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {loading && (
                    <div className="p-8 text-center text-xs text-stone-500">Loading profile…</div>
                )}

                {!loading && profile && (
                    <div className="p-4 space-y-4 max-h-[70vh] overflow-y-auto">
                        <div className="flex items-center gap-3">
                            <div className="w-14 h-14 rounded-full overflow-hidden border border-[#EECF8F]/40 bg-[#1a0205] flex items-center justify-center shrink-0">
                                {avatar ? (
                                    <img src={avatar} alt={profile.name} className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-sm font-bold text-[#EECF8F]">
                                        {initialsOf(profile.name)}
                                    </span>
                                )}
                            </div>
                            <div className="min-w-0">
                                <p className="text-base font-semibold text-white truncate">{profile.name}</p>
                                <p className="text-[11px] text-stone-400">
                                    {presenceLabel({
                                        is_active_now: profile.is_active_now,
                                        last_active_at: profile.last_active_at,
                                    })}
                                </p>
                                <div className="flex items-center gap-1 mt-1 text-[11px] text-[#EECF8F]">
                                    <Star className="w-3.5 h-3.5 fill-[#EECF8F]" />
                                    <span className="font-semibold">
                                        {Number(profile.rating?.average || 0).toFixed(1)}
                                    </span>
                                    <span className="text-stone-500">
                                        ({profile.rating?.count ?? 0} reviews)
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                            <div className="rounded-xl border border-[#ffffff10] bg-[#141414] p-2.5">
                                <p className="text-stone-500">Active listings</p>
                                <p className="text-white font-semibold text-sm">
                                    {profile.stats?.active_listings ?? 0}
                                </p>
                            </div>
                            <div className="rounded-xl border border-[#ffffff10] bg-[#141414] p-2.5">
                                <p className="text-stone-500">Sold listings</p>
                                <p className="text-white font-semibold text-sm">
                                    {profile.stats?.sold_listings ?? 0}
                                </p>
                            </div>
                        </div>

                        {(profile.emirate || profile.city || profile.area_name) && (
                            <p className="text-[11px] text-stone-400 flex items-center gap-1.5">
                                <MapPin className="w-3.5 h-3.5 text-[#EECF8F]/70" />
                                {[profile.area_name, profile.city, profile.emirate].filter(Boolean).join(', ')}
                            </p>
                        )}

                        {profile.is_blocked && (
                            <p className="text-[11px] text-rose-300 flex items-center gap-1.5">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                {profile.is_blocked_by_me
                                    ? 'You have blocked this user.'
                                    : 'This user has blocked you.'}
                            </p>
                        )}

                        <div>
                            <p className="text-[11px] uppercase tracking-wider text-stone-500 font-semibold mb-2">
                                Reviews
                            </p>
                            {profile.reviews?.length ? (
                                <div className="space-y-2">
                                    {profile.reviews.map((review) => (
                                        <div
                                            key={review.id}
                                            className="rounded-xl border border-[#ffffff10] bg-[#141414] p-2.5"
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="text-[11px] text-stone-300">
                                                    {review.reviewer?.name || 'Buyer'}
                                                </p>
                                                <span className="text-[11px] text-[#EECF8F] flex items-center gap-0.5">
                                                    <Star className="w-3 h-3 fill-[#EECF8F]" />
                                                    {review.rating}
                                                </span>
                                            </div>
                                            {review.comment && (
                                                <p className="text-xs text-stone-200 mt-1">{review.comment}</p>
                                            )}
                                            {review.listing?.title && (
                                                <p className="text-[10px] text-stone-500 mt-1">
                                                    {review.listing.title}
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-[11px] text-stone-500">No reviews yet.</p>
                            )}
                        </div>
                    </div>
                )}

                {!loading && !profile && (
                    <div className="p-6 text-center text-xs text-stone-500">Profile unavailable.</div>
                )}
            </div>
        </div>
    );
}
