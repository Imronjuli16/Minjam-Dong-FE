import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import AdminLoans from './pages/AdminLoans.jsx';
import ApplyLoan from './pages/ApplyLoan.jsx';
import LoanDetail from './pages/LoanDetail.jsx';
import Login from './pages/Login.jsx';
import MyLoans from './pages/MyLoans.jsx';
import Register from './pages/Register.jsx';

function Home() {
  const { session } = useAuth();
  if (!session) return <Navigate to="/login" replace />;
  return <Navigate to={session.role === 'ADMIN' ? '/admin' : '/loans'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute roles={['USER']} />}>
        <Route path="/loans" element={<MyLoans />} />
        <Route path="/loans/new" element={<ApplyLoan />} />
        <Route path="/loans/:id" element={<LoanDetail />} />
      </Route>

      <Route element={<ProtectedRoute roles={['ADMIN']} />}>
        <Route path="/admin" element={<AdminLoans />} />
        <Route path="/admin/loans/:id" element={<LoanDetail admin />} />
      </Route>

      <Route path="*" element={<Home />} />
    </Routes>
  );
}
