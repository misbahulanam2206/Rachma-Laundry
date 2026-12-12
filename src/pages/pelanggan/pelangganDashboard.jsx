import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Bell, ChevronRight, Clock3, Crown, FileText, Home, LogOut, MapPin, Package, Plus, Receipt,
  Shirt, ShoppingBag, Sparkles, UserRound, WalletCards, CheckCircle2, Truck, Phone, Info, X,
  HelpCircle, MessageCircle, ArrowRight, ExternalLink, Navigation, Pencil, Camera,
  BedDouble, Footprints, Briefcase, RefreshCw,
} from "lucide-react";

import logo from "../../assets/logo.jpg";
import BannerLaundry from "../../assets/peralatan-laundry.jpg";

import "./pelangganDashboard.css";

/* ======================================================
   DATA — key SAMA dengan Admin & Kasir di App.jsx
====================================================== */

const KEYS = {
  services: "rl_services",
  orders: "rl_orders",
  members: "rl_members",
  profile: "rl_pelanggan_profile", // nama, whatsapp, alamat, patokan, email, gender, lahir, foto
};
const EVENT = "rl-store-change";
const VIP_DISCOUNT = 0.1;
const PHONE_KEY = "rl_pelanggan_phone";

// ===== LOKASI OUTLET — GANTI sesuai alamat sebenarnya =====
// "query" boleh berupa alamat lengkap, nama tempat di Google Maps,
// atau koordinat, contoh: "-6.4025,106.7942"
const OUTLET = {
  nama: "Rachma Laundry Mart",
  alamat: "Rachma Laundry Mart",
  query: "Rachma Laundry Mart",
};
const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(OUTLET.query)}&z=16&output=embed`;
const mapOpenUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(OUTLET.query)}`;
const mapRouteUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(OUTLET.query)}`;

const STATUS_LABEL = { baru: "Baru masuk", dicuci: "Sedang dicuci", disetrika: "Disetrika", siap: "Siap Diambil", selesai: "Selesai", batal: "Dibatalkan" };
const STATUS_PROGRESS = { baru: 10, dicuci: 45, disetrika: 85, siap: 100, selesai: 100, batal: 0 };

// Urutan tahap yang diubah kasir (dipakai di tampilan Status Cucian)
const STEPS = [
  ["baru", "Masuk"],
  ["dicuci", "Cuci"],
  ["disetrika", "Setrika"],
  ["siap", "Siap"],
  ["selesai", "Selesai"],
];

const SEED_SERVICES = [
  // TARIF FULL SERVICE KILOAN — sesuai poster 1 April 2026
  { id: "svc-1", nama: "Full Service Kiloan - Reguler (3-4 Hari)", harga: 10000, satuan: "kg", estimasi: 4 },
  { id: "svc-2", nama: "Full Service Kiloan - 2 Hari", harga: 15000, satuan: "kg", estimasi: 2 },
  { id: "svc-3", nama: "Full Service Kiloan - 1 Hari", harga: 20000, satuan: "kg", estimasi: 1 },
  { id: "svc-kilo-6jam", nama: "Full Service Kiloan - 6 Jam", harga: 30000, satuan: "kg", estimasi: 1 },

  // TARIF LAYANAN SATUAN — sesuai poster
  { id: "svc-karpet", nama: "Cuci Karpet", harga: 25000, satuan: "meter", estimasi: 4 },
  { id: "svc-boneka", nama: "Cuci Boneka", harga: 10000, satuan: "pcs", estimasi: 3 },
  { id: "svc-sprei", nama: "Cuci Sprei", harga: 15000, satuan: "pcs", estimasi: 2 },

  // LAYANAN TAMBAHAN
  { id: "svc-4", nama: "Bedcover", harga: 25000, satuan: "pcs", estimasi: 3 },
  { id: "svc-kasur-palembang", nama: "Kasur Palembang", harga: 60000, satuan: "pcs", estimasi: 4 },
  { id: "svc-kasur-busa", nama: "Kasur Busa / Lipat", harga: 45000, satuan: "pcs", estimasi: 4 },
  { id: "svc-sepatu", nama: "Cuci Sepatu", harga: 35000, satuan: "pcs", estimasi: 3 },
  { id: "svc-tas", nama: "Cuci Tas", harga: 40000, satuan: "pcs", estimasi: 3 },
  { id: "svc-selimut", nama: "Selimut", harga: 15000, satuan: "pcs", estimasi: 3 },
  { id: "svc-bantal", nama: "Bantal / Guling", harga: 12000, satuan: "pcs", estimasi: 2 },
  { id: "svc-gorden", nama: "Gorden", harga: 25000, satuan: "pcs", estimasi: 3 },
  { id: "svc-jaket", nama: "Jaket / Jas", harga: 20000, satuan: "pcs", estimasi: 3 },
];
const SERVICE_ICONS = [Shirt, Sparkles, Package, Home];
const SERVICE_COLORS = ["red", "orange", "blue", "purple"];

// Ikon mengikuti jenis layanan; sisanya memakai ikon bergantian
function serviceIcon(nama, i) {
  const n = String(nama || "").toLowerCase();
  if (/karpet/.test(n)) return Home;
  if (/boneka/.test(n)) return Sparkles;
  if (/kasur|bedcover|sprei|selimut|bantal|guling/.test(n)) return BedDouble;
  if (/sepatu/.test(n)) return Footprints;
  if (/\btas\b/.test(n)) return Briefcase;
  return SERVICE_ICONS[i % SERVICE_ICONS.length];
}

// Data lama di localStorage belum punya layanan baru, jadi digabung sekali saja.
// (Layanan yang kamu ubah/hapus lewat Admin setelahnya tidak ditimpa lagi.)
const SEED_FLAG = "rl_services_seed_v4";
(function mergeSeedServices() {
  try {
    if (localStorage.getItem(SEED_FLAG)) return;

    const raw = localStorage.getItem(KEYS.services);
    if (raw === null) {
      localStorage.setItem(KEYS.services, JSON.stringify(SEED_SERVICES));
      localStorage.setItem(SEED_FLAG, "1");
      window.dispatchEvent(new Event(EVENT));
      return;
    }

    const stored = JSON.parse(raw);
    if (!Array.isArray(stored)) return;

    const seedById = new Map(SEED_SERVICES.map((service) => [service.id, service]));
    const updated = stored.map((service) => {
      const latest = seedById.get(service.id);
      return latest ? { ...service, ...latest } : service;
    });

    const ids = new Set(updated.map((service) => service.id));
    const names = new Set(updated.map((service) => String(service.nama || "").trim().toLowerCase()));
    const extra = SEED_SERVICES.filter((service) =>
      !ids.has(service.id) && !names.has(service.nama.trim().toLowerCase())
    );

    localStorage.setItem(KEYS.services, JSON.stringify([...updated, ...extra]));
    localStorage.setItem(SEED_FLAG, "1");
    window.dispatchEvent(new Event(EVENT));
  } catch (error) {
    console.error("Gagal memperbarui tarif layanan Rachma Laundry:", error);
  }
})();

const fallback = (n) => (n === "services" ? SEED_SERVICES : n === "orders" ? [] : {});

function load(name) {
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
function useStore(name) {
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

/* ======================================================
   HELPERS
====================================================== */

const pad = (n) => String(n).padStart(2, "0");
const digits = (s) => String(s || "").replace(/\D/g, "");
const formatRupiah = (v = 0) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(v) || 0);
const tanggal = (iso) => new Date(iso).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
const dayKey = (iso) => { const d = new Date(iso); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };

/* ---------- nomor WhatsApp ---------- */
// Semua format (0812…, +62 812…, 812…) diseragamkan menjadi 08xxxxxxxxxx
const normPhone = (s) => {
  let d = digits(s);
  if (d.startsWith("62")) d = "0" + d.slice(2);
  else if (d.startsWith("8")) d = "0" + d;
  return d;
};
const validPhone = (s) => /^08\d{8,12}$/.test(normPhone(s));
const formatPhone = (s) => normPhone(s).replace(/(\d{4})(?=\d)/g, "$1-"); // 0812-3456-7890
const waLink = (s) => `https://wa.me/62${normPhone(s).slice(1)}`;

/* ---------- MEMBER VIP ----------
   Admin menyimpan VIP di "rl_members" (key = nomor 08xxx atau nama huruf kecil).
   Daftar lain yang mungkin dipakai halaman lain ikut dibaca. */
const VIP_KEYS = ["rl_members", "members", "rachma_vip_members"];
const looksLikePhone = (s) => /^[\d\s+\-()]+$/.test(String(s || "").trim());
const vipId = (phone, name) => normPhone(phone) || String(name || "").trim().toLowerCase();

function loadVipSet() {
  const set = new Set();
  VIP_KEYS.forEach((k) => {
    try {
      const data = JSON.parse(localStorage.getItem(k) || "{}");
      if (!data || typeof data !== "object" || Array.isArray(data)) return;
      Object.entries(data).forEach(([key, value]) => {
        const active = value === "vip" || value?.active === true;
        if (!active) return;
        const raw = typeof value === "object" && value.phone ? value.phone : key;
        set.add(looksLikePhone(raw) ? normPhone(raw) : String(key).trim().toLowerCase());
      });
    } catch {
      /* abaikan format yang tidak dikenal */
    }
  });
  return set;
}

function useVipSet() {
  const [set, setSet] = useState(loadVipSet);
  useEffect(() => {
    const sync = () => setSet(loadVipSet());
    ["rl-store-change", "rachma-vip-updated", "storage"].forEach((e) => window.addEventListener(e, sync));
    return () => ["rl-store-change", "rachma-vip-updated", "storage"].forEach((e) => window.removeEventListener(e, sync));
  }, []);
  return [set, () => setSet(loadVipSet())];
}

