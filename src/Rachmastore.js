import { useEffect, useState } from "react";

/* =========================================================
   rachmaStore.js
   Data bersama untuk dashboard Admin, Kasir & Pelanggan.
   Key localStorage SAMA dengan PelangganDashboard.jsx
   ========================================================= */

export const KEYS = {
  services: "rl_services",
  orders: "rl_orders",
  members: "rl_members",
};

export const EVENT = "rl-store-change";
export const VIP_DISCOUNT = 0.1;

export const STATUS_LABEL = {
  baru: "Baru masuk",
  dicuci: "Sedang dicuci",
  disetrika: "Disetrika",
  siap: "Siap Diambil",
  selesai: "Selesai",
  batal: "Dibatalkan",
};

export const STATUS_FLOW = ["baru", "dicuci", "disetrika", "siap", "selesai"];

export const NEXT_LABEL = {
  baru: "Mulai cuci",
  dicuci: "Mulai setrika",
  disetrika: "Tandai siap",
  siap: "Selesai (diambil)",
};

export const SEED_SERVICES = [
  { id: "svc-1", nama: "Cuci Kiloan", harga: 6000, satuan: "kg", estimasi: 2 },
  { id: "svc-2", nama: "Cuci + Setrika", harga: 8000, satuan: "kg", estimasi: 3 },
  { id: "svc-3", nama: "Setrika Saja", harga: 5000, satuan: "kg", estimasi: 1 },
  { id: "svc-4", nama: "Bedcover", harga: 25000, satuan: "pcs", estimasi: 3 },
];

/* ---------- storage ---------- */

const fallback = (n) =>
  n === "services" ? SEED_SERVICES : n === "orders" ? [] : {};

export function load(name) {
  try {
    const raw = localStorage.getItem(KEYS[name]);
    return raw === null ? fallback(name) : JSON.parse(raw);
  } catch {
    return fallback(name);
  }
}

export function save(name, value) {
  localStorage.setItem(KEYS[name], JSON.stringify(value));
  window.dispatchEvent(new Event(EVENT));
}

export function useStore(name) {
  const [data, setData] = useState(() => load(name));

  useEffect(() => {
    const sync = () => setData(load(name));
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [name]);

  return data;
}

export function getStoredUser() {
  try {
    const u = JSON.parse(localStorage.getItem("user"));
    return u && typeof u === "object" ? u : {};
  } catch {
    return {};
  }
}

/* ---------- helpers ---------- */

export const pad = (n) => String(n).padStart(2, "0");
export const digits = (s) => String(s || "").replace(/\D/g, "");

export const rupiah = (v = 0) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(v) || 0);

export const tanggal = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "-";

export const dayKey = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const todayKey = () => dayKey(new Date());

// n hari terakhir (paling lama -> hari ini)
export function lastDays(n = 7) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    out.push({
      key: dayKey(d),
      label: d.toLocaleDateString("id-ID", { weekday: "short" }),
    });
  }
  return out;
}

export const customerKey = (o) =>
  digits(o.telepon) || String(o.pelanggan || "").trim().toLowerCase();

const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- harga ---------- */

export function calcTotal(service, jumlah, telepon, pelanggan) {
  const subtotal = (service ? service.harga : 0) * (Number(jumlah) || 0);
  const vip = load("members")[customerKey({ telepon, pelanggan })] === "vip";
  const diskon = vip ? Math.round(subtotal * VIP_DISCOUNT) : 0;
  return { subtotal, diskon, total: subtotal - diskon, vip };
}

/* ---------- pesanan ---------- */

