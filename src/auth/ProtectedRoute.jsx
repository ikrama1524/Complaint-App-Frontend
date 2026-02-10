import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        // You might want to replace this with a proper Loader component
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (!user) {
        // Determine login path based on the attempted URL
        let loginPath = "/auth/citizen/login";
        if (location.pathname.startsWith("/admin")) {
            loginPath = "/auth/admin/login";
        }

        // Redirect to login page but save the attempted location
        return <Navigate to={loginPath} state={{ from: location }} replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // Redirect to unauthorized page (or dashboard)
        // Ideally should have a dedicated /unauthorized page
        return <div className="p-4 text-center text-red-600">You are not authorized to view this page.</div>;
    }

    return children;
};

export default ProtectedRoute;
