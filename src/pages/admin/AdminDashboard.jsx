import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

import {
  BarChart3,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock3,
  CreditCard,
  Download,
  Eye,
  FileText,
  LogOut,
  Mail,
  MapPin,
  Package,
  Phone,
  Plus,
  Printer,
  Receipt,
  RefreshCw,
  Search,
  ShoppingBag,
  Truck,
  UserPlus,
  Crown,
  UserRound,
  Users,
  WalletCards,
  X,
  ChevronDown,
  FileDown,
  Camera,
  Pencil,
  Save,
  ShieldCheck,
  Trash2,
} from "lucide-react";

/* =========================================================
   LOGO & GAMBAR HEADER
   ========================================================= */

import LogoRachma from "../../assets/logo.jpg";
import BannerLaundry from "../../assets/Service.jpg";
import InfoPoster from "../../assets/mesin.jpg";

/* =========================================================
   STORAGE
   ========================================================= */

const ORDER_KEY = "rachma_orders";
const VIP_KEY = "rl_members";
const LEGACY_VIP_KEY = "rachma_vip_members";

function normalizePhone(phone) {
  return String(phone || "").replace(/\D/g, "");
}

function getVipMembers() {
  try {
    // Format yang sama dengan dashboard pelanggan: { nomorHP: "vip" }
    const raw = localStorage.getItem(VIP_KEY);
    if (raw !== null) {
      const current = JSON.parse(raw);
      if (current && typeof current === "object") return current;
    }

    // Migrasi sekali dari versi admin lama bila masih ada.
    const legacy = JSON.parse(localStorage.getItem(LEGACY_VIP_KEY) || "{}");
    const migrated = {};
    Object.entries(legacy && typeof legacy === "object" ? legacy : {}).forEach(([key, value]) => {
      if (value === "vip" || value?.active === true) migrated[normalizePhone(key)] = "vip";
    });
    if (Object.keys(migrated).length) {
      localStorage.setItem(VIP_KEY, JSON.stringify(migrated));
      localStorage.removeItem(LEGACY_VIP_KEY);
    }
    return migrated;
  } catch {
    return {};
  }
}

function isVipCustomer(phone, members = getVipMembers()) {
  const key = normalizePhone(phone);
  const value = key ? members[key] : null;
  // Terima format lama juga agar data lama tetap terbaca.
  return Boolean(key && (value === "vip" || value?.active === true));
}

function saveVipMembers(members) {
  localStorage.setItem(VIP_KEY, JSON.stringify(members));
  // Event lokal untuk komponen di tab yang sama, dan storage untuk tab lain.
  window.dispatchEvent(new Event("rachma-vip-updated"));
  window.dispatchEvent(new Event("rl-store-change"));
  window.dispatchEvent(new Event("storage"));
}