function getStatusClass(status) {
  const v = String(status || "").toLowerCase();
  if (v.includes("selesai")) return "success";
  if (v.includes("siap")) return "ready";
  if (v.includes("antar")) return "delivery";
  if (v.includes("tolak") || v.includes("batal")) return "danger";
  return "process";
}
function getProgressLabel(p = 0) {
  const v = Number(p) || 0;
  if (v >= 100) return "Selesai";
  if (v >= 85) return "Setrika";
  if (v >= 70) return "Pengeringan";
  if (v >= 40) return "Pencucian";
  return "Antrean";
}

function calcTotal(service, jumlah, telepon, pelanggan) {
  const subtotal = (service ? service.harga : 0) * (Number(jumlah) || 0);
  const vip = loadVipSet().has(vipId(telepon, pelanggan));
  const diskon = vip ? Math.round(subtotal * VIP_DISCOUNT) : 0;
  return { subtotal, diskon, total: subtotal - diskon, vip };
}

function createOrder({ pelanggan, telepon, alamat = "", serviceId, jumlah, catatan = "", userKey = "" }) {
  const service = load("services").find((s) => s.id === serviceId);
  if (!service) throw new Error("Pilih layanan terlebih dahulu.");
  if (!(Number(jumlah) > 0)) throw new Error("Jumlah harus lebih dari 0.");
  if (!String(pelanggan || "").trim()) throw new Error("Nama pelanggan wajib diisi.");
  if (!validPhone(telepon)) throw new Error("Nomor WhatsApp tidak valid. Contoh: 081234567890.");
  if (!String(alamat || "").trim()) throw new Error("Alamat lengkap wajib diisi.");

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
    id: `ord-${Date.now()}`, nota: notaOf(seq), pelanggan: pelanggan.trim(), telepon: normPhone(telepon), alamat: String(alamat).trim(), userKey, sumber: "online",
    layanan: service.nama, satuan: service.satuan, jumlah: Number(jumlah), subtotal, diskon, total, catatan,
    status: "baru", bayar: "belum", metode: "", paidAt: null, estimasi: eta.toISOString(), createdAt: d.toISOString(),
  };
  save("orders", [order, ...orders]);
  return order;
}

const cancelOrder = (id) => save("orders", load("orders").map((o) => (o.id === id ? { ...o, status: "batal" } : o)));

/* ======================================================
   UPDATE PROFIL
   - simpan nama / whatsapp / alamat / patokan / email / gender / lahir / foto
   - pesanan lama milik pelanggan ikut diperbarui (nama & nomor)
     supaya riwayat tidak hilang & kasir melihat data terbaru
   - status VIP ikut dipindah ke nomor baru
====================================================== */

function updateProfile(patch, { userKey = "", oldPhone = "" } = {}) {
  const prev = load("profile");
  const next = { ...prev, ...patch };

  const oldDigits = digits(oldPhone);
  const newPhone = next.whatsapp ? normPhone(next.whatsapp) : "";
  const phoneChanged = Boolean(newPhone) && digits(newPhone) !== oldDigits;
  const nameChanged = patch.nama !== undefined && patch.nama !== prev.nama;

  if (phoneChanged || nameChanged) {
    const isMine = (o) => (userKey && o.userKey === userKey) || (oldDigits && digits(o.telepon) === oldDigits);
    const orders = load("orders");
    if (orders.some(isMine)) {
      save(
        "orders",
        orders.map((o) =>
          isMine(o)
            ? { ...o, ...(newPhone ? { telepon: newPhone } : {}), ...(next.nama ? { pelanggan: next.nama } : {}) }
            : o
        )
      );
    }
  }

  if (phoneChanged) {
    const members = load("members");
    if (oldDigits && members[oldDigits] === "vip") {
      save("members", { ...members, [digits(newPhone)]: "vip" });
    }
  }

  if (newPhone) localStorage.setItem(PHONE_KEY, newPhone);
  save("profile", next);
}

function readUser() {
  try {
    const raw = localStorage.getItem("user");
    const u = raw ? JSON.parse(raw) : null;
    return u && typeof u === "object" ? u : {};
  } catch {
    return {};
  }
}

/* ======================================================
   CSS TAMBAHAN — membuat layout benar-benar responsif
   (melengkapi pelangganDashboard.css milikmu)
   Bagian PROFIL di paling bawah berdiri sendiri, jadi
   panel profil tetap rapi walau CSS luar tidak lengkap.
====================================================== */

const EXTRA_CSS = `
html,body{overflow-x:hidden;margin:0}
.customer-app{box-sizing:border-box;width:100%;max-width:480px;min-height:100vh;min-height:100dvh;margin:0 auto;position:relative;overflow-x:hidden}
.customer-app *,.customer-app *::before,.customer-app *::after{box-sizing:border-box}
.customer-app img{max-width:100%}
.customer-app button{font-family:inherit;text-align:left;-webkit-tap-highlight-color:transparent}
.customer-app .mobile-app-content{padding-bottom:calc(110px + env(safe-area-inset-bottom,0px))}
.customer-app .stats-scroll,.customer-app .service-scroll{overflow-x:auto;-webkit-overflow-scrolling:touch}
.customer-app .mobile-bottom-navigation{left:50%!important;right:auto!important;transform:translateX(-50%);width:100%;max-width:480px;padding-bottom:env(safe-area-inset-bottom,0px)}
.customer-app .mobile-bottom-modal,.customer-app .profile-panel{max-width:480px;margin-left:auto;margin-right:auto;max-height:88vh;max-height:88dvh;overflow-y:auto}
@media(min-width:521px){body{background:#e2e8f0}.customer-app{box-shadow:0 0 40px rgba(15,23,42,.15)}}
.plx-list{display:grid;gap:10px;margin-top:6px}
.plx-card{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:14px}
.plx-row{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}
.plx-small{font-size:12px;color:#64748b;display:block;margin-top:2px}
.plx-btns{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.plx-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:1px solid #fecaca;background:#fef2f2;color:#b91c1c;border-radius:12px;padding:9px 14px;font-weight:700;font-size:12.5px;cursor:pointer}
.plx-btn.primary{background:#dc2626;border-color:#dc2626;color:#fff;font-size:14px;padding:13px 18px;width:100%}
.plx-label{display:block;margin:12px 2px 5px;font-size:12px;font-weight:700}
.plx-in{width:100%;padding:12px;border:1px solid #e2e8f0;border-radius:12px;font:inherit;background:#fff}
.plx-in:focus{outline:2px solid #fecaca;border-color:#dc2626}
.plx-sum{margin-top:14px;padding:14px;background:#f8fafc;border-radius:14px;font-size:13px}
.plx-sum div{display:flex;justify-content:space-between;padding:2px 0}.plx-sum .t{font-size:18px;font-weight:800;margin-top:6px}
.plx-err{padding:10px 12px;border-radius:12px;margin:8px 0;background:#fde8ea;color:#a61e2c;font-weight:600;font-size:13px}
.plx-empty{text-align:center;padding:26px 10px;color:#64748b}
.plx-map{width:100%;height:260px;border:0;border-radius:16px;background:#e2e8f0;display:block}
.plx-ul{margin:10px 0 0;padding-left:18px;line-height:1.7;font-size:13.5px}
.profile-circle,.profile-big-avatar{overflow:hidden}
.plx-avatar-img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block}
.plx-photo{display:flex;align-items:center;gap:14px;margin-top:4px}
.plx-photo-preview{width:72px;height:72px;border-radius:50%;overflow:hidden;flex-shrink:0;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#dc2626,#f97316);color:#fff;font-size:28px;font-weight:800}
.plx-hint{font-size:11.5px;color:#64748b;margin:6px 2px 0;line-height:1.5}
.plx-ok{font-size:12px;font-weight:700;color:#15803d;margin:6px 2px 0}
.plx-bad{font-size:12px;font-weight:700;color:#b91c1c;margin:6px 2px 0}

/* ---------- FORM EDIT PROFIL: dua kolom ---------- */
.plx-grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.plx-grid2 .plx-label{margin-top:12px}

/* ---------- HEADER SHEET ---------- */
.customer-app .mobile-bottom-modal .modal-title{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px}
.customer-app .mobile-bottom-modal .modal-title h2{margin:2px 0 0;font-size:20px;color:#0f172a}
.customer-app .mobile-bottom-modal .modal-title span{font-size:11px;font-weight:800;letter-spacing:.08em;color:#dc2626}
.customer-app .mobile-bottom-modal .modal-title button{width:36px;height:36px;flex-shrink:0;border:0;border-radius:50%;background:#f1f5f9;color:#475569;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}

/* ---------- STATUS CUCIAN ---------- */
.plx-steps{display:flex;justify-content:space-between;margin-top:6px;font-size:11px;color:#94a3b8;font-weight:600}
.plx-steps .on{color:#dc2626}

/* ---------- CEK NOTA (hanya lihat) ---------- */
.plx-nota-head{all:unset;box-sizing:border-box;width:100%;display:flex;justify-content:space-between;gap:10px;cursor:pointer}
.plx-nota-body{margin-top:12px;padding-top:12px;border-top:1px dashed #cbd5e1;font-size:13px}
.plx-nota-body div{display:flex;justify-content:space-between;gap:12px;padding:3px 0}
.plx-nota-body .t{font-weight:800;font-size:15px;border-top:1px dashed #cbd5e1;margin-top:4px;padding-top:6px}

/* ---------- PROFIL: overlay + panel ---------- */
.customer-app .profile-overlay{position:fixed;inset:0;z-index:70;display:flex;align-items:flex-end;justify-content:center;background:rgba(15,23,42,.55)}
.customer-app .profile-panel{width:100%;max-width:480px;background:#fff;border-radius:28px 28px 0 0;max-height:88vh;max-height:88dvh;overflow-y:auto;box-shadow:0 -12px 40px rgba(15,23,42,.18)}
.customer-app .profile-panel-inner{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;padding:10px 20px calc(24px + env(safe-area-inset-bottom,0px))}
.customer-app .profile-panel .modal-handle{width:42px;height:4px;border-radius:99px;background:#e2e8f0;margin:0 auto 18px}

/* tombol tutup */
.customer-app .profile-close{position:absolute;top:14px;right:16px;width:36px;height:36px;border:0;border-radius:50%;background:#f1f5f9;color:#475569;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0}

/* foto / avatar — ukuran dikunci supaya foto tidak membengkak */
.customer-app .profile-big-avatar{width:96px;height:96px;min-width:96px;border-radius:50%;margin:4px auto 12px;display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0;background:linear-gradient(135deg,#dc2626,#f97316);color:#fff;font-size:36px;font-weight:800;border:3px solid #fff;box-shadow:0 8px 22px rgba(220,38,38,.25)}
.customer-app .profile-big-avatar img{width:100%;height:100%;object-fit:cover;border-radius:50%;display:block}
.customer-app .profile-circle{width:46px;height:46px;min-width:46px;border-radius:50%;display:flex;align-items:center;justify-content:center;overflow:hidden;flex-shrink:0;background:linear-gradient(135deg,#dc2626,#f97316);color:#fff;font-size:18px;font-weight:800;border:2px solid #fff;padding:0;cursor:pointer}
.customer-app .profile-circle img{width:100%;height:100%;object-fit:cover;border-radius:50%;display:block}

/* nama, peran, nomor, alamat */
.customer-app .profile-panel-inner > h2{margin:0;font-size:20px;line-height:1.25;color:#0f172a;word-break:break-word}
.customer-app .profile-panel-inner > span{display:inline-block;margin-top:8px;padding:4px 12px;border-radius:99px;background:#fef2f2;color:#b91c1c;font-size:12px;font-weight:700}
.customer-app .profile-panel-inner > small{display:block;margin-top:8px;max-width:100%;color:#64748b;font-size:12.5px;line-height:1.5;word-break:break-word}

/* daftar menu */
.customer-app .profile-menu-list{width:100%;margin-top:22px;display:grid;gap:8px}
.customer-app .profile-menu-list button{width:100%;display:flex;align-items:center;gap:12px;padding:14px;border:1px solid #e5e7eb;border-radius:14px;background:#fff;color:#1e293b;font-size:14px;font-weight:600;text-align:left;cursor:pointer}
.customer-app .profile-menu-list button:active{background:#f8fafc}
.customer-app .profile-menu-list button > svg:first-child{color:#dc2626;flex-shrink:0}
.customer-app .profile-menu-list button > svg:last-child{margin-left:auto;color:#94a3b8;flex-shrink:0}

/* tombol keluar */
.customer-app .logout-button{width:100%;margin-top:14px;padding:13px;border:1px solid #fecaca;border-radius:14px;background:#fef2f2;color:#b91c1c;font-size:14px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer}
`;