export function createOrder({
  pelanggan,
  telepon = "",
  serviceId,
  jumlah,
  catatan = "",
  sumber = "kasir",
  userKey = "",
}) {
  const service = load("services").find((s) => s.id === serviceId);
  if (!String(pelanggan || "").trim()) throw new Error("Nama pelanggan wajib diisi.");
  if (!service) throw new Error("Pilih layanan terlebih dahulu.");
  if (!(Number(jumlah) > 0)) throw new Error("Jumlah harus lebih dari 0.");

  const { subtotal, diskon, total } = calcTotal(service, jumlah, telepon, pelanggan);
  const orders = load("orders");
  const d = new Date();
  const prefix = `RL-${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  const notaOf = (n) => `${prefix}-${String(n).padStart(3, "0")}`;
  let seq = orders.filter((o) => dayKey(o.createdAt) === dayKey(d)).length + 1;
  while (orders.some((o) => o.nota === notaOf(seq))) seq++;

  const eta = new Date(d);
  eta.setDate(eta.getDate() + service.estimasi);

  const order = {
    id: `ord-${Date.now()}`,
    nota: notaOf(seq),
    pelanggan: String(pelanggan).trim(),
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
    status: "baru",
    bayar: "belum",
    metode: "",
    paidAt: null,
    estimasi: eta.toISOString(),
    createdAt: d.toISOString(),
  };

  save("orders", [order, ...orders]);
  return order;
}

export const updateOrder = (id, patch) =>
  save("orders", load("orders").map((o) => (o.id === id ? { ...o, ...patch } : o)));

export const deleteOrder = (id) =>
  save("orders", load("orders").filter((o) => o.id !== id));

export const payOrder = (id, metode = "tunai") =>
  updateOrder(id, { bayar: "lunas", metode, paidAt: new Date().toISOString() });

/* ---------- layanan ---------- */

export function saveService(service) {
  const list = load("services");
  const clean = {
    nama: String(service.nama || "").trim(),
    harga: Number(service.harga) || 0,
    satuan: service.satuan || "kg",
    estimasi: Number(service.estimasi) || 1,
  };
  if (!clean.nama) throw new Error("Nama layanan wajib diisi.");
  if (clean.harga <= 0) throw new Error("Harga harus lebih dari 0.");

  if (service.id && list.some((s) => s.id === service.id)) {
    save("services", list.map((s) => (s.id === service.id ? { ...s, ...clean } : s)));
  } else {
    save("services", [...list, { id: `svc-${Date.now()}`, ...clean }]);
  }
}

export const deleteService = (id) =>
  save("services", load("services").filter((s) => s.id !== id));

/* ---------- member ---------- */

export function setVip(key, vip) {
  const members = { ...load("members") };
  if (vip) members[key] = "vip";
  else delete members[key];
  save("members", members);
}

/* ---------- data contoh ---------- */

export function seedDemo() {
  const services = load("services");
  if (services.length === 0) return;

  const names = ["Budi Santoso", "Siti Aminah", "Andi Pratama", "Rina Wulandari", "Joko Widodo", "Dewi Lestari", "Rizky Ramadhan"];
  const statuses = ["selesai", "selesai", "siap", "disetrika", "dicuci", "baru", "selesai"];
  const stamp = String(Date.now()).slice(-5);

  const demo = names.map((nama, i) => {
    const s = services[i % services.length];
    const jumlah = s.satuan === "kg" ? 2 + i : 1 + (i % 2);
    const d = new Date();
    d.setDate(d.getDate() - Math.min(i, 6));
    d.setHours(8 + i, 15, 0, 0);
    const eta = new Date(d);
    eta.setDate(eta.getDate() + s.estimasi);
    const subtotal = s.harga * jumlah;
    const status = statuses[i];
    const paid = status === "selesai" || status === "siap";

    return {
      id: `ord-demo-${stamp}-${i}`,
      nota: `RL-D${stamp}-${i + 1}`,
      pelanggan: nama,
      telepon: `0812345${6000 + i}`,
      userKey: "",
      sumber: "kasir",
      layanan: s.nama,
      satuan: s.satuan,
      jumlah,
      subtotal,
      diskon: 0,
      total: subtotal,
      catatan: "",
      status,
      bayar: paid ? "lunas" : "belum",
      metode: paid ? "tunai" : "",
      paidAt: paid ? d.toISOString() : null,
      estimasi: eta.toISOString(),
      createdAt: d.toISOString(),
    };
  });

  save("orders", [...demo, ...load("orders")]);
}

/* ---------- cetak nota ---------- */

export function printNota(o) {
  const w = window.open("", "_blank", "width=380,height=600");
  if (!w) return alert("Izinkan pop-up browser untuk mencetak nota.");
  w.document.write(`<html><head><title>${esc(o.nota)}</title><style>
    body{font:13px monospace;width:280px;margin:12px auto}h3,p{margin:2px 0;text-align:center}
    hr{border:0;border-top:1px dashed #000}td{padding:2px 0}.r{text-align:right}</style></head><body>
    <h3>RACHMA LAUNDRY</h3><p>${esc(o.nota)}</p><p>${tanggal(o.createdAt)}</p><hr>
    <p style="text-align:left">Pelanggan: ${esc(o.pelanggan)}</p><hr><table width="100%">
    <tr><td>${esc(o.layanan)} ${o.jumlah} ${esc(o.satuan)}</td><td class="r">${rupiah(o.subtotal)}</td></tr>
    ${o.diskon ? `<tr><td>Diskon VIP</td><td class="r">-${rupiah(o.diskon)}</td></tr>` : ""}
    <tr><td><b>TOTAL</b></td><td class="r"><b>${rupiah(o.total)}</b></td></tr></table><hr>
    <p>${o.bayar === "lunas" ? "LUNAS" : "BELUM BAYAR"}</p><p>Estimasi selesai: ${tanggal(o.estimasi)}</p>
    <p>Terima kasih</p></body></html>`);
  w.document.close();
  w.focus();
  w.print();
}