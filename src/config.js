// Aturan pinjaman. Samakan dengan application.properties di backend:
// minjam.loan.min-amount, max-amount, max-tenor-months, monthly-interest-rate
export const LOAN_RULES = {
  minAmount: 500000,
  maxAmount: 50000000,
  maxTenor: 24,
  monthlyRate: 0.02, // bunga flat 2% per bulan (hanya untuk simulasi di layar)
};
