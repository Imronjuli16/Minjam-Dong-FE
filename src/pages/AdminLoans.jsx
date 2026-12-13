import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import { useFetch } from '../hooks.js';
import Alert from '../components/Alert.jsx';
import LoanActions from '../components/LoanActions.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { LOAN_STATUS, formatDate, formatRupiah } from '../utils.js';

const TABS = ['', 'PENDING', 'APPROVED', 'ACTIVE', 'PAID', 'REJECTED'];

export default function AdminLoans() {
  const navigate = useNavigate();
  const [status, setStatus] = useState('');
  const [actionError, setActionError] = useState('');
  const [message, setMessage] = useState('');

  // semua data (untuk angka ringkasan) + data terfilter (memakai ?status= ke backend)
  const all = useFetch(() => api.adminLoans(), []);
  const list = useFetch(() => api.adminLoans(status), [status]);

  const count = (s) => (all.data || []).filter((l) => l.status === s).length;

  function refresh() {
    all.reload();
    list.reload();
  }

  function handleUpdated(updated) {
    setMessage(`Pinjaman #${updated.id} sekarang berstatus ${LOAN_STATUS[updated.status]?.label || updated.status}.`);
    refresh();
  }

  const loans = list.data || [];

  return (
    <>
      <div className="page-head">
        <h2>Kelola Pinjaman</h2>
        <button className="btn ghost small" onClick={refresh}>
          Muat ulang
        </button>
      </div>

      <Alert>{all.error || list.error}</Alert>
      <Alert>{actionError}</Alert>
      <Alert type="success">{message}</Alert>

      <div className="stats">
        <div className="card stat">
          <span className="muted">Total</span>
          <strong>{(all.data || []).length}</strong>
        </div>
        <div className="card stat">
          <span className="muted">Menunggu</span>
          <strong>{count('PENDING')}</strong>
        </div>
        <div className="card stat">
          <span className="muted">Disetujui</span>
          <strong>{count('APPROVED')}</strong>
        </div>
        <div className="card stat">
          <span className="muted">Aktif</span>
          <strong>{count('ACTIVE')}</strong>
        </div>
      </div>

      <div className="tabs">
        {TABS.map((t) => (
          <button key={t || 'ALL'} className={`tab ${status === t ? 'active' : ''}`} onClick={() => setStatus(t)}>
            {t ? LOAN_STATUS[t].label : 'Semua'}
          </button>
        ))}
      </div>

      <div className="card">
        {list.loading ? (
          <p className="muted">Memuat data...</p>
        ) : loans.length === 0 ? (
          <p className="muted">Tidak ada data.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Peminjam</th>
                  <th>Tanggal</th>
                  <th>Jumlah</th>
                  <th>Tenor</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loans.map((l) => (
                  <tr key={l.id}>
                    <td className="clickable" onClick={() => navigate(`/admin/loans/${l.id}`)}>
                      <a>#{l.id}</a>
                    </td>
                    <td>{l.borrowerName}</td>
                    <td>{formatDate(l.createdAt)}</td>
                    <td>{formatRupiah(l.amount)}</td>
                    <td>{l.tenorMonths} bln</td>
                    <td>
                      <StatusBadge status={l.status} />
                    </td>
                    <td>
                      <LoanActions
                        loan={l}
                        small
                        onUpdated={handleUpdated}
                        onError={(m) => {
                          setActionError(m);
                          setMessage('');
                        }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
