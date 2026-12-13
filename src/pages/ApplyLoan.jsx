import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { LOAN_RULES } from '../config.js';
import { useFetch } from '../hooks.js';
import Alert from '../components/Alert.jsx';
import { formatRupiah } from '../utils.js';

export default function ApplyLoan() {
  const { session } = useAuth();
  const navigate = useNavigate();
  const [amount, setAmount] = useState('');
  const [tenor, setTenor] = useState(6);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { data: loans } = useFetch(() => api.myLoans());

  // Backend menolak pengajuan baru jika masih ada pinjaman PENDING / ACTIVE
  const blocking = (loans || []).find((l) => l.status === 'PENDING' || l.status === 'ACTIVE');

  const amt = Number(amount) || 0;
  const interest = amt * LOAN_RULES.monthlyRate * tenor;
  const total = amt + interest;
  const monthly = tenor > 0 ? total / tenor : 0;

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (amt < LOAN_RULES.minAmount || amt > LOAN_RULES.maxAmount) {
      setError(
        `Jumlah pinjaman harus antara ${formatRupiah(LOAN_RULES.minAmount)} dan ${formatRupiah(
          LOAN_RULES.maxAmount
        )}.`
      );
      return;
    }
    setLoading(true);
    try {
      const loan = await api.applyLoan({
        email: session.email,
        amount: amt,
        tenorMonths: Number(tenor),
      });
      navigate(`/loans/${loan.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="page-head">
        <h2>Ajukan Pinjaman</h2>
      </div>

      {blocking && (
        <Alert type="warn">
          Anda masih memiliki pinjaman #{blocking.id} berstatus{' '}
          {blocking.status === 'PENDING' ? 'menunggu persetujuan' : 'aktif'}. Pengajuan baru baru bisa
          dilakukan setelah pinjaman tersebut selesai. <Link to={`/loans/${blocking.id}`}>Lihat pinjaman</Link>
        </Alert>
      )}

      <div className="grid-2">
        <form className="card" onSubmit={submit}>
          <Alert>{error}</Alert>
          <label>
            Email
            <input value={session.email} disabled />
          </label>
          <label>
            Jumlah pinjaman (Rp)
            <input
              type="number"
              min={LOAN_RULES.minAmount}
              max={LOAN_RULES.maxAmount}
              step="100000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={`${LOAN_RULES.minAmount} - ${LOAN_RULES.maxAmount}`}
              required
            />
          </label>
          <label>
            Tenor: <strong>{tenor} bulan</strong>
            <input
              type="range"
              min="1"
              max={LOAN_RULES.maxTenor}
              value={tenor}
              onChange={(e) => setTenor(Number(e.target.value))}
            />
          </label>
          <button className="btn primary block" disabled={loading || !!blocking}>
            {loading ? 'Mengirim...' : 'Kirim pengajuan'}
          </button>
        </form>

        <div className="card">
          <h3>Simulasi</h3>
          <dl className="summary">
            <dt>Pokok pinjaman</dt>
            <dd>{formatRupiah(amt)}</dd>
            <dt>Bunga flat ({LOAN_RULES.monthlyRate * 100}%/bulan)</dt>
            <dd>{formatRupiah(interest)}</dd>
            <dt>Total pengembalian</dt>
            <dd>{formatRupiah(total)}</dd>
            <dt>Cicilan per bulan</dt>
            <dd className="big">{formatRupiah(monthly)}</dd>
          </dl>
          <p className="muted small-text">
            Angka di atas hanya perkiraan. Nilai resmi dihitung oleh sistem saat pengajuan dikirim.
            Cicilan tidak boleh melebihi 50% penghasilan bulanan Anda.
          </p>
        </div>
      </div>
    </>
  );
}