/* ======================================================
   AVATAR
====================================================== */

function Avatar({ foto, initial }) {
  return foto ? <img className="plx-avatar-img" src={foto} alt="Foto profil" /> : initial;
}

/* ======================================================
   SHEET (modal dalam-aplikasi, menggantikan pindah halaman)
====================================================== */

function Sheet({ label, title, onClose, children }) {
  return (
    <div className="mobile-modal-overlay" onClick={onClose}>
      <div className="mobile-bottom-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-handle" />
        <div className="modal-title">
          <div><span>{label}</span><h2>{title}</h2></div>
          <button type="button" onClick={onClose} aria-label="Tutup"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function OrderForm({ session, services, preService, onDone }) {
  const [f, setF] = useState({
    serviceId: preService || services[0]?.id || "",
    jumlah: 1,
    nama: session.name === "Pelanggan Rachma" ? "" : (session.name || ""),
    telepon: session.phone || "",
    alamat: session.alamat || "",
    catatan: "",
  });
  const [err, setErr] = useState("");
  const service = services.find((s) => s.id === f.serviceId);
  // pcs / pasang harus bilangan bulat; kg & m² boleh desimal
  const countable = service ? ["pcs", "pasang", "meter"].includes(String(service.satuan).toLowerCase()) : false;
  const price = calcTotal(service, f.jumlah, f.telepon, f.nama);

  const submit = () => {
    try {
      const nama = String(f.nama || "").trim().replace(/\s+/g, " ");
      const telepon = normPhone(f.telepon);
      const alamat = String(f.alamat || "").trim();
      if (nama.length < 2) throw new Error("Nama lengkap minimal 2 karakter.");
      if (!validPhone(telepon)) throw new Error("Nomor WhatsApp tidak valid. Contoh: 081234567890.");
      if (alamat.length < 8) throw new Error("Alamat lengkap minimal 8 karakter.");
      const jumlah = countable ? Math.max(1, Math.round(Number(f.jumlah) || 0)) : f.jumlah;
      createOrder({ pelanggan: nama, telepon, alamat, serviceId: f.serviceId, jumlah, catatan: f.catatan, userKey: session.key });
      localStorage.setItem(PHONE_KEY, telepon);
      onDone();
    } catch (e) {
      setErr(e.message);
    }
  };

  return (
    <>
      {err && <div className="plx-err">{err}</div>}

      <div className="plx-card" style={{ marginBottom: 12, background: "#fff7f7", borderColor: "#fecaca" }}>
        <strong style={{ display: "block", color: "#b91c1c", fontSize: 14 }}>Data pemesan</strong>
        <span className="plx-small">Pastikan data benar agar kasir mudah menghubungi dan menemukan alamat kamu.</span>
      </div>

      <div className="plx-card" style={{ marginBottom: 12, background: "#fff8e6", borderColor: "#fcd34d" }}>
        <strong style={{ display: "block", color: "#92400e", fontSize: 14 }}>Promo Gratis Pickup</strong>
        <span className="plx-small" style={{ color: "#92400e" }}>
          Gratis jemput cucian untuk full service kiloan minimal 5 kg.
        </span>
        <div style={{ marginTop: 10, display: "grid", gap: 6 }}>
          {[
            ["Reguler (3–4 hari)", 10000],
            ["2 hari", 15000],
            ["1 hari", 20000],
            ["6 jam", 30000],
          ].map(([label, harga]) => (
            <div key={label} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 12 }}>
              <span>{label}</span><strong>{formatRupiah(harga)}/kg</strong>
            </div>
          ))}
        </div>
      </div>

      <label className="plx-label">Nama lengkap *</label>
      <input
        className="plx-in"
        type="text"
        autoComplete="name"
        maxLength={60}
        placeholder="Masukkan nama lengkap"
        value={f.nama}
        onChange={(e) => setF({ ...f, nama: e.target.value })}
      />

      <label className="plx-label">Nomor WhatsApp *</label>
      <input
        className="plx-in"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="Contoh: 081234567890"
        value={f.telepon}
        onChange={(e) => setF({ ...f, telepon: e.target.value })}
      />

      <label className="plx-label">Alamat lengkap *</label>
      <textarea
        className="plx-in"
        rows={3}
        maxLength={250}
        autoComplete="street-address"
        placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan"
        value={f.alamat}
        onChange={(e) => setF({ ...f, alamat: e.target.value })}
        style={{ resize: "vertical", minHeight: 84 }}
      />

      <label className="plx-label">Layanan</label>
      <select className="plx-in" value={f.serviceId} onChange={(e) => setF({ ...f, serviceId: e.target.value })}>
        {services.map((s) => (
          <option key={s.id} value={s.id}>{s.nama} — {formatRupiah(s.harga)}/{s.satuan}</option>
        ))}
      </select>

      <label className="plx-label">Jumlah {service ? `(${service.satuan})` : ""}</label>
      <input
        className="plx-in"
        type="number"
        min={countable ? 1 : 0.1}
        step={countable ? 1 : 0.1}
        value={f.jumlah}
        onChange={(e) => setF({ ...f, jumlah: e.target.value })}
      />

      <label className="plx-label">Catatan (opsional)</label>
      <input className="plx-in" placeholder="Contoh: pisahkan baju putih" value={f.catatan} onChange={(e) => setF({ ...f, catatan: e.target.value })} />

      <div className="plx-sum">
        <div><span>Subtotal</span><span>{formatRupiah(price.subtotal)}</span></div>
        {price.vip && <div><span>Diskon VIP</span><span>−{formatRupiah(price.diskon)}</span></div>}
        <div className="t"><span>Perkiraan total</span><span>{formatRupiah(price.total)}</span></div>
        <small className="plx-small">Tarif mengikuti layanan yang dipilih. Untuk kiloan, total akhir mengikuti hasil timbang. Gratis pickup berlaku untuk full service kiloan minimal 5 kg. Pembayaran dilakukan di kasir.</small>
      </div>
      <div className="plx-btns"><button type="button" className="plx-btn primary" onClick={submit}>Kirim Pesanan</button></div>
    </>
  );
}

/* ======================================================
   EDIT PROFIL
   (foto, nama, nomor WhatsApp, alamat, patokan, email,
    jenis kelamin, tanggal lahir)
====================================================== */