function getOrders() {
  try {
    const raw = localStorage.getItem(ORDER_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveOrders(orders) {
  localStorage.setItem(ORDER_KEY, JSON.stringify(orders));
  window.dispatchEvent(new Event("rachma-orders-changed"));
  window.dispatchEvent(new Event("rachma-orders-updated"));
}

/* =========================================================
   CONSTANT
   ========================================================= */

const REPORT_START_YEAR = 2021;
// Dinamis: otomatis ikut tahun berjalan (minimal 2026)
const REPORT_END_YEAR = Math.max(2026, new Date().getFullYear());
const REPORT_RANGE_LABEL = `${REPORT_START_YEAR}–${REPORT_END_YEAR}`;

const REPORT_YEARS = Array.from(
  { length: REPORT_END_YEAR - REPORT_START_YEAR + 1 },
  (_, index) => String(REPORT_START_YEAR + index)
);

const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

const REPORT_TYPES = ["Harian", "Bulanan", "Tahunan"];

const SERVICE_PRICES = {
  "Cuci Kering + Setrika": 7000,
  "Cuci Express (6 Jam)": 15000,
  "Bed Cover / Selimut": 25000,
  "Kasur Palembang": 30000,
  "Karpet": 20000,
  "Cuci Sepatu": 30000,
  "Cuci Tas": 25000,
  "Cuci Jaket": 20000,
};

const EMPTY_CUSTOMER = {
  name: "",
  phone: "",
  email: "",
  address: "",
};

const EMPTY_TRANSACTION = {
  customerName: "",
  phone: "",
  email: "",
  address: "",
  service: "Cuci Kering + Setrika",
  quantity: 1,
  unit: "Kg",
  price: 7000,
  paymentMethod: "Cash",
  paymentStatus: "Belum Bayar",
  status: "Menunggu Persetujuan",
  kasirStatus: "Belum Diproses",
  note: "",
};

/* Opsi untuk form Edit Pesanan */
const STATUS_OPTIONS = [
  "Menunggu Persetujuan", "Disetujui", "Diproses", "Pencucian",
  "Pengeringan", "Setrika", "Siap Diambil", "Selesai", "Dibatalkan",
];
const KASIR_OPTIONS = ["Belum Diproses", "Menunggu Diproses", "Diproses", "Selesai"];
const PAYMENT_METHODS = ["Cash", "Tunai", "Transfer", "Transfer Bank", "QRIS", "GoPay", "OVO", "DANA"];

/* =========================================================
   HELPERS
   ========================================================= */

const pad = (number) => String(number).padStart(2, "0");

function toDateTimeLocal(value) {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "";
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/* Pastikan nilai saat ini tetap muncul di dropdown walau tidak ada di daftar */
function withCurrent(options, current) {
  return current && !options.includes(current) ? [...options, current] : options;
}

function formatRupiah(value) {
  return `Rp ${Number(value || 0).toLocaleString("id-ID")}`;
}

function formatDate(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);

  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function generateInvoice() {
  const now = new Date();
  const date = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
  const random = Math.floor(1000 + Math.random() * 9000);
  return `RL-${date}-${random}`;
}

function generateTransactionId() {
  return `TRX-${Date.now()}`;
}

function dayKeyOf(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function monthKeyOf(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}

function orderDate(order) {
  const raw = order.createdAt || order.date || order.tanggal || order.created_at;
  if (!raw) return null;
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date;
}

function isRealTransaction(order) {
  return (
    order.status !== "Pelanggan Baru" &&
    Boolean(order.service) &&
    order.service !== "-"
  );
}

function isCancelled(order) {
  return String(order.status || "").toLowerCase().includes("batal");
}

function isPaid(order) {
  return String(order.paymentStatus || "").toLowerCase() === "lunas";
}

function isApprovedOrder(order) {
  return (
    order.approved === true ||
    order.status === "Disetujui" ||
    order.approvalStatus === "Approved"
  );
}

function periodKey(date, type) {
  if (type === "Harian") return dayKeyOf(date);
  if (type === "Bulanan") return monthKeyOf(date);
  return String(date.getFullYear());
}

function periodTitle(type, key) {
  if (!key) return "-";

  if (type === "Tahunan") return `Tahun ${key}`;

  if (type === "Bulanan") {
    const [year, month] = key.split("-").map(Number);
    return `${MONTHS[month - 1]} ${year}`;
  }

  const [year, month, day] = key.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("id-ID", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function previousPeriodKey(type, key) {
  if (!key) return "";

  if (type === "Tahunan") return String(Number(key) - 1);

  if (type === "Bulanan") {
    const [year, month] = key.split("-").map(Number);
    return monthKeyOf(new Date(year, month - 2, 1));
  }

  const [year, month, day] = key.split("-").map(Number);
  return dayKeyOf(new Date(year, month - 1, day - 1));
}

function summarize(list) {
  const active = list.filter((order) => !isCancelled(order));

  const gross = active.reduce((sum, order) => sum + Number(order.total || 0), 0);

  const paid = active
    .filter(isPaid)
    .reduce((sum, order) => sum + Number(order.total || 0), 0);

  const unpaid = Math.max(0, gross - paid);

  return {
    count: active.length,
    gross,
    paid,
    unpaid,
    done: active.filter(
      (order) => String(order.status || "").toLowerCase() === "selesai"
    ).length,
    cancelled: list.filter(isCancelled).length,
    avg: active.length ? Math.round(gross / active.length) : 0,
  };
}

function groupBy(list, callback) {
  const result = {};

  list.forEach((item) => {
    const key = callback(item);
    if (!result[key]) result[key] = [];
    result[key].push(item);
  });

  return result;
}

function csvCell(value) {
  if (typeof value === "number") return String(value);

  let text = String(value ?? "");

  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }

  return `"${text.replace(/"/g, '""')}"`;
}

function escapeHtml(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (char) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;",
      })[char]
  );
}

/* Ubah gambar (logo) menjadi data URL agar bisa dimasukkan ke PDF */
function loadImageAsDataUrl(src) {
  return new Promise((resolve) => {
    const img = new Image();

    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        canvas.getContext("2d").drawImage(img, 0, 0);
        resolve(canvas.toDataURL("image/jpeg", 0.9));
      } catch {
        resolve(null);
      }
    };

    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/* =========================================================
   ADMIN PROFILE STORAGE
   ========================================================= */

const ADMIN_PROFILE_KEY = "rl_admin_profile";
const GENDER_OPTIONS = ["Laki-laki", "Perempuan"];

const EMPTY_ADMIN_PROFILE = {
  nama: "Admin Rachma",
  email: "",
  whatsapp: "",
  jabatan: "Administrator",
  foto: "",
  jenisKelamin: "",
  tanggalLahir: "",
  alamat: "",
  kota: "",
  kodePos: "",
  bio: "",
};

function getAdminProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem(ADMIN_PROFILE_KEY) || "{}");
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    return {
      nama: saved.nama || user.nama || user.nama_lengkap || user.name || user.username || "Admin Rachma",
      email: saved.email || user.email || "",
      whatsapp: saved.whatsapp || user.whatsapp || user.telepon || user.phone || user.no_hp || "",
      jabatan: saved.jabatan || user.jabatan || user.role || "Administrator",
      foto: saved.foto || "",
      jenisKelamin: saved.jenisKelamin || user.jenis_kelamin || user.gender || "",
      tanggalLahir: saved.tanggalLahir || user.tanggal_lahir || "",
      alamat: saved.alamat || user.alamat || user.address || "",
      kota: saved.kota || user.kota || user.city || "",
      kodePos: saved.kodePos || user.kode_pos || "",
      bio: saved.bio || "",
    };
  } catch {
    return { ...EMPTY_ADMIN_PROFILE };
  }
    
}

/* =========================================================
   ADMIN DASHBOARD
   ========================================================= */

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState(getOrders);
  const [vipMembers, setVipMembers] = useState(getVipMembers);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const [customerForm, setCustomerForm] = useState(EMPTY_CUSTOMER);
  const [transactionForm, setTransactionForm] = useState(EMPTY_TRANSACTION);
  const [adminProfile, setAdminProfile] = useState(getAdminProfile);
  const [showAdminProfile, setShowAdminProfile] = useState(false);
  const [adminProfileForm, setAdminProfileForm] = useState(getAdminProfile);
  const [profilePhotoError, setProfilePhotoError] = useState("");
  const [editingOrder, setEditingOrder] = useState(null);
  const [editForm, setEditForm] = useState(null);
  const [showPoster, setShowPoster] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const openAdminProfile = () => {
    const current = getAdminProfile();
    setAdminProfile(current);
    setAdminProfileForm(current);
    setProfilePhotoError("");
    setShowAdminProfile(true);
  };

  const saveAdminProfile = (event) => {
    event.preventDefault();
    if (!adminProfileForm.nama.trim()) {
      alert("Nama admin wajib diisi.");
      return;
    }

    const next = {
      ...adminProfileForm,
      nama: adminProfileForm.nama.trim(),
      email: adminProfileForm.email.trim(),
      whatsapp: adminProfileForm.whatsapp.trim(),
      jabatan: adminProfileForm.jabatan.trim() || "Administrator",
      jenisKelamin: adminProfileForm.jenisKelamin || "",
      tanggalLahir: adminProfileForm.tanggalLahir || "",
      alamat: (adminProfileForm.alamat || "").trim(),
      kota: (adminProfileForm.kota || "").trim(),
      kodePos: (adminProfileForm.kodePos || "").trim(),
      bio: (adminProfileForm.bio || "").trim(),
    };

    try {
      localStorage.setItem(ADMIN_PROFILE_KEY, JSON.stringify(next));
      setAdminProfile(next);
      setShowAdminProfile(false);
      window.dispatchEvent(new Event("rl-admin-profile-updated"));
      alert("Profil admin berhasil disimpan.");
    } catch {
      alert("Profil gagal disimpan. Ukuran foto mungkin terlalu besar.");
    }
  };

  const handleAdminPhoto = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setProfilePhotoError("Pilih file gambar seperti JPG, PNG, atau WEBP.");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setProfilePhotoError("Ukuran foto maksimal 2 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setAdminProfileForm((previous) => ({
        ...previous,
        foto: String(reader.result || ""),
      }));
      setProfilePhotoError("");
    };
    reader.onerror = () => setProfilePhotoError("Foto tidak dapat dibaca. Coba file lain.");
    reader.readAsDataURL(file);
  };

  /* ---------- REFRESH DATA ---------- */

  useEffect(() => {
    const refresh = () => { setOrders(getOrders()); setVipMembers(getVipMembers()); };

    window.addEventListener("rachma-vip-updated", refresh);
    window.addEventListener("rachma-orders-changed", refresh);
    window.addEventListener("rachma-orders-updated", refresh);
    window.addEventListener("storage", refresh);

    return () => {
      window.removeEventListener("rachma-vip-updated", refresh);
      window.removeEventListener("rachma-orders-changed", refresh);
      window.removeEventListener("rachma-orders-updated", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  /* ---------- APPROVAL ---------- */

  const approveOrder = (orderId) => {
    const updated = getOrders().map((order) =>
      String(order.id) === String(orderId)
        ? {
            ...order,
            status: "Disetujui",
            approved: true,
            approvalStatus: "Approved",
            approvedBy: "Admin Rachma",
            approvedAt: new Date().toISOString(),
            kasirStatus: "Menunggu Diproses",
            updatedAt: new Date().toISOString(),
            statusHistory: [
              ...(Array.isArray(order.statusHistory) ? order.statusHistory : []),
              { status: "Approved", note: "Pesanan disetujui admin", at: new Date().toISOString(), by: "Admin Rachma" },
            ],
          }
        : order
    );

    saveOrders(updated);
    setOrders(updated);
  };

  const cancelApproval = (orderId) => {
    const updated = getOrders().map((order) =>
      String(order.id) === String(orderId)
        ? {
            ...order,
            status: "Menunggu Persetujuan",
            approved: false,
            approvalStatus: "Belum Approved",
            approvedBy: "",
            approvedAt: "",
            kasirStatus: "Belum Disetujui",
            updatedAt: new Date().toISOString(),
            statusHistory: [
              ...(Array.isArray(order.statusHistory) ? order.statusHistory : []),
              { status: "Belum Approved", note: "Approval dibatalkan admin", at: new Date().toISOString(), by: "Admin Rachma" },
            ],
          }
        : order
    );

    saveOrders(updated);
    setOrders(updated);
  };

  /* ---------- MEMBER VIP ---------- */
  const toggleVip = (customer) => {
    const phone = normalizePhone(customer.customerPhone || customer.phone);
    if (!phone) {
      alert("Nomor HP/WhatsApp pelanggan belum tersedia. Isi nomor pelanggan terlebih dahulu.");
      return;
    }

    const current = getVipMembers();
    const currentlyActive = isVipCustomer(phone, current);
    const next = { ...current };
    if (currentlyActive) {
      delete next[phone];
    } else {
      // Dashboard pelanggan membaca rl_members[nomorHP] === "vip".
      next[phone] = "vip";
    }
    saveVipMembers(next);
    setVipMembers(next);
    alert(!currentlyActive
      ? "Member VIP berhasil diaktifkan. Pelanggan mendapatkan diskon 10%."
      : "Status Member VIP berhasil dinonaktifkan.");
  };

  /* ---------- EDIT PESANAN ---------- */

  const openEditOrder = (order) => {
    setEditingOrder(order);
    setEditForm({
      customerName: order.customerName || "",
      customerPhone: order.customerPhone || "",
      customerEmail: order.customerEmail || "",
      customerAddress: order.customerAddress || order.address || "",
      service: order.service === "-" ? "" : order.service || "",
      quantity: order.quantity ?? order.weight ?? 0,
      unit: order.unit || "Kg",
      price: order.price ?? 0,
      total: order.total ?? 0,
      paymentMethod: order.paymentMethod || "Cash",
      paymentStatus: order.paymentStatus || "Belum Bayar",
      status: order.status || "Menunggu Persetujuan",
      kasirStatus: order.kasirStatus || "Belum Diproses",
      note: order.note || order.customerNote || "",
      date: toDateTimeLocal(order.createdAt || order.date),
    });
  };

  const closeEditOrder = () => {
    setEditingOrder(null);
    setEditForm(null);
  };

  const changeEditField = (field, value) => {
    setEditForm((previous) => {
      const next = { ...previous, [field]: value };
      // total otomatis dihitung ulang saat jumlah / harga diubah
      if (field === "quantity" || field === "price") {
        const qty = Number(next.quantity || 0);
        const price = Number(next.price || 0);
        if (qty > 0 && price > 0) next.total = qty * price;
      }
      return next;
    });
  };

  const saveEditOrder = (event) => {
    event.preventDefault();

    if (!editForm.customerName.trim()) {
      alert("Nama pelanggan wajib diisi.");
      return;
    }

    const nowIso = new Date().toISOString();

    const updated = getOrders().map((order) => {
      if (String(order.id) !== String(editingOrder.id)) return order;

      const quantity = Number(editForm.quantity || 0);
      const statusChanged = order.status !== editForm.status;

      let approved = isApprovedOrder(order);
      let approvalStatus = order.approvalStatus;
      let approvedBy = order.approvedBy || "";
      let approvedAt = order.approvedAt || "";

      if (editForm.status === "Disetujui" && !approved) {
        approved = true;
        approvalStatus = "Approved";
        approvedBy = "Admin Rachma";
        approvedAt = nowIso;
      } else if (editForm.status === "Menunggu Persetujuan" && approved) {
        approved = false;
        approvalStatus = "Belum Approved";
        approvedBy = "";
        approvedAt = "";
      }

      return {
        ...order,
        customerName: editForm.customerName.trim(),
        customerPhone: editForm.customerPhone.trim(),
        customerEmail: editForm.customerEmail.trim(),
        customerAddress: editForm.customerAddress.trim(),
        service: editForm.service.trim() || "-",
        quantity,
        ...(order.weight !== undefined ? { weight: quantity } : {}),
        unit: editForm.unit,
        price: Number(editForm.price || 0),
        total: Number(editForm.total || 0),
        paymentMethod: editForm.paymentMethod,
        paymentStatus: editForm.paymentStatus,
        status: editForm.status,
        kasirStatus: editForm.kasirStatus,
        note: editForm.note,
        createdAt: editForm.date ? new Date(editForm.date).toISOString() : order.createdAt,
        approved,
        approvalStatus,
        approvedBy,
        approvedAt,
        updatedAt: nowIso,
        statusHistory: [
          ...(Array.isArray(order.statusHistory) ? order.statusHistory : []),
          {
            status: editForm.status,
            note: statusChanged
              ? `Status diubah dari "${order.status || "-"}" ke "${editForm.status}" oleh admin`
              : "Data pesanan diedit admin",
            at: nowIso,
            by: "Admin Rachma",
          },
        ],
      };
    });

    saveOrders(updated);
    setOrders(updated);
    closeEditOrder();
    alert("Pesanan berhasil diperbarui.");
  };

  /* ---------- HAPUS PESANAN ---------- */

  // Cocokkan berdasarkan ID; kalau ID kosong, pakai invoice + tanggal
  // supaya baris lain yang ID-nya kosong tidak ikut terhapus.
  const sameOrder = (a, b) =>
    a.id
      ? String(a.id) === String(b.id)
      : a.invoice === b.invoice && a.createdAt === b.createdAt;

  const deleteOrder = () => {
    if (!deleteTarget) return;

    const updated = getOrders().filter((order) => !sameOrder(order, deleteTarget));

    saveOrders(updated);
    setOrders(updated);
    setDeleteTarget(null);
    setSelectedCustomer(null);
    setSelectedTransaction(null);
  };

  /* ---------- ADD CUSTOMER ---------- */

  const addCustomer = (event) => {
    event.preventDefault();

    if (!customerForm.name.trim()) {
      alert("Nama pelanggan wajib diisi.");
      return;
    }

    const customer = {
      id: generateTransactionId(),
      invoice: generateInvoice(),
      customerName: customerForm.name,
      customerPhone: customerForm.phone,
      customerEmail: customerForm.email,
      customerAddress: customerForm.address,
      service: "-",
      quantity: 0,
      unit: "Kg",
      price: 0,
      total: 0,
      paymentMethod: "-",
      paymentStatus: "Belum Bayar",
      status: "Pelanggan Baru",
      kasirStatus: "Belum Ada Transaksi",
      approvalStatus: "Belum Ada Order",
      approved: false,
      note: "Pelanggan ditambahkan oleh Admin.",
      createdAt: new Date().toISOString(),
    };

    const updated = [customer, ...getOrders()];

    saveOrders(updated);
    setOrders(updated);
    setCustomerForm(EMPTY_CUSTOMER);
    setShowAddCustomer(false);
  };

  /* ---------- ADD TRANSACTION ---------- */

  const addTransaction = (event) => {
    event.preventDefault();

    if (!transactionForm.customerName.trim()) {
      alert("Nama pelanggan wajib diisi.");
      return;
    }

    const quantity = Number(transactionForm.quantity || 0);
    const price = Number(transactionForm.price || 0);

    const transaction = {
      id: generateTransactionId(),
      invoice: generateInvoice(),
      customerName: transactionForm.customerName,
      customerPhone: transactionForm.phone,
      customerEmail: transactionForm.email,
      customerAddress: transactionForm.address,
      service: transactionForm.service,
      quantity,
      unit: transactionForm.unit,
      price,
      total: quantity * price,
      paymentMethod: transactionForm.paymentMethod,
      paymentStatus: transactionForm.paymentStatus,
      status: transactionForm.status,
      kasirStatus: transactionForm.kasirStatus,
      approvalStatus: "Belum Approved",
      approved: false,
      note: transactionForm.note,
      createdAt: new Date().toISOString(),
    };

    const updated = [transaction, ...getOrders()];

    saveOrders(updated);
    setOrders(updated);
    setTransactionForm(EMPTY_TRANSACTION);
    setShowAddTransaction(false);
  };

  /* ---------- FILTER ---------- */

  const filteredOrders = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return orders.filter((order) => {
      const searchable = [
        order.id,
        order.invoice,
        order.customerName,
        order.customerPhone,
        order.customerEmail,
        order.service,
        order.paymentMethod,
        order.status,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = !keyword || searchable.includes(keyword);

      const matchesStatus =
        filterStatus === "Semua" ||
        order.status === filterStatus ||
        order.paymentStatus === filterStatus ||
        order.kasirStatus === filterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, filterStatus]);

  /* ---------- STATISTICS ---------- */

  const customers = [
    ...new Set(
      orders
        .map((order) => order.customerPhone || order.customerEmail || order.customerName)
        .filter(Boolean)
    ),
  ];

  const realTransactions = orders.filter(isRealTransaction);

  const revenue = realTransactions
    .filter((order) => !isCancelled(order))
    .reduce((sum, order) => sum + Number(order.total || 0), 0);

  const active = realTransactions.filter(
    (order) => !["Selesai", "Dibatalkan"].includes(order.status)
  );

  const done = realTransactions.filter((order) => order.status === "Selesai");

  const pendingApproval = realTransactions.filter(
    (order) => !isApprovedOrder(order)
  );

  const unpaid = realTransactions.filter(
    (order) => order.paymentStatus === "Belum Bayar"
  );

  const paid = realTransactions.filter(
    (order) => order.paymentStatus === "Lunas"
  );

  const scrollToReport = () => {
    document.getElementById("laporan")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  /* ---------- helper aksi modal ---------- */

  const toggleApproval = (order, close) => {
    if (isApprovedOrder(order)) {
      cancelApproval(order.id);
    } else {
      approveOrder(order.id);
    }
    close(null);
  };

  /* ---------- RENDER ---------- */

  return (
    <div className="admin-page">
      {/* HEADER — background: peralatan-laundry.jpeg */}

      <header
        className="admin-header"
        style={{
          backgroundImage: `linear-gradient(135deg, rgba(127,29,29,.72) 0%, rgba(185,28,28,.5) 55%, rgba(220,38,38,.28) 100%), url(${BannerLaundry})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="header-inner">
          <div className="header-brand">
            <div className="header-logo-wrap">
              <img src={LogoRachma} alt="Logo Rachma Laundry" className="header-logo" />
            </div>

            <div className="header-text">
              <div className="header-kicker">
                <span className="header-status-dot" />
                RACHMA LAUNDRY
              </div>
              <h1>Dashboard Admin</h1>
              <p>Kelola transaksi, pelanggan, pembayaran, approval dan laporan dengan mudah.</p>
              <div className="header-welcome">
                <span>✦</span> Cepat • Bersih • Terpercaya
              </div>
            </div>
          </div>

          <button
            type="button"
            className="header-poster"
            onClick={() => setShowPoster(true)}
            title="Klik untuk memperbesar informasi penting"
          >
            <img src={InfoPoster} alt="Informasi Penting Rachma Laundry Mart" />
          </button>

          <div className="header-actions">
            <button
              type="button"
              onClick={() => setShowAddCustomer(true)}
              className="button button-light"
            >
              <UserPlus size={17} />
              Tambah Pelanggan
            </button>

            <button
              type="button"
              onClick={() => setShowAddTransaction(true)}
              className="button button-orange"
            >
              <Plus size={17} />
              Tambah Transaksi
            </button>

            <button
              type="button"
              onClick={openAdminProfile}
              className="button button-profile"
              title="Lihat dan edit profil admin"
            >
              {adminProfile.foto ? (
                <img className="admin-header-avatar" src={adminProfile.foto} alt="Foto admin" />
              ) : (
                <UserRound size={17} />
              )}
              {adminProfile.nama || "Profil Admin"}
            </button>

            <button
              type="button"
              onClick={() => navigate("/logout")}
              className="button button-red"
            >
              <LogOut size={17} />
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* CONTENT */}

      <main className="admin-content">
        {/* STATISTICS */}

        <section className="stats-grid">
          <Stat icon={<Package />} title="Total Transaksi" value={realTransactions.length} />
          <Stat icon={<Clock3 />} title="Order Aktif" value={active.length} />
          <Stat icon={<CheckCircle2 />} title="Selesai" value={done.length} />
          <Stat icon={<Users />} title="Pelanggan" value={customers.length} />
          <Stat icon={<BarChart3 />} title="Pendapatan" value={formatRupiah(revenue)} />
          <Stat icon={<Clock3 />} title="Menunggu Approval" value={pendingApproval.length} />
          <Stat icon={<WalletCards />} title="Belum Bayar" value={unpaid.length} />
          <Stat icon={<CreditCard />} title="Lunas" value={paid.length} />
        </section>

        {/* MENU */}

        <section className="menu-grid">
          <MenuCard
            icon={<ShoppingBag />}
            title="Dashboard Kasir"
            description="Lihat transaksi yang sudah disetujui Admin."
            onClick={() => navigate("/kasir/dashboard")}
          />

          <MenuCard
            icon={<Users />}
            title="Dashboard Pelanggan"
            description="Preview dashboard pelanggan."
            onClick={() => navigate("/masyarakat/dashboard")}
          />

          <MenuCard
            icon={<FileText />}
            title="Rekap Laporan"
            description={`Laporan lengkap ${REPORT_RANGE_LABEL}: harian, bulanan dan tahunan.`}
            onClick={scrollToReport}
          />
        </section>

        {/* MEMBER VIP - DITAMPILKAN LANGSUNG DI DASHBOARD ADMIN */}
        <section
          id="member-vip"
          style={{
            margin: "14px 0 20px",
            padding: "20px",
            background: "#fff",
            border: "1px solid #fecaca",
            borderRadius: "18px",
            boxShadow: "0 8px 24px rgba(15,23,42,.04)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#e11d48", fontWeight: 800, fontSize: 12, letterSpacing: ".08em" }}>
                <Crown size={17} /> PROGRAM MEMBER VIP
              </div>
              <h2 style={{ margin: "6px 0", color: "#111827", fontSize: 20 }}>Kelola Member VIP Pelanggan</h2>
              <p style={{ margin: 0, color: "#64748b", fontSize: 13 }}>
                Aktifkan atau nonaktifkan VIP. Pelanggan aktif mendapat diskon 10% saat memesan.
              </p>
            </div>
            <span style={{ padding: "8px 12px", borderRadius: 999, background: "#fff1f2", color: "#be123c", fontWeight: 700, fontSize: 12 }}>
              {Object.entries(vipMembers).filter(([key, member]) => isVipCustomer(key, { [key]: member })).length} VIP Aktif
            </span>
          </div>

          {(() => {
            const customerMap = new Map();
            orders.forEach((order) => {
              const phone = normalizePhone(order.customerPhone || order.phone);
              const name = order.customerName || order.name || "Pelanggan";
              if (!phone) return;
              const previous = customerMap.get(phone);
              if (!previous || (!previous.customerName && name)) {
                customerMap.set(phone, { ...order, customerPhone: phone, customerName: name });
              }
            });
            const vipCustomers = Array.from(customerMap.values());

            return vipCustomers.length ? (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 12 }}>
                {vipCustomers.map((customer) => {
                  const phone = normalizePhone(customer.customerPhone || customer.phone);
                  const activeVip = isVipCustomer(phone, vipMembers);
                  return (
                    <div key={phone} style={{ border: "1px solid #e2e8f0", borderRadius: 14, padding: 14, display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
                      <div style={{ width: 42, height: 42, flexShrink: 0, display: "grid", placeItems: "center", borderRadius: 12, background: activeVip ? "#fef3c7" : "#fff1f2", color: activeVip ? "#a16207" : "#e11d48" }}>
                        <Crown size={20} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <strong style={{ display: "block", color: "#0f172a", fontSize: 14, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{customer.customerName}</strong>
                        <span style={{ display: "block", color: "#64748b", fontSize: 12, marginTop: 3 }}>{customer.customerPhone}</span>
                        <span style={{ display: "inline-block", marginTop: 7, padding: "4px 8px", borderRadius: 999, background: activeVip ? "#dcfce7" : "#f1f5f9", color: activeVip ? "#166534" : "#64748b", fontSize: 10, fontWeight: 800 }}>
                          {activeVip ? "VIP AKTIF · DISKON 10%" : "REGULAR"}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleVip(customer)}
                        style={{ flexShrink: 0, border: 0, borderRadius: 10, padding: "10px 12px", cursor: "pointer", background: activeVip ? "#fee2e2" : "#e11d48", color: activeVip ? "#b91c1c" : "#fff", fontSize: 12, fontWeight: 800 }}
                      >
                        {activeVip ? "Nonaktifkan" : "Aktifkan VIP"}
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ padding: "22px 14px", textAlign: "center", background: "#f8fafc", borderRadius: 12, color: "#64748b", fontSize: 13 }}>
                Belum ada pelanggan dengan nomor HP/WhatsApp. Klik <strong>Tambah Pelanggan</strong>, isi nama dan nomor HP, lalu pelanggan akan muncul di sini.
              </div>
            );
          })()}
        </section>

        {/* REPORT */}

        <ReportSection orders={orders} />
        <OrderHistorySection orders={orders} />

        {/* TRANSACTION TABLE */}

        <section className="table-card">
          <div className="table-toolbar">
            <div className="search-box">
              <Search size={18} color="#94a3b8" />

              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari nama, nota, transaksi, HP, email, layanan..."
              />
            </div>

            <div className="select-wrapper">
              <select
                value={filterStatus}
                onChange={(event) => setFilterStatus(event.target.value)}
              >
                <option value="Semua">Semua Status</option>
                <option value="Menunggu Persetujuan">Menunggu Persetujuan</option>
                <option value="Disetujui">Disetujui</option>
                <option value="Diproses">Diproses</option>
                <option value="Selesai">Selesai</option>
                <option value="Dibatalkan">Dibatalkan</option>
                <option value="Belum Bayar">Belum Bayar</option>
                <option value="DP">DP</option>
                <option value="Lunas">Lunas</option>
              </select>

              <ChevronDown size={15} />
            </div>

            <button
              type="button"
              onClick={() => setOrders(getOrders())}
              className="refresh-button"
              title="Refresh"
            >
              <RefreshCw size={17} />
            </button>
          </div>

          <div className="table-scroll">
            <table className="main-table">
              <thead>
                <tr>
                  <Th>Pelanggan</Th>
                  <Th>Member VIP</Th>
                  <Th>Nota / Invoice</Th>
                  <Th>ID Transaksi</Th>
                  <Th>Tanggal</Th>
                  <Th>Layanan</Th>
                  <Th>Berat / Jumlah</Th>
                  <Th>Harga</Th>
                  <Th>Total</Th>
                  <Th>Pembayaran</Th>
                  <Th>Status Order</Th>
                  <Th>Status Kasir</Th>
                  <Th>Approval</Th>
                  <Th>Aksi</Th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order, rowIndex) => {
                  const approved = isApprovedOrder(order);

                  return (
                    <tr key={order.id || `${order.invoice || "row"}-${rowIndex}`}>
                      <Td>
                        <button
                          type="button"
                          className="customer-button"
                          onClick={() => setSelectedCustomer(order)}
                        >
                          <UserRound size={15} />
                          <span>{order.customerName || "Pelanggan"}</span>
                        </button>

                        <div className="small-info">
                          <Phone size={11} />
                          {order.customerPhone || "-"}
                        </div>
                      </Td>

                      <Td>
                        {isVipCustomer(order.customerPhone, vipMembers) ? (
                          <span className="vip-active-badge"><Crown size={12} /> VIP AKTIF</span>
                        ) : (
                          <span className="vip-inactive-badge">Regular</span>
                        )}
                        <button
                          type="button"
                          className={isVipCustomer(order.customerPhone, vipMembers) ? "vip-toggle-button deactivate" : "vip-toggle-button"}
                          onClick={() => toggleVip(order)}
                          disabled={!normalizePhone(order.customerPhone)}
                          title={!order.customerPhone ? "Nomor WhatsApp belum tersedia" : ""}
                        >
                          <Crown size={12} />
                          {isVipCustomer(order.customerPhone, vipMembers) ? "Nonaktifkan" : "Aktifkan VIP"}
                        </button>
                      </Td>

                      <Td>
                        <strong>{order.invoice || "-"}</strong>
                      </Td>

                      <Td>
                        <span className="muted-id">{order.id || "-"}</span>
                      </Td>

                      <Td>{formatDate(order.createdAt || order.date)}</Td>

                      <Td>
                        <strong>{order.service || "-"}</strong>
                      </Td>

                      <Td>
                        {order.quantity || order.weight || 0} {order.unit || "Kg"}
                      </Td>

                      <Td>{formatRupiah(order.price)}</Td>

                      <Td>
                        <strong className="total-red">{formatRupiah(order.total)}</strong>
                      </Td>

                      <Td>
                        <PaymentBadge method={order.paymentMethod} />

                        <div className="payment-status">
                          <PaymentStatusBadge status={order.paymentStatus} />
                        </div>
                      </Td>

                      <Td>
                        <StatusBadge status={order.status} />
                      </Td>

                      <Td>
                        <StatusBadge status={order.kasirStatus || "Belum Diproses"} />
                      </Td>

                      <Td>
                        {approved ? (
                          <div>
                            <span className="approved-badge">
                              <Check size={12} />
                              APPROVED
                            </span>

                            <div className="approved-by">
                              {order.approvedBy || "Admin"}
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="approve-button"
                            onClick={() => approveOrder(order.id)}
                          >
                            <Check size={13} />
                            Approve
                          </button>
                        )}
                      </Td>

                      <Td>
                        <div className="action-buttons">
                          <button
                            type="button"
                            className="icon-button blue"
                            title="Detail transaksi"
                            onClick={() => setSelectedTransaction(order)}
                          >
                            <Eye size={15} />
                          </button>

                          <button
                            type="button"
                            className="icon-button gray"
                            title="Detail pelanggan"
                            onClick={() => setSelectedCustomer(order)}
                          >
                            <UserRound size={15} />
                          </button>

                          <button
                            type="button"
                            className="icon-button orange"
                            title="Edit pesanan"
                            onClick={() => openEditOrder(order)}
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            className="icon-button green"
                            title="Cetak nota / PDF"
                            onClick={() => printReceipt(order)}
                          >
                            <Printer size={15} />
                          </button>

                          {approved && (
                            <button
                              type="button"
                              className="icon-button red"
                              title="Batalkan approval"
                              onClick={() => cancelApproval(order.id)}
                            >
                              <X size={15} />
                            </button>
                          )}

                          <button
                            type="button"
                            className="icon-button delete"
                            title="Hapus pesanan"
                            onClick={() => setDeleteTarget(order)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </Td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filteredOrders.length === 0 && (
            <div className="empty-state">
              <Package size={42} />
              <strong>Belum ada data transaksi</strong>
              <span>Data transaksi akan muncul di sini.</span>
            </div>
          )}
        </section>
      </main>

      {/* CUSTOMER MODAL */}

      {selectedCustomer && (
        <Modal
          title="Detail Pelanggan"
          subtitle="Informasi pelanggan dan transaksi"
          onClose={() => setSelectedCustomer(null)}
        >
          <InfoList
            rows={[
              [<UserRound />, "Nama Pelanggan", selectedCustomer.customerName],
              [<Phone />, "Nomor HP / WhatsApp", selectedCustomer.customerPhone],
              [<Mail />, "Email", selectedCustomer.customerEmail],
              [
                <MapPin />,
                "Alamat",
                selectedCustomer.customerAddress || selectedCustomer.address,
              ],
              [<Receipt />, "Nomor Nota", selectedCustomer.invoice],
              [<ClipboardList />, "ID Transaksi", selectedCustomer.id],
              [
                <CalendarDays />,
                "Tanggal Transaksi",
                formatDateTime(selectedCustomer.createdAt),
              ],
              [<ShoppingBag />, "Layanan", selectedCustomer.service],
              [
                <Package />,
                "Berat / Jumlah",
                `${selectedCustomer.quantity || selectedCustomer.weight || 0} ${selectedCustomer.unit || "Kg"}`,
              ],
              [<CreditCard />, "Total", formatRupiah(selectedCustomer.total)],
              [<WalletCards />, "Metode Pembayaran", selectedCustomer.paymentMethod],
              [
                <CheckCircle2 />,
                "Status Pembayaran",
                selectedCustomer.paymentStatus || "Belum Bayar",
              ],
              [<Package />, "Status Order", selectedCustomer.status],
              [
                <Truck />,
                "Status Kasir",
                selectedCustomer.kasirStatus || "Belum Diproses",
              ],
              [
                <Check />,
                "Approval Admin",
                isApprovedOrder(selectedCustomer) ? "Approved" : "Belum Approved",
              ],
              [
                <FileText />,
                "Catatan",
                selectedCustomer.note || selectedCustomer.customerNote,
              ],
            ]}
          />

          <div className="vip-modal-panel">
            <div>
              <strong>Keanggotaan Member VIP</strong>
              <p>
                {isVipCustomer(selectedCustomer.customerPhone, vipMembers)
                  ? "Aktif — pelanggan mendapat diskon 10%."
                  : "Belum aktif — aktifkan agar pelanggan mendapat diskon 10%."}
              </p>
            </div>
            <button
              type="button"
              className={isVipCustomer(selectedCustomer.customerPhone, vipMembers) ? "vip-toggle-button deactivate" : "vip-toggle-button"}
              onClick={() => {
                toggleVip(selectedCustomer);
                setSelectedCustomer({ ...selectedCustomer });
              }}
            >
              <Crown size={15} />
              {isVipCustomer(selectedCustomer.customerPhone, vipMembers) ? "Nonaktifkan VIP" : "Aktifkan Member VIP"}
            </button>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="modal-secondary"
              onClick={() => {
                openEditOrder(selectedCustomer);
                setSelectedCustomer(null);
              }}
            >
              <Pencil size={16} />
              Edit Pesanan
            </button>

            <button
              type="button"
              className="modal-secondary"
              onClick={() => printReceipt(selectedCustomer)}
            >
              <Printer size={16} />
              Cetak Nota / PDF
            </button>

            <button
              type="button"
              className={
                isApprovedOrder(selectedCustomer) ? "modal-danger" : "modal-success"
              }
              onClick={() => toggleApproval(selectedCustomer, setSelectedCustomer)}
            >
              {isApprovedOrder(selectedCustomer) ? (
                <>
                  <X size={16} />
                  Batalkan Approval
                </>
              ) : (
                <>
                  <Check size={16} />
                  Approve
                </>
              )}
            </button>

            <button
              type="button"
              className="modal-delete"
              onClick={() => setDeleteTarget(selectedCustomer)}
            >
              <Trash2 size={16} />
              Hapus
            </button>
          </div>
        </Modal>
      )}

      {/* TRANSACTION MODAL */}

      {selectedTransaction && (
        <Modal
          title="Detail Transaksi"
          subtitle="Informasi lengkap transaksi laundry"
          onClose={() => setSelectedTransaction(null)}
          maxWidth={650}
        >
          <div className="receipt-preview">
            <div className="receipt-preview-header">
              <img src={LogoRachma} alt="Rachma Laundry" />

              <div>
                <strong>RACHMA LAUNDRY</strong>
                <span>Cepat • Rapi • Terpercaya</span>
              </div>
            </div>

            <div className="receipt-number">
              {selectedTransaction.invoice || "-"}
            </div>
          </div>

          <InfoList
            rows={[
              [<Receipt />, "Nomor Nota / Invoice", selectedTransaction.invoice],
              [<ClipboardList />, "ID Transaksi", selectedTransaction.id],
              [
                <CalendarDays />,
                "Tanggal",
                formatDateTime(selectedTransaction.createdAt),
              ],
              [<UserRound />, "Nama Pelanggan", selectedTransaction.customerName],
              [<Phone />, "Nomor HP", selectedTransaction.customerPhone],
              [<Mail />, "Email", selectedTransaction.customerEmail],
              [
                <MapPin />,
                "Alamat",
                selectedTransaction.customerAddress || selectedTransaction.address,
              ],
              [<ShoppingBag />, "Layanan", selectedTransaction.service],
              [
                <Package />,
                "Berat / Jumlah",
                `${selectedTransaction.quantity || selectedTransaction.weight || 0} ${selectedTransaction.unit || "Kg"}`,
              ],
              [<CreditCard />, "Harga", formatRupiah(selectedTransaction.price)],
              [<BarChart3 />, "Total", formatRupiah(selectedTransaction.total)],
              [
                <WalletCards />,
                "Metode Pembayaran",
                selectedTransaction.paymentMethod,
              ],
              [
                <CheckCircle2 />,
                "Status Pembayaran",
                selectedTransaction.paymentStatus || "Belum Bayar",
              ],
              [<Package />, "Status Order", selectedTransaction.status],
              [
                <Truck />,
                "Status Kasir",
                selectedTransaction.kasirStatus || "Belum Diproses",
              ],
              [
                <Check />,
                "Approval Admin",
                isApprovedOrder(selectedTransaction) ? "Approved" : "Belum Approved",
              ],
              [
                <FileText />,
                "Catatan Pelanggan",
                selectedTransaction.note || selectedTransaction.customerNote,
              ],
            ]}
          />

          <div className="modal-actions">
            <button
              type="button"
              className="modal-secondary"
              onClick={() => {
                openEditOrder(selectedTransaction);
                setSelectedTransaction(null);
              }}
            >
              <Pencil size={16} />
              Edit Pesanan
            </button>

            <button
              type="button"
              className="modal-secondary"
              onClick={() => printReceipt(selectedTransaction)}
            >
              <Printer size={16} />
              Cetak Nota / PDF
            </button>

            <button
              type="button"
              className={
                isApprovedOrder(selectedTransaction) ? "modal-danger" : "modal-success"
              }
              onClick={() =>
                toggleApproval(selectedTransaction, setSelectedTransaction)
              }
            >
              {isApprovedOrder(selectedTransaction) ? (
                <>
                  <X size={16} />
                  Batalkan Approval
                </>
              ) : (
                <>
                  <Check size={16} />
                  Approve Transaksi
                </>
              )}
            </button>

            <button
              type="button"
              className="modal-delete"
              onClick={() => setDeleteTarget(selectedTransaction)}
            >
              <Trash2 size={16} />
              Hapus
            </button>
          </div>
        </Modal>
      )}

      {/* ADD CUSTOMER */}

      {showAddCustomer && (
        <Modal
          title="Tambah Pelanggan"
          subtitle="Tambahkan data pelanggan baru"
          onClose={() => setShowAddCustomer(false)}
        >
          <form onSubmit={addCustomer}>
            <FormInput
              label="Nama Pelanggan"
              value={customerForm.name}
              onChange={(value) => setCustomerForm({ ...customerForm, name: value })}
              icon={<UserRound size={17} />}
              required
            />

            <FormInput
              label="Nomor HP / WhatsApp"
              value={customerForm.phone}
              onChange={(value) => setCustomerForm({ ...customerForm, phone: value })}
              icon={<Phone size={17} />}
            />

            <FormInput
              label="Email"
              type="email"
              value={customerForm.email}
              onChange={(value) => setCustomerForm({ ...customerForm, email: value })}
              icon={<Mail size={17} />}
            />

            <FormInput
              label="Alamat"
              value={customerForm.address}
              onChange={(value) => setCustomerForm({ ...customerForm, address: value })}
              icon={<MapPin size={17} />}
            />

            <ModalButtons
              submitText="Simpan Pelanggan"
              onCancel={() => setShowAddCustomer(false)}
            />
          </form>
        </Modal>
      )}

      {/* ADD TRANSACTION */}

      {showAddTransaction && (
        <Modal
          title="Tambah Transaksi"
          subtitle="Buat transaksi baru"
          onClose={() => setShowAddTransaction(false)}
          maxWidth={720}
        >
          <form onSubmit={addTransaction}>
            <div className="form-grid">
              <FormInput
                label="Nama Pelanggan"
                value={transactionForm.customerName}
                onChange={(value) =>
                  setTransactionForm({ ...transactionForm, customerName: value })
                }
                icon={<UserRound size={17} />}
                required
              />

              <FormInput
                label="Nomor HP / WhatsApp"
                value={transactionForm.phone}
                onChange={(value) =>
                  setTransactionForm({ ...transactionForm, phone: value })
                }
                icon={<Phone size={17} />}
              />

              <FormInput
                label="Email"
                type="email"
                value={transactionForm.email}
                onChange={(value) =>
                  setTransactionForm({ ...transactionForm, email: value })
                }
                icon={<Mail size={17} />}
              />

              <FormInput
                label="Alamat"
                value={transactionForm.address}
                onChange={(value) =>
                  setTransactionForm({ ...transactionForm, address: value })
                }
                icon={<MapPin size={17} />}
              />

              <FormSelect
                label="Layanan"
                value={transactionForm.service}
                onChange={(value) =>
                  setTransactionForm({
                    ...transactionForm,
                    service: value,
                    price: SERVICE_PRICES[value] || transactionForm.price,
                    unit:
                      value === "Bed Cover / Selimut" || value === "Kasur Palembang"
                        ? "Pcs"
                        : "Kg",
                  })
                }
                options={Object.keys(SERVICE_PRICES)}
              />

              <FormInput
                label="Berat / Jumlah"
                type="number"
                value={transactionForm.quantity}
                onChange={(value) =>
                  setTransactionForm({ ...transactionForm, quantity: value })
                }
              />

              <FormInput
                label="Harga"
                type="number"
                value={transactionForm.price}
                onChange={(value) =>
                  setTransactionForm({ ...transactionForm, price: value })
                }
              />

              <FormSelect
                label="Metode Pembayaran"
                value={transactionForm.paymentMethod}
                onChange={(value) =>
                  setTransactionForm({ ...transactionForm, paymentMethod: value })
                }
                options={["Cash", "Transfer", "QRIS", "GoPay", "OVO", "DANA"]}
              />

              <FormSelect
                label="Status Pembayaran"
                value={transactionForm.paymentStatus}
                onChange={(value) =>
                  setTransactionForm({ ...transactionForm, paymentStatus: value })
                }
                options={["Belum Bayar", "DP", "Lunas"]}
              />

              <FormSelect
                label="Status Order"
                value={transactionForm.status}
                onChange={(value) =>
                  setTransactionForm({ ...transactionForm, status: value })
                }
                options={[
                  "Menunggu Persetujuan",
                  "Disetujui",
                  "Diproses",
                  "Selesai",
                  "Dibatalkan",
                ]}
              />

              <FormSelect
                label="Status Kasir"
                value={transactionForm.kasirStatus}
                onChange={(value) =>
                  setTransactionForm({ ...transactionForm, kasirStatus: value })
                }
                options={["Belum Diproses", "Menunggu Diproses", "Diproses", "Selesai"]}
              />
            </div>

            <div className="textarea-field">
              <label>Catatan Pelanggan</label>

              <textarea
                value={transactionForm.note}
                onChange={(event) =>
                  setTransactionForm({ ...transactionForm, note: event.target.value })
                }
                placeholder="Catatan tambahan..."
                rows={4}
              />
            </div>

            <div className="transaction-total">
              <span>Total Transaksi</span>

              <strong>
                {formatRupiah(
                  Number(transactionForm.quantity || 0) *
                    Number(transactionForm.price || 0)
                )}
              </strong>
            </div>

            <ModalButtons
              submitText="Simpan Transaksi"
              onCancel={() => setShowAddTransaction(false)}
            />
          </form>
        </Modal>
      )}

      {/* EDIT PESANAN */}
      {editingOrder && editForm && (
        <Modal
          title="Edit Pesanan"
          subtitle={`Invoice ${editingOrder.invoice || editingOrder.id}`}
          onClose={closeEditOrder}
          maxWidth={720}
        >
          <datalist id="service-options">
            {[...new Set([...Object.keys(SERVICE_PRICES), ...orders.map((o) => o.service).filter((s) => s && s !== "-")])].map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>

          <form onSubmit={saveEditOrder}>
            <div className="form-grid">
              <FormInput label="Nama Pelanggan" value={editForm.customerName} onChange={(v) => changeEditField("customerName", v)} icon={<UserRound size={17} />} required />
              <FormInput label="Nomor HP / WhatsApp" value={editForm.customerPhone} onChange={(v) => changeEditField("customerPhone", v)} icon={<Phone size={17} />} />
              <FormInput label="Email" type="email" value={editForm.customerEmail} onChange={(v) => changeEditField("customerEmail", v)} icon={<Mail size={17} />} />
              <FormInput label="Alamat" value={editForm.customerAddress} onChange={(v) => changeEditField("customerAddress", v)} icon={<MapPin size={17} />} />

              <FormInput label="Layanan" value={editForm.service} onChange={(v) => changeEditField("service", v)} icon={<ShoppingBag size={17} />} list="service-options" />
              <FormInput label="Tanggal & Jam" type="datetime-local" value={editForm.date} onChange={(v) => changeEditField("date", v)} icon={<CalendarDays size={17} />} />

              <FormInput label="Berat / Jumlah" type="number" value={editForm.quantity} onChange={(v) => changeEditField("quantity", v)} />
              <FormSelect label="Satuan" value={editForm.unit} onChange={(v) => changeEditField("unit", v)} options={withCurrent(["Kg", "Pcs"], editForm.unit)} />

              <FormInput label="Harga" type="number" value={editForm.price} onChange={(v) => changeEditField("price", v)} />
              <FormInput label="Total (Rp)" type="number" value={editForm.total} onChange={(v) => changeEditField("total", v)} />

              <FormSelect label="Metode Pembayaran" value={editForm.paymentMethod} onChange={(v) => changeEditField("paymentMethod", v)} options={withCurrent(PAYMENT_METHODS, editForm.paymentMethod)} />
              <FormSelect label="Status Pembayaran" value={editForm.paymentStatus} onChange={(v) => changeEditField("paymentStatus", v)} options={withCurrent(["Belum Bayar", "DP", "Lunas"], editForm.paymentStatus)} />

              <FormSelect label="Status Order" value={editForm.status} onChange={(v) => changeEditField("status", v)} options={withCurrent(STATUS_OPTIONS, editForm.status)} />
              <FormSelect label="Status Kasir" value={editForm.kasirStatus} onChange={(v) => changeEditField("kasirStatus", v)} options={withCurrent(KASIR_OPTIONS, editForm.kasirStatus)} />
            </div>

            <div className="textarea-field">
              <label>Catatan</label>
              <textarea
                value={editForm.note}
                onChange={(event) => changeEditField("note", event.target.value)}
                placeholder="Catatan tambahan..."
                rows={3}
              />
            </div>

            <div className="transaction-total">
              <span>Total Pesanan</span>
              <strong>{formatRupiah(editForm.total)}</strong>
            </div>

            <ModalButtons submitText="Simpan Perubahan" onCancel={closeEditOrder} />
          </form>
        </Modal>
      )}

      {/* HAPUS PESANAN */}
      {deleteTarget && (
        <Modal
          title="Hapus Pesanan?"
          subtitle={`Invoice ${deleteTarget.invoice || deleteTarget.id || "-"}`}
          onClose={() => setDeleteTarget(null)}
          maxWidth={440}
        >
          <div className="delete-confirm">
            <Trash2 size={30} />
            <p>
              Data{" "}
              <strong>
                {deleteTarget.service && deleteTarget.service !== "-"
                  ? deleteTarget.service
                  : "pesanan"}
              </strong>{" "}
              atas nama <strong>{deleteTarget.customerName || "Pelanggan"}</strong>{" "}
              senilai <strong>{formatRupiah(deleteTarget.total)}</strong> akan dihapus
              permanen dan tidak bisa dikembalikan.
            </p>
          </div>

          <div className="modal-actions">
            <button
              type="button"
              className="modal-secondary"
              onClick={() => setDeleteTarget(null)}
            >
              Batal
            </button>
            <button type="button" className="modal-delete" onClick={deleteOrder}>
              <Trash2 size={15} />
              Ya, Hapus
            </button>
          </div>
        </Modal>
      )}

      {/* ADMIN PROFILE MODAL */}
      {showAdminProfile && (
        <div
          className="admin-profile-overlay"
          onClick={() => setShowAdminProfile(false)}
        >
          <section
            className="admin-profile-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Edit profil admin"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="admin-profile-close"
              onClick={() => setShowAdminProfile(false)}
              aria-label="Tutup profil"
            >
              <X size={19} />
            </button>

            <div className="admin-profile-heading">
              <div className="admin-profile-avatar">
                {adminProfileForm.foto ? (
                  <img src={adminProfileForm.foto} alt="Foto profil admin" />
                ) : (
                  <span>{(adminProfileForm.nama || "A").trim().charAt(0).toUpperCase()}</span>
                )}
              </div>
              <div className="admin-profile-title">
                <span className="admin-profile-kicker"><ShieldCheck size={14} /> PROFIL ADMIN</span>
                <h2>{adminProfile.nama || "Admin Rachma"}</h2>
                <p>{adminProfile.jabatan || "Administrator"} · Rachma Laundry</p>
              </div>
            </div>

            <form className="admin-profile-form" onSubmit={saveAdminProfile}>
              <label className="admin-photo-upload">
                <Camera size={17} />
                <span>{adminProfileForm.foto ? "Ganti Foto Profil" : "Unggah Foto Profil"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAdminPhoto}
                />
              </label>
              <small className="admin-profile-hint">Format JPG, PNG, atau WEBP. Maksimal 2 MB.</small>
              {profilePhotoError && <p className="admin-profile-error">{profilePhotoError}</p>}

              <label className="admin-profile-label">
                Nama Admin *
                <span className="admin-profile-input-wrap">
                  <UserRound size={17} />
                  <input
                    type="text"
                    required
                    value={adminProfileForm.nama}
                    onChange={(event) => setAdminProfileForm({ ...adminProfileForm, nama: event.target.value })}
                    placeholder="Masukkan nama admin"
                  />
                </span>
              </label>

              <label className="admin-profile-label">
                Email
                <span className="admin-profile-input-wrap">
                  <Mail size={17} />
                  <input
                    type="email"
                    value={adminProfileForm.email}
                    onChange={(event) => setAdminProfileForm({ ...adminProfileForm, email: event.target.value })}
                    placeholder="admin@rachmalaundry.com"
                  />
                </span>
              </label>

              <label className="admin-profile-label">
                Nomor WhatsApp
                <span className="admin-profile-input-wrap">
                  <Phone size={17} />
                  <input
                    type="tel"
                    value={adminProfileForm.whatsapp}
                    onChange={(event) => setAdminProfileForm({ ...adminProfileForm, whatsapp: event.target.value })}
                    placeholder="08xxxxxxxxxx"
                  />
                </span>
              </label>

              <label className="admin-profile-label">
                Jabatan
                <span className="admin-profile-input-wrap">
                  <ShieldCheck size={17} />
                  <input
                    type="text"
                    value={adminProfileForm.jabatan}
                    onChange={(event) => setAdminProfileForm({ ...adminProfileForm, jabatan: event.target.value })}
                    placeholder="Administrator"
                  />
                </span>
              </label>

              <label className="admin-profile-label">
                Jenis Kelamin
                <span className="admin-profile-input-wrap">
                  <UserRound size={17} />
                  <select
                    value={adminProfileForm.jenisKelamin || ""}
                    onChange={(event) => setAdminProfileForm({ ...adminProfileForm, jenisKelamin: event.target.value })}
                  >
                    <option value="">Pilih jenis kelamin</option>
                    {GENDER_OPTIONS.map((gender) => (
                      <option key={gender} value={gender}>{gender}</option>
                    ))}
                  </select>
                </span>
              </label>

              <label className="admin-profile-label">
                Tanggal Lahir
                <span className="admin-profile-input-wrap">
                  <CalendarDays size={17} />
                  <input
                    type="date"
                    value={adminProfileForm.tanggalLahir || ""}
                    onChange={(event) => setAdminProfileForm({ ...adminProfileForm, tanggalLahir: event.target.value })}
                  />
                </span>
              </label>

              <label className="admin-profile-label">
                Alamat Lengkap
                <span className="admin-profile-input-wrap">
                  <MapPin size={17} />
                  <textarea
                    rows={3}
                    value={adminProfileForm.alamat || ""}
                    onChange={(event) => setAdminProfileForm({ ...adminProfileForm, alamat: event.target.value })}
                    placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan..."
                  />
                </span>
              </label>

              <label className="admin-profile-label">
                Kota / Kabupaten
                <span className="admin-profile-input-wrap">
                  <MapPin size={17} />
                  <input
                    type="text"
                    value={adminProfileForm.kota || ""}
                    onChange={(event) => setAdminProfileForm({ ...adminProfileForm, kota: event.target.value })}
                    placeholder="Contoh: Depok"
                  />
                </span>
              </label>

              <label className="admin-profile-label">
                Kode Pos
                <span className="admin-profile-input-wrap">
                  <MapPin size={17} />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={10}
                    value={adminProfileForm.kodePos || ""}
                    onChange={(event) => setAdminProfileForm({ ...adminProfileForm, kodePos: event.target.value })}
                    placeholder="Kode pos"
                  />
                </span>
              </label>

              <label className="admin-profile-label">
                Tentang Saya
                <span className="admin-profile-input-wrap">
                  <FileText size={17} />
                  <textarea
                    rows={3}
                    maxLength={500}
                    value={adminProfileForm.bio || ""}
                    onChange={(event) => setAdminProfileForm({ ...adminProfileForm, bio: event.target.value })}
                    placeholder="Deskripsi singkat tentang admin (opsional)"
                  />
                </span>
              </label>

              <div className="admin-profile-actions">
                <button
                  type="button"
                  className="admin-profile-cancel"
                  onClick={() => setShowAdminProfile(false)}
                >
                  Batal
                </button>
                <button type="submit" className="admin-profile-save">
                  <Save size={16} /> Simpan Profil
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* POSTER INFORMASI PENTING (diperbesar) */}
      {showPoster && (
        <div className="poster-overlay" onClick={() => setShowPoster(false)}>
          <div className="poster-lightbox" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              className="poster-close"
              onClick={() => setShowPoster(false)}
              aria-label="Tutup poster"
            >
              <X size={18} />
            </button>
            <img src={InfoPoster} alt="Informasi Penting Rachma Laundry Mart" />
          </div>
        </div>
      )}

      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; }
        button, input, select, textarea { font-family: inherit; }

        .admin-page {
          min-height: 100vh;
          background: #f8fafc;
          color: #111827;
          font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }

        /* HEADER */
        .admin-header {
          background: linear-gradient(135deg, #7f1d1d, #b91c1c 45%, #dc2626);
          color: white;
          padding: 25px 24px;
          box-shadow: 0 8px 30px rgba(127,29,29,.18);
        }
        .header-inner { max-width: 1450px; margin: auto; display: flex; align-items: center; justify-content: space-between; gap: 25px; flex-wrap: wrap; }
        .header-brand { display: flex; align-items: center; gap: 14px; }
        .header-logo { width: 58px; height: 58px; object-fit: cover; border-radius: 15px; background: white; border: 3px solid rgba(255,255,255,.8); box-shadow: 0 8px 20px rgba(0,0,0,.18); }
        .header-kicker { font-size: 10px; font-weight: 900; letter-spacing: 1.8px; opacity: .75; }
        .header-brand h1 { margin: 4px 0 5px; font-size: 28px; line-height: 1.1; letter-spacing: -.7px; }
        .header-brand p { margin: 0; font-size: 12px; color: rgba(255,255,255,.75); }
        .header-actions { display: flex; gap: 8px; flex-wrap: wrap; }
        .button { border: 0; border-radius: 11px; padding: 10px 13px; display: inline-flex; align-items: center; justify-content: center; gap: 7px; cursor: pointer; font-size: 11px; font-weight: 800; transition: transform .2s ease, filter .2s ease; }
        .button:hover { transform: translateY(-2px); filter: brightness(.97); }
        .button-light { background: white; color: #b91c1c; }
        .button-orange { background: #f59e0b; color: white; }
        .button-red { background: #991b1b; color: white; }

        /* CONTENT */
        .admin-content { max-width: 1450px; margin: auto; padding: 25px; }
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 13px; }
        .stat-card { background: white; border: 1px solid #e5e7eb; border-radius: 17px; padding: 17px; transition: transform .2s ease, box-shadow .2s ease; }
        .stat-card:hover { transform: translateY(-3px); box-shadow: 0 12px 30px rgba(15,23,42,.07); }
        .stat-icon { width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; border-radius: 11px; background: #fff1f2; color: #dc2626; margin-bottom: 11px; }
        .stat-title { color: #64748b; font-size: 11px; font-weight: 600; }
        .stat-value { margin-top: 4px; font-size: 19px; font-weight: 850; color: #111827; }

        /* MENU */
        .menu-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 13px; margin-top: 18px; }
        .menu-card { width: 100%; border: 1px solid #e5e7eb; border-radius: 17px; background: white; padding: 17px; text-align: left; cursor: pointer; transition: transform .2s ease, box-shadow .2s ease, border-color .2s ease; }
        .menu-card:hover { transform: translateY(-3px); border-color: #fecaca; box-shadow: 0 15px 30px rgba(15,23,42,.07); }
        .menu-icon { width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; border-radius: 11px; background: #fff1f2; color: #dc2626; margin-bottom: 11px; }
        .menu-title { font-size: 13px; font-weight: 850; }
        .menu-description { margin: 5px 0 0; color: #64748b; font-size: 11px; line-height: 1.55; }

        /* TABLE */
        .table-card { margin-top: 18px; background: white; border: 1px solid #e5e7eb; border-radius: 18px; overflow: hidden; }
        .table-toolbar { display: flex; align-items: center; gap: 9px; padding: 15px; border-bottom: 1px solid #e5e7eb; flex-wrap: wrap; }
        .search-box { flex: 1; min-width: 260px; height: 40px; display: flex; align-items: center; gap: 8px; padding: 0 11px; border: 1px solid #e2e8f0; border-radius: 10px; background: white; }
        .search-box input { width: 100%; border: 0; outline: 0; font-size: 11px; color: #1e293b; }
        .select-wrapper { position: relative; }
        .select-wrapper select { appearance: none; height: 40px; min-width: 170px; border: 1px solid #e2e8f0; border-radius: 10px; background: white; padding: 0 35px 0 11px; outline: none; font-size: 11px; color: #334155; }
        .select-wrapper svg { position: absolute; right: 10px; top: 50%; transform: translateY(-50%); pointer-events: none; color: #94a3b8; }
        .refresh-button { width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; border: 0; border-radius: 10px; background: #fff1f2; color: #dc2626; cursor: pointer; }
        .table-scroll { overflow-x: auto; }
        .main-table { width: 100%; min-width: 1900px; border-collapse: collapse; }
        .main-table th { padding: 12px; text-align: left; color: #64748b; font-size: 10px; font-weight: 850; white-space: nowrap; background: #f8fafc; }
        .main-table td { padding: 12px; font-size: 11px; vertical-align: middle; white-space: nowrap; border-top: 1px solid #f1f5f9; }
        .customer-button { border: 0; background: transparent; padding: 0; display: flex; align-items: center; gap: 6px; color: #111827; font-size: 11px; font-weight: 850; cursor: pointer; }
        .customer-button svg { color: #dc2626; }
        .small-info { display: flex; align-items: center; gap: 4px; margin-top: 5px; color: #94a3b8; font-size: 9px; }
        .muted-id { color: #94a3b8; font-size: 10px; }
        .total-red { color: #dc2626; }
        .payment-status { margin-top: 5px; }
        .approved-badge { display: inline-flex; align-items: center; gap: 4px; padding: 5px 8px; border-radius: 999px; background: #dcfce7; color: #15803d; font-size: 9px; font-weight: 850; }
        .approved-by { margin-top: 4px; color: #94a3b8; font-size: 9px; }
        .vip-active-badge { display: inline-flex; align-items: center; gap: 4px; padding: 5px 8px; border-radius: 999px; background: #fef3c7; color: #92400e; font-size: 9px; font-weight: 900; }
        .vip-inactive-badge { display: inline-flex; padding: 5px 8px; border-radius: 999px; background: #f1f5f9; color: #64748b; font-size: 9px; font-weight: 800; }
        .vip-toggle-button { margin-top: 7px; display: inline-flex; align-items: center; justify-content: center; gap: 5px; border: 0; border-radius: 8px; padding: 7px 9px; background: #b91c1c; color: white; font-size: 9px; font-weight: 850; cursor: pointer; white-space: nowrap; }
        .vip-toggle-button:hover { filter: brightness(.95); }
        .vip-toggle-button:disabled { opacity: .45; cursor: not-allowed; }
        .vip-toggle-button.deactivate { background: #475569; }
        .vip-modal-panel { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-top: 16px; padding: 14px; border: 1px solid #fde68a; border-radius: 13px; background: #fffbeb; }
        .vip-modal-panel strong { color: #92400e; font-size: 12px; }
        .vip-modal-panel p { margin: 4px 0 0; color: #78716c; font-size: 10px; line-height: 1.5; }
        .approve-button { display: inline-flex; align-items: center; gap: 5px; border: 0; border-radius: 8px; background: #16a34a; color: white; padding: 7px 9px; font-size: 9px; font-weight: 800; cursor: pointer; }
        .action-buttons { display: flex; gap: 5px; flex-wrap: wrap; }
        .icon-button { width: 31px; height: 31px; display: flex; align-items: center; justify-content: center; border: 0; border-radius: 8px; cursor: pointer; }
        .icon-button.blue { background: #eff6ff; color: #2563eb; }
        .icon-button.gray { background: #f1f5f9; color: #475569; }
        .icon-button.green { background: #ecfdf5; color: #059669; }
        .icon-button.red { background: #fee2e2; color: #dc2626; }
        .icon-button.orange { background: #fff7ed; color: #ea580c; }
        .empty-state { padding: 55px 20px; display: flex; flex-direction: column; align-items: center; gap: 7px; color: #94a3b8; }
        .empty-state strong { color: #475569; font-size: 13px; }
        .empty-state span { font-size: 11px; }

        /* REPORT */
        .report-section { margin-top: 18px; padding: 20px; background: white; border: 1px solid #e5e7eb; border-radius: 19px; scroll-margin-top: 15px; }
        .report-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 15px; flex-wrap: wrap; }
        .report-kicker { color: #dc2626; font-size: 10px; font-weight: 900; letter-spacing: 1.2px; }
        .report-title { margin: 3px 0; font-size: 20px; font-weight: 850; }
        .report-subtitle { margin: 0; color: #64748b; font-size: 11px; }
        .report-actions { display: flex; gap: 7px; flex-wrap: wrap; }
        .report-button { border: 1px solid #e2e8f0; background: white; color: #334155; border-radius: 9px; padding: 8px 11px; display: inline-flex; align-items: center; gap: 6px; cursor: pointer; font-size: 10px; font-weight: 800; position: relative; z-index: 1; pointer-events: auto; }
        .report-button.primary { background: #dc2626; color: white; border-color: #dc2626; }
        .report-button:disabled { opacity: .6; cursor: wait; }
        .report-filters { margin-top: 16px; padding: 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 13px; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .report-tabs { display: flex; padding: 3px; background: #e2e8f0; border-radius: 9px; }
        .report-tab { border: 0; background: transparent; padding: 7px 13px; border-radius: 7px; cursor: pointer; font-size: 10px; font-weight: 800; color: #64748b; }
        .report-tab.active { background: #dc2626; color: white; box-shadow: 0 4px 10px rgba(220,38,38,.18); }
        .report-input { height: 34px; border: 1px solid #dbe3ec; border-radius: 8px; background: white; padding: 0 9px; outline: none; color: #334155; font-size: 10px; }
        .today-button { border: 0; background: #fff1f2; color: #dc2626; height: 34px; border-radius: 8px; padding: 0 10px; cursor: pointer; font-size: 10px; font-weight: 800; }
        .report-stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-top: 14px; }
        .report-stat { padding: 13px; border: 1px solid #e5e7eb; border-radius: 13px; background: #f8fafc; }
        .report-stat-title { color: #64748b; font-size: 10px; font-weight: 700; }
        .report-stat-value { display: block; margin-top: 3px; color: #111827; font-size: 16px; font-weight: 850; }
        .report-stat-hint { margin-top: 3px; color: #94a3b8; font-size: 9px; }
        .report-empty { margin-top: 15px; padding: 28px; text-align: center; background: #f8fafc; border-radius: 13px; color: #94a3b8; font-size: 11px; }
        .report-table-wrapper { margin-top: 18px; overflow: auto; max-height: 380px; border: 1px solid #e2e8f0; border-radius: 13px; }
        .report-table { width: 100%; min-width: 650px; border-collapse: collapse; }
        .report-table th { position: sticky; top: 0; z-index: 2; padding: 10px; background: #f8fafc; color: #64748b; font-size: 9px; text-align: left; white-space: nowrap; }
        .report-table td { padding: 10px; border-top: 1px solid #f1f5f9; font-size: 10px; white-space: nowrap; }
        .report-table .total-row td { background: #f8fafc; border-top: 2px solid #e2e8f0; font-weight: 850; }
        .report-grid-two { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 13px; margin-top: 16px; }
        .breakdown-card { padding: 14px; border: 1px solid #e5e7eb; border-radius: 13px; }
        .breakdown-title { font-size: 12px; font-weight: 850; }
        .breakdown-list { display: grid; gap: 11px; margin-top: 12px; }
        .breakdown-top { display: flex; justify-content: space-between; gap: 10px; font-size: 10px; }
        .breakdown-name { font-weight: 750; }
        .breakdown-value { font-weight: 850; }
        .breakdown-bar { height: 5px; margin-top: 5px; background: #f1f5f9; border-radius: 999px; overflow: hidden; }
        .breakdown-fill { height: 100%; background: #dc2626; border-radius: 999px; }
        .breakdown-meta { margin-top: 3px; color: #94a3b8; font-size: 8px; }
        .annual-overview { margin-top: 18px; padding-top: 18px; border-top: 1px solid #e5e7eb; }
        .annual-title { font-size: 13px; font-weight: 850; }
        .annual-subtitle { margin-top: 3px; color: #94a3b8; font-size: 9px; }
        .annual-grid { display: grid; grid-template-columns: repeat(6, minmax(120px, 1fr)); gap: 8px; margin-top: 11px; overflow-x: auto; }
        .annual-card { min-width: 120px; padding: 12px; background: #f8fafc; border: 1px solid #e5e7eb; border-radius: 11px; }
        .annual-card.active { border-color: #fecaca; background: #fff1f2; }
        .annual-year { color: #dc2626; font-size: 10px; font-weight: 900; }
        .annual-number { margin-top: 5px; font-size: 16px; font-weight: 850; }
        .annual-money { margin-top: 2px; color: #475569; font-size: 9px; font-weight: 700; }
        .annual-small { margin-top: 4px; color: #94a3b8; font-size: 8px; }

        /* MODAL */
        .modal-overlay { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 18px; overflow-y: auto; background: rgba(15,23,42,.65); backdrop-filter: blur(5px); }
        .modal-box { width: 100%; max-width: 560px; max-height: 92vh; overflow-y: auto; background: white; border-radius: 21px; padding: 22px; box-shadow: 0 30px 80px rgba(0,0,0,.25); }
        .modal-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 15px; margin-bottom: 18px; }
        .modal-kicker { color: #dc2626; font-size: 9px; font-weight: 900; letter-spacing: 1.1px; }
        .modal-title { margin: 3px 0; font-size: 20px; font-weight: 850; }
        .modal-subtitle { margin: 0; color: #64748b; font-size: 11px; }
        .close-button { width: 34px; height: 34px; display: flex; align-items: center; justify-content: center; border: 0; border-radius: 9px; background: #f1f5f9; color: #475569; cursor: pointer; }
        .info-list { display: grid; gap: 8px; }
        .info-row { display: flex; align-items: flex-start; gap: 9px; padding: 10px; border-radius: 10px; background: #f8fafc; }
        .info-icon { color: #dc2626; margin-top: 1px; }
        .info-content { flex: 1; }
        .info-label { color: #64748b; font-size: 9px; margin-bottom: 3px; }
        .info-value { font-size: 11px; font-weight: 750; word-break: break-word; }
        .modal-actions { display: flex; gap: 8px; margin-top: 18px; }
        .modal-secondary, .modal-success, .modal-danger { flex: 1; border: 0; border-radius: 10px; padding: 11px; display: flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer; font-size: 10px; font-weight: 850; }
        .modal-secondary { background: #f1f5f9; color: #334155; }
        .modal-success { background: #16a34a; color: white; }
        .modal-danger { background: #fee2e2; color: #dc2626; }

        /* RECEIPT PREVIEW */
        .receipt-preview { margin-bottom: 15px; padding: 13px; border: 1px dashed #fecaca; border-radius: 12px; background: #fffafa; }
        .receipt-preview-header { display: flex; align-items: center; gap: 10px; }
        .receipt-preview-header img { width: 45px; height: 45px; object-fit: contain; border-radius: 9px; }
        .receipt-preview-header strong { display: block; color: #b91c1c; font-size: 12px; }
        .receipt-preview-header span { display: block; margin-top: 2px; color: #94a3b8; font-size: 8px; }
        .receipt-number { margin-top: 10px; padding-top: 9px; border-top: 1px dashed #fecaca; color: #dc2626; font-size: 11px; font-weight: 900; text-align: right; }

        /* FORM */
        .form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
        .form-field { margin-bottom: 11px; }
        .form-field label, .textarea-field label { display: block; margin-bottom: 5px; color: #334155; font-size: 10px; font-weight: 850; }
        .form-input-wrapper { display: flex; align-items: center; gap: 7px; min-height: 40px; padding: 0 10px; border: 1px solid #e2e8f0; border-radius: 10px; background: white; }
        .form-input-wrapper svg { color: #94a3b8; flex-shrink: 0; }
        .form-input-wrapper input { width: 100%; border: 0; outline: 0; padding: 9px 0; font-size: 11px; }
        .form-select { width: 100%; min-height: 40px; border: 1px solid #e2e8f0; border-radius: 10px; background: white; padding: 0 10px; outline: none; font-size: 10px; color: #334155; }
        .textarea-field { margin-top: 13px; }
        .textarea-field textarea { width: 100%; resize: vertical; border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px; outline: none; font-size: 11px; }
        .transaction-total { margin-top: 13px; display: flex; align-items: center; justify-content: space-between; gap: 15px; padding: 13px; border: 1px solid #fed7aa; border-radius: 11px; background: #fff7ed; }
        .transaction-total span { color: #9a3412; font-size: 10px; font-weight: 800; }
        .transaction-total strong { color: #dc2626; font-size: 17px; }

        /* RESPONSIVE */
        @media (max-width: 900px) {
          .header-inner { align-items: flex-start; }
          .header-actions { width: 100%; }
          .button { flex: 1; }
          .annual-grid { grid-template-columns: repeat(6, 120px); }
        }

        @media (max-width: 650px) {
          .admin-header { padding: 18px; }
          .admin-content { padding: 15px; }
          .header-logo { width: 48px; height: 48px; }
          .header-brand h1 { font-size: 22px; }
          .header-brand p { font-size: 10px; }
          .header-actions { display: grid; grid-template-columns: 1fr 1fr; }
          .button { width: 100%; font-size: 9px; }
          .button:last-child { grid-column: 1 / -1; }
          .form-grid { grid-template-columns: 1fr; }
          .report-actions { width: 100%; }
          .report-button { flex: 1; }
          .report-filters { align-items: stretch; }
          .report-tabs { width: 100%; }
          .report-tab { flex: 1; }
          .report-input, .today-button { flex: 1; }
          .modal-overlay { padding: 8px; }
          .modal-box { padding: 17px; border-radius: 17px; }
          .modal-actions { flex-direction: column; }
        }

        /* BRIGHT UI / LIGHT ADMIN REDESIGN */
        .admin-page { background: #f7f9fc; color: #172033; }
        .admin-header { background: linear-gradient(135deg, #ffffff 0%, #fff7f7 55%, #fff1f2 100%); color: #172033; border-bottom: 1px solid #fee2e2; box-shadow: 0 8px 30px rgba(220, 38, 38, .08); }
        .header-logo { border: 2px solid #fecaca; box-shadow: 0 8px 22px rgba(220, 38, 38, .12); }
        .header-kicker { color: #dc2626; opacity: 1; }
        .header-brand h1 { color: #172033; }
        .header-brand p { color: #64748b; }
        .button-light { background: #fff; color: #dc2626; border: 1px solid #fecaca; box-shadow: 0 4px 12px rgba(15, 23, 42, .05); }
        .button-orange { background: #f97316; box-shadow: 0 5px 14px rgba(249, 115, 22, .18); }
        .button-red { background: #dc2626; box-shadow: 0 5px 14px rgba(220, 38, 38, .18); }
        .stats-grid, .menu-grid { gap: 14px; }
        .stat-card, .menu-card, .table-card, .report-section { border-color: #e9eef5; box-shadow: 0 6px 22px rgba(15, 23, 42, .035); }
        .stat-card { background: #ffffff; }
        .stat-card:hover, .menu-card:hover { box-shadow: 0 16px 32px rgba(15, 23, 42, .08); }
        .stat-icon, .menu-icon { background: #fff1f2; color: #e11d48; border: 1px solid #ffe4e6; }
        .stat-value { color: #172033; }
        .report-section { background: linear-gradient(180deg, #ffffff 0%, #fffafb 100%); border: 1px solid #fee2e2; box-shadow: 0 10px 32px rgba(220, 38, 38, .06); }
        .report-kicker { color: #e11d48; }
        .report-title { color: #172033; }
        .report-subtitle { color: #64748b; }
        .report-actions { background: #fff7f7; border: 1px solid #ffe4e6; padding: 5px; border-radius: 12px; }
        .report-button { min-height: 36px; background: #ffffff; border-color: #e5e7eb; color: #475569; box-shadow: 0 3px 10px rgba(15, 23, 42, .04); }
        .report-button:hover:not(:disabled) { transform: translateY(-1px); border-color: #fda4af; background: #fff; }
        .report-button.primary { background: linear-gradient(135deg, #ef4444, #dc2626); border-color: #dc2626; color: white; box-shadow: 0 6px 16px rgba(220, 38, 38, .2); }
        .report-filters { background: #ffffff; border-color: #e9eef5; box-shadow: inset 0 1px 0 rgba(255,255,255,.9); }
        .report-tabs { background: #f1f5f9; }
        .report-tab.active { background: #ef4444; box-shadow: 0 5px 12px rgba(239, 68, 68, .2); }
        .report-input { border-color: #dbe3ec; box-shadow: 0 2px 8px rgba(15, 23, 42, .03); }
        .today-button { background: #fff1f2; border: 1px solid #ffe4e6; }
        .report-stat { background: #ffffff; border-color: #e9eef5; box-shadow: 0 5px 16px rgba(15, 23, 42, .035); }
        .report-stat-value { color: #172033; }
        .report-table-wrapper { border: 1px solid #e9eef5; border-radius: 14px; background: #ffffff; overflow: auto; box-shadow: 0 5px 18px rgba(15, 23, 42, .035); }
        .report-table th { background: #fff7f7; color: #7f1d1d; border-bottom-color: #fecaca; }
        .report-table tbody tr:hover { background: #fffafb; }
        .annual-overview { background: linear-gradient(135deg, #fff7f7, #ffffff); border: 1px solid #ffe4e6; border-radius: 16px; padding: 16px; margin-top: 16px; }
        .annual-card { background: #ffffff; border-color: #e9eef5; box-shadow: 0 5px 15px rgba(15, 23, 42, .04); }
        .annual-card:hover, .annual-card.active { border-color: #fda4af; box-shadow: 0 10px 22px rgba(220, 38, 38, .09); }
        .annual-card.active { background: #fff1f2; }
        .table-toolbar { background: #ffffff; }
        .search-box, .select-wrapper, .refresh-button { border-color: #e2e8f0; background: #ffffff; }
        .main-table thead th { background: #fff7f7; color: #7f1d1d; }
        .main-table tbody tr:hover { background: #fffafb; }
        .empty-state { background: #fbfdff; }

        @media (max-width: 700px) {
          .admin-header { padding: 18px 15px; }
          .admin-content { padding: 15px; }
          .header-actions { width: 100%; }
          .header-actions .button { flex: 1; }
          .report-section { padding: 15px; }
          .report-actions { width: 100%; }
          .report-actions .report-button { flex: 1; }
        }

        /* HEADER — BACKGROUND GAMBAR peralatan-laundry.jpeg
           (gambar & overlay diatur lewat inline style di <header>) */
        .admin-header {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          background-color: #7f1d1d; /* cadangan kalau gambar gagal dimuat */
          color: #fff;
          padding: 42px 24px;
          border-bottom: 0;
          box-shadow: 0 12px 35px rgba(185, 28, 28, .18);
        }
        .admin-header::before {
          content: "";
          position: absolute;
          z-index: -1;
          width: 260px;
          height: 260px;
          top: -150px;
          right: 8%;
          border: 1px solid rgba(255,255,255,.2);
          border-radius: 50%;
          box-shadow: 0 0 0 25px rgba(255,255,255,.04), 0 0 0 55px rgba(255,255,255,.035);
          pointer-events: none;
        }
        .header-inner {
          position: relative;
          max-width: 1450px;
          margin: auto;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          flex-wrap: wrap;
        }
        .header-brand { display: flex; align-items: center; gap: 18px; min-width: 0; }
        .header-logo-wrap {
          flex: 0 0 94px;
          width: 94px;
          height: 94px;
          padding: 5px;
          border-radius: 25px;
          background: rgba(255,255,255,.2);
          border: 1px solid rgba(255,255,255,.55);
          box-shadow: 0 12px 28px rgba(69,10,10,.2);
          backdrop-filter: blur(10px);
        }
        .header-logo {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: contain;
          border-radius: 19px;
          background: #fff;
          border: 0;
          padding: 5px;
          box-shadow: none;
        }
        .header-text { min-width: 0; }
        .header-kicker {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #ffe4e6;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 2px;
          opacity: 1;
        }
        .header-status-dot {
          width: 8px;
          height: 8px;
          flex: 0 0 8px;
          border-radius: 50%;
          background: #86efac;
          box-shadow: 0 0 12px rgba(134,239,172,.7);
        }
        .header-brand h1 {
          margin: 8px 0;
          color: #fff;
          font-size: clamp(25px, 3vw, 35px);
          line-height: 1.15;
          letter-spacing: -1px;
          font-weight: 900;
        }
        .header-brand p {
          max-width: 530px;
          margin: 0;
          color: rgba(255,255,255,.9);
          font-size: 13px;
          line-height: 1.7;
        }
        /* bayangan teks supaya tetap terbaca di atas foto */
        .header-brand h1,
        .header-brand p,
        .header-kicker { text-shadow: 0 2px 10px rgba(69, 10, 10, .45); }
        .header-welcome {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          margin-top: 12px;
          padding: 7px 11px;
          border: 1px solid rgba(255,255,255,.25);
          border-radius: 999px;
          background: rgba(255,255,255,.12);
          color: #fff;
          font-size: 11px;
          font-weight: 700;
        }
        .header-welcome span { color: #fde68a; }
        .header-actions { display: flex; align-items: center; gap: 9px; flex-wrap: wrap; }
        .button {
          border: 0;
          border-radius: 12px;
          padding: 12px 15px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 800;
          transition: transform .2s ease, box-shadow .2s ease, filter .2s ease;
        }
        .button:hover { transform: translateY(-2px); filter: none; box-shadow: 0 8px 18px rgba(69,10,10,.16); }
        .button-light { background: #fff; color: #b91c1c; border: 1px solid #ffe4e6; }
        .button-orange { background: #fbbf24; color: #7f1d1d; }
        .button-red { background: rgba(127,29,29,.8); color: #fff; border: 1px solid rgba(255,255,255,.22); }
        @media (max-width: 768px) {
          .admin-header { padding: 28px 16px; border-radius: 0 0 24px 24px; }
          .header-inner { align-items: stretch; gap: 20px; }
          .header-brand { align-items: flex-start; gap: 13px; }
          .header-logo-wrap { flex-basis: 70px; width: 70px; height: 70px; border-radius: 19px; }
          .header-logo { border-radius: 14px; }
          .header-kicker { font-size: 9px; letter-spacing: 1.5px; }
          .header-brand h1 { font-size: 24px; margin: 7px 0; }
          .header-brand p { font-size: 11px; }
          .header-welcome { font-size: 10px; margin-top: 9px; }
          .header-actions { display: grid; grid-template-columns: 1fr 1fr; width: 100%; gap: 8px; }
          .header-actions .button { width: 100%; min-height: 43px; padding: 10px 8px; font-size: 10px; }
          .header-actions .button-red { grid-column: 1 / -1; }
        }
        @media (max-width: 380px) {
          .header-brand { gap: 10px; }
          .header-logo-wrap { flex-basis: 58px; width: 58px; height: 58px; padding: 4px; }
          .header-brand h1 { font-size: 21px; }
          .header-brand p { font-size: 10px; }
        }

        /* ADMIN PROFILE */
        .button-profile { background: rgba(255,255,255,.96); color: #991b1b; border: 1px solid rgba(255,255,255,.7); }
        .admin-header-avatar { width: 25px; height: 25px; border-radius: 50%; object-fit: cover; border: 1px solid #fecaca; }
        .admin-profile-overlay { position: fixed; inset: 0; z-index: 9999; padding: 20px; display: flex; align-items: center; justify-content: center; background: rgba(15,23,42,.62); backdrop-filter: blur(5px); overflow-y: auto; }
        .admin-profile-modal { position: relative; width: 100%; max-width: 520px; max-height: calc(100vh - 40px); overflow-y: auto; padding: 28px; border-radius: 24px; background: #fff; color: #111827; box-shadow: 0 25px 80px rgba(15,23,42,.28); }
        .admin-profile-close { position: absolute; top: 15px; right: 15px; width: 36px; height: 36px; display: grid; place-items: center; border: 0; border-radius: 50%; background: #f1f5f9; color: #475569; cursor: pointer; }
        .admin-profile-heading { display: flex; align-items: center; gap: 16px; padding: 4px 35px 22px 0; border-bottom: 1px solid #f1f5f9; }
        .admin-profile-avatar { width: 82px; height: 82px; flex: 0 0 82px; overflow: hidden; display: grid; place-items: center; border: 4px solid #fff1f2; border-radius: 24px; background: linear-gradient(135deg,#b91c1c,#fb923c); color: #fff; font-size: 34px; font-weight: 900; }
        .admin-profile-avatar img { width: 100%; height: 100%; object-fit: cover; }
        .admin-profile-title { min-width: 0; }
        .admin-profile-kicker { display: inline-flex; align-items: center; gap: 5px; color: #b91c1c; font-size: 10px; font-weight: 900; letter-spacing: 1.2px; }
        .admin-profile-title h2 { margin: 7px 0 4px; color: #111827; font-size: 21px; overflow-wrap: anywhere; }
        .admin-profile-title p { margin: 0; color: #64748b; font-size: 12px; }
        .admin-profile-form { display: grid; gap: 15px; padding-top: 20px; }
        .admin-photo-upload { min-height: 44px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 10px 14px; border: 1px dashed #fca5a5; border-radius: 12px; background: #fff7f7; color: #b91c1c; font-size: 12px; font-weight: 800; cursor: pointer; }
        .admin-photo-upload input { display: none; }
        .admin-profile-hint { margin-top: -10px; color: #94a3b8; font-size: 11px; text-align: center; }
        .admin-profile-error { margin: -8px 0 0; color: #b91c1c; font-size: 12px; }
        .admin-profile-label { display: grid; gap: 7px; color: #334155; font-size: 12px; font-weight: 800; }
        .admin-profile-input-wrap { min-height: 46px; display: flex; align-items: center; gap: 10px; padding: 0 12px; border: 1px solid #e2e8f0; border-radius: 12px; background: #fff; color: #94a3b8; }
        .admin-profile-input-wrap:focus-within { border-color: #f87171; box-shadow: 0 0 0 3px rgba(248,113,113,.12); }
        .admin-profile-input-wrap input { width: 100%; min-width: 0; border: 0; outline: 0; background: transparent; color: #0f172a; font-size: 13px; }
        .admin-profile-actions { display: flex; justify-content: flex-end; gap: 9px; padding-top: 5px; }
        .admin-profile-cancel, .admin-profile-save { min-height: 42px; display: inline-flex; align-items: center; justify-content: center; gap: 7px; padding: 10px 15px; border-radius: 11px; font-size: 12px; font-weight: 850; cursor: pointer; }
        .admin-profile-cancel { border: 1px solid #e2e8f0; background: #fff; color: #475569; }
        .admin-profile-save { border: 0; background: #b91c1c; color: #fff; }
        @media (max-width: 560px) {
          .admin-profile-overlay { align-items: flex-end; padding: 0; }
          .admin-profile-modal { max-width: none; max-height: 92vh; padding: 24px 18px calc(22px + env(safe-area-inset-bottom, 0px)); border-radius: 24px 24px 0 0; }
          .admin-profile-heading { gap: 12px; }
          .admin-profile-avatar { width: 68px; height: 68px; flex-basis: 68px; border-radius: 20px; }
          .admin-profile-title h2 { font-size: 18px; }
          .admin-profile-actions > button { flex: 1; }
          .header-actions .button-profile { grid-column: 1 / -1; }
        }

        /* =====================================================
           THEME UPDATE: MERAH MAROON + PUTIH + SOFT PINK
           Override warna dashboard admin tanpa mengubah fitur.
           ===================================================== */
        :root {
          --admin-red-dark: #7f1d1d;
          --admin-red: #b91c1c;
          --admin-red-bright: #dc2626;
          --admin-red-soft: #fff1f2;
          --admin-pink: #ffe4e6;
          --admin-page: #fff7f7;
          --admin-text: #1f2937;
          --admin-muted: #64748b;
          --admin-border: #fee2e2;
        }
        .admin-page {
          background: linear-gradient(180deg, #fff7f7 0%, #fff 35%, #fffafa 100%);
          color: var(--admin-text);
        }
        .admin-header {
          border-bottom: 1px solid rgba(255,255,255,.25);
          box-shadow: 0 14px 36px rgba(127,29,29,.2);
        }
        .header-logo-wrap { box-shadow: 0 12px 28px rgba(69,10,10,.22); }
        .button-light, .button-profile {
          background: #fff;
          color: var(--admin-red-dark);
          border: 1px solid #ffe4e6;
        }
        .button-orange {
          background: #fecaca;
          color: #7f1d1d;
          border: 1px solid rgba(255,255,255,.35);
        }
        .button-red { background: #7f1d1d; color: #fff; }
        .button-light:hover, .button-profile:hover { background: #fff1f2; }
        .button-orange:hover { background: #fda4af; }
        .admin-content { color: var(--admin-text); }
        .stat-card, .menu-card, .table-card, .report-section,
        .breakdown-card, .report-stat, .annual-card {
          background: rgba(255,255,255,.97);
          border-color: var(--admin-border);
          box-shadow: 0 6px 22px rgba(127,29,29,.045);
        }
        .stat-card:hover, .menu-card:hover, .annual-card:hover {
          border-color: #fca5a5;
          box-shadow: 0 14px 30px rgba(185,28,28,.10);
        }
        .stat-icon, .menu-icon, .refresh-button, .info-icon {
          background: linear-gradient(135deg, #fff1f2, #ffe4e6);
          color: var(--admin-red);
        }
        .stat-title, .menu-description, .report-subtitle,
        .report-stat-hint, .breakdown-meta { color: #64748b; }
        .stat-value, .menu-title, .report-title { color: #1f2937; }
        .table-toolbar { background: #fffafa; border-bottom-color: #fee2e2; }
        .search-box, .select-wrapper select, .report-filters,
        .form-input-wrapper, .form-select {
          border-color: #fecdd3;
          background-color: #fff;
        }
        .search-box:focus-within, .select-wrapper select:focus,
        .form-input-wrapper:focus-within, .form-select:focus {
          border-color: #f87171;
          box-shadow: 0 0 0 3px rgba(248,113,113,.13);
          outline: none;
        }
        .main-table th, .report-table th {
          background: #fff1f2;
          color: #881337;
          border-bottom-color: #fecdd3;
        }
        .main-table td, .report-table td { border-top-color: #fff1f2; }
        .main-table tbody tr:hover, .report-table tbody tr:hover { background: #fffafa; }
        .customer-button svg, .total-red, .report-kicker { color: var(--admin-red-bright); }
        .vip-toggle-button, .admin-profile-save, .report-button.primary,
        .modal-success, .primary-button, .button-primary {
          background: linear-gradient(135deg, #991b1b, #dc2626);
          color: #fff;
          border-color: #b91c1c;
        }
        .vip-toggle-button.deactivate { background: #475569; }
        .vip-toggle-button:hover, .admin-profile-save:hover,
        .report-button.primary:hover, .modal-success:hover { filter: brightness(1.06); }
        .vip-modal-panel { background: #fffbeb; border-color: #fde68a; }
        .approve-button { background: #15803d; }
        .report-button:not(.primary) {
          background: #fff;
          border-color: #fecdd3;
          color: #881337;
        }
        .report-button:not(.primary):hover { background: #fff1f2; }
        .annual-card.active {
          border-color: #dc2626;
          background: linear-gradient(145deg, #fff1f2, #fff);
          box-shadow: 0 0 0 2px rgba(220,38,38,.08);
        }
        .annual-year, .annual-money { color: #991b1b; }
        .breakdown-bar { background: #ffe4e6; }
        .breakdown-fill { background: linear-gradient(90deg, #b91c1c, #fb7185); }
        .modal-overlay, .admin-profile-overlay { background: rgba(69,10,10,.58); }
        .modal-box, .admin-profile-modal { border: 1px solid #ffe4e6; box-shadow: 0 25px 80px rgba(127,29,29,.22); }
        .modal-header { border-bottom-color: #fff1f2; }
        .modal-kicker, .admin-profile-kicker { color: #b91c1c; }
        .close-button, .admin-profile-close { background: #fff1f2; color: #991b1b; }
        .form-field label, .admin-profile-label { color: #374151; }
        .form-input-wrapper input, .form-select, .admin-profile-input-wrap input { color: #1f2937; }
        .modal-secondary, .admin-profile-cancel {
          background: #fff;
          border-color: #fecdd3;
          color: #881337;
        }
        .empty-state { background: #fffafa; }
        .empty-state strong { color: #881337; }
        .total-row { background: #fff1f2; color: #881337; }
        .admin-profile-avatar { background: linear-gradient(135deg,#991b1b,#fb7185); }
        @media (max-width: 768px) {
          .admin-content { padding: 16px; }
          .stats-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
          .stat-card { padding: 13px; border-radius: 14px; }
          .stat-value { font-size: 17px; overflow-wrap: anywhere; }
          .menu-grid { grid-template-columns: 1fr; }
          .report-section { padding: 15px; }
        }
        @media (max-width: 380px) {
          .admin-content { padding: 12px; }
          .stats-grid { grid-template-columns: 1fr; }
          .stat-card { display: grid; grid-template-columns: 38px 1fr; column-gap: 10px; align-items: center; }
          .stat-icon { grid-row: span 2; margin: 0; }
          .stat-title { align-self: end; }
          .stat-value { align-self: start; margin-top: 2px; }
        }

        /* POSTER INFORMASI DI HEADER */
        .header-poster {
          flex: 0 0 auto;
          width: 104px;
          padding: 4px;
          border: 1px solid rgba(255,255,255,.6);
          border-radius: 14px;
          background: rgba(255,255,255,.22);
          box-shadow: 0 10px 24px rgba(69,10,10,.28);
          backdrop-filter: blur(8px);
          cursor: zoom-in;
          transition: transform .2s ease, box-shadow .2s ease;
        }
        .header-poster img { display: block; width: 100%; height: auto; border-radius: 10px; }
        .header-poster:hover { transform: translateY(-3px) rotate(-1deg); box-shadow: 0 16px 30px rgba(69,10,10,.36); }
        .poster-overlay { position: fixed; inset: 0; z-index: 10000; padding: 18px; display: flex; align-items: center; justify-content: center; background: rgba(69,10,10,.72); backdrop-filter: blur(5px); overflow-y: auto; }
        .poster-lightbox { position: relative; max-width: min(520px, 100%); }
        .poster-lightbox img { display: block; width: 100%; max-height: 90vh; object-fit: contain; border-radius: 16px; box-shadow: 0 25px 80px rgba(0,0,0,.4); }
        .poster-close { position: absolute; top: -12px; right: -12px; width: 36px; height: 36px; display: grid; place-items: center; border: 0; border-radius: 50%; background: #fff; color: #991b1b; cursor: pointer; box-shadow: 0 6px 16px rgba(0,0,0,.25); }
        @media (max-width: 768px) {
          .header-poster { width: 84px; align-self: flex-start; }
        }

        /* HAPUS PESANAN */
        .icon-button.delete { background: #7f1d1d; color: #fff; }
        .icon-button.delete:hover { background: #450a0a; }
        .delete-confirm { display: flex; align-items: flex-start; gap: 12px; padding: 14px; border: 1px solid #fecdd3; border-radius: 12px; background: #fff1f2; color: #991b1b; }
        .delete-confirm svg { flex-shrink: 0; margin-top: 2px; }
        .delete-confirm p { margin: 0; font-size: 12px; line-height: 1.6; color: #7f1d1d; }
        .modal-delete { flex: 1; border: 0; border-radius: 10px; padding: 11px; display: flex; align-items: center; justify-content: center; gap: 6px; cursor: pointer; font-size: 10px; font-weight: 850; background: #b91c1c; color: #fff; }
        .modal-delete:hover { background: #991b1b; }
      `}</style>
    </div>
  );
}

/* =========================================================
   RIWAYAT STATUS PESANAN
   ========================================================= */
function OrderHistorySection({ orders }) {
  const [statusFilter, setStatusFilter] = useState("Semua");
  const [query, setQuery] = useState("");
  const [deleteRow, setDeleteRow] = useState(null);

  const historyRows = useMemo(() => {
    const rows = [];
    (orders || []).forEach((order) => {
      const history = Array.isArray(order.statusHistory) ? order.statusHistory : [];
      if (history.length) {
        history.forEach((item, index) => rows.push({
          key: `${order.id || order.invoice || "order"}-${index}-${item.at || ""}`,
          kind: "log",
          historyIndex: index,
          order,
          status: item.status || order.status || "Belum Diproses",
          note: item.note || "Perubahan status pesanan",
          at: item.at || order.updatedAt || order.createdAt || order.date,
          by: item.by || order.approvedBy || "Sistem",
        }));
      } else {
        // Tampilkan status terkini hanya untuk pesanan yang belum punya log historis.
        rows.push({
          key: `${order.id || order.invoice || "order"}-current`,
          kind: "current",
          order,
          status: order.status || "Belum Diproses",
          note: `Status terkini • Kasir: ${order.kasirStatus || "Belum Diproses"} • Pembayaran: ${order.paymentStatus || "Belum Bayar"} • Approval: ${order.approvalStatus || (order.approved ? "Approved" : "Belum Approved")}`,
          at: order.updatedAt || order.approvedAt || order.createdAt || order.date,
          by: order.approvedBy || "Sistem",
        });
      }
    });
    const keyword = query.trim().toLowerCase();
    return rows.filter((row) => {
      const matchesStatus = statusFilter === "Semua" || [row.status, row.order.kasirStatus, row.order.paymentStatus, row.order.approvalStatus].some((s) => String(s || "").toLowerCase() === statusFilter.toLowerCase());
      const haystack = [row.order.customerName, row.order.invoice, row.order.id, row.status, row.note, row.by, row.order.kasirStatus, row.order.paymentStatus, row.order.approvalStatus].join(" ").toLowerCase();
      return matchesStatus && (!keyword || haystack.includes(keyword));
    }).sort((a, b) => new Date(b.at || 0).getTime() - new Date(a.at || 0).getTime());
  }, [orders, statusFilter, query]);

  const filters = ["Semua", "Approved", "Belum Approved", "Menunggu Persetujuan", "Disetujui", "Diproses", "Pencucian", "Pengeringan", "Setrika", "Siap Diambil", "Belum Diambil", "Selesai", "Dibatalkan", "Belum Bayar", "DP", "Lunas"];
  const sameRecord = (a, b) =>
    a.id
      ? String(a.id) === String(b.id)
      : a.invoice === b.invoice && a.createdAt === b.createdAt;

  const confirmDeleteRow = () => {
    if (!deleteRow) return;

    const { order: target, kind, historyIndex } = deleteRow;
    let updated;

    if (kind === "log") {
      // Hapus satu catatan riwayat saja, pesanan tetap ada.
      updated = getOrders().map((order) =>
        sameRecord(order, target)
          ? {
              ...order,
              statusHistory: (Array.isArray(order.statusHistory) ? order.statusHistory : []).filter(
                (_, index) => index !== historyIndex
              ),
            }
          : order
      );
    } else {
      // Baris "status terkini" belum punya log, jadi yang dihapus adalah pesanannya.
      updated = getOrders().filter((order) => !sameRecord(order, target));
    }

    saveOrders(updated);
    setDeleteRow(null);
  };

  const displayDate = (value) => {
    if (!value) return "Tanggal tidak tersedia";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
  };

  return (
    <section className="table-card" style={{ marginTop: 22 }}>
      <div style={{ padding: "18px 20px", borderBottom: "1px solid #e5e7eb" }}>
        <div style={{ color: "#dc2626", fontSize: 10, fontWeight: 900, letterSpacing: 1.4 }}>AKTIVITAS PESANAN</div>
        <h2 style={{ margin: "5px 0", fontSize: 20, color: "#111827" }}>Riwayat Status Laundry</h2>
        <p style={{ margin: 0, fontSize: 12, color: "#64748b" }}>Pantau approval, proses cucian, pengambilan, pembatalan, dan pembayaran.</p>
      </div>
      <div className="table-toolbar">
        <div className="search-box"><Search size={16} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari pelanggan, invoice, atau status..." /></div>
        <div className="select-wrapper"><select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>{filters.map((item) => <option key={item} value={item}>{item === "Semua" ? "Semua Riwayat" : item}</option>)}</select><ChevronDown size={15} /></div>
        <span style={{ fontSize: 11, color: "#64748b", fontWeight: 700 }}>{historyRows.length} catatan</span>

        {deleteRow && (
          <Modal
            title={deleteRow.kind === "log" ? "Hapus Catatan Riwayat?" : "Hapus Pesanan?"}
            subtitle={`Invoice ${deleteRow.order.invoice || deleteRow.order.id || "-"}`}
            onClose={() => setDeleteRow(null)}
            maxWidth={440}
          >
            <div className="delete-confirm">
              <Trash2 size={30} />
              <p>
                {deleteRow.kind === "log" ? (
                  <>
                    Catatan <strong>{deleteRow.status}</strong> milik{" "}
                    <strong>{deleteRow.order.customerName || "Pelanggan"}</strong> akan
                    dihapus dari riwayat. Data pesanannya tetap ada.
                  </>
                ) : (
                  <>
                    Pesanan atas nama{" "}
                    <strong>{deleteRow.order.customerName || "Pelanggan"}</strong> belum
                    punya catatan riwayat, jadi seluruh pesanannya akan dihapus permanen.
                  </>
                )}
              </p>
            </div>

            <div className="modal-actions">
              <button type="button" className="modal-secondary" onClick={() => setDeleteRow(null)}>
                Batal
              </button>
              <button type="button" className="modal-delete" onClick={confirmDeleteRow}>
                <Trash2 size={15} />
                Ya, Hapus
              </button>
            </div>
          </Modal>
        )}
      </div>
      <div className="table-scroll">
        <table className="main-table" style={{ minWidth: 1100 }}>
          <thead><tr><Th>Waktu</Th><Th>Pelanggan</Th><Th>Invoice / ID</Th><Th>Riwayat Status</Th><Th>Status Kasir</Th><Th>Pembayaran</Th><Th>Keterangan</Th><Th>Diubah Oleh</Th><Th>Aksi</Th></tr></thead>
          <tbody>
            {historyRows.length ? historyRows.map((row) => <tr key={row.key}>
              <Td>{displayDate(row.at)}</Td>
              <Td><strong>{row.order.customerName || "Pelanggan"}</strong></Td>
              <Td><div>{row.order.invoice || "-"}</div><div className="small-info">{row.order.id || "-"}</div></Td>
              <Td><StatusBadge status={row.status} /></Td>
              <Td><StatusBadge status={row.order.kasirStatus || "Belum Diproses"} /></Td>
              <Td><PaymentStatusBadge status={row.order.paymentStatus || "Belum Bayar"} /></Td>
              <Td>{row.note}</Td>
              <Td>{row.by}</Td>
              <Td>
                <button
                  type="button"
                  className="icon-button delete"
                  title={row.kind === "log" ? "Hapus catatan riwayat" : "Hapus pesanan"}
                  onClick={() => setDeleteRow(row)}
                >
                  <Trash2 size={15} />
                </button>
              </Td>
            </tr>) : <tr><td colSpan={9} style={{ textAlign: "center", padding: 30, color: "#64748b" }}>Belum ada riwayat sesuai filter.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* =========================================================
   REPORT SECTION
   ========================================================= */

function ReportSection({ orders }) {
  const now = new Date();

  const [type, setType] = useState("Harian");
  const [day, setDay] = useState(dayKeyOf(now));
  const [month, setMonth] = useState(monthKeyOf(now));
  const [year, setYear] = useState(
    String(
      Math.min(REPORT_END_YEAR, Math.max(REPORT_START_YEAR, now.getFullYear()))
    )
  );
  const [exporting, setExporting] = useState(false);

  const key = type === "Harian" ? day : type === "Bulanan" ? month : year;

  /* ---------- NORMALIZE ORDERS ---------- */

  const dated = useMemo(() => {
    return orders
      .filter(isRealTransaction)
      .map((order) => ({ ...order, _date: orderDate(order) }))
      .filter(
        (order) =>
          order._date &&
          order._date.getFullYear() >= REPORT_START_YEAR &&
          order._date.getFullYear() <= REPORT_END_YEAR
      );
  }, [orders]);

  /* ---------- PERIOD DATA ---------- */

  const periodList = useMemo(() => {
    if (!key) return [];
    return dated.filter((order) => periodKey(order._date, type) === key);
  }, [dated, type, key]);

  const summary = useMemo(() => summarize(periodList), [periodList]);

  /* ---------- PREVIOUS PERIOD ---------- */

  const previousKey = previousPeriodKey(type, key);

  const previousSummary = useMemo(() => {
    if (!previousKey) return summarize([]);

    return summarize(
      dated.filter((order) => periodKey(order._date, type) === previousKey)
    );
  }, [dated, type, previousKey]);

  const growth =
    previousSummary.paid > 0
      ? ((summary.paid - previousSummary.paid) / previousSummary.paid) * 100
      : null;

  /* ---------- MONTHLY DETAIL ---------- */

  const monthlyRows = useMemo(() => {
    if (type !== "Bulanan" || !key) return [];

    const [yearNumber, monthNumber] = key.split("-").map(Number);
    const totalDays = new Date(yearNumber, monthNumber, 0).getDate();
    const grouped = groupBy(periodList, (order) => dayKeyOf(order._date));

    return Array.from({ length: totalDays }, (_, index) => {
      const dayNumber = index + 1;
      const dayKey = `${yearNumber}-${pad(monthNumber)}-${pad(dayNumber)}`;
      const data = summarize(grouped[dayKey] || []);

      return {
        label: `${pad(dayNumber)} ${MONTHS_SHORT[monthNumber - 1]} ${yearNumber}`,
        short: String(dayNumber),
        ...data,
      };
    });
  }, [type, key, periodList]);

  /* ---------- YEARLY DETAIL ---------- */

  const yearlyRows = useMemo(() => {
    if (type !== "Tahunan" || !key) return [];

    const grouped = groupBy(periodList, (order) => monthKeyOf(order._date));

    return MONTHS.map((monthName, index) => {
      const monthKey = `${key}-${pad(index + 1)}`;

      return {
        label: monthName,
        short: MONTHS_SHORT[index],
        ...summarize(grouped[monthKey] || []),
      };
    });
  }, [type, key, periodList]);

  const chartRows =
    type === "Bulanan" ? monthlyRows : type === "Tahunan" ? yearlyRows : [];

  const maxGross = Math.max(1, ...chartRows.map((row) => row.gross));

  /* ---------- SERVICE & PAYMENT ---------- */

  const activeList = periodList.filter((order) => !isCancelled(order));

  const buildBreakdown = (getKey) =>
    Object.entries(groupBy(activeList, getKey))
      .map(([label, list]) => ({ label, ...summarize(list) }))
      .sort((a, b) => b.gross - a.gross);

  const serviceRows = buildBreakdown((order) => order.service || "-");
  const paymentRows = buildBreakdown((order) => order.paymentMethod || "Cash");

  /* ---------- DAILY TRANSACTIONS ---------- */

  const dailyTransactions = [...periodList].sort((a, b) => a._date - b._date);

  /* ---------- ANNUAL OVERVIEW ---------- */

  const annualOverview = REPORT_YEARS.map((reportYear) => ({
    year: reportYear,
    ...summarize(
      dated.filter((order) => String(order._date.getFullYear()) === reportYear)
    ),
  }));

  /* ---------- CSV ---------- */

  const downloadCsv = () => {
    if (periodList.length === 0) {
      alert("Tidak ada data transaksi pada periode ini.");
      return;
    }

    const header = [
      "Tanggal", "Jam", "Invoice", "ID Transaksi", "Pelanggan", "No HP",
      "Email", "Alamat", "Layanan", "Jumlah", "Satuan", "Harga", "Total",
      "Metode Pembayaran", "Status Pembayaran", "Status Order",
      "Status Kasir", "Approval", "Catatan",
    ];

    const rows = dailyTransactions.map((order) => [
      dayKeyOf(order._date),
      `${pad(order._date.getHours())}:${pad(order._date.getMinutes())}`,
      order.invoice || "",
      order.id || "",
      order.customerName || "",
      order.customerPhone || "",
      order.customerEmail || "",
      order.customerAddress || order.address || "",
      order.service || "",
      Number(order.quantity || order.weight || 0),
      order.unit || "Kg",
      Number(order.price || 0),
      Number(order.total || 0),
      order.paymentMethod || "",
      order.paymentStatus || "",
      order.status || "",
      order.kasirStatus || "",
      isApprovedOrder(order) ? "Approved" : "Belum Approved",
      order.note || "",
    ]);

    const csv = [header, ...rows]
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `Rachma-Laundry-Laporan-${type}-${key}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  /* ---------- DOWNLOAD PDF (REKAP) ---------- */

  const downloadPdf = async () => {
    if (exporting) return;

    setExporting(true);

    try {
      const doc = new jsPDF({ unit: "mm", format: "a4" });
      const pageW = doc.internal.pageSize.getWidth();
      const pageH = doc.internal.pageSize.getHeight();
      const margin = 14;

      /* KOP */

      const logo = await loadImageAsDataUrl(LogoRachma);

      if (logo) doc.addImage(logo, "JPEG", margin, 10, 18, 18);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(16);
      doc.setTextColor(185, 28, 28);
      doc.text("RACHMA LAUNDRY", margin + 22, 17);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text("Cepat - Rapi - Terpercaya", margin + 22, 22);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.setTextColor(17, 24, 39);
      doc.text(`LAPORAN ${type.toUpperCase()}`, pageW - margin, 15, {
        align: "right",
      });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text(periodTitle(type, key), pageW - margin, 20, { align: "right" });
      doc.text(`Dicetak: ${formatDateTime(new Date())}`, pageW - margin, 25, {
        align: "right",
      });

      doc.setDrawColor(220, 38, 38);
      doc.setLineWidth(0.6);
      doc.line(margin, 31, pageW - margin, 31);

      let y = 31;

      /* helper tabel */

      const addSection = (title, head, body, options = {}) => {
        if (y > pageH - 40) {
          doc.addPage();
          y = 10;
        }

        doc.setFont("helvetica", "bold");
        doc.setFontSize(11);
        doc.setTextColor(30, 41, 59);
        doc.text(title, margin, y + 9);

        autoTable(doc, {
          startY: y + 12,
          head: [head],
          body,
          margin: { left: margin, right: margin },
          theme: "grid",
          styles: { fontSize: 8, cellPadding: 2, textColor: [17, 24, 39] },
          headStyles: { fillColor: [220, 38, 38], textColor: 255 },
          alternateRowStyles: { fillColor: [255, 250, 250] },
          ...options,
        });

        y = (doc.lastAutoTable && doc.lastAutoTable.finalY) || y + 20;
      };

      const rightCols = (from, to) => {
        const styles = {};
        for (let i = from; i <= to; i++) styles[i] = { halign: "right" };
        return styles;
      };

      const rekapHead = (first) => [
        first,
        "Transaksi",
        "Total",
        "Lunas",
        "Belum Dibayar",
      ];

      const rekapRow = (row) => [
        row.label,
        row.count,
        formatRupiah(row.gross),
        formatRupiah(row.paid),
        formatRupiah(row.unpaid),
      ];

      const totalRow = [
        "TOTAL",
        summary.count,
        formatRupiah(summary.gross),
        formatRupiah(summary.paid),
        formatRupiah(summary.unpaid),
      ];

      /* ringkasan */

      addSection(
        "Ringkasan Laporan",
        ["Keterangan", "Nilai"],
        [
          ["Jumlah transaksi", String(summary.count)],
          ["Total nilai transaksi", formatRupiah(summary.gross)],
          ["Pendapatan lunas", formatRupiah(summary.paid)],
          ["Belum dibayar", formatRupiah(summary.unpaid)],
          ["Transaksi selesai", String(summary.done)],
          ["Transaksi dibatalkan", String(summary.cancelled)],
          ["Rata-rata transaksi", formatRupiah(summary.avg)],
        ],
        { columnStyles: { 1: { halign: "right" } } }
      );

      /* jika tidak ada transaksi, cukup beri keterangan */

      if (periodList.length === 0) {
        doc.setFont("helvetica", "italic");
        doc.setFontSize(10);
        doc.setTextColor(100, 116, 139);
        doc.text(
          "Belum ada transaksi pada periode ini.",
          margin,
          y + 10
        );
      } else {
        /* rekap harian / bulanan */

        if (type === "Bulanan") {
          addSection(
            "Rekap Harian",
            rekapHead("Tanggal"),
            [...monthlyRows.map(rekapRow), totalRow],
            { columnStyles: rightCols(1, 4) }
          );
        }

        if (type === "Tahunan") {
          addSection(
            `Rekap Bulanan Tahun ${key}`,
            rekapHead("Bulan"),
            [...yearlyRows.map(rekapRow), totalRow],
            { columnStyles: rightCols(1, 4) }
          );
        }

        /* per layanan & metode */

        addSection(
          "Rekap Per Layanan",
          rekapHead("Layanan"),
          serviceRows.map(rekapRow),
          { columnStyles: rightCols(1, 4) }
        );

        addSection(
          "Rekap Metode Pembayaran",
          rekapHead("Metode"),
          paymentRows.map(rekapRow),
          { columnStyles: rightCols(1, 4) }
        );

        /* daftar transaksi */

        addSection(
          "Daftar Transaksi",
          [
            "Tanggal", "Invoice", "Pelanggan", "Layanan",
            "Total", "Metode", "Status Bayar", "Status",
          ],
          dailyTransactions.map((order) => [
            formatDateTime(order._date),
            order.invoice || "-",
            order.customerName || "-",
            order.service || "-",
            formatRupiah(order.total),
            order.paymentMethod || "-",
            order.paymentStatus || "Belum Bayar",
            order.status || "-",
          ]),
          {
            styles: { fontSize: 7, cellPadding: 1.8, textColor: [17, 24, 39] },
            columnStyles: { 4: { halign: "right" } },
          }
        );
      }

      /* footer + nomor halaman */

      const totalPages = doc.getNumberOfPages();

      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(
          "Rachma Laundry - Sistem Informasi Laundry Digital",
          margin,
          pageH - 7
        );
        doc.text(`Halaman ${i} / ${totalPages}`, pageW - margin, pageH - 7, {
          align: "right",
        });
      }

      doc.save(`Rachma-Laundry-Laporan-${type}-${key}.pdf`);
    } catch (error) {
      console.error(error);
      alert("Gagal membuat PDF. Silakan coba lagi.");
    } finally {
      setExporting(false);
    }
  };

  /* ---------- TODAY ---------- */

  const setToday = () => {
    const current = new Date();
    const currentYear = current.getFullYear();

    setDay(dayKeyOf(current));
    setMonth(monthKeyOf(current));

    if (currentYear >= REPORT_START_YEAR && currentYear <= REPORT_END_YEAR) {
      setYear(String(currentYear));
    }
  };

  /* ---------- RENDER ---------- */

  const detailRows = type === "Bulanan" ? monthlyRows : yearlyRows;
  const barGap = type === "Bulanan" ? 3 : 9;
  const barMinWidth = type === "Bulanan" ? 680 : 480;

  return (
    <section id="laporan" className="report-section">
      {/* HEADER */}

      <div className="report-header">
        <div>
          <div className="report-kicker">REKAP LAPORAN {REPORT_RANGE_LABEL}</div>
          <h2 className="report-title">Laporan {type}</h2>
          <p className="report-subtitle">{periodTitle(type, key)}</p>
        </div>

        <div className="report-actions">
          <button
            type="button"
            className="report-button primary"
            onClick={downloadPdf}
            disabled={exporting}
          >
            <FileDown size={15} />
            {exporting ? "Membuat PDF..." : "Download Rekap PDF"}
          </button>

          <button
            type="button"
            className="report-button"
            onClick={downloadCsv}
          >
            <Download size={14} />
            Download CSV
          </button>
        </div>
      </div>

      {/* FILTER */}

      <div className="report-filters">
        <div className="report-tabs">
          {REPORT_TYPES.map((reportType) => (
            <button
              key={reportType}
              type="button"
              className={type === reportType ? "report-tab active" : "report-tab"}
              onClick={() => setType(reportType)}
            >
              {reportType}
            </button>
          ))}
        </div>

        {type === "Harian" && (
          <input
            className="report-input"
            type="date"
            min={`${REPORT_START_YEAR}-01-01`}
            max={`${REPORT_END_YEAR}-12-31`}
            value={day}
            onChange={(event) => setDay(event.target.value)}
          />
        )}

        {type === "Bulanan" && (
          <input
            className="report-input"
            type="month"
            min={`${REPORT_START_YEAR}-01`}
            max={`${REPORT_END_YEAR}-12`}
            value={month}
            onChange={(event) => setMonth(event.target.value)}
          />
        )}

        {type === "Tahunan" && (
          <select
            className="report-input"
            value={year}
            onChange={(event) => setYear(event.target.value)}
          >
            {REPORT_YEARS.map((reportYear) => (
              <option key={reportYear} value={reportYear}>
                Tahun {reportYear}
              </option>
            ))}
          </select>
        )}

        <button type="button" className="today-button" onClick={setToday}>
          Periode Sekarang
        </button>
      </div>

      {/* STATISTICS */}

      <div className="report-stat-grid">
        <ReportStat
          title="Transaksi"
          value={summary.count}
          hint="Tidak termasuk transaksi batal"
        />

        <ReportStat
          title="Total Nilai"
          value={formatRupiah(summary.gross)}
          hint="Nilai seluruh transaksi"
        />

        <ReportStat
          title="Pendapatan Lunas"
          value={formatRupiah(summary.paid)}
          accent="#15803d"
          hint={
            growth === null ? (
              "Belum ada pembanding"
            ) : (
              <span
                style={{
                  color: growth >= 0 ? "#15803d" : "#b91c1c",
                  fontWeight: 800,
                }}
              >
                {growth >= 0 ? "↑" : "↓"} {Math.abs(growth).toFixed(1)}% dari
                periode sebelumnya
              </span>
            )
          }
        />

        <ReportStat
          title="Belum Dibayar"
          value={formatRupiah(summary.unpaid)}
          accent="#b91c1c"
          hint="Piutang periode"
        />

        <ReportStat title="Selesai" value={summary.done} hint="Order selesai" />

        <ReportStat
          title="Dibatalkan"
          value={summary.cancelled}
          hint="Tidak dihitung omzet"
        />

        <ReportStat
          title="Rata-rata"
          value={formatRupiah(summary.avg)}
          hint="Rata-rata transaksi"
        />
      </div>

      {/* EMPTY */}

      {periodList.length === 0 && (
        <div className="report-empty">
          <FileText size={34} />

          <div>
            Belum ada transaksi pada periode{" "}
            <strong>{periodTitle(type, key)}</strong>.
          </div>

          <small>
            Data transaksi hanya akan muncul jika terdapat order pada periode
            tersebut.
          </small>
        </div>
      )}

      {/* GRAPH */}

      {chartRows.length > 0 && periodList.length > 0 && (
        <div style={{ marginTop: 18 }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 10,
              marginBottom: 9,
            }}
          >
            <strong style={{ fontSize: 12 }}>
              Grafik {type === "Bulanan" ? "Harian" : "Bulanan"}
            </strong>

            <span style={{ fontSize: 9, color: "#64748b" }}>
              Merah = Total • Hijau = Lunas
            </span>
          </div>

          <div style={{ overflowX: "auto" }}>
            <div
              style={{
                height: 170,
                minWidth: barMinWidth,
                display: "flex",
                alignItems: "flex-end",
                gap: barGap,
                borderBottom: "1px solid #e2e8f0",
              }}
            >
              {chartRows.map((row) => (
                <div
                  key={row.label}
                  title={`${row.label}\nTransaksi: ${row.count}\nTotal: ${formatRupiah(row.gross)}\nLunas: ${formatRupiah(row.paid)}`}
                  style={{
                    flex: 1,
                    height: "100%",
                    display: "flex",
                    alignItems: "flex-end",
                  }}
                >
                  <div
                    style={{
                      width: "100%",
                      height:
                        row.gross > 0
                          ? `${Math.max(3, (row.gross / maxGross) * 100)}%`
                          : "0%",
                      background: "#fecaca",
                      borderRadius: "5px 5px 0 0",
                      display: "flex",
                      alignItems: "flex-end",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: "100%",
                        height:
                          row.gross > 0
                            ? `${Math.min(100, (row.paid / row.gross) * 100)}%`
                            : "0%",
                        background: "#16a34a",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div
              style={{
                minWidth: barMinWidth,
                display: "flex",
                gap: barGap,
                marginTop: 4,
              }}
            >
              {chartRows.map((row) => (
                <div
                  key={row.label}
                  style={{
                    flex: 1,
                    textAlign: "center",
                    fontSize: 8,
                    color: "#94a3b8",
                  }}
                >
                  {row.short}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* DETAIL */}

      {(monthlyRows.length > 0 || yearlyRows.length > 0) &&
        periodList.length > 0 && (
          <div className="report-table-wrapper">
            <table className="report-table">
              <thead>
                <tr>
                  <th>{type === "Bulanan" ? "Tanggal" : "Bulan"}</th>
                  <th>Transaksi</th>
                  <th>Total Nilai</th>
                  <th>Lunas</th>
                  <th>Belum Dibayar</th>
                </tr>
              </thead>

              <tbody>
                {detailRows.map((row) => (
                  <tr key={row.label}>
                    <td>{row.label}</td>
                    <td>{row.count}</td>
                    <td>{formatRupiah(row.gross)}</td>
                    <td style={{ color: "#15803d", fontWeight: 800 }}>
                      {formatRupiah(row.paid)}
                    </td>
                    <td style={{ color: "#b91c1c", fontWeight: 800 }}>
                      {formatRupiah(row.unpaid)}
                    </td>
                  </tr>
                ))}

                <tr className="total-row">
                  <td>TOTAL</td>
                  <td>{summary.count}</td>
                  <td>{formatRupiah(summary.gross)}</td>
                  <td>{formatRupiah(summary.paid)}</td>
                  <td>{formatRupiah(summary.unpaid)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

      {/* SERVICE + PAYMENT */}

      {periodList.length > 0 && (
        <div className="report-grid-two">
          <BreakdownCard
            title="Rekap Per Layanan"
            items={serviceRows}
            total={summary.gross}
          />

          <BreakdownCard
            title="Rekap Per Metode Pembayaran"
            items={paymentRows}
            total={summary.gross}
          />
        </div>
      )}

      {/* DAILY TRANSACTION */}

      {type === "Harian" && dailyTransactions.length > 0 && (
        <div className="report-table-wrapper" style={{ marginTop: 16 }}>
          <table className="report-table">
            <thead>
              <tr>
                <th>Jam</th>
                <th>Invoice</th>
                <th>Pelanggan</th>
                <th>Layanan</th>
                <th>Total</th>
                <th>Pembayaran</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {dailyTransactions.map((order, index) => (
                <tr key={order.id || `${order.invoice || "trx"}-${index}`}>
                  <td>
                    {pad(order._date.getHours())}:{pad(order._date.getMinutes())}
                  </td>
                  <td>{order.invoice || "-"}</td>
                  <td>{order.customerName || "-"}</td>
                  <td>{order.service || "-"}</td>
                  <td style={{ color: "#dc2626", fontWeight: 800 }}>
                    {formatRupiah(order.total)}
                  </td>
                  <td>
                    {order.paymentMethod || "Cash"} •{" "}
                    {order.paymentStatus || "Belum Bayar"}
                  </td>
                  <td>
                    <StatusBadge status={order.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ANNUAL OVERVIEW */}

      <div className="annual-overview">
        <div className="annual-title">Rekap Tahunan {REPORT_RANGE_LABEL}</div>

        <div className="annual-subtitle">
          Semua tahun tetap ditampilkan, termasuk tahun yang belum memiliki
          transaksi.
        </div>

        <div className="annual-grid">
          {annualOverview.map((item) => (
            <button
              type="button"
              key={item.year}
              className={item.year === year ? "annual-card active" : "annual-card"}
              onClick={() => {
                setType("Tahunan");
                setYear(item.year);
              }}
            >
              <div className="annual-year">{item.year}</div>
              <div className="annual-number">{item.count}</div>
              <div className="annual-money">{formatRupiah(item.gross)}</div>
              <div className="annual-small">Lunas {formatRupiah(item.paid)}</div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* =========================================================
   PRINT RECEIPT
   ========================================================= */

function printReceipt(order) {
  if (!order) return;

  const printWindow = window.open("", "_blank", "width=480,height=750");

  if (!printWindow) {
    alert("Izinkan pop-up browser untuk mencetak nota.");
    return;
  }

  const quantity = Number(order.quantity || order.weight || 0);
  const price = Number(order.price || 0);
  const total = Number(order.total || quantity * price);

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8" />
      <title>Nota ${escapeHtml(order.invoice || order.id)}</title>

      <style>
        @page { size: 80mm auto; margin: 5mm; }
        * { box-sizing: border-box; }
        body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #111827; font-size: 10px; }
        .receipt { width: 100%; max-width: 76mm; margin: auto; }
        .logo-wrapper { text-align: left; margin-bottom: 7px; }
        .logo { width: 42px; height: 42px; object-fit: contain; border-radius: 7px; }
        .brand { color: #b91c1c; font-size: 17px; font-weight: 900; letter-spacing: .3px; }
        .tagline { margin-top: 2px; color: #64748b; font-size: 8px; }
        .address { margin-top: 5px; color: #64748b; font-size: 8px; line-height: 1.4; }
        .line { border-top: 1px dashed #94a3b8; margin: 9px 0; }
        .invoice { text-align: left; }
        .invoice strong { color: #dc2626; font-size: 12px; }
        .invoice span { display: block; margin-top: 3px; color: #64748b; font-size: 8px; }
        .customer { margin-top: 8px; line-height: 1.55; }
        .customer strong { font-size: 10px; }
        table { width: 100%; border-collapse: collapse; margin-top: 8px; }
        th, td { padding: 4px 0; text-align: left; vertical-align: top; }
        th { color: #64748b; font-size: 8px; border-bottom: 1px solid #e5e7eb; }
        td { font-size: 9px; }
        .right { text-align: right; }
        .total-row td { padding-top: 7px; border-top: 1px solid #111827; font-size: 12px; font-weight: 900; }
        .payment { margin-top: 8px; padding: 7px; border: 1px solid #e5e7eb; border-radius: 5px; background: #f8fafc; line-height: 1.6; }
        .payment strong { color: #dc2626; }
        .note { margin-top: 8px; padding: 7px; border: 1px dashed #cbd5e1; border-radius: 5px; font-size: 8px; line-height: 1.5; }
        .footer { margin-top: 12px; padding-top: 8px; border-top: 1px dashed #94a3b8; text-align: center; color: #64748b; font-size: 8px; line-height: 1.5; }
      </style>
    </head>

    <body>
      <div class="receipt">
        <div class="logo-wrapper">
          <img src="${LogoRachma}" class="logo" alt="Rachma Laundry" />
        </div>

        <div class="brand">RACHMA LAUNDRY</div>
        <div class="tagline">CEPAT • RAPI • TERPERCAYA</div>
        <div class="address">Laundry & Laundry Digital Service</div>

        <div class="line"></div>

        <div class="invoice">
          <strong>${escapeHtml(order.invoice || "-")}</strong>
          <span>ID: ${escapeHtml(order.id || "-")}</span>
          <span>${escapeHtml(formatDateTime(order.createdAt || order.date))}</span>
        </div>

        <div class="customer">
          <strong>${escapeHtml(order.customerName || "Pelanggan")}</strong>
          <br />
          ${escapeHtml(order.customerPhone || "-")}
          ${
            order.customerAddress || order.address
              ? `<br />${escapeHtml(order.customerAddress || order.address)}`
              : ""
          }
        </div>

        <div class="line"></div>

        <table>
          <thead>
            <tr>
              <th>Layanan</th>
              <th>Qty</th>
              <th class="right">Total</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>
                ${escapeHtml(order.service || "-")}
                <br />
                <small>${formatRupiah(price)}/${escapeHtml(order.unit || "Kg")}</small>
              </td>

              <td>${quantity} ${escapeHtml(order.unit || "Kg")}</td>

              <td class="right">${formatRupiah(total)}</td>
            </tr>

            <tr class="total-row">
              <td colspan="2">TOTAL</td>
              <td class="right">${formatRupiah(total)}</td>
            </tr>
          </tbody>
        </table>

        <div class="payment">
          Metode: <strong>${escapeHtml(order.paymentMethod || "Cash")}</strong>
          <br />
          Status: ${escapeHtml(order.paymentStatus || "Belum Bayar")}
          <br />
          Order: ${escapeHtml(order.status || "-")}
        </div>

        ${
          order.note || order.customerNote
            ? `
              <div class="note">
                <strong>Catatan:</strong>
                <br />
                ${escapeHtml(order.note || order.customerNote)}
              </div>
            `
            : ""
        }

        <div class="footer">
          Terima kasih telah menggunakan
          <br />
          <strong>Rachma Laundry</strong>
          <br />
          Simpan nota ini sebagai bukti transaksi.
        </div>
      </div>
    </body>
    </html>
  `);

  printWindow.document.close();
  printWindow.focus();

  // Tunggu logo selesai dimuat sebelum print (fallback 2 detik)
  let printed = false;
  const triggerPrint = () => {
    if (printed) return;
    printed = true;
    printWindow.print();
  };

  const logoImg = printWindow.document.querySelector("img.logo");

  if (logoImg && !logoImg.complete) {
    logoImg.onload = triggerPrint;
    logoImg.onerror = triggerPrint;
    setTimeout(triggerPrint, 2000);
  } else {
    setTimeout(triggerPrint, 300);
  }
}

/* =========================================================
   REPORT STAT
   ========================================================= */

function ReportStat({ title, value, hint, accent = "#111827" }) {
  return (
    <div className="report-stat">
      <div className="report-stat-title">{title}</div>

      <strong className="report-stat-value" style={{ color: accent }}>
        {value}
      </strong>

      <div className="report-stat-hint">{hint}</div>
    </div>
  );
}

/* =========================================================
   BREAKDOWN
   ========================================================= */

function BreakdownCard({ title, items, total }) {
  return (
    <div className="breakdown-card">
      <div className="breakdown-title">{title}</div>

      <div className="breakdown-list">
        {items.map((item) => {
          const share = total > 0 ? (item.gross / total) * 100 : 0;

          return (
            <div key={item.label}>
              <div className="breakdown-top">
                <span className="breakdown-name">
                  {item.label}{" "}
                  <span style={{ color: "#94a3b8", fontWeight: 500 }}>
                    ({item.count}x)
                  </span>
                </span>

                <strong className="breakdown-value">
                  {formatRupiah(item.gross)}
                </strong>
              </div>

              <div className="breakdown-bar">
                <div
                  className="breakdown-fill"
                  style={{ width: `${Math.min(100, share)}%` }}
                />
              </div>

              <div className="breakdown-meta">
                {share.toFixed(1)}% • Lunas {formatRupiah(item.paid)}
              </div>
            </div>
          );
        })}

        {items.length === 0 && (
          <div style={{ color: "#94a3b8", fontSize: 10 }}>Belum ada data.</div>
        )}
      </div>
    </div>
  );
}

/* =========================================================
   MODAL
   ========================================================= */

function Modal({ title, subtitle, children, onClose, maxWidth = 560 }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-box"
        style={{ maxWidth }}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <div>
            <div className="modal-kicker">RACHMA LAUNDRY</div>
            <h2 className="modal-title">{title}</h2>
            <p className="modal-subtitle">{subtitle}</p>
          </div>

          <button type="button" className="close-button" onClick={onClose}>
            <X size={17} />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
}

/* =========================================================
   INFO LIST
   ========================================================= */

function InfoList({ rows }) {
  return (
    <div className="info-list">
      {rows.map(([icon, label, value]) => (
        <div key={label} className="info-row">
          <div className="info-icon">
            {React.cloneElement(icon, { size: 15 })}
          </div>

          <div className="info-content">
            <div className="info-label">{label}</div>
            <div className="info-value">{value || "-"}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* =========================================================
   FORM INPUT
   ========================================================= */

function FormInput({
  label,
  value,
  onChange,
  type = "text",
  icon,
  required = false,
  list,
}) {
  return (
    <div className="form-field">
      <label>
        {label}
        {required && <span style={{ color: "#dc2626" }}> *</span>}
      </label>

      <div className="form-input-wrapper">
        {icon}

        <input
          type={type}
          required={required}
          list={list}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
    </div>
  );
}

/* =========================================================
   FORM SELECT
   ========================================================= */

function FormSelect({ label, value, onChange, options }) {
  return (
    <div className="form-field">
      <label>{label}</label>

      <select
        className="form-select"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );
}

/* =========================================================
   MODAL BUTTONS
   ========================================================= */

function ModalButtons({ submitText, onCancel }) {
  return (
    <div className="modal-actions">
      <button type="button" className="modal-secondary" onClick={onCancel}>
        Batal
      </button>

      <button type="submit" className="modal-success">
        <Check size={15} />
        {submitText}
      </button>
    </div>
  );
}

/* =========================================================
   STAT
   ========================================================= */

function Stat({ icon, title, value }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{React.cloneElement(icon, { size: 18 })}</div>
      <div className="stat-title">{title}</div>
      <strong className="stat-value">{value}</strong>
    </div>
  );
}

/* =========================================================
   MENU CARD
   ========================================================= */

function MenuCard({ icon, title, description, onClick }) {
  return (
    <button type="button" className="menu-card" onClick={onClick}>
      <div className="menu-icon">{React.cloneElement(icon, { size: 18 })}</div>
      <div className="menu-title">{title}</div>
      <p className="menu-description">{description}</p>
    </button>
  );
}

/* =========================================================
   STATUS BADGE
   ========================================================= */

function StatusBadge({ status }) {
  const normalized = String(status || "").toLowerCase();

  let background = "#f1f5f9";
  let color = "#475569";

  if (
    normalized.includes("selesai") ||
    normalized.includes("approved") ||
    normalized.includes("disetujui")
  ) {
    background = "#dcfce7";
    color = "#15803d";
  }

  if (normalized.includes("menunggu")) {
    background = "#fef3c7";
    color = "#92400e";
  }

  if (normalized.includes("proses")) {
    background = "#dbeafe";
    color = "#1d4ed8";
  }

  if (normalized.includes("batal")) {
    background = "#fee2e2";
    color = "#b91c1c";
  }

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "5px 8px",
        borderRadius: 999,
        background,
        color,
        fontSize: 9,
        fontWeight: 850,
        whiteSpace: "nowrap",
      }}
    >
      {status || "Belum Diproses"}
    </span>
  );
}

/* =========================================================
   PAYMENT BADGE
   ========================================================= */

function PaymentBadge({ method }) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: "5px 7px",
        borderRadius: 7,
        background: "#f1f5f9",
        color: "#475569",
        fontSize: 9,
        fontWeight: 750,
      }}
    >
      <WalletCards size={11} />
      {method || "Cash"}
    </span>
  );
}

/* =========================================================
   PAYMENT STATUS
   ========================================================= */

function PaymentStatusBadge({ status }) {
  let background = "#fee2e2";
  let color = "#b91c1c";

  if (status === "DP") {
    background = "#fef3c7";
    color = "#92400e";
  }

  if (status === "Lunas") {
    background = "#dcfce7";
    color = "#15803d";
  }

  return (
    <span
      style={{
        display: "inline-flex",
        padding: "4px 6px",
        borderRadius: 999,
        background,
        color,
        fontSize: 8,
        fontWeight: 850,
      }}
    >
      {status || "Belum Bayar"}
    </span>
  );
}

/* =========================================================
   TABLE
   ========================================================= */

function Th({ children }) {
  return <th>{children}</th>;
}

function Td({ children }) {
  return <td>{children}</td>;
}
