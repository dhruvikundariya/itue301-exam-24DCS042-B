import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ roles }) {
  const { customer, token } = useAuth();
  const location = useLocation();

  if (!token || !customer) return <Navigate to="/" replace state={{ from: location }} />;
  if (roles && !roles.includes(customer.role)) return <Navigate to="/my-parcels" replace />;
  return <Outlet />;
}
