
// import { useState } from 'react';
// import { Outlet, useLocation, useNavigate } from 'react-router-dom';

// import Sidebar from './Sidebar';
// import Header from './Header';
// import { LogoutModal } from '../components/LogoutModal';

// const pageMetadata = {
//     '/dashboard': {
//         title: 'Dashboard',
//         description: 'Overview of SAWI platform activity',
//     },
//     '/profile': {
//         title: 'My Profile',
//         description: 'Manage your account information and security settings',
//     },
//     '/users': {
//         title: 'Users Management',
//         description: 'Manage users, sellers, and buyers on SAWI platform',
//     },
//     '/posts': {
//         title: 'Posts Management',
//         description: 'Review, approve, and manage marketplace listings',
//     },
//     '/categories': {
//         title: 'Categories',
//         description: 'Manage marketplace categories and item hierarchies',
//     },
//     '/reported-content': {
//         title: 'Reported Content',
//         description: 'Review flagged posts, reports, and moderation queue',
//     },
//     '/sold-posts': {
//         title: 'Sold Posts',
//         description: 'Overview of completed orders and sold listings',
//     },
//     '/settings': {
//         title: 'Settings',
//         description: 'System configurations and admin platform preferences',
//     },
//     '/analytics': {
//         title: 'Analytics',
//         description: 'Detailed performance metrics, traffic, and revenue insights',
//     },
//     '/reports': {
//         title: 'Reports',
//         description: 'Generate and export administrative and activity reports',
//     },
// };

// export default function AdminLayout() {
//     const [sidebarOpen, setSidebarOpen] = useState(false);
//     const [showLogoutModal, setShowLogoutModal] = useState(false);

//     const location = useLocation();
//     const navigate = useNavigate();

//     const currentMeta = pageMetadata[location.pathname] || {
//         title: 'SAWI Admin',
//         description: 'Manage your SAWI platform',
//     };

//     const handleNavSelect = (item) => {
//         const routes = {
//             Dashboard: '/dashboard',
//             'My Profile': '/profile',
//             Users: '/users',
//             Posts: '/posts',
//             Categories: '/categories',
//             'Reported Content': '/reported-content',
//         };

//         if (item === 'Logout') {
//             setShowLogoutModal(true);
//             return;
//         }

//         if (routes[item]) {
//             navigate(routes[item]);
//         }
//     };

//     return (
//         <div className="min-h-screen bg-[#000000] text-slate-100 font-sans selection:bg-[#46050D] selection:text-white flex overflow-x-hidden relative">

//             {/* Background Effects */}
//             <div className="fixed top-0 right-0 w-[550px] h-[450px] bg-gradient-to-b from-[#46050D]/40 via-[#300308]/20 to-transparent blur-[130px] pointer-events-none z-0 animate-ambient-glow" />

//             <div className="fixed bottom-0 left-64 w-[450px] h-[400px] bg-gradient-to-t from-[#46050D]/30 to-transparent blur-[120px] pointer-events-none z-0" />

//             {/* Global Sidebar */}
//             <Sidebar
//                 isOpen={sidebarOpen}
//                 onClose={() => setSidebarOpen(false)}
//                 activeItem={
//                     location.pathname === '/profile'
//                         ? ''
//                         : Object.keys({
//                             '/dashboard': 'Dashboard',
//                             '/users': 'Users',
//                             '/posts': 'Posts',
//                             '/categories': 'Categories',
//                             '/reported-content': 'Reported Content',
//                         }).includes(location.pathname)
//                             ? ({
//                                 '/dashboard': 'Dashboard',
//                                 '/users': 'Users',
//                                 '/posts': 'Posts',
//                                 '/categories': 'Categories',
//                                 '/reported-content': 'Reported Content',
//                             }[location.pathname])
//                             : ''
//                 }
//                 setActiveItem={handleNavSelect}
//                 onLogoutClick={() => setShowLogoutModal(true)}
//             />

//             {/* Main Content */}
//             <div className="flex-1 lg:pl-64 flex flex-col min-w-0 z-10">
//                 <Header
//                     onMenuClick={() => setSidebarOpen(true)}
//                     title={currentMeta.title}
//                     description={currentMeta.description}
//                     onLogoutClick={() => setShowLogoutModal(true)}
//                 />

//                 <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 w-full mx-auto">
//                     <Outlet />
//                 </main>
//             </div>

//             <LogoutModal
//                 isOpen={showLogoutModal}
//                 onClose={() => setShowLogoutModal(false)}
//             />
//         </div>
//     );
// }

import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
    Users as UsersIcon,
    Tag,
    LayoutGrid,
    Flag,
} from 'lucide-react';

import Sidebar from './Sidebar';
import Header from './Header';
import { LogoutModal } from '../components/LogoutModal';

