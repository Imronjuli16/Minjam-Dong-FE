const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
});

export const formatRupiah = (n) => (n === null || n === undefined ? '-' : rupiah.format(n));

export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';

export const formatDateTime = (d) =>
  d
    ? new Date(d).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '-';

export const LOAN_STATUS = {
  PENDING: { label: 'Menunggu persetujuan', cls: 'warn' },
  APPROVED: { label: 'Disetujui (belum cair)', cls: 'info' },
  ACTIVE: { label: 'Aktif / sudah cair', cls: 'primary' },
  REJECTED: { label: 'Ditolak', cls: 'danger' },
  PAID: { label: 'Lunas', cls: 'success' },
};

export const INSTALLMENT_STATUS = {
  UNPAID: { label: 'Belum bayar', cls: 'warn' },
  PAID: { label: 'Lunas', cls: 'success' },
};
