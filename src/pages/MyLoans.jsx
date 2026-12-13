import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useFetch } from '../hooks.js';
import Alert from '../components/Alert.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { formatDate, formatRupiah } from '../utils.js';

export default function MyLoans() {
  const navigate = useNavigate();
  const { data: loans, error, loading, reload } = useFetch(() => api.myLoans());

  const active = (loans || []).filter((l) => l.status === 'ACTIVE').length;
  const pending = (loans || []).filter((l) => l.status === 'PENDING').length;
  const paid = (loans || []).filter((l) => l.status === 'PAID').length;

  return (
    <>
      <div className="page-head">
        <h2>Pinjaman Saya</h2>
        <Link to="/loans/new" className="btn primary">
          + Ajukan Pinjaman
        </Link>
      </div>

      <Alert>{error}</Alert>

      <div className="stats">
        <div className="card stat">
          <span className="muted">Menunggu</span>
          <strong>{pending}</strong>
        </div>
        <div className="card stat">
          <span className="muted">Aktif</span>
          <strong>{active}</strong>
        </div>
        <div className="card stat">
          <span className="muted">Lunas</span>
          <strong>{paid}</strong>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <p className="muted">Memuat data...</p>
        ) : !loans || loans.length === 0 ? (
          <div className="empty">
            <p>Belum ada pengajuan pinjaman.</p>
            <Link to="/loans/new" className="btn primary">
              Ajukan sekarang
            </Link>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Tanggal</th>
                  <th>Jumlah</th>
                  <th>Tenor</th>
                  <th>Cicilan/bulan</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {loans.map((l) => (
                  <tr key={l.id} className="clickable" onClick={() => navigate(`/loans/${l.id}`)}>
                    <td>#{l.id}</td>
                    <td>{formatDate(l.createdAt)}</td>
                    <td>{formatRupiah(l.amount)}</td>
                    <td>{l.tenorMonths} bln</td>
                    <td>{formatRupiah(l.monthlyInstallment)}</td>
                    <td>
                      <StatusBadge status={l.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <button className="btn ghost small" onClick={reload}>
        Muat ulang
      </button>
    </>
  );
}
