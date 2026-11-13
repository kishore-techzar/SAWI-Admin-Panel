import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicRoute } from './PublicRoute';
import AdminLayout from '../layout/AdminLayout';
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import MyProfile from '../pages/MyProfile';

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
                    <Route path="/profile" element={<MyProfile />} />
                </Route>
            </Route>

            {/* Fallback Redirection */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
    );
};