function EditProfileForm({ session, onDone }) {
  const [f, setF] = useState({
    nama: session.name === "Pelanggan Rachma" ? "" : session.name,
    whatsapp: session.phone ? normPhone(session.phone) : "",
    alamat: session.alamat || "",
    patokan: session.patokan || "",
    email: session.email || "",
    gender: session.gender || "",
    lahir: session.lahir || "",
    foto: session.foto || "",
  });
  const [err, setErr] = useState("");

  const set = (k) => (e) => {
    setF((p) => ({ ...p, [k]: e.target.value }));
    setErr("");
  };
  const initial = String(f.nama || session.name || "P").trim().charAt(0).toUpperCase();
  const waFilled = digits(f.whatsapp).length > 0;
  const waValid = validPhone(f.whatsapp);

  // Foto dipotong persegi & diperkecil (256px) agar hemat penyimpanan
  const pickPhoto = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) return setErr("File harus berupa gambar.");
    if (file.size > 8 * 1024 * 1024) return setErr("Ukuran foto maksimal 8 MB.");

    const reader = new FileReader();
    reader.onerror = () => setErr("Foto tidak bisa dibaca.");
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => setErr("Foto tidak bisa dibaca.");
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const side = Math.min(img.width, img.height);
        canvas
          .getContext("2d")
          .drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
        setErr("");
        setF((p) => ({ ...p, foto: canvas.toDataURL("image/jpeg", 0.82) }));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const submit = () => {
    const nama = f.nama.trim().replace(/\s+/g, " ");
    const alamat = f.alamat.trim();
    const email = f.email.trim();

    if (nama.length < 2) return setErr("Nama minimal 2 karakter.");
    if (nama.length > 40) return setErr("Nama maksimal 40 karakter.");
    if (waFilled && !waValid) return setErr("Nomor WhatsApp tidak valid. Contoh: 081234567890.");
    if (alamat && alamat.length < 8) return setErr("Alamat minimal 8 karakter (jalan, RT/RW, kelurahan).");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setErr("Format email belum valid.");
    if (f.lahir && new Date(f.lahir) > new Date()) return setErr("Tanggal lahir tidak boleh di masa depan.");

    try {
      updateProfile(
        {
          nama,
          alamat,
          patokan: f.patokan.trim(),
          email,
          gender: f.gender,
          lahir: f.lahir,
          foto: f.foto,
          ...(waValid ? { whatsapp: normPhone(f.whatsapp) } : {}),
        },
        { userKey: session.key, oldPhone: session.phone }
      );
      onDone();
    } catch {
      setErr("Gagal menyimpan. Ruang penyimpanan browser mungkin penuh — coba foto yang lebih kecil.");
    }
  };

  return (
    <>
      {err && <div className="plx-err">{err}</div>}

      <label className="plx-label">Foto profil</label>
      <div className="plx-photo">
        <div className="plx-photo-preview"><Avatar foto={f.foto} initial={initial} /></div>
        <div>
          <div className="plx-btns" style={{ marginTop: 0 }}>
            <label className="plx-btn" style={{ cursor: "pointer" }}>
              <Camera size={14} /> {f.foto ? "Ganti foto" : "Pilih foto"}
              <input type="file" accept="image/*" onChange={pickPhoto} style={{ display: "none" }} />
            </label>
            {f.foto && (
              <button type="button" className="plx-btn" onClick={() => setF({ ...f, foto: "" })}>Hapus</button>
            )}
          </div>
          <p className="plx-hint">JPG atau PNG. Foto otomatis dipotong persegi.</p>
        </div>
      </div>

      <label className="plx-label">Nama lengkap *</label>
      <input
        className="plx-in"
        autoComplete="name"
        placeholder="Nama kamu"
        maxLength={40}
        value={f.nama}
        onChange={set("nama")}
      />
      <p className="plx-hint">Nama ini muncul di nota dan di layar kasir.</p>

      <label className="plx-label">Nomor WhatsApp</label>
      <input
        className="plx-in"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="08xxxxxxxxxx"
        value={f.whatsapp}
        onChange={set("whatsapp")}
      />
      {waFilled && waValid && <p className="plx-ok">Nomor terbaca: {formatPhone(f.whatsapp)}</p>}
      {waFilled && !waValid && <p className="plx-bad">Nomor belum lengkap atau formatnya belum sesuai.</p>}
      <p className="plx-hint">Dipakai kasir untuk menghubungi kamu. Riwayat pesanan & status VIP ikut pindah jika nomor diganti.</p>

      <label className="plx-label">Alamat lengkap</label>
      <textarea
        className="plx-in"
        rows={3}
        maxLength={250}
        autoComplete="street-address"
        placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan"
        value={f.alamat}
        onChange={set("alamat")}
        style={{ resize: "vertical", minHeight: 84 }}
      />

      <label className="plx-label">Patokan alamat (opsional)</label>
      <input
        className="plx-in"
        maxLength={100}
        placeholder="Contoh: sebelah masjid, pagar hitam"
        value={f.patokan}
        onChange={set("patokan")}
      />
      <p className="plx-hint">Memudahkan kurir menemukan rumah kamu saat antar jemput.</p>

      <label className="plx-label">Email (opsional)</label>
      <input
        className="plx-in"
        type="email"
        autoComplete="email"
        placeholder="nama@email.com"
        value={f.email}
        onChange={set("email")}
      />

      <div className="plx-grid2">
        <div>
          <label className="plx-label">Jenis kelamin</label>
          <select className="plx-in" value={f.gender} onChange={set("gender")}>
            <option value="">Pilih</option>
            <option value="Laki-laki">Laki-laki</option>
            <option value="Perempuan">Perempuan</option>
          </select>
        </div>
        <div>
          <label className="plx-label">Tanggal lahir</label>
          <input
            className="plx-in"
            type="date"
            max={new Date().toISOString().slice(0, 10)}
            value={f.lahir}
            onChange={set("lahir")}
          />
        </div>
      </div>

      <div className="plx-btns">
        <button type="button" className="plx-btn primary" onClick={submit}>Simpan Profil</button>
      </div>
    </>
  );
}

/* ======================================================
   UBAH NOMOR WHATSAPP
====================================================== */

function EditPhoneForm({ session, onDone }) {
  const [value, setValue] = useState(session.phone ? normPhone(session.phone) : "");
  const [err, setErr] = useState("");

  const filled = digits(value).length > 0;
  const valid = validPhone(value);
  const unchanged = valid && normPhone(value) === normPhone(session.phone);

  const submit = () => {
    if (!valid) return setErr("Nomor tidak valid. Contoh: 0812 3456 7890 atau +62 812 3456 7890.");
    if (unchanged) return onDone(false);
    try {
      updateProfile({ whatsapp: normPhone(value) }, { userKey: session.key, oldPhone: session.phone });
      onDone(true);
    } catch {
      setErr("Gagal menyimpan nomor. Coba lagi.");
    }
  };

  return (
    <>
      {err && <div className="plx-err">{err}</div>}

      {session.phone && (
        <div className="plx-card" style={{ marginBottom: 4 }}>
          <span className="plx-small" style={{ marginTop: 0 }}>Nomor saat ini</span>
          <strong>{formatPhone(session.phone)}</strong>
        </div>
      )}

      <label className="plx-label">Nomor WhatsApp baru</label>
      <input
        className="plx-in"
        inputMode="tel"
        autoComplete="tel"
        placeholder="08xxxxxxxxxx"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setErr("");
        }}
      />

      {filled && valid && (
        <p className="plx-ok">
          Nomor terbaca: {formatPhone(value)} (+62 {normPhone(value).slice(1)})
        </p>
      )}
      {filled && !valid && <p className="plx-bad">Nomor belum lengkap atau formatnya belum sesuai.</p>}

      <p className="plx-hint">
        Nomor ini dipakai kasir untuk menghubungi kamu dan mengisi pesanan baru secara otomatis.
        Riwayat pesanan dan status member VIP ikut dipindahkan ke nomor baru.
      </p>

      <div className="plx-btns">
        {valid && (
          <a className="plx-btn" href={waLink(value)} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
            <MessageCircle size={14} /> Tes di WhatsApp
          </a>
        )}
      </div>
      <div className="plx-btns">
        <button type="button" className="plx-btn primary" onClick={submit}>Simpan Nomor</button>
      </div>
    </>
  );
}

/* ======================================================
   MEMBER VIP
====================================================== */

