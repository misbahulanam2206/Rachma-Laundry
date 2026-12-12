import { useEffect, useState } from 'react';

// ====== DATA LAYER (localStorage only, tanpa database) ======
const KEYS = { services: 'rl_services', orders: 'rl_orders', members: 'rl_members' };
const EVENT = 'rl-store-change';
export const VIP_DISCOUNT = 0.1;

export const STATUS_FLOW = ['baru', 'dicuci', 'disetrika', 'siap', 'selesai'];
export const STATUS_LABEL = {
  baru: 'Baru masuk',
  dicuci: 'Sedang dicuci',
  disetrika: 'Disetrika',
  siap: 'Siap diambil',
  selesai: 'Selesai',
  batal: 'Dibatalkan',
};

const SEED_SERVICES = [
  { id: 'svc-1', nama: 'Cuci Kiloan', harga: 6000, satuan: 'kg', estimasi: 2 },
  { id: 'svc-2', nama: 'Cuci + Setrika', harga: 8000, satuan: 'kg', estimasi: 3 },
  { id: 'svc-3', nama: 'Setrika Saja', harga: 5000, satuan: 'kg', estimasi: 1 },
  { id: 'svc-4', nama: 'Bedcover', harga: 25000, satuan: 'pcs', estimasi: 3 },
];

const fallback = (n) => (n === 'services' ? SEED_SERVICES : n === 'orders' ? [] : {});

export function load(name) {
  try {
    const raw = localStorage.getItem(KEYS[name]);
    return raw === null ? fallback(name) : JSON.parse(raw);
  } catch {
    return fallback(name);
  }
}

function save(name, value) {
  localStorage.setItem(KEYS[name], JSON.stringify(value));
  window.dispatchEvent(new Event(EVENT));
}

export function useStore(name) {
  const [data, setData] = useState(() => load(name));
  useEffect(() => {
    const sync = () => setData(load(name));
    window.addEventListener(EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [name]);
  return data;
}

// ====== USER ======
export const getStoredUser = () => {
  try {
    const u = JSON.parse(localStorage.getItem('user'));
    return u && typeof u === 'object' ? u : null;
  } catch {
    return null;
  }
};
export const getUserRole = (u) =>
  String((u && (u.role || u.user_role || u.jabatan || u.level)) || '').trim().toLowerCase();
export const getUserName = (u) =>
  (u && (u.nama || u.nama_lengkap || u.name || u.username || u.email)) || 'User';
export const getUserKey = (u) =>
  String((u && (u.email || u.username || u.id || u.nama)) || '').toLowerCase();

// ====== FORMAT ======
const pad = (n) => String(n).padStart(2, '0');
export const rupiah = (n) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(n) || 0);
export const tanggal = (iso) =>
  new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
export const dayKey = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
export const todayKey = () => dayKey(new Date());
export const lastDays = (n) =>
  Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (n - 1 - i));
    return { key: dayKey(d), label: d.toLocaleDateString('id-ID', { weekday: 'short' }) };
  });
export const customerKey = (o) =>
  String(o.telepon || '').replace(/\D/g, '') || String(o.pelanggan || '').trim().toLowerCase();

// ====== ORDERS ======
export function calcTotal(service, jumlah, telepon, pelanggan) {
  const subtotal = (service ? service.harga : 0) * (Number(jumlah) || 0);
  const vip = load('members')[customerKey({ telepon, pelanggan })] === 'vip';
  const diskon = vip ? Math.round(subtotal * VIP_DISCOUNT) : 0;
  return { subtotal, diskon, total: subtotal - diskon, vip };
}

export function createOrder({ pelanggan, telepon, serviceId, jumlah, catatan = '', sumber, userKey = '', bayar = 'belum', metode = '' }) {
  const service = load('services').find((s) => s.id === serviceId);
  if (!service) throw new Error('Pilih layanan terlebih dahulu.');
  if (!(Number(jumlah) > 0)) throw new Error('Jumlah harus lebih dari 0.');
  if (!String(pelanggan).trim()) throw new Error('Nama pelanggan wajib diisi.');
  const { subtotal, diskon, total } = calcTotal(service, jumlah, telepon, pelanggan);
  const orders = load('orders');
  const d = new Date();
  const prefix = `RL-${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  let seq = orders.filter((o) => dayKey(o.createdAt) === todayKey()).length + 1;
  while (orders.some((o) => o.nota === `${prefix}-${String(seq).padStart(3, '0')}`)) seq++;
  const eta = new Date(d);
  eta.setDate(eta.getDate() + service.estimasi);
  const now = d.toISOString();
  const order = {
    id: `ord-${Date.now()}`,
    nota: `${prefix}-${String(seq).padStart(3, '0')}`,
    pelanggan: pelanggan.trim(),
    telepon,
    userKey,
    sumber,
    layanan: service.nama,
    satuan: service.satuan,
    jumlah: Number(jumlah),
    subtotal,
    diskon,
    total,
    catatan,
    status: 'baru',
    bayar,
    metode,
    paidAt: bayar === 'lunas' ? now : null,
    estimasi: eta.toISOString(),
    createdAt: now,
  };
  save('orders', [order, ...orders]);
  return order;
}

export const updateOrder = (id, patch) =>
  save('orders', load('orders').map((o) => (o.id === id ? { ...o, ...patch } : o)));
export const removeOrder = (id) => save('orders', load('orders').filter((o) => o.id !== id));
export const payOrder = (id, metode) =>
  updateOrder(id, { bayar: 'lunas', metode, paidAt: new Date().toISOString() });

// ====== SERVICES & MEMBERS (admin) ======
export function saveService(s) {
  const list = load('services');
  const item = { ...s, harga: Number(s.harga), estimasi: Number(s.estimasi) };
  save('services', s.id ? list.map((x) => (x.id === s.id ? item : x)) : [...list, { ...item, id: `svc-${Date.now()}` }]);
}
export const deleteService = (id) => save('services', load('services').filter((s) => s.id !== id));
export const setMember = (key, level) => save('members', { ...load('members'), [key]: level });

// ====== CETAK NOTA ======
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function printNota(o) {
  const w = window.open('', '_blank', 'width=380,height=600');
  if (!w) return alert('Izinkan pop-up browser untuk mencetak nota.');
  w.document.write(`<html><head><title>${esc(o.nota)}</title><style>
    body{font:13px monospace;width:280px;margin:12px auto}h3,p{margin:2px 0;text-align:center}
    hr{border:0;border-top:1px dashed #000}td{padding:2px 0}.r{text-align:right}</style></head><body>
    <h3>RACHMA LAUNDRY</h3><p>${esc(o.nota)}</p><p>${tanggal(o.createdAt)}</p><hr>
    <p style="text-align:left">Pelanggan: ${esc(o.pelanggan)}</p><hr><table width="100%">
    <tr><td>${esc(o.layanan)} ${o.jumlah} ${esc(o.satuan)}</td><td class="r">${rupiah(o.subtotal)}</td></tr>
    ${o.diskon ? `<tr><td>Diskon VIP</td><td class="r">-${rupiah(o.diskon)}</td></tr>` : ''}
    <tr><td><b>TOTAL</b></td><td class="r"><b>${rupiah(o.total)}</b></td></tr></table><hr>
    <p>${o.bayar === 'lunas' ? 'LUNAS' : 'BELUM BAYAR'}</p><p>Estimasi selesai: ${tanggal(o.estimasi)}</p>
    <p>Terima kasih</p></body></html>`);
  w.document.close();
  w.focus();
  w.print();
}