const pageMetadata = {
    Dashboard: {
        title: 'Dashboard',
        description: 'Overview of SAWI platform activity',
    },
    Users: {
        title: 'Users Management',
        description: 'Manage users, sellers, and buyers on SAWI platform',
    },
    Posts: {
        title: 'Posts Management',
        description: 'Review, approve, and manage marketplace listings',
    },
    Categories: {
        title: 'Categories',
        description: 'Manage marketplace categories and item hierarchies',
    },
    'Reported Content': {
        title: 'Reported Content',
        description: 'Review flagged posts, reports, and moderation queue',
    },
    'My Profile': {
        title: 'My Profile',
        description: 'Manage your account information and security settings',
    },
};

export default function AdminLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [activeNavItem, setActiveNavItem] = useState('Dashboard');

    const location = useLocation();
    const navigate = useNavigate();

    // Keep selected menu in sync with actual routes
    // const currentItem =
    //     location.pathname === '/dashboard'
    //         ? 'Dashboard'
    //         : location.pathname === '/users'
    //             ? 'Users'
    //             : location.pathname === '/profile'
    //                 ? 'Dashboard'
    //                 : activeNavItem;
    // Sync active menu whenever the actual route changes
    useEffect(() => {
        if (location.pathname === '/dashboard') {
            setActiveNavItem('Dashboard');
        } else if (location.pathname === '/users') {
            setActiveNavItem('Users');
        } else if (location.pathname === '/profile') {
            setActiveNavItem('My Profile');
        }
    }, [location.pathname]);

    const currentMeta = pageMetadata[activeNavItem] || pageMetadata.Dashboard;
    const handleNavSelect = (item) => {
        if (item === 'Logout') {
            setShowLogoutModal(true);
            return;
        }

        setActiveNavItem(item);

        if (item === 'Dashboard') {
            navigate('/dashboard');
        } else if (item === 'Users') {
            navigate('/users');
        } else if (item === 'My Profile') {
            navigate('/profile');
        }

        // Posts, Categories, Reported Content:
        // Only show placeholder inside AdminLayout.
    };

    const showPlaceholder =
        activeNavItem === 'Posts' ||
        activeNavItem === 'Categories' ||
        activeNavItem === 'Reported Content';

    const PlaceholderIcon =
        activeNavItem === 'Posts'
            ? Tag
            : activeNavItem === 'Categories'
                ? LayoutGrid
                : activeNavItem === 'Reported Content'
                    ? Flag
                    : UsersIcon;

    const handleBackToDashboard = () => {
        setActiveNavItem('Dashboard');
        navigate('/dashboard');
    };

    return (
        <div className="min-h-screen bg-black text-slate-100 font-sans selection:bg-[#46050D] selection:text-white flex overflow-x-hidden relative">

            <div className="fixed top-0 right-0 w-[550px] h-[450px] bg-gradient-to-b from-[#46050D]/40 via-[#300308]/20 to-transparent blur-[130px] pointer-events-none z-0" />

            <div className="fixed bottom-0 left-64 w-[450px] h-[400px] bg-gradient-to-t from-[#46050D]/30 to-transparent blur-[120px] pointer-events-none z-0" />

            <Sidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
                activeItem={activeNavItem}
                setActiveItem={handleNavSelect}
                onLogoutClick={() => setShowLogoutModal(true)}
            />

            <div className="flex-1 lg:pl-64 flex flex-col min-w-0 z-10">
                <Header
                    onMenuClick={() => setSidebarOpen(true)}
                    title={currentMeta.title}
                    description={currentMeta.description}
                    onLogoutClick={() => setShowLogoutModal(true)}
                />

                <main className="flex-1 p-4 sm:p-6 lg:p-8 space-y-6 w-full mx-auto">

                    {!showPlaceholder && (
                        <Outlet />
                    )}

                    {showPlaceholder && (
                        <section className="rounded-2xl bg-[#130205]/30 border border-[#30040a] p-8 sm:p-14 text-center shadow-lg relative overflow-hidden transition-all duration-300">

                            <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#46050D]/20 rounded-full blur-3xl pointer-events-none" />

                            <div className="max-w-md mx-auto relative z-10 flex flex-col items-center">

                                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#46050D] to-[#200206] border border-[#5c0812] flex items-center justify-center mb-5 text-white shadow-xl shadow-[#46050D]/40">
                                    <PlaceholderIcon className={`w-8 h-8 ${activeNavItem === 'Reported Content' ? 'text-red-400' : 'text-stone-100'}`} />
                                </div>

                                <h2 className="text-2xl font-bold text-white tracking-tight mb-2">
                                    {currentMeta.title}
                                </h2>

                                <p className="text-sm text-stone-400 mb-6">
                                    {currentMeta.description}
                                </p>

                                <button
                                    type="button"
                                    onClick={handleBackToDashboard}
                                    className="px-5 py-2.5 rounded-xl bg-[#46050D] hover:bg-[#600713] text-white text-xs font-semibold shadow-md shadow-[#46050D]/40 border border-[#700a16] transition-all duration-200 active:scale-95 cursor-pointer"
                                >
                                    Back to Dashboard
                                </button>

                            </div>
                        </section>
                    )}

                </main>
            </div>

            {/* Logout Modal */}
            <LogoutModal
                isOpen={showLogoutModal}
                onClose={() => setShowLogoutModal(false)}
            />

        </div>
    );
}
