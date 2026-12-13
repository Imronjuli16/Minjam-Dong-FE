// Semua pemanggilan API backend ada di file ini.
const BASE = import.meta.env.VITE_API_URL || '';
const KEY = 'minjam_auth';

export function loadSession() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}
export function saveSession(s) {
  localStorage.setItem(KEY, JSON.stringify(s));
}
export function clearSession() {
  localStorage.removeItem(KEY);
}

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const FALLBACK = {
  400: 'Permintaan tidak valid.',
  401: 'Sesi berakhir, silakan login kembali.',
  403: 'Anda tidak memiliki akses ke fitur ini.',
  404: 'Data tidak ditemukan.',
  500: 'Terjadi kesalahan di server (500). Lihat log backend untuk detailnya.',
};

async function request(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const session = loadSession();
  if (auth && session?.token) headers.Authorization = `Bearer ${session.token}`;

  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      0,
      'Tidak dapat terhubung ke server. Pastikan backend Spring Boot sudah berjalan di http://localhost:8080.'
    );
  }

  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!res.ok) {
    if (res.status === 401 && auth) window.dispatchEvent(new Event('auth:expired'));
    const message = (data && data.message) || FALLBACK[res.status] || `Error ${res.status}`;
    throw new ApiError(res.status, message);
  }
  return data;
}

export const api = {
  // ---- Auth (publik) ----
  login: (body) => request('/api/auth/login', { method: 'POST', body, auth: false }),
  register: (body) => request('/api/auth/register', { method: 'POST', body, auth: false }),

  // ---- Nasabah ----
  applyLoan: (body) => request('/api/loans', { method: 'POST', body }),
  myLoans: () => request('/api/loans'),
  loanDetail: (id) => request(`/api/loans/${id}`),
  payNext: (id) => request(`/api/loans/${id}/payments`, { method: 'POST' }),

  // ---- Admin ----
  adminLoans: (status) => request('/api/admin/loans' + (status ? `?status=${status}` : '')),
  adminLoanDetail: (id) => request(`/api/admin/loans/${id}`),
  approve: (id) => request(`/api/admin/loans/${id}/approve`, { method: 'POST' }),
  reject: (id) => request(`/api/admin/loans/${id}/reject`, { method: 'POST' }),
  disburse: (id) => request(`/api/admin/loans/${id}/disburse`, { method: 'POST' }),
};
