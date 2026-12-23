import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, requireHR = false }) => {
    const { user, loading } = useAuth();

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading...</div>;
    }

    if (!user) {
        return <Navigate to="/login" />;
    }

    if (requireHR && user.role !== 'HR') {
        return <Navigate to="/dashboard" />;
    }

    return children;
};

export default ProtectedRoute;
