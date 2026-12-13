import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import Alert from '../components/Alert.jsx';

export default function Login() {
  const { session, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (session) return <Navigate to={session.role === 'ADMIN' ? '/admin' : '/loans'} replace />;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api.login(form);
      login(data);
      navigate(data.role === 'ADMIN' ? '/admin' : '/loans', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-wrap">
      <form className="card auth-card" onSubmit={submit}>
        <h1 className="brand big">
          Minjam<span>dong</span>
        </h1>
        <p className="muted center">Masuk untuk mengelola pinjaman Anda</p>
        <Alert>{error}</Alert>
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={change} required autoFocus />
        </label>
        <label>
          Password
          <input name="password" type="password" value={form.password} onChange={change} required />
        </label>
        <button className="btn primary block" disabled={loading}>
          {loading ? 'Memproses...' : 'Masuk'}
        </button>
        <p className="center muted">
          Belum punya akun? <Link to="/register">Daftar</Link>
        </p>
      </form>
    </div>
  );
}
