import { INSTALLMENT_STATUS, LOAN_STATUS } from '../utils.js';

export default function StatusBadge({ status, type = 'loan' }) {
  const map = type === 'installment' ? INSTALLMENT_STATUS : LOAN_STATUS;
  const s = map[status] || { label: status, cls: '' };
  return <span className={`badge ${s.cls}`}>{s.label}</span>;
}
