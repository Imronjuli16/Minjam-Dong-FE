import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import Alert from '../components/Alert.jsx';

export default function Register() {
  const { session, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phoneNumber: '',
    monthlyIncome: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (session) return <Navigate to="/" replace />;

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api.register({ ...form, monthlyIncome: Number(form.monthlyIncome) });
      login(data); // backend langsung mengembalikan token, jadi otomatis login
      navigate('/loans', { replace: true });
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
        <p className="muted center">Buat akun nasabah baru</p>
        <Alert>{error}</Alert>
        <label>
          Nama lengkap
          <input name="fullName" value={form.fullName} onChange={change} required />
        </label>
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={change} required />
        </label>
        <label>
          Password (min. 6 karakter)
          <input
            name="password"
            type="password"
            minLength={6}
            value={form.password}
            onChange={change}
            required
          />
        </label>
        <label>
          No. HP
          <input name="phoneNumber" value={form.phoneNumber} onChange={change} required />
        </label>
        <label>
          Penghasilan per bulan (Rp)
          <input
            name="monthlyIncome"
            type="number"
            min="1"
            value={form.monthlyIncome}
            onChange={change}
            required
          />
        </label>
        <button className="btn primary block" disabled={loading}>
          {loading ? 'Memproses...' : 'Daftar'}
        </button>
        <p className="center muted">
          Sudah punya akun? <Link to="/login">Masuk</Link>
        </p>
      </form>
    </div>
  );
}
