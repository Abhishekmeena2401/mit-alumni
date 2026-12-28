import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { user, loading, isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-slate-500">
        Checking authentication...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="container-page py-20 text-center space-y-3">
        <h1 className="font-serif text-2xl font-semibold text-navy-900">Access Denied</h1>
        <p className="text-sm text-slate-600">
          Your account ({user?.role}) does not have permission to view the admin dashboard.
        </p>
      </div>
    );
  }

  return children;
}
