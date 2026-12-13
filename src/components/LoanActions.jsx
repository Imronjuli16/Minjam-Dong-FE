import { useState } from 'react';
import { api } from '../api.js';

// Tombol aksi admin: setujui / tolak (status PENDING) dan cairkan (status APPROVED)
export default function LoanActions({ loan, onUpdated, onError, small = false }) {
  const [busy, setBusy] = useState(false);
  const cls = small ? 'btn small' : 'btn';

  async function run(fn, confirmText) {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(true);
    onError('');
    try {
      const updated = await fn(loan.id);
      onUpdated(updated);
    } catch (e) {
      onError(e.message);
    } finally {
      setBusy(false);
    }
  }

  if (loan.status === 'PENDING') {
    return (
      <div className="actions">
        <button
          className={`${cls} success`}
          disabled={busy}
          onClick={() => run(api.approve, `Setujui pinjaman #${loan.id}?`)}
        >
          Setujui
        </button>
        <button
          className={`${cls} danger`}
          disabled={busy}
          onClick={() => run(api.reject, `Tolak pinjaman #${loan.id}?`)}
        >
          Tolak
        </button>
      </div>
    );
  }

  if (loan.status === 'APPROVED') {
    return (
      <div className="actions">
        <button
          className={`${cls} primary`}
          disabled={busy}
          onClick={() =>
            run(api.disburse, `Cairkan pinjaman #${loan.id}? Jadwal cicilan akan dibuat otomatis.`)
          }
        >
          Cairkan dana
        </button>
      </div>
    );
  }

  return <span className="muted">-</span>;
}
