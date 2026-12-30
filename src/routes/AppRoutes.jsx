import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicRoute } from './PublicRoute';
import AdminLayout from '../layout/AdminLayout';
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import MyProfile from '../pages/MyProfile';
import Users from '../pages/users/Users';
import Categories from '../pages/categories/Categories';
import Posts from '../pages/posts/Posts';
import ReportedContent from '../pages/ReportedContent';
import SupportTickets from '../pages/support-tickets/SupportTickets';
import Messages from '../pages/messages/Messages';

export const AppRoutes = () => {
    return (
        <Routes>
            {/* Public Routes (Accessible only if NOT logged in) */}
            <Route element={<PublicRoute />}>
                <Route path="/login" element={<Login />} />
            </Route>

            {/* Protected Routes (Accessible only if logged in) */}
            <Route element={<ProtectedRoute />}>
                <Route element={<AdminLayout />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/users" element={<Users />} />
                    <Route path="/posts" element={<Posts />} />
                    <Route path="/categories" element={<Categories />} />
                    <Route path="/reported-content" element={<ReportedContent />} />
                    <Route path="/support-tickets" element={<SupportTickets />} />
                    <Route path="/messages" element={<Messages />} />
                    <Route path="/profile" element={<MyProfile />} />
                </Route>
            </Route>

            {/* Fallback Redirection */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
    );
};