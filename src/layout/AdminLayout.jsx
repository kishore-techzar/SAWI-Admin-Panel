
import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

import Sidebar from './Sidebar';
import Header from './Header';
import { LogoutModal } from '../components/LogoutModal';

// const pageMetadata = {
//     'Dashboard': {
//         title: 'Dashboard',
//         description: 'Overview of SAWI platform activity',
//     },
//     'Users': {
//         title: 'Users Management',
//         description: 'Manage users, sellers, and buyers on SAWI platform',
//     },
//     'Posts': {
//         title: 'Posts Management',
//         description: 'Review, approve, and manage marketplace listings',
//     },
//     'Categories': {
//         title: 'Categories',
//         description: 'Manage marketplace categories and item hierarchies',
//     },
//     'Reported Content': {
//         title: 'Reported Content',
//         description: 'Review flagged posts, reports, and moderation queue',
//     },
//     'Sold Posts': {
//         title: 'Sold Posts',
//         description: 'Overview of completed orders and sold listings',
//     },
//     'Settings': {
//         title: 'Settings',
//         description: 'System configurations and admin platform preferences',
//     },
//     'Analytics': {
//         title: 'Analytics',
//         description: 'Detailed performance metrics, traffic, and revenue insights',
//     },
//     'Reports': {
//         title: 'Reports',
//         description: 'Generate and export administrative and activity reports',
//     },
//     'Logout': {
//         title: 'Logout',
//         description: 'Sign out from SAWI Admin Portal',
//     },
//     '/profile': {
//         title: 'My Profile',
//         description: 'Manage your account information and security settings',
//     },
// };


const pageMetadata = {
    '/dashboard': {
        title: 'Dashboard',
        description: 'Overview of SAWI platform activity',
    },
    '/profile': {
        title: 'My Profile',
        description: 'Manage your account information and security settings',
    },
    '/users': {
        title: 'Users Management',
        description: 'Manage users, sellers, and buyers on SAWI platform',
    },
    '/posts': {
        title: 'Posts Management',
        description: 'Review, approve, and manage marketplace listings',
    },
    '/categories': {
        title: 'Categories',
        description: 'Manage marketplace categories and item hierarchies',
    },
    '/reported-content': {
        title: 'Reported Content',
        description: 'Review flagged posts, reports, and moderation queue',
    },
    '/sold-posts': {
        title: 'Sold Posts',
        description: 'Overview of completed orders and sold listings',
    },
    '/settings': {
        title: 'Settings',
        description: 'System configurations and admin platform preferences',
    },
    '/analytics': {
        title: 'Analytics',
        description: 'Detailed performance metrics, traffic, and revenue insights',
    },
    '/reports': {
        title: 'Reports',
        description: 'Generate and export administrative and activity reports',
    },
};

export default function AdminLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [headerActions, setHeaderActions] = useState(null);

    const location = useLocation();
    const navigate = useNavigate();

    const currentMeta = pageMetadata[location.pathname] || {
        title: 'SAWI Admin',
        description: 'Manage your SAWI platform',
    };

    const handleNavSelect = (item) => {
        const routes = {
            Dashboard: '/dashboard',
            'My Profile': '/profile',
            Users: '/users',
            Posts: '/posts',
            Categories: '/categories',
            'Reported Content': '/reported-content',
        };

        if (item === 'Logout') {
            setShowLogoutModal(true);
            return;
        }

        if (routes[item]) {
            navigate(routes[item]);
        }
    };

    return (
        <div className="min-h-screen bg-[#000000] text-slate-100 font-sans selection:bg-[#46050D] selection:text-white flex overflow-x-hidden relative">

            {/* Background Effects */}
            <div className="fixed top-0 right-0 w-[550px] h-[450px] bg-gradient-to-b from-[#46050D]/40 via-[#300308]/20 to-transparent blur-[130px] pointer-events-none z-0 animate-ambient-glow" />

            <div className="fixed bottom-0 left-64 w-[450px] h-[400px] bg-gradient-to-t from-[#46050D]/30 to-transparent blur-[120px] pointer-events-none z-0" />

            {/* Global Sidebar */}
            <Sidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
                activeItem={
                    location.pathname === '/profile'
                        ? ''
                        : Object.keys({
                            '/dashboard': 'Dashboard',
                            '/users': 'Users',
                            '/posts': 'Posts',
                            '/categories': 'Categories',
                            '/reported-content': 'Reported Content',
                        }).includes(location.pathname)
                            ? ({
                                '/dashboard': 'Dashboard',
                                '/users': 'Users',
                                '/posts': 'Posts',
                                '/categories': 'Categories',
                                '/reported-content': 'Reported Content',
                            }[location.pathname])
                            : ''
                }
                setActiveItem={handleNavSelect}
                onLogoutClick={() => setShowLogoutModal(true)}
            />

            {/* Main Content */}
            <div className="flex-1 lg:pl-64 flex flex-col min-w-0 z-10">
                <Header
                    onMenuClick={() => setSidebarOpen(true)}
                    title={currentMeta.title}
                    description={currentMeta.description}
                    onLogoutClick={() => setShowLogoutModal(true)}
                    actions={headerActions}
                />

                <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 w-full mx-auto">
                    <Outlet context={{ setHeaderActions, setIsCategoryDrawerOpen: null }} />
                </main>
            </div>

            <LogoutModal
                isOpen={showLogoutModal}
                onClose={() => setShowLogoutModal(false)}
            />
        </div>
    );
}
