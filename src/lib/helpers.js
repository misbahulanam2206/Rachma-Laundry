export const rp = (value) => `Rp ${Number(value || 0).toLocaleString('id-ID')}`;

export const today = () => new Date().toISOString().substring(0, 10);

export const normWa = (value) =>
  String(value || '').replace(/\D/g, '').replace(/^62/, '0');

export const orderDate = (order) =>
  order.tanggal ||
  (order.created_at ? String(order.created_at).substring(0, 10) : today());

export const orderTotal = (order) =>
  Number(order.total) > 0
    ? Number(order.total)
    : (Number(order.qty) || 1) * (Number(order.harga) || 0);

export const isLunas = (order) =>
  String(order.statusPembayaran || '').toLowerCase().includes('lunas');

export const isProses = (order) =>
  Number(order.progress) > 0 && Number(order.progress) < 100;

export const statusTone = (status = '') => {
  const v = status.toLowerCase();
  if (v.includes('siap') || v.includes('selesai')) return 'success';
  if (v.includes('cuci') || v.includes('pengering') || v.includes('setrika')) return 'info';
  if (v.includes('antrean')) return 'warning';
  return 'danger';
};

export const payTone = (status = '') => {
  const v = status.toLowerCase();
  if (v.includes('lunas')) return 'success';
  if (v.includes('menunggu')) return 'warning';
  return 'danger';
};

export const nextOrderId = (orders) => {
  const max = Math.max(
    0,
    ...orders.map((o) => Number(String(o.id_order || '').replace(/\D/g, '')) || 0)
  );
  return `RL${String(max + 1).padStart(3, '0')}`;
};

export const readStorage = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    if (!value) return fallback;
    return JSON.parse(value);
  } catch (error) {
    console.error(`Gagal membaca ${key}`, error);
    return fallback;
  }
};

export const writeStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Gagal menyimpan ${key}`, error);
  }
};