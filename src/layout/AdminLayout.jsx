
import { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

import Sidebar from './Sidebar';
import Header from './Header';
import { LogoutModal } from '../components/LogoutModal';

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
    '/support-tickets': {
        title: 'Support Tickets',
        description: 'Review and resolve support requests raised by suspended users',
    },
    '/messages': {
        title: 'Messages Flow',
        description: 'Reference integration of the mobile messaging, deal & review screens with live API + Socket.IO',
    },
    '/sold-posts': {
        title: 'Sold Posts',
        description: 'Overview of completed orders and sold listings',
    },
    '/settings': {
        title: 'Settings',
        description: 'System configurations and admin platform preferences',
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
            'Support Tickets': '/support-tickets',
            Messages: '/messages',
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
                activeItem={(() => {
                    if (location.pathname === '/profile') return '';
                    const activeRouteMap = {
                        '/dashboard': 'Dashboard',
                        '/users': 'Users',
                        '/posts': 'Posts',
                        '/categories': 'Categories',
                        '/reported-content': 'Reported Content',
                        '/support-tickets': 'Support Tickets',
                        '/messages': 'Messages',
                    };
                    return activeRouteMap[location.pathname] || '';
                })()}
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

                <main className="flex-1 px-4 sm:px-6 lg:px-8 pt-3 pb-6 space-y-4 w-full mx-auto">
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
