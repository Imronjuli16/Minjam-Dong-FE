import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useFetch } from '../hooks.js';
import Alert from '../components/Alert.jsx';
import LoanActions from '../components/LoanActions.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { formatDate, formatDateTime, formatRupiah } from '../utils.js';

// Dipakai untuk nasabah (/loans/:id) dan admin (/admin/loans/:id, prop admin)
export default function LoanDetail({ admin = false }) {
  const { id } = useParams();
  const { data: loan, setData, error, loading } = useFetch(
    () => (admin ? api.adminLoanDetail(id) : api.loanDetail(id)),
    [id, admin]
  );
  const [actionError, setActionError] = useState('');
  const [message, setMessage] = useState('');
  const [paying, setPaying] = useState(false);

  const back = admin ? '/admin' : '/loans';

  if (loading) return <p className="muted">Memuat data...</p>;
  if (error)
    return (
      <>
        <Alert>{error}</Alert>
        <Link to={back}>&larr; Kembali</Link>
      </>
    );
  if (!loan) return null;

  const installments = loan.installments || [];
  const paidCount = installments.filter((i) => i.status === 'PAID').length;
  const nextUnpaid = installments.find((i) => i.status === 'UNPAID');
  const progress = installments.length ? Math.round((paidCount / installments.length) * 100) : 0;

  async function payNext() {
    if (!window.confirm(`Bayar cicilan ke-${nextUnpaid.installmentNumber} sebesar ${formatRupiah(nextUnpaid.amount)}?`))
      return;
    setPaying(true);
    setActionError('');
    setMessage('');
    try {
      const updated = await api.payNext(loan.id);
      setData(updated);
      setMessage('Pembayaran cicilan berhasil dicatat.');
    } catch (e) {
      setActionError(e.message);
    } finally {
      setPaying(false);
    }
  }

  function handleUpdated(updated) {
    setData(updated);
    setMessage(`Status pinjaman #${updated.id} diperbarui.`);
  }

  return (
    <>
      <Link to={back} className="back">
        &larr; Kembali
      </Link>
      <div className="page-head">
        <h2>
          Pinjaman #{loan.id} <StatusBadge status={loan.status} />
        </h2>
        {admin && (
          <LoanActions
            loan={loan}
            onUpdated={handleUpdated}
            onError={(m) => {
              setActionError(m);
              setMessage('');
            }}
          />
        )}
      </div>

      <Alert>{actionError}</Alert>
      <Alert type="success">{message}</Alert>

      <div className="card">
        <dl className="summary two-col">
          <dt>Peminjam</dt>
          <dd>{loan.borrowerName}</dd>
          <dt>Jumlah pinjaman</dt>
          <dd>{formatRupiah(loan.amount)}</dd>
          <dt>Tenor</dt>
          <dd>{loan.tenorMonths} bulan</dd>
          <dt>Bunga per bulan</dt>
          <dd>{loan.monthlyInterestRate !== null ? `${(loan.monthlyInterestRate * 100).toFixed(2)}%` : '-'}</dd>
          <dt>Total pengembalian</dt>
          <dd>{formatRupiah(loan.totalRepayment)}</dd>
          <dt>Cicilan per bulan</dt>
          <dd>{formatRupiah(loan.monthlyInstallment)}</dd>
          <dt>Diajukan</dt>
          <dd>{formatDateTime(loan.createdAt)}</dd>
          <dt>Disetujui</dt>
          <dd>{formatDateTime(loan.approvedAt)}</dd>
        </dl>
      </div>

      <div className="card">
        <div className="page-head tight">
          <h3>Jadwal Cicilan</h3>
          {!admin && loan.status === 'ACTIVE' && nextUnpaid && (
            <button className="btn primary" onClick={payNext} disabled={paying}>
              {paying ? 'Memproses...' : `Bayar cicilan ke-${nextUnpaid.installmentNumber}`}
            </button>
          )}
        </div>

        {installments.length === 0 ? (
          <p className="muted">
            {loan.status === 'PENDING' && 'Menunggu persetujuan admin.'}
            {loan.status === 'APPROVED' && 'Disetujui. Jadwal cicilan dibuat setelah dana dicairkan oleh admin.'}
            {loan.status === 'REJECTED' && 'Pengajuan ditolak, tidak ada jadwal cicilan.'}
            {!['PENDING', 'APPROVED', 'REJECTED'].includes(loan.status) && 'Belum ada jadwal cicilan.'}
          </p>
        ) : (
          <>
            <div className="progress-row">
              <div className="progress">
                <div style={{ width: `${progress}%` }} />
              </div>
              <span className="muted">
                {paidCount}/{installments.length} lunas ({progress}%)
              </span>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Ke-</th>
                    <th>Jatuh tempo</th>
                    <th>Jumlah</th>
                    <th>Status</th>
                    <th>Dibayar pada</th>
                  </tr>
                </thead>
                <tbody>
                  {installments.map((i) => (
                    <tr key={i.id}>
                      <td>{i.installmentNumber}</td>
                      <td>{formatDate(i.dueDate)}</td>
                      <td>{formatRupiah(i.amount)}</td>
                      <td>
                        <StatusBadge status={i.status} type="installment" />
                      </td>
                      <td>{formatDateTime(i.paidAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </>
  );
}
