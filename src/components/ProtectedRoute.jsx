import { Navigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';
import Layout from './Layout.jsx';

// Hanya bisa dibuka jika sudah login dan role sesuai.
export default function ProtectedRoute({ roles }) {
  const { session } = useAuth();
  if (!session) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(session.role)) {
    return <Navigate to={session.role === 'ADMIN' ? '/admin' : '/loans'} replace />;
  }
  return <Layout />;
}
