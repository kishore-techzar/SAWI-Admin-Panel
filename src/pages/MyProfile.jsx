import { useState } from 'react';
import {
    UserRound,
    Mail,
    Phone,
    ShieldCheck,
    CalendarDays,
    Clock,
    KeyRound,
    Eye,
    EyeOff,
    LockKeyhole,
    CheckCircle2,
    AlertCircle,
    Check,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

const tabs = [
    {
        id: 'profile',
        label: 'Profile Settings',
        icon: UserRound,
    },
    {
        id: 'password',
        label: 'Change Password',
        icon: KeyRound,
    },
    {
        id: 'permissions',
        label: 'Roles & Permissions',
        icon: ShieldCheck,
    },
];

export default function MyProfile() {
    const { user } = useAuth();

    const [activeTab, setActiveTab] = useState('profile');

    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handlePasswordChange = (e) => {
        e.preventDefault();

        setError('');
        setSuccess('');

        if (
            !passwordData.currentPassword ||
            !passwordData.newPassword ||
            !passwordData.confirmPassword
        ) {
            setError('Please fill in all password fields.');
            return;
        }

        if (passwordData.newPassword.length < 8) {
            setError('New password must be at least 8 characters.');
            return;
        }

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setError('New password and confirm password do not match.');
            return;
        }

        // Connect your backend change-password API here.
        setError('Password change API is not connected yet.');
    };

    const formatDate = (date) => {
        if (!date) return 'Not available';

        return new Date(date).toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const formatDateTime = (date) => {
        if (!date) return 'Not available';

        return new Date(date).toLocaleString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const passwordFields = [
        {
            label: 'Current Password',
            key: 'currentPassword',
            visible: showCurrent,
            toggle: () => setShowCurrent((prev) => !prev),
        },
        {
            label: 'New Password',
            key: 'newPassword',
            visible: showNew,
            toggle: () => setShowNew((prev) => !prev),
        },
        {
            label: 'Confirm New Password',
            key: 'confirmPassword',
            visible: showConfirm,
            toggle: () => setShowConfirm((prev) => !prev),
        },
    ];

    // Group permissions dynamically from API
    const permissionGroups = (user?.permissions || []).reduce(
        (groups, permission) => {
            const [module, action] = permission.split('.');

            if (!module || !action) return groups;

            if (!groups[module]) {
                groups[module] = [];
            }

            groups[module].push(action);

            return groups;
        },
        {}
    );

    const moduleLabels = {
        admin: 'Admin',
        analytics: 'Analytics',
        order: 'Order',
        product: 'Product',
        role: 'Role',
        settings: 'Settings',
        user: 'User',
    };

    return (
        <div className="min-h-screen bg-[#0D0C0C] text-white p-5 md:p-8">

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

            {/* Profile Settings Tab */}
            {activeTab === 'profile' && (
                <div className="border border-[#ffffff14] rounded-2xl p-5 md:p-7">

                    {/* Section Heading */}
                    {/* <div className="flex items-center gap-3 mb-7">
                        <div className="w-10 h-10 rounded-xl bg-[var(--brand-primary)]/30 border border-[#660813] flex items-center justify-center">
                            <UserRound className="w-5 h-5 text-[#EECF8F]" />
                        </div>

                        <div>
                            <h2 className="text-base font-semibold">
                                Personal Information
                            </h2>
                            <p className="text-xs text-stone-400 mt-0.5">
                                Your registered admin account details
                            </p>
                        </div>
                    </div> */}

                    {/* Avatar and Name */}
                    <div className="flex items-center gap-4 p-4 rounded-xl bg-[#0D0C0C] border border-[#ffffff10] mb-6">

                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#46050D] to-[#200206] border border-[#660813] flex items-center justify-center flex-shrink-0">
                            <UserRound className="w-8 h-8 text-[#EECF8F]" />
                        </div>

                        <div className="min-w-0">
                            <h3 className="text-lg font-semibold truncate">
                                {user?.name || 'Admin'}
                            </h3>

                            <p className="text-sm text-stone-400 truncate">
                                {user?.email || 'No email available'}
                            </p>

                            <span className="inline-flex items-center gap-1.5 mt-2 text-[10px] font-semibold text-[#EECF8F] bg-[#EECF8F]/10 border border-[#EECF8F]/20 px-2.5 py-1 rounded-full">
                                <ShieldCheck className="w-3 h-3" />
                                {user?.role?.name || 'Admin'}
                            </span>
                        </div>
                    </div>

                    {/* Information Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                        <InfoItem
                            icon={UserRound}
                            label="Full Name"
                            value={user?.name}
                        />

                        <InfoItem
                            icon={Mail}
                            label="Email Address"
                            value={user?.email}
                        />

                        <InfoItem
                            icon={Phone}
                            label="Phone Number"
                            value={user?.phone || 'Not provided'}
                        />

                        <InfoItem
                            icon={ShieldCheck}
                            label="Role"
                            value={user?.role?.name}
                        />

                        <InfoItem
                            icon={CalendarDays}
                            label="Account Created"
                            value={formatDate(user?.created_at)}
                        />

                        <InfoItem
                            icon={Clock}
                            label="Last Login"
                            value={formatDateTime(user?.last_login_at)}
                        />

                    </div>

                    {/* Account Status */}
                    <div className="mt-6 pt-5 border-t border-[#ffffff14] flex items-center justify-between">

                        <div>
                            <p className="text-sm font-medium text-white">
                                Account Status
                            </p>

                            <p className="text-xs text-stone-400 mt-1">
                                Current account availability
                            </p>
                        </div>

                        <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${user?.is_active
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : 'bg-red-500/10 text-red-400 border border-red-500/20'
                                }`}
                        >
                            <span
                                className={`w-1.5 h-1.5 rounded-full ${user?.is_active
                                    ? 'bg-emerald-400'
                                    : 'bg-red-400'
                                    }`}
                            />

                            {user?.is_active ? 'Active' : 'Inactive'}
                        </span>
                    </div>

                </div>
            )}

            {/* Change Password Tab */}
            {activeTab === 'password' && (
                <div className="border border-[#ffffff14] rounded-2xl p-5 md:p-7">

                    {/* Section Heading */}
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-xl bg-[var(--brand-primary)]/30 border border-[#660813] flex items-center justify-center">
                            <KeyRound className="w-5 h-5 text-[#EECF8F]" />
                        </div>

                        <div>
                            <h2 className="text-base font-semibold">
                                Change Password
                            </h2>

                            <p className="text-xs text-stone-400 mt-0.5">
                                Update your account password
                            </p>
                        </div>
                    </div>

                    <form
                        onSubmit={handlePasswordChange}
                        className="space-y-5"
                    >

                        {passwordFields.map((field) => (
                            <div key={field.key}>

                                <label className="block text-xs font-medium text-stone-300 mb-2">
                                    {field.label}
                                </label>

                                <div className="relative">
                                    <input
                                        type={field.visible ? 'text' : 'password'}
                                        value={passwordData[field.key]}
                                        onChange={(e) => {
                                            setPasswordData((prev) => ({
                                                ...prev,
                                                [field.key]: e.target.value,
                                            }));

                                            setError('');
                                            setSuccess('');
                                        }}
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

                        {/* Password Hint */}
                        <div className="flex items-start gap-2 p-3 rounded-xl bg-[#EECF8F]/5 border border-[#EECF8F]/15">

                            <LockKeyhole className="w-4 h-4 text-[#EECF8F] mt-0.5 flex-shrink-0" />

                            <p className="text-[11px] leading-relaxed text-stone-400">
                                Use at least 8 characters for your new password.
                            </p>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="flex items-start gap-2 text-xs text-red-400">
                                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                {error}
                            </div>
                        )}

                        {/* Success */}
                        {success && (
                            <div className="flex items-start gap-2 text-xs text-emerald-400">
                                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                                {success}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[var(--brand-primary)] hover:bg-[#5a0711] border border-[#660813] text-sm font-semibold text-white shadow-lg shadow-[#46050D]/20 transition-all"
                        >
                            <KeyRound className="w-4 h-4" />
                            Update Password
                        </button>

                    </form>
                </div>
            )}

            {/* Roles & Permissions Tab */}
            {activeTab === 'permissions' && (
                <div className="border border-[#ffffff14] rounded-2xl p-5 md:p-7">

                    {/* Header */}
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">

                        <div>
                            <h2 className="text-base font-semibold text-white">
                                Roles & Permissions
                            </h2>

                            <p className="text-xs text-stone-400 mt-1">
                                Access rights assigned to your admin role
                            </p>
                        </div>

                        <span className="text-xs font-semibold text-[#EECF8F] bg-[#EECF8F]/10 border border-[#EECF8F]/20 px-3 py-1.5 rounded-full">
                            {user?.permissions?.length || 0} Permissions
                        </span>
                    </div>

                    {/* Assigned Role */}
                    <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-[#0D0C0C] border border-[#ffffff14] mb-5">

                        <div className="flex items-center gap-3">

                            <div className="w-10 h-10 rounded-xl bg-[var(--brand-primary)]/30 border border-[#660813] flex items-center justify-center">
                                <ShieldCheck className="w-5 h-5 text-[#EECF8F]" />
                            </div>

                            <div>
                                <p className="text-[11px] text-stone-500 mb-1">
                                    Assigned Role
                                </p>

                                <p className="text-sm font-semibold text-white">
                                    {user?.role?.name || 'Admin'}
                                </p>
                            </div>
                        </div>

                        <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
                            Active Role
                        </span>
                    </div>

                    {/* Permission Groups */}
                    <div className="space-y-3">

                        {Object.entries(permissionGroups).map(
                            ([group, actions]) => (
                                <div
                                    key={group}
                                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-[#0D0C0C] border border-[#ffffff14] hover:border-[#46050D] transition-all"
                                >

                                    {/* Group Name */}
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

                                    {/* Action Chips */}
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
                            )
                        )}

                    </div>

                    {(!user?.permissions || user.permissions.length === 0) && (
                        <p className="text-sm text-stone-500 text-center py-6">
                            No permissions assigned to this role.
                        </p>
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
                <p className="text-[11px] text-stone-500 mb-1">
                    {label}
                </p>

                <p className="text-sm text-stone-200 font-medium break-words">
                    {value || 'Not available'}
                </p>
            </div>

        </div>
    );
}