function VipInfo({ session, isVip, vipSet, onRefresh, onEditPhone }) {
  const [check, setCheck] = useState("");
  const [formTampil, setFormTampil] = useState(false);
  const [requests, setRequests] = useState(() => {
    try {
      const value = JSON.parse(localStorage.getItem("rl_vip_requests") || "[]");
      return Array.isArray(value) ? value : [];
    } catch { return []; }
  });
  const [form, setForm] = useState({ nama: session.name === "Pelanggan Rachma" ? "" : (session.name || ""), telepon: session.phone || "", alamat: session.alamat || "", email: session.email || "", nota: "", catatan: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  useEffect(() => {
    const phone = normPhone(session.phone || "");
    if (!phone) return;
    try {
      const profiles = JSON.parse(localStorage.getItem("rl_vip_member_profiles") || "{}");
      const saved = profiles && profiles[phone];
      if (saved) setForm((old) => ({ ...old, ...saved, telepon: saved.telepon || old.telepon }));
    } catch { /* Abaikan data profil yang rusak. */ }
  }, [session.phone]);
  const checkValid = validPhone(check);
  const checkVip = checkValid && vipSet.has(normPhone(check));
  const myPhone = normPhone(session.phone || form.telepon);
  const myRequests = requests.filter((r) =>
    (session.key && r.userKey && r.userKey === session.key) ||
    (myPhone && normPhone(r.telepon) === myPhone)
  ).sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  const pending = myRequests.some((r) => String(r.status || "").toLowerCase() === "menunggu");

  useEffect(() => {
    const sync = () => {
      try {
        const value = JSON.parse(localStorage.getItem("rl_vip_requests") || "[]");
        setRequests(Array.isArray(value) ? value : []);
      } catch { setRequests([]); }
    };
    window.addEventListener("rl-store-change", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("rl-store-change", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    setForm((old) => ({ ...old, nama: old.nama || (session.name === "Pelanggan Rachma" ? "" : session.name || ""), telepon: old.telepon || session.phone || "", alamat: old.alamat || session.alamat || "", email: old.email || session.email || "" }));
  }, [session.name, session.phone, session.alamat, session.email]);

  const submitRequest = () => {
    setError(""); setSuccess("");
    const nama = String(form.nama || "").trim().replace(/\s+/g, " ");
    const telepon = normPhone(form.telepon);
    const alamat = String(form.alamat || "").trim();
    const email = String(form.email || "").trim();
    const nota = String(form.nota || "").trim();
    const catatan = String(form.catatan || "").trim();
    if (nama.length < 2) return setError("Nama lengkap minimal 2 karakter.");
    if (!validPhone(telepon)) return setError("Nomor WhatsApp tidak valid. Contoh: 081234567890.");
    if (alamat.length < 8) return setError("Alamat lengkap minimal 8 karakter.");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Format email belum valid.");
    // Jika member sudah aktif, izinkan memperbarui data profil VIP tanpa membuat pengajuan baru.
    if (isVip || vipSet.has(telepon)) {
      try {
        let profiles = {};
        try {
          profiles = JSON.parse(localStorage.getItem("rl_vip_member_profiles") || "{}");
          if (!profiles || typeof profiles !== "object" || Array.isArray(profiles)) profiles = {};
        } catch { profiles = {}; }
        profiles[telepon] = {
          nama, telepon, alamat, email, nota, catatan,
          userKey: session.key || "",
          updatedAt: new Date().toISOString(),
        };
        localStorage.setItem("rl_vip_member_profiles", JSON.stringify(profiles));
        setForm((old) => ({ ...old, nama, telepon, alamat, email, nota, catatan }));
        setSuccess("Data Member VIP berhasil diperbarui.");
        window.dispatchEvent(new Event("rl-store-change"));
      } catch {
        setError("Data gagal disimpan. Coba lagi.");
      }
      return;
    }

    let all = [];
    try {
      const parsed = JSON.parse(localStorage.getItem("rl_vip_requests") || "[]");
      all = Array.isArray(parsed) ? parsed : [];
    } catch { all = []; }
    const alreadyPending = all.some((r) => normPhone(r.telepon) === telepon && String(r.status || "").toLowerCase() === "menunggu");
    if (alreadyPending) return setError("Pengajuan VIP untuk nomor ini masih menunggu persetujuan admin.");
    if (nota) {
      const exists = load("orders").some((o) => String(o.nota || o.id || "").toLowerCase() === nota.toLowerCase() && (!o.telepon || normPhone(o.telepon) === telepon));
      if (!exists) return setError("Nomor nota tidak ditemukan untuk nomor WhatsApp ini. Periksa kembali atau kosongkan jika belum ada nota.");
    }
    const request = {
      id: `vip-${Date.now()}`, nama, telepon, alamat, email, nota, catatan,
      userKey: session.key || "", status: "menunggu", alasan: "",
      createdAt: new Date().toISOString(),
    };
    const next = [request, ...all];
    try {
      localStorage.setItem("rl_vip_requests", JSON.stringify(next));
      window.dispatchEvent(new Event("rl-store-change"));
      setRequests(next);
      setForm((old) => ({ ...old, nama, telepon, alamat, email, nota, catatan }));
      localStorage.setItem(PHONE_KEY, telepon);
      setSuccess("Pengajuan Member VIP berhasil dikirim. Tunggu persetujuan admin.");
    } catch {
      setError("Pengajuan gagal disimpan. Coba lagi.");
    }
  };

  const statusLabel = (status) => {
    const v = String(status || "menunggu").toLowerCase();
    if (v === "disetujui" || v === "approved" || v === "aktif") return "Disetujui";
    if (v === "ditolak" || v === "rejected") return "Ditolak";
    return "Menunggu Admin";
  };
  const statusColor = (status) => {
    const v = String(status || "").toLowerCase();
    if (v === "disetujui" || v === "approved" || v === "aktif") return { background: "#dcfce7", color: "#166534" };
    if (v === "ditolak" || v === "rejected") return { background: "#fee2e2", color: "#991b1b" };
    return { background: "#fef3c7", color: "#92400e" };
  };

  return (
    <>
      <div className="plx-card" style={isVip ? { background: "#fffbeb", borderColor: "#fcd34d" } : undefined}>
        <strong style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
          <Crown size={16} color={isVip ? "#d97706" : "#94a3b8"} /> Status: {isVip ? "Member VIP Aktif" : "Member Regular"}
        </strong>
        <span className="plx-small">{session.phone ? `Nomor terdaftar: ${formatPhone(session.phone)}` : "Nomor WhatsApp belum diisi"}</span>
        {!session.phone && <div className="plx-btns"><button type="button" className="plx-btn" onClick={onEditPhone}><Phone size={14} /> Tambah Nomor WhatsApp</button></div>}
        <div className="plx-sum" style={{ marginTop: 12 }}>
          <div><span>Diskon Member VIP</span><strong>{VIP_DISCOUNT * 100}%</strong></div>
          <small className="plx-small">Diskon akan aktif otomatis setelah pengajuan disetujui admin. Pengajuan tidak langsung mengaktifkan VIP.</small>
        </div>
        <ul className="plx-ul">
          <li>Isi data dengan benar agar admin dapat memverifikasi keanggotaan.</li>
          <li>Nomor WhatsApp menjadi identitas utama Member VIP untuk akun yang berbeda.</li>
          <li>{isVip ? "Keanggotaan kamu sudah aktif dan diskon dihitung otomatis saat membuat pesanan." : pending ? "Pengajuan kamu sedang menunggu persetujuan admin." : "Kirim pengajuan di bawah untuk meminta aktivasi Member VIP."}</li>
        </ul>
        {isVip && (
          <div className="plx-btns">
            <button type="button" className="plx-btn primary" onClick={() => { setFormTampil((v) => !v); setError(""); setSuccess(""); }}>
              <Pencil size={14} /> {formTampil ? "Tutup Form Data VIP" : "Lengkapi / Ubah Data Member"}
            </button>
          </div>
        )}
      </div>

      {(!isVip || formTampil) && !pending && (
        <div className="plx-card" style={{ marginTop: 12 }}>
          <strong style={{ color: "#b91c1c", fontSize: 15 }}>{isVip ? "Data Profil Member VIP" : "Form Pengajuan Member VIP"}</strong>
          <span className="plx-small">{isVip ? "Perbarui informasi profil Member VIP kamu. Data ini disimpan untuk browser/perangkat ini." : "Lengkapi identitas pelanggan. Nomor nota dan email bersifat opsional."}</span>
          {error && <div className="plx-err">{error}</div>}
          {success && <div className="plx-ok" style={{ marginTop: 10 }}>{success}</div>}
          <label className="plx-label">Nama lengkap *</label>
          <input className="plx-in" autoComplete="name" maxLength={80} placeholder="Nama sesuai identitas" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} />
          <label className="plx-label">Nomor WhatsApp *</label>
          <input className="plx-in" type="tel" inputMode="tel" autoComplete="tel" placeholder="Contoh: 081234567890" value={form.telepon} onChange={(e) => setForm({ ...form, telepon: e.target.value })} />
          <label className="plx-label">Alamat lengkap *</label>
          <textarea className="plx-in" rows={3} maxLength={250} autoComplete="street-address" placeholder="Jalan, nomor rumah, RT/RW, kelurahan, kecamatan" value={form.alamat} onChange={(e) => setForm({ ...form, alamat: e.target.value })} style={{ resize: "vertical", minHeight: 84 }} />
          <label className="plx-label">Email (opsional)</label>
          <input className="plx-in" type="email" autoComplete="email" placeholder="nama@email.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <label className="plx-label">Nomor nota transaksi (opsional)</label>
          <input className="plx-in" placeholder="Contoh: RL-261015-001" value={form.nota} onChange={(e) => setForm({ ...form, nota: e.target.value })} />
          <label className="plx-label">Catatan tambahan (opsional)</label>
          <textarea className="plx-in" rows={2} maxLength={300} placeholder="Informasi tambahan untuk admin" value={form.catatan} onChange={(e) => setForm({ ...form, catatan: e.target.value })} style={{ resize: "vertical" }} />
          <div className="plx-btns">  
            <button type="button" className="plx-btn primary" onClick={submitRequest} disabled={pending} style={pending ? { opacity: .6, cursor: "not-allowed" } : undefined}>
              <Crown size={15} /> {isVip ? "Simpan Data Member" : pending ? "Menunggu Persetujuan Admin" : "Kirim Pengajuan VIP"}
            </button>
          </div>
        </div>
      )}

      {myRequests.length > 0 && (
        <div style={{ marginTop: 14 }}>
          <strong style={{ fontSize: 14 }}>Riwayat Pengajuan VIP</strong>
          <div className="plx-list">
            {myRequests.map((r) => (
              <div className="plx-card" key={r.id}>
                <div className="plx-row">
                  <div><strong>{r.nama || "Pengajuan VIP"}</strong><span className="plx-small">{r.createdAt ? new Date(r.createdAt).toLocaleString("id-ID") : "Tanggal tidak tersedia"}</span></div>
                  <span style={{ ...statusColor(r.status), borderRadius: 99, padding: "5px 9px", fontSize: 11, fontWeight: 800, whiteSpace: "nowrap" }}>{statusLabel(r.status)}</span>
                </div>
                <span className="plx-small">WhatsApp: {r.telepon ? formatPhone(r.telepon) : "—"}</span>
                {r.email && <span className="plx-small">Email: {r.email}</span>}
                {r.alamat && <span className="plx-small">Alamat: {r.alamat}</span>}
                {r.nota && <span className="plx-small">Nota: {r.nota}</span>}
                {r.catatan && <span className="plx-small">Catatan: {r.catatan}</span>}
                {r.alasan && <span className="plx-small" style={{ color: "#b91c1c" }}>Catatan admin: {r.alasan}</span>}
              </div>
            ))}
          </div>
        </div>
      )}

      <label className="plx-label">Cek nomor lain</label>
      <input className="plx-in" inputMode="tel" placeholder="08xxxxxxxxxx" value={check} onChange={(e) => setCheck(e.target.value)} />
      {check && !checkValid && <p className="plx-bad">Nomor belum lengkap atau formatnya belum sesuai.</p>}
      {checkValid && (checkVip ? <p className="plx-ok">Nomor {formatPhone(check)} terdaftar sebagai Member VIP.</p> : <p className="plx-bad">Nomor {formatPhone(check)} belum terdaftar sebagai Member VIP.</p>)}
      <div className="plx-btns"><button type="button" className="plx-btn" onClick={onRefresh}><RefreshCw size={14} /> Periksa ulang</button></div>
    </>
  );
}

/* ======================================================
   STATUS CUCIAN — hasil kerja kasir (progres, status, estimasi)
====================================================== */

function StatusList({ list }) {
  if (list.length === 0) return <div className="plx-empty">Belum ada cucian.</div>;

  return (
    <div className="plx-list">
      {list.map((o) => {
        const batal = o.raw.status === "batal";
        const stepIdx = STEPS.findIndex(([k]) => k === o.raw.status);

        return (
          <div className="plx-card" key={o.raw.id}>
            <div className="plx-row">
              <div>
                <strong>{o.service}</strong>
                <span className="plx-small">
                  #{o.id} • {o.quantity} {o.raw.satuan} • {o.raw.sumber === "online" ? "Order online" : "Dicatat kasir"}
                </span>
              </div>
              <span className={`status-mini ${getStatusClass(o.status)}`}>{o.status}</span>
            </div>

            {!batal && (
              <div style={{ marginTop: 12 }}>
                <div className="mobile-progress">
                  <div className="mobile-progress-fill" style={{ width: `${o.progress}%` }} />
                </div>
                <div className="plx-steps">
                  {STEPS.map(([k, label], i) => (
                    <span key={k} className={i <= stepIdx ? "on" : ""}>{label}</span>
                  ))}
                </div>
                <span className="plx-small">{o.estimated}</span>
              </div>
            )}

            <div className="plx-row" style={{ marginTop: 10, alignItems: "center" }}>
              <strong>{formatRupiah(o.total)}</strong>
              <span className="plx-small" style={{ margin: 0 }}>
                {o.raw.bayar === "lunas" ? "Lunas" : "Belum bayar"}
              </span>
            </div>

            {o.raw.status === "baru" && o.raw.sumber === "online" && (
              <div className="plx-btns">
                <button
                  type="button"
                  className="plx-btn"
                  onClick={() => window.confirm("Batalkan pesanan ini?") && cancelOrder(o.raw.id)}
                >
                  Batalkan
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ======================================================
   CEK NOTA — hanya melihat nota (tanpa progres / aksi)
====================================================== */

function NotaList({ list }) {
  const [openId, setOpenId] = useState(null);
  if (list.length === 0) return <div className="plx-empty">Belum ada nota.</div>;
  return (
    <div className="plx-list">
      {list.map((o) => {
        const r = o.raw;
        const isOpen = openId === r.id;
        return (
          <div className="plx-card" key={r.id}>
            <button
              type="button"
              className="plx-nota-head"
              onClick={() => setOpenId(isOpen ? null : r.id)}
            >
              <div>
                <strong>{r.nota}</strong>
                <span className="plx-small">{tanggal(r.createdAt)}</span>
              </div>
              <div style={{ textAlign: "right" }}>
                <strong>{formatRupiah(r.total)}</strong>
                <span className="plx-small">{r.bayar === "lunas" ? "Lunas" : "Belum bayar"}</span>
              </div>
            </button>

            {isOpen && (
              <div className="plx-nota-body">
                <div><span>Pelanggan</span><span>{r.pelanggan}</span></div>
                {r.telepon && <div><span>WhatsApp</span><span>{r.telepon}</span></div>}
                {r.alamat && <div><span>Alamat</span><span>{r.alamat}</span></div>}
                <div><span>{r.layanan} × {r.jumlah} {r.satuan}</span><span>{formatRupiah(r.subtotal)}</span></div>
                {r.diskon > 0 && <div><span>Diskon VIP</span><span>−{formatRupiah(r.diskon)}</span></div>}
                <div className="t"><span>Total</span><span>{formatRupiah(r.total)}</span></div>
                <div><span>Status bayar</span><span>{r.bayar === "lunas" ? "LUNAS" : "BELUM BAYAR"}</span></div>
                {r.catatan && <div><span>Catatan</span><span>{r.catatan}</span></div>}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ======================================================
   COMPONENT
====================================================== */

export default function PelangganDashboard() {
  const navigate = useNavigate();

  const [activeMenu, setActiveMenu] = useState("home");
  // order | orders | nota | vip | layanan | lokasi | editProfile | editPhone
  const [sheet, setSheet] = useState(null);
  const [preService, setPreService] = useState("");
  const [showNotification, setShowNotification] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [toast, setToast] = useState("");

  /* ---------- data ---------- */
  const storeOrders = useStore("orders");
  const services = useStore("services");
  const profile = useStore("profile");
  const [vipSet, refreshVip] = useVipSet();

  /* ---------- session (login + profil yang diedit) ---------- */
  const user = readUser();
  const session = {
    name: profile.nama || user.nama || user.nama_lengkap || user.name || user.username || "Pelanggan Rachma",
    role: "Pelanggan",
    phone:
      profile.whatsapp ||
      localStorage.getItem(PHONE_KEY) ||
      user.telepon || user.phone || user.no_hp || user.whatsapp || "",
    alamat: profile.alamat || "",
    foto: profile.foto || "",
    email: profile.email || user.email || "",
    patokan: profile.patokan || "",
    gender: profile.gender || "",
    lahir: profile.lahir || "",
    key: String(user.email || user.username || user.id || user.nama || "").toLowerCase(),
  };

  const phone = digits(session.phone);
  const nameKey = String(session.name || "").trim().toLowerCase();

  // Pesanan milik pelanggan: dari akun, dari nomor telepon,
  // atau (kalau kasir tidak mengisi nomor) dari kecocokan nama
  const mine = storeOrders.filter(
    (o) =>
      (session.key && o.userKey === session.key) ||
      (phone && digits(o.telepon) === phone) ||
      (!digits(o.telepon) && nameKey && String(o.pelanggan || "").trim().toLowerCase() === nameKey)
  );

  const orders = useMemo(
    () =>
      mine.map((o) => ({
        raw: o,
        id: o.nota,
        service: o.layanan,
        quantity: o.jumlah,
        total: o.total,
        status: STATUS_LABEL[o.status] || o.status,
        progress: STATUS_PROGRESS[o.status] ?? 0,
        date: tanggal(o.createdAt),
        estimated: o.status === "selesai" ? "Selesai" : o.status === "siap" ? "Siap diambil" : `Estimasi ${tanggal(o.estimasi)}`,
      })),
    [storeOrders, session.key, phone, nameKey] // eslint-disable-line
  );

  const activeOrder = orders.find((o) => !["selesai", "batal"].includes(o.raw.status)) || null;
  const totalOrders = orders.length;
  const completedOrders = orders.filter((o) => o.raw.status === "selesai").length;
  const processOrders = orders.filter((o) => !["selesai", "batal"].includes(o.raw.status)).length;
  const totalSpent = orders.filter((o) => o.raw.bayar === "lunas" && o.raw.status !== "batal").reduce((a, o) => a + o.total, 0);
  // VIP dikenali lewat nomor WhatsApp (08xxx) atau nama, termasuk nomor di pesanan lama
  const vipIds = [vipId(session.phone, session.name), nameKey, ...mine.map((o) => vipId(o.telepon, o.pelanggan))].filter(Boolean);
  const isVip = vipIds.some((id) => vipSet.has(id));

  const progress = Math.min(Number(activeOrder?.progress || 0), 100);

  /* ---------- navigasi dalam-aplikasi ---------- */
  const open = (name, menu = "") => {
    setShowProfile(false);
    setShowNotification(false);
    if (menu) setActiveMenu(menu);
    setSheet(name);
  };
  const closeSheet = () => {
    setSheet(null);
    setPreService("");
    setActiveMenu("home");
  };
  const goHome = () => {
    setSheet(null);
    setShowProfile(false);
    setShowNotification(false);
    setActiveMenu("home");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const handleServiceClick = (service) => {
    setPreService(service.id);
    open("order");
  };
  const showToast = (t) => {
    setToast(t);
    setTimeout(() => setToast(""), 2200);
  };

  const handleLogout = () => {
    ["token", "user", "rachma_session_pelanggan", "rachma_session", "rl_token"].forEach((k) => localStorage.removeItem(k));
    navigate("/", { replace: true });
  };

  const openProfile = () => {
    setActiveMenu("profile");
    setShowProfile(true);
  };
  const closeProfile = () => {
    setShowProfile(false);
    setActiveMenu("home");
  };

  // Tutup sheet edit lalu kembali ke panel profil
  const backToProfile = (message = "") => {
    setSheet(null);
    setActiveMenu("profile");
    setShowProfile(true);
    if (message) showToast(message);
  };

  const userInitial = String(session.name || "P").trim().charAt(0).toUpperCase();
  const openWhatsApp = () => window.open("https://wa.me/6285712987757", "_blank", "noopener,noreferrer");

  const sortedActiveFirst = [...orders].sort((a, b) => Number(["selesai", "batal"].includes(a.raw.status)) - Number(["selesai", "batal"].includes(b.raw.status)));

  /* ======================================================
     RENDER
  ====================================================== */

  return (
    <div className="customer-app">
      <style>{EXTRA_CSS}</style>

      {/* HEADER */}
      <header className="mobile-app-header">
        <button type="button" className="app-brand app-brand-button" onClick={goHome}>
          <div className="app-logo"><img src={logo} alt="Rachma Laundry" /></div>
          <div className="app-brand-text">
            <strong>Rachma Laundry</strong>
            <span>Laundry praktis & terpercaya</span>
          </div>
        </button>

        <button type="button" className="header-notification" onClick={() => setShowNotification(true)} aria-label="Notifikasi">
          <Bell size={20} />
          {activeOrder && <span className="notification-dot" />}
        </button>
      </header>

      <div
        className="customer-promo-banner"
        aria-label="Informasi layanan Rachma Laundry"
        style={{ width: "min(100% - 24px, 760px)", margin: "12px auto 0", overflow: "hidden", borderRadius: 16, border: "1px solid #fee2e2", boxShadow: "0 8px 22px rgba(127,29,29,.10)" }}
      >
        <img
          src={BannerLaundry}
          alt="Rachma Laundry Mart - peralatan lengkap, harga bersahabat, hasil memuaskan"
          style={{ display: "block", width: "100%", maxHeight: 210, objectFit: "cover", objectPosition: "center" }}
        />
      </div>

      <main className="mobile-app-content">
        {/* GREETING */}
        <section className="greeting-section">
          <button type="button" className="greeting-content greeting-clickable" onClick={openProfile}>
            <span className="greeting-small">Selamat datang 👋</span>
            <h1>Halo, {session.name}</h1>
            <p>Mau laundry hari ini? Semua bisa kamu kelola dari sini.</p>
          </button>
          <button type="button" className="profile-circle" onClick={openProfile} aria-label="Buka profil">
            <Avatar foto={session.foto} initial={userInitial} />
          </button>
        </section>

        {/* ORDER CTA */}
        <button type="button" className="primary-action-card" onClick={() => open("order")}>
          <div className="primary-action-glow" />
          <div className="primary-action-content">
            <div className="primary-action-icon"><ShoppingBag size={22} /></div>
            <div>
              <span>RACHMA LAUNDRY</span>
              <h2>Laundry lebih praktis</h2>
              <p>Buat pesanan baru tanpa harus datang ke outlet.</p>
            </div>
          </div>
          <span className="primary-action-button"><Plus size={17} /> Order Sekarang <ArrowRight size={16} /></span>
        </button>

        {/* ACTIVE ORDER */}
        <section className="mobile-section">
          <div className="mobile-section-header">
            <div>
              <span className="section-overline">PESANAN AKTIF</span>
              <h2>Pantau Cucian</h2>
            </div>
            <button type="button" className="section-link" onClick={() => open("orders", "orders")}>Semua <ChevronRight size={14} /></button>
          </div>

          {activeOrder ? (
            <button type="button" className="active-order active-order-button" onClick={() => open("orders", "orders")}>
              <div className="active-order-header">
                <div className="active-order-left">
                  <div className="active-order-service-icon"><Shirt size={20} /></div>
                  <div>
                    <strong>{activeOrder.service}</strong>
                    <span>#{activeOrder.id} • {activeOrder.quantity} {activeOrder.raw.satuan}</span>
                  </div>
                </div>
                <span className={`status-pill ${getStatusClass(activeOrder.status)}`}>{activeOrder.status}</span>
              </div>

              <div className="active-order-price">
                <div>
                  <span>Total pembayaran</span>
                  <strong>{formatRupiah(activeOrder.total)}</strong>
                </div>
                <div className="order-date"><Clock3 size={14} /><span>{activeOrder.estimated}</span></div>
              </div>

              <div className="order-progress-wrapper">
                <div className="progress-top">
                  <span>{getProgressLabel(progress)}</span>
                  <strong>{progress}%</strong>
                </div>
                <div className="mobile-progress"><div className="mobile-progress-fill" style={{ width: `${progress}%` }} /></div>
                <div className="progress-labels">
                  {[["Antrean", 10], ["Cuci", 40], ["Kering", 70], ["Setrika", 85], ["Selesai", 100]].map(([label, min]) => (
                    <span key={label} className={progress >= min ? "active" : ""}>{label}</span>
                  ))}
                </div>
              </div>

              <span className="track-order-button"><Package size={16} /> Lihat Detail <ChevronRight size={15} /></span>
            </button>
          ) : (
            <button type="button" className="empty-order" onClick={() => open("order")}>
              <div className="empty-order-icon"><ShoppingBag size={23} /></div>
              <div>
                <strong>Belum ada pesanan</strong>
                <span>Yuk buat pesanan laundry pertama kamu.</span>
              </div>
              <Plus size={18} />
            </button>
          )}
        </section>

        {/* QUICK MENU */}
        <section className="mobile-section">
          <div className="mobile-section-header">
            <div><span className="section-overline">MENU UTAMA</span><h2>Akses Cepat</h2></div>
          </div>

          <div className="quick-menu-grid">
            {[
              ["red", Plus, "Buat Pesanan", "Order laundry", () => open("order")],
              ["blue", Receipt, "Cek Nota", "Lihat nota", () => open("nota", "nota")],
              ["green", Shirt, "Cucian Saya", "Status cucian", () => open("orders", "orders")],
              ["gold", Crown, "Member VIP", "Benefit member", () => open("vip")],
            ].map(([color, Icon, title, sub, onClick]) => (
              <button key={title} type="button" className="quick-menu-card" onClick={onClick}>
                <div className={`quick-menu-icon ${color}`}><Icon size={20} /></div>
                <div><strong>{title}</strong><span>{sub}</span></div>
                <ChevronRight size={15} />
              </button>
            ))}
          </div>
        </section>

        {/* STATISTICS */}
        <section className="mobile-section">
          <div className="mobile-section-header">
            <div><span className="section-overline">AKTIVITAS</span><h2>Ringkasan</h2></div>
          </div>

          <div className="stats-scroll">
            {[
              ["red", ShoppingBag, "Pesanan", totalOrders, "Semua transaksi", "orders", false],
              ["orange", Clock3, "Diproses", processOrders, "Pesanan aktif", "orders", false],
              ["green", CheckCircle2, "Selesai", completedOrders, "Berhasil selesai", "orders", false],
              ["purple", WalletCards, "Transaksi", formatRupiah(totalSpent), "Total pembayaran", "nota", true],
            ].map(([color, Icon, label, value, hint, target, money]) => (
              <button key={label} type="button" className="mobile-stat-card" onClick={() => open(target, target)}>
                <div className={`mobile-stat-icon ${color}`}><Icon size={19} /></div>
                <span>{label}</span>
                <strong className={money ? "money-stat" : ""}>{value}</strong>
                <small>{hint}</small>
              </button>
            ))}
          </div>
        </section>

        {/* VIP */}
        <button type="button" className="vip-card" onClick={() => open("vip")}>
          <div className="vip-top">
            <div className="vip-icon"><Crown size={23} /></div>
            <div><span>RACHMA LAUNDRY</span><h2>Member VIP</h2></div>
          </div>
          <p>Nikmati promo, layanan khusus dan berbagai keuntungan member.</p>
          <span>Lihat Benefit <ChevronRight size={15} /></span>
        </button>

        {/* SERVICES */}
        <section className="mobile-section">
          <div className="mobile-section-header">
            <div><span className="section-overline">LAYANAN</span><h2>Pilihan Laundry</h2></div>
            <button type="button" className="section-link" onClick={() => open("layanan")}>Semua <ChevronRight size={14} /></button>
          </div>

          <div className="service-scroll">
            {services.map((s, i) => {
              const Icon = serviceIcon(s.nama, i);
              return (
                <button type="button" className="service-mobile-card" key={s.id} onClick={() => handleServiceClick(s)}>
                  <div className={`service-mobile-icon ${SERVICE_COLORS[i % SERVICE_COLORS.length]}`}><Icon size={20} /></div>
                  <div>
                    <strong>{s.nama}</strong>
                    <span>{formatRupiah(s.harga)} / {s.satuan}</span>
                  </div>
                  <ChevronRight size={15} />
                </button>
              );
            })}
          </div>
        </section>

        {/* INFORMATION */}
        <section className="info-mobile-card">
          <button type="button" className="info-mobile-header info-clickable" onClick={() => open("layanan")}>
            <div className="info-mobile-icon"><Info size={19} /></div>
            <div><span>INFORMASI</span><h2>Tentang Rachma</h2></div>
            <ChevronRight size={18} />
          </button>

          <div className="info-mobile-list">
            <button type="button" className="info-mobile-row" onClick={() => window.alert("Rachma Laundry buka setiap hari pukul 06.00 - 20.00.")}>
              <Clock3 size={17} />
              <div><strong>Jam Operasional</strong><span>Setiap hari, 06.00 - 20.00</span></div>
              <ChevronRight size={15} />
            </button>
            <button type="button" className="info-mobile-row" onClick={() => open("lokasi")}>
              <MapPin size={17} />
              <div><strong>Lokasi</strong><span>{OUTLET.alamat} • Lihat peta</span></div>
              <ChevronRight size={15} />
            </button>
            <button type="button" className="info-mobile-row" onClick={openWhatsApp}>
              <Phone size={17} />
              <div><strong>Customer Service</strong><span>Hubungi melalui WhatsApp</span></div>
              <ExternalLink size={15} />
            </button>
          </div>
        </section>

        {/* RECENT ORDERS */}
        <section className="mobile-section">
          <div className="mobile-section-header">
            <div><span className="section-overline">RIWAYAT</span><h2>Pesanan Terakhir</h2></div>
            <button type="button" className="section-link" onClick={() => open("orders", "orders")}>Semua <ChevronRight size={14} /></button>
          </div>

          <div className="recent-order-list">
            {orders.length === 0 && <div className="plx-empty">Belum ada riwayat pesanan.</div>}
            {orders.slice(0, 5).map((o) => (
              <button type="button" className="recent-order-item" key={o.raw.id} onClick={() => open("orders", "orders")}>
                <div className="recent-order-icon"><FileText size={18} /></div>
                <div className="recent-order-info">
                  <strong>{o.service}</strong>
                  <span>#{o.id} • {o.date}</span>
                </div>
                <div className="recent-order-right">
                  <span className={`status-mini ${getStatusClass(o.status)}`}>{o.status}</span>
                  <strong>{formatRupiah(o.total)}</strong>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* HELP */}
        <button type="button" className="help-card" onClick={openWhatsApp}>
          <div className="help-icon"><HelpCircle size={21} /></div>
          <div><strong>Butuh bantuan?</strong><span>Tim Rachma Laundry siap membantu.</span></div>
          <MessageCircle size={19} />
        </button>

        {/* FOOTER */}
        <button type="button" className="mobile-app-footer" onClick={goHome}>
          <div className="footer-logo"><img src={logo} alt="Rachma Laundry" /></div>
          <div>
            <strong>Rachma Laundry Mart</strong>
            <span>Laundry praktis dan terpercaya.</span>
            <small>© 2026 Rachma Laundry Mart</small>
          </div>
        </button>

        <div className="mobile-bottom-space" />
      </main>

      {/* BOTTOM NAVIGATION */}
      <nav className="mobile-bottom-navigation">
        <button type="button" className={`bottom-nav-item ${activeMenu === "home" ? "active" : ""}`} onClick={goHome}>
          <Home size={20} /><span>Beranda</span>
        </button>

        <button type="button" className={`bottom-nav-item ${activeMenu === "orders" ? "active" : ""}`} onClick={() => open("orders", "orders")}>
          <Shirt size={20} /><span>Cucian</span>
        </button>

        <button type="button" className="bottom-nav-main" onClick={() => open("order")}>
          <span><Plus size={25} /></span>
          <small>Order</small>
        </button>

        <button type="button" className={`bottom-nav-item ${activeMenu === "nota" ? "active" : ""}`} onClick={() => open("nota", "nota")}>
          <Receipt size={20} /><span>Nota</span>
        </button>

        <button type="button" className={`bottom-nav-item ${activeMenu === "profile" ? "active" : ""}`} onClick={openProfile}>
          <UserRound size={20} /><span>Profil</span>
        </button>
      </nav>

      {/* SHEETS */}
      {sheet === "order" && (
        <Sheet label="PESANAN BARU" title="Buat Pesanan" onClose={closeSheet}>
          <OrderForm
            session={session}
            services={services}
            preService={preService}
            onDone={() => {
              setSheet("orders");
              setActiveMenu("orders");
              showToast("Pesanan berhasil dikirim");
            }}
          />
        </Sheet>
      )}

      {sheet === "orders" && (
        <Sheet label="CUCIAN SAYA" title="Status Cucian" onClose={closeSheet}>
          <StatusList list={sortedActiveFirst} />
        </Sheet>
      )}

      {sheet === "nota" && (
        <Sheet label="NOTA" title="Cek Nota" onClose={closeSheet}>
          <NotaList list={orders} />
        </Sheet>
      )}

      {sheet === "editProfile" && (
        <Sheet label="PROFIL" title="Edit Profil" onClose={() => backToProfile()}>
          <EditProfileForm session={session} onDone={() => backToProfile("Profil berhasil disimpan")} />
        </Sheet>
      )}

      {sheet === "editPhone" && (
        <Sheet label="WHATSAPP" title="Nomor WhatsApp" onClose={() => backToProfile()}>
          <EditPhoneForm
            session={session}
            onDone={(changed) => backToProfile(changed ? "Nomor WhatsApp diperbarui" : "")}
          />
        </Sheet>
      )}

      {sheet === "vip" && (
        <Sheet label="MEMBER" title="Member VIP" onClose={closeSheet}>
          <VipInfo
            session={session}
            isVip={isVip}
            vipSet={vipSet}
            onRefresh={() => { refreshVip(); showToast("Status VIP diperbarui"); }}
            onEditPhone={() => open("editPhone")}
          />
        </Sheet>
      )}

      {sheet === "lokasi" && (
        <Sheet label="LOKASI" title={OUTLET.nama} onClose={closeSheet}>
          <iframe
            className="plx-map"
            title="Peta lokasi Rachma Laundry"
            src={mapEmbedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          <span className="plx-small" style={{ margin: "10px 2px 0" }}>{OUTLET.alamat}</span>
          <div className="plx-btns">
            <a className="plx-btn" href={mapRouteUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
              <Navigation size={14} /> Petunjuk arah
            </a>
            <a className="plx-btn" href={mapOpenUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
              <ExternalLink size={14} /> Buka di Google Maps
            </a>
          </div>
        </Sheet>
      )}

      {sheet === "layanan" && (
        <Sheet label="LAYANAN" title="Daftar Layanan" onClose={closeSheet}>
          <div className="plx-list">
            {services.map((s) => (
              <div className="plx-card" key={s.id}>
                <div className="plx-row">
                  <div>
                    <strong>{s.nama}</strong>
                    <span className="plx-small">Estimasi {s.estimasi} hari</span>
                  </div>
                  <strong style={{ color: "#dc2626", fontSize: 13 }}>{formatRupiah(s.harga)}/{s.satuan}</strong>
                </div>
                <div className="plx-btns">
                  <button type="button" className="plx-btn" onClick={() => handleServiceClick(s)}>Pesan layanan ini</button>
                </div>
              </div>
            ))}
          </div>
        </Sheet>
      )}

      {/* NOTIFICATION */}
      {showNotification && (
        <div className="mobile-modal-overlay" onClick={() => setShowNotification(false)}>
          <div className="mobile-bottom-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-handle" />
            <div className="modal-title">
              <div><span>NOTIFIKASI</span><h2>Informasi Pesanan</h2></div>
              <button type="button" onClick={() => setShowNotification(false)}><X size={18} /></button>
            </div>

            {activeOrder ? (
              <button type="button" className="notification-card" onClick={() => open("orders", "orders")}>
                <div className="notification-icon"><Truck size={20} /></div>
                <div>
                  <strong>Pesanan {activeOrder.id} sedang diproses</strong>
                  <span>Status saat ini: {activeOrder.status}.</span>
                </div>
                <ChevronRight size={17} />
              </button>
            ) : (
              <div className="notification-empty">
                <Bell size={30} />
                <strong>Tidak ada notifikasi</strong>
                <span>Semua informasi terbaru akan muncul di sini.</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* PROFILE */}
      {showProfile && (
        <div className="mobile-modal-overlay profile-overlay" onClick={closeProfile}>
          <div className="profile-panel" onClick={(e) => e.stopPropagation()}>
            <div className="profile-panel-inner">
              <div className="modal-handle" />
              <button type="button" className="profile-close" onClick={closeProfile} aria-label="Tutup"><X size={18} /></button>

              <div className="profile-big-avatar">
                <Avatar foto={session.foto} initial={userInitial} />
              </div>
              <h2>{session.name}</h2>
              <span>{isVip ? "Pelanggan • Member VIP" : session.role}</span>
              <small>
                {session.phone ? `WhatsApp ${formatPhone(session.phone)}` : "Nomor WhatsApp belum diisi"}
              </small>
              {session.alamat && <small>{session.alamat}</small>}
              {session.patokan && <small>Patokan: {session.patokan}</small>}
              {session.email && <small>{session.email}</small>}

              <div className="profile-menu-list">
                <button type="button" onClick={() => open("editProfile")}>
                  <Pencil size={17} /> Edit Profil <ChevronRight size={15} />
                </button>
                <button type="button" onClick={() => open("editPhone")}>
                  <Phone size={17} /> {session.phone ? "Ubah Nomor WhatsApp" : "Tambah Nomor WhatsApp"} <ChevronRight size={15} />
                </button>
                <button type="button" onClick={() => open("vip")}>
                  <Crown size={17} /> Member VIP <ChevronRight size={15} />
                </button>
                <button type="button" onClick={() => navigate("/")}>
                  <Home size={17} /> Ganti Dashboard (Admin / Kasir) <ChevronRight size={15} />
                </button>
              </div>

              <button type="button" className="logout-button" onClick={handleLogout}>
                <LogOut size={17} /> Keluar dari Akun
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div style={{ position: "fixed", bottom: 96, left: "50%", transform: "translateX(-50%)", background: "#172033", color: "#fff", padding: "10px 16px", borderRadius: 999, fontSize: 12, fontWeight: 600, zIndex: 80, whiteSpace: "nowrap" }}>
          {toast}
        </div>
      )}
    </div>
  );
}