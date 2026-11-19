import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    UserRound,
    Mail,
    ShieldCheck,
    CalendarDays,
    Clock,
    KeyRound,
    Eye,
    EyeOff,
    LockKeyhole,
    CheckCircle2,
    Check,
    Camera,
    Loader2,
} from 'lucide-react';
import { authApi } from '../api/auth.api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getImageUrl } from '../utils/image';
import { Modal } from '../components/Modal';
import { Button } from '../components/Button';

const tabs = [
    { id: 'profile', label: 'Profile Settings', icon: UserRound },
    { id: 'password', label: 'Change Password', icon: KeyRound },
    { id: 'permissions', label: 'Roles & Permissions', icon: ShieldCheck },
];

export default function MyProfile() {
    const { user, setUser, logout } = useAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [activeTab, setActiveTab] = useState('profile');
    const [isEditing, setIsEditing] = useState(false);

    // Avatar
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    const [avatarTimestamp, setAvatarTimestamp] = useState(() => Date.now());
    const [previewAvatarUrl, setPreviewAvatarUrl] = useState(null);

    // Password success modal
    const [showPasswordSuccessModal, setShowPasswordSuccessModal] = useState(false);

    // Profile form
    const [profileData, setProfileData] = useState({ name: user?.name || '' });
    const [loadingProfile, setLoadingProfile] = useState(false);

    // Password form
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [loadingPassword, setLoadingPassword] = useState(false);

    const roleSlug = (user?.role?.slug || '').toLowerCase();
    const roleName = (user?.role?.name || '').toLowerCase();
    const isSuperAdmin =
        Boolean(user?.is_super_admin || user?.role?.is_super_admin) ||
        roleSlug === 'super-admin' ||
        roleSlug === 'super_admin' ||
        roleName === 'super admin' ||
        roleName === 'super_admin';

    // Sync profile form when user context updates
    useEffect(() => {
        if (user) {
            setProfileData({ name: user.name || '' });
        }
    }, [user]);

    // Cleanup preview blob URL on unmount or change
    useEffect(() => {
        return () => {
            if (previewAvatarUrl) URL.revokeObjectURL(previewAvatarUrl);
        };
    }, [previewAvatarUrl]);

    const handleAvatarUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            showToast('Avatar image size must be less than 5MB', 'error');
            return;
        }

        // Show instant local preview
        const previewUrl = URL.createObjectURL(file);
        setPreviewAvatarUrl(previewUrl);

        try {
            setUploadingAvatar(true);
            const response = await authApi.uploadAvatar(file);
            const updatedAdmin = response.data?.admin;

            if (setUser && updatedAdmin) {
                const newTs = Date.now();
                setAvatarTimestamp(newTs);
                const updatedUser = { ...updatedAdmin, _updatedAt: newTs };
                setUser(updatedUser);
                localStorage.setItem('sawi_admin_user', JSON.stringify(updatedUser));
            }

            showToast('Profile picture updated successfully!', 'success');
        } catch (err) {
            // Revoke preview on error so old image shows
            URL.revokeObjectURL(previewUrl);
            setPreviewAvatarUrl(null);
            showToast(err.response?.data?.error?.message || 'Failed to upload profile picture.', 'error');
        } finally {
            setUploadingAvatar(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    const handleProfileUpdate = async (e) => {
        e?.preventDefault();

        if (!profileData.name.trim()) {
            showToast('Full name cannot be empty.', 'error');
            return;
        }

        try {
            setLoadingProfile(true);
            const response = await authApi.updateProfile({ name: profileData.name.trim() });

            if (setUser && response.data?.admin) {
                setUser({ ...response.data.admin });
                localStorage.setItem('sawi_admin_user', JSON.stringify(response.data.admin));
            }

            setIsEditing(false);
            showToast('Profile updated successfully!', 'success');
        } catch (err) {
            showToast(err.response?.data?.error?.message || 'Failed to update profile.', 'error');
        } finally {
            setLoadingProfile(false);
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();

        if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
            showToast('Please fill in all password fields.', 'error');
            return;
        }

        if (passwordData.newPassword.length < 8) {
            showToast('New password must be at least 8 characters.', 'error');
            return;
        }

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            showToast('New password and confirm password do not match.', 'error');
            return;
        }

        try {
            setLoadingPassword(true);
            await authApi.changePassword({
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword,
            });

            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setShowPasswordSuccessModal(true);
            showToast('Password updated! Please sign in again with your new password.', 'success');

            setTimeout(async () => {
                if (logout) {
                    await logout();
                } else {
                    localStorage.removeItem('sawi_admin_token');
                    localStorage.removeItem('sawi_admin_user');
                }
                navigate('/login');
            }, 2000);
        } catch (err) {
            showToast(err.response?.data?.error?.message || 'Failed to change password.', 'error');
        } finally {
            setLoadingPassword(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return 'Not available';
        return new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    const formatDateTime = (date) => {
        if (!date) return 'Not available';
        return new Date(date).toLocaleString('en-GB', {
            day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
        });
    };

    const passwordFields = [
        { label: 'Current Password', key: 'currentPassword', visible: showCurrent, toggle: () => setShowCurrent((p) => !p) },
        { label: 'New Password', key: 'newPassword', visible: showNew, toggle: () => setShowNew((p) => !p) },
        { label: 'Confirm New Password', key: 'confirmPassword', visible: showConfirm, toggle: () => setShowConfirm((p) => !p) },
    ];

    const permissionGroups = (user?.permissions || []).reduce((groups, permission) => {
        const [module, action] = permission.split('.');
        if (!module || !action) return groups;
        if (!groups[module]) groups[module] = [];
        groups[module].push(action);
        return groups;
    }, {});

    const moduleLabels = {
        admin: 'Admin', user: 'User', category: 'Category', role: 'Role', settings: 'Settings',
    };

    const avatarSrc = getImageUrl(user?.profile_image || user?.avatar_url, avatarTimestamp);

    return (
        <div className="min-h-screen bg-[#0D0C0C] text-white p-5 md:p-8">

            {/* Password changed modal */}
            <Modal
                isOpen={showPasswordSuccessModal}
                onClose={() => setShowPasswordSuccessModal(false)}
                title="Password Changed"
            >
                <div className="text-center py-4">
                    <p className="text-stone-300 text-sm mb-2">Your password has been updated successfully.</p>
                    <p className="text-stone-500 text-xs">You will be logged out automatically…</p>
                </div>
                <div className="flex justify-center mt-4">
                    <Button onClick={() => { logout?.(); navigate('/login'); }}>
                        Sign in again
                    </Button>
                </div>
            </Modal>

            {/* Tabs */}
            <div className="mb-6">
                <div className="flex items-center gap-2 overflow-x-auto border-b border-[#ffffff14]">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-all ${isActive
                                    ? 'text-[#EECF8F] border-[#EECF8F]'
                                    : 'text-stone-400 border-transparent hover:text-white'
                                    }`}
                            >
                                <Icon className="w-4 h-4" />
                                {tab.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* ── Profile Settings Tab ── */}
            {activeTab === 'profile' && (
                <div className="border border-[#ffffff14] rounded-2xl p-5 md:p-7">

                    {/* Header */}
                    <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#ffffff14]">
                        <div>
                            <h2 className="text-base font-semibold text-white">Personal Information</h2>
                            <p className="text-xs text-stone-400 mt-0.5">Your registered admin account details</p>
                        </div>

                        {!isEditing ? (
                            <button
                                type="button"
                                onClick={() => setIsEditing(true)}
                                className="px-4 py-2 rounded-xl bg-[#EECF8F]/10 border border-[#EECF8F]/30 text-xs font-semibold text-[#EECF8F] hover:bg-[#EECF8F]/20 transition-all"
                            >
                                Edit Profile
                            </button>
                        ) : (
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => { setIsEditing(false); setProfileData({ name: user?.name || '' }); }}
                                    className="px-3 py-2 rounded-xl bg-stone-800 text-xs font-medium text-stone-300 hover:bg-stone-700"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={handleProfileUpdate}
                                    disabled={loadingProfile}
                                    className="px-4 py-2 rounded-xl bg-[var(--brand-primary)] border border-[#660813] text-xs font-semibold text-white hover:bg-[#5a0711] transition-all disabled:opacity-50"
                                >
                                    {loadingProfile ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Hidden file input */}
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleAvatarUpload}
                        accept="image/png,image/jpeg,image/jpg,image/webp,image/avif"
                        className="hidden"
                    />

                    {/* Avatar + Name row */}
                    {/* Avatar + Name row */}
                    <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#0D0C0C] border border-[#ffffff10] mb-6">
                        {/* Left: Avatar + Name/Email */}
                        <div className="flex items-center gap-4 min-w-0">
                            {/* Avatar circle */}
                            <div className="relative group w-16 h-16 rounded-2xl overflow-hidden border border-[#660813] flex items-center justify-center flex-shrink-0 bg-gradient-to-br from-[#46050D] to-[#200206] shadow-md">
                                {previewAvatarUrl ? (
                                    <img
                                        src={previewAvatarUrl}
                                        alt="Preview"
                                        className="w-full h-full object-cover"
                                    />
                                ) : avatarSrc ? (
                                    <img
                                        key={avatarTimestamp}
                                        src={avatarSrc}
                                        alt={user?.name || 'Admin'}
                                        className="w-full h-full object-cover"
                                        onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                    />
                                ) : (
                                    <UserRound className="w-8 h-8 text-[#EECF8F]" />
                                )}

                                {/* Hover overlay */}
                                <button
                                    type="button"
                                    disabled={uploadingAvatar}
                                    onClick={() => fileInputRef.current?.click()}
                                    className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-all cursor-pointer disabled:opacity-100"
                                    title="Change Profile Picture"
                                    aria-label="Change Profile Picture"
                                >
                                    {uploadingAvatar
                                        ? <Loader2 className="w-5 h-5 text-[#EECF8F] animate-spin" />
                                        : <Camera className="w-5 h-5 text-[#EECF8F]" />
                                    }
                                </button>
                            </div>

                            {/* Name + Email + Change Photo */}
                            <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <h3 className="text-lg font-semibold truncate text-white">
                                        {user?.name || 'Admin'}
                                    </h3>
                                    <button
                                        type="button"
                                        disabled={uploadingAvatar}
                                        onClick={() => fileInputRef.current?.click()}
                                        className="text-[11px] text-[#EECF8F] hover:text-[#f8e4b7] underline underline-offset-2 cursor-pointer disabled:opacity-50"
                                    >
                                        {uploadingAvatar ? 'Uploading…' : 'Change Photo'}
                                    </button>
                                </div>

                                <p className="text-sm text-stone-400 truncate">
                                    {user?.email || 'No email available'}
                                </p>
                            </div>
                        </div>

                        {/* Right: Role badge */}
                        <span className="inline-flex items-center gap-1.5 flex-shrink-0 text-[10px] font-semibold text-[#EECF8F] bg-[#EECF8F]/10 border border-[#EECF8F]/20 px-2.5 py-1 rounded-full">
                            <ShieldCheck className="w-3 h-3" />
                            {user?.role?.name || 'Admin'}
                        </span>
                    </div>

                    {/* Info grid or edit form */}
                    {!isEditing ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <InfoItem icon={UserRound} label="Full Name" value={user?.name} />
                            <InfoItem icon={Mail} label="Email Address" value={user?.email} />
                            <InfoItem icon={ShieldCheck} label="Role" value={user?.role?.name} />
                            <InfoItem icon={CalendarDays} label="Account Created" value={formatDate(user?.created_at)} />
                            <InfoItem icon={Clock} label="Last Login" value={formatDateTime(user?.last_login_at)} />
                        </div>
                    ) : (
                        <form onSubmit={handleProfileUpdate} className="space-y-4 max-w-xl">
                            <div>
                                <label className="block text-xs font-medium text-stone-300 mb-1">Full Name</label>
                                <input
                                    type="text"
                                    value={profileData.name}
                                    onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                                    className="w-full bg-[#0D0C0C] border border-[#ffffff18] rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-[#EECF8F]/60 transition-colors"
                                    placeholder="Enter full name"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-stone-300 mb-1">
                                    Email Address (Cannot be changed)
                                </label>
                                <input
                                    type="email"
                                    disabled
                                    value={user?.email || ''}
                                    className="w-full bg-[#0D0C0C]/50 border border-[#ffffff10] rounded-xl px-4 py-3 text-sm text-stone-500 cursor-not-allowed"
                                />
                            </div>
                        </form>
                    )}

                    {/* Account Status */}
                    <div className="mt-6 pt-5 border-t border-[#ffffff14] flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-white">Account Status</p>
                            <p className="text-xs text-stone-400 mt-1">Current account availability</p>
                        </div>

                        <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${user?.is_active
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                }`}
                        >
                            <span className={`w-1.5 h-1.5 rounded-full ${user?.is_active ? 'bg-emerald-400' : 'bg-red-400'}`} />
                            {user?.is_active ? 'Active' : 'Inactive'}
                        </span>
                    </div>
                </div>
            )}

            {/* ── Change Password Tab ── */}
            {activeTab === 'password' && (
                <div className="border border-[#ffffff14] rounded-2xl p-5 md:p-7">

                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-xl bg-[var(--brand-primary)]/30 border border-[#660813] flex items-center justify-center">
                            <KeyRound className="w-5 h-5 text-[#EECF8F]" />
                        </div>
                        <div>
                            <h2 className="text-base font-semibold">Change Password</h2>
                            <p className="text-xs text-stone-400 mt-0.5">Update your account password</p>
                        </div>
                    </div>

                    <form onSubmit={handlePasswordChange} className="space-y-5">
                        {passwordFields.map((field) => (
                            <div key={field.key}>
                                <label className="block text-xs font-medium text-stone-300 mb-2">
                                    {field.label}
                                </label>
                                <div className="relative">
                                    <input
                                        type={field.visible ? 'text' : 'password'}
                                        value={passwordData[field.key]}
                                        onChange={(e) =>
                                            setPasswordData((prev) => ({ ...prev, [field.key]: e.target.value }))
                                        }
                                        placeholder={`Enter ${field.label.toLowerCase()}`}
                                        className="w-full bg-[#0D0C0C] border border-[#ffffff18] rounded-xl px-4 py-3 pr-11 text-sm text-white placeholder:text-stone-600 outline-none focus:border-[#EECF8F]/60 transition-colors"
                                    />
                                    <button
                                        type="button"
                                        onClick={field.toggle}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-500 hover:text-[#EECF8F]"
                                    >
                                        {field.visible
                                            ? <EyeOff className="w-4 h-4" />
                                            : <Eye className="w-4 h-4" />
                                        }
                                    </button>
                                </div>
                            </div>
                        ))}

                        <div className="flex items-start gap-2 p-3 rounded-xl bg-[#EECF8F]/5 border border-[#EECF8F]/15">
                            <LockKeyhole className="w-4 h-4 text-[#EECF8F] mt-0.5 flex-shrink-0" />
                            <p className="text-[11px] leading-relaxed text-stone-400">
                                Use at least 8 characters with a mix of uppercase, lowercase, and numbers for your new password.
                            </p>
                        </div>

                        <button
                            type="submit"
                            disabled={loadingPassword}
                            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[var(--brand-primary)] hover:bg-[#5a0711] border border-[#660813] text-sm font-semibold text-white shadow-lg shadow-[#46050D]/20 transition-all disabled:opacity-50 cursor-pointer"
                        >
                            <KeyRound className="w-4 h-4" />
                            {loadingPassword ? 'Updating Password…' : 'Update Password'}
                        </button>
                    </form>
                </div>
            )}

            {/* ── Roles & Permissions Tab ── */}
            {activeTab === 'permissions' && (
                <div className="border border-[#ffffff14] rounded-2xl p-5 md:p-7">

                    {/* Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                        <div>
                            <h2 className="text-base font-semibold text-white">Roles &amp; Permissions</h2>
                            <p className="text-xs text-stone-400 mt-1">Access rights assigned to your admin role</p>
                        </div>
                        {isSuperAdmin ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#EECF8F] bg-[#EECF8F]/10 border border-[#EECF8F]/25 px-3 py-1.5 rounded-full">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#EECF8F] animate-pulse" />
                                Unrestricted Access
                            </span>
                        ) : (
                            <span className="text-xs font-semibold text-[#EECF8F] bg-[#EECF8F]/10 border border-[#EECF8F]/20 px-3 py-1.5 rounded-full">
                                {user?.permissions?.length || 0} Permissions
                            </span>
                        )}
                    </div>

                    {/* Assigned role card */}
                    <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-[#0D0C0C] border border-[#ffffff14] mb-5">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-[var(--brand-primary)]/30 border border-[#660813] flex items-center justify-center">
                                <ShieldCheck className="w-5 h-5 text-[#EECF8F]" />
                            </div>
                            <div>
                                <p className="text-[11px] text-stone-500 mb-1">Assigned Role</p>
                                <p className="text-sm font-semibold text-white">{user?.role?.name || 'Super Admin'}</p>
                                {user?.role?.description && (
                                    <p className="text-[10px] text-stone-500 mt-0.5 max-w-xs">{user.role.description}</p>
                                )}
                            </div>
                        </div>
                        {isSuperAdmin && (
                            <span className="text-[10px] text-[#EECF8F] bg-[#EECF8F]/10 border border-[#EECF8F]/20 px-3 py-1.5 rounded-full font-medium whitespace-nowrap">
                                Bypass Enabled
                            </span>
                        )}
                    </div>

                    {/* Super Admin — full-access banner & module cards in base theme */}
                    {isSuperAdmin ? (
                        <>
                            {/* Full access notice */}
                            <div className="flex items-start gap-3 p-4 rounded-xl bg-[#EECF8F]/[0.04] border border-[#EECF8F]/20 mb-5">
                                <div className="w-9 h-9 rounded-lg bg-[var(--brand-primary)]/30 border border-[#660813] flex items-center justify-center flex-shrink-0">
                                    <ShieldCheck className="w-4 h-4 text-[#EECF8F]" />
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-[#EECF8F]">Full Unrestricted Access</p>
                                    <p className="text-[11px] text-stone-400 mt-0.5 leading-relaxed">
                                        As a Super Admin, you have unrestricted access to all system modules and actions.
                                        Permission checks are bypassed for your role.
                                    </p>
                                </div>
                            </div>

                            {/* Module access grid */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                {Object.entries(permissionGroups).map(([group, actions]) => (
                                    <div
                                        key={group}
                                        className="flex flex-col gap-3 p-4 rounded-xl bg-[#0D0C0C] border border-[#ffffff14] hover:border-[#660813] transition-all"
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2.5">
                                                <div className="w-8 h-8 rounded-lg bg-[#46050D]/30 border border-[#660813]/70 flex items-center justify-center">
                                                    <CheckCircle2 className="w-4 h-4 text-[#EECF8F]" />
                                                </div>
                                                <p className="text-xs font-semibold text-white capitalize">
                                                    {moduleLabels[group] || group}
                                                </p>
                                            </div>
                                            <span className="text-[10px] text-[#EECF8F] bg-[#EECF8F]/10 border border-[#EECF8F]/20 px-2 py-0.5 rounded-full font-semibold">
                                                {actions.length}
                                            </span>
                                        </div>

                                        <div className="flex flex-wrap gap-1.5">
                                            {actions.map((action) => (
                                                <span
                                                    key={`${group}-${action}`}
                                                    className="inline-flex items-center gap-1 text-[10px] font-medium capitalize text-[#EECF8F] bg-[#46050D]/20 border border-[#660813]/70 px-2 py-1 rounded-md"
                                                >
                                                    <Check className="w-2.5 h-2.5" />
                                                    {action}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        /* Regular admin — list view */
                        <>
                            <div className="space-y-3">
                                {Object.entries(permissionGroups).map(([group, actions]) => (
                                    <div
                                        key={group}
                                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-[#0D0C0C] border border-[#ffffff14] hover:border-[#46050D] transition-all"
                                    >
                                        <div className="flex items-center justify-between sm:justify-start gap-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-lg bg-[#46050D]/30 border border-[#46050D]/60 flex items-center justify-center">
                                                    <CheckCircle2 className="w-4 h-4 text-[#EECF8F]" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-white capitalize">
                                                        {moduleLabels[group] || group}
                                                    </p>
                                                    <p className="text-[10px] text-stone-500">
                                                        {actions.length} {actions.length === 1 ? 'permission' : 'permissions'}
                                                    </p>
                                                </div>
                                            </div>
                                            <span className="sm:hidden text-[10px] text-[#EECF8F] bg-[#EECF8F]/10 border border-[#EECF8F]/20 px-2 py-1 rounded-full">
                                                {actions.length}
                                            </span>
                                        </div>
                                        <div className="flex flex-wrap gap-2 sm:justify-end">
                                            {actions.map((action) => (
                                                <span
                                                    key={`${group}-${action}`}
                                                    className="inline-flex items-center gap-1.5 text-[10px] font-medium capitalize text-[#EECF8F] bg-[#46050D]/20 border border-[#660813]/70 px-2.5 py-1.5 rounded-lg"
                                                >
                                                    <Check className="w-3 h-3" />
                                                    {action}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {(!user?.permissions || user.permissions.length === 0) && (
                                <p className="text-sm text-stone-500 text-center py-6">
                                    No permissions assigned to this role.
                                </p>
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    );
}

function InfoItem({ icon: Icon, label, value }) {
    return (
        <div className="flex items-start gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#0D0C0C] border border-[#ffffff14] flex items-center justify-center flex-shrink-0">
                <Icon className="w-4 h-4 text-[#EECF8F]" />
            </div>
            <div className="min-w-0">
                <p className="text-[11px] text-stone-500 mb-1">{label}</p>
                <p className="text-sm text-stone-200 font-medium break-words">{value || 'Not available'}</p>
            </div>
        </div>
    );
}