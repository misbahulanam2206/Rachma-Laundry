import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Banknote, BarChart3, Camera, Check, CheckCircle2,
  Clock3, CreditCard, Eye, EyeOff, FileText, Lock,
  LogOut, Mail, MapPin, Package, Phone, Plus, Printer,
  QrCode, RefreshCw, Search, ShoppingBag, Smartphone,
  Trash2, User as UserIcon, WalletCards, X, XCircle,
} from "lucide-react";

import LogoRachma from "../../assets/logo.jpg";
import BannerLaundry from "../../assets/harga-laundry.jpg";
import ServicesBackground from "../../assets/Information.jpeg";
import "./kasirDashboard.css";

const ORDER_KEYS = [
  "rl_orders",
  "rachma_orders",
  "rachma_demo_orders",
  "orders",
];

const USER_KEYS = ["users", "rachma_demo_users"];

const PAYMENT_OPTIONS = [
  { value: "Tunai", label: "Tunai", icon: Banknote, color: "#16a34a" },
  { value: "QRIS", label: "QRIS", icon: QrCode, color: "#7c3aed" },
  { value: "Transfer Bank", label: "Transfer Bank", icon: CreditCard, color: "#2563eb" },
  { value: "GoPay", label: "GoPay", icon: Smartphone, color: "#0891b2" },
  { value: "OVO", label: "OVO", icon: WalletCards, color: "#7c3aed" },
  { value: "DANA", label: "DANA", icon: WalletCards, color: "#0284c7" },
  { value: "ShopeePay", label: "ShopeePay", icon: WalletCards, color: "#f97316" },
  { value: "LinkAja", label: "LinkAja", icon: WalletCards, color: "#dc2626" },
  { value: "Indomaret", label: "Indomaret", icon: WalletCards, color: "#2563eb" },
  { value: "Alfamart", label: "Alfamart", icon: WalletCards, color: "#dc2626" },
  { value: "Kartu Kredit", label: "Kartu Kredit", icon: CreditCard, color: "#6b7280" },
];

const SERVICES = [
  { name: "Cuci Kering + Setrika", price: 7000, unit: "Kg" },
  { name: "Cuci Express 6 Jam", price: 15000, unit: "Kg" },
  { name: "Bed Cover / Selimut", price: 25000, unit: "Pcs" },
  { name: "Kasur Palembang", price: 30000, unit: "Pcs" },
  { name: "Karpet / Permadani", price: 20000, unit: "Pcs" },
  { name: "Cuci Sepatu", price: 25000, unit: "Pcs" },
  { name: "Cuci Tas", price: 25000, unit: "Pcs" },
  { name: "Jaket", price: 20000, unit: "Pcs" },
  { name: "Kemeja", price: 10000, unit: "Pcs" },
  { name: "Celana", price: 15000, unit: "Pcs" },
  { name: "Kaos", price: 10000, unit: "Pcs" },
  { name: "Baju Muslim / Gamis", price: 15000, unit: "Pcs" },

];

function readArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function readObject(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "{}");
    return value && typeof value === "object" && !Array.isArray(value)
      ? value
      : {};
  } catch {
    return {};
  }
}

function toCustomerStatus(status) {
  const value = String(status || "").trim().toLowerCase();
  if (["baru", "menunggu kasir", "menunggu", "menunggu persetujuan", "disetujui"].includes(value)) return "baru";
  if (["dicuci", "pencucian", "pengeringan", "sedang dicuci", "diproses"].includes(value)) return "dicuci";
  if (["disetrika", "setrika"].includes(value)) return "disetrika";
  if (["siap", "siap diambil"].includes(value)) return "siap";
  if (["selesai"].includes(value)) return "selesai";
  if (["batal", "dibatalkan"].includes(value)) return "batal";
  if (["baru masuk"].includes(value)) return "baru";
  if (["diproses"].includes(value)) return "dicuci";
  if (["sedang dicuci"].includes(value)) return "dicuci";
  return value || "baru";
}

function toCashierStatus(status) {
  const value = String(status || "").trim();
  const lower = value.toLowerCase();
  const statuses = {
    baru: "Menunggu Kasir",
    menunggu: "Menunggu Kasir",
    "menunggu persetujuan": "Menunggu Kasir",
    disetujui: "Disetujui",
    dicuci: "Pencucian",
    pencucian: "Pencucian",
    pengeringan: "Pengeringan",
    disetrika: "Setrika",
    setrika: "Setrika",
    siap: "Siap Diambil",
    "siap diambil": "Siap Diambil",
    selesai: "Selesai",
    batal: "Dibatalkan",
    dibatalkan: "Dibatalkan",
    "baru masuk": "Menunggu Kasir",
    "sedang dicuci": "Pencucian",
    diproses: "Pencucian",
  };
  return statuses[lower] || value || "Menunggu Kasir";
}

function toPaymentStatus(order) {
  const raw = String(
    order.paymentStatus || order.statusPembayaran || order.bayar || ""
  ).trim().toLowerCase();

  return ["lunas", "paid", "sudah dibayar"].includes(raw)
    ? "Lunas"
    : "Belum Dibayar";
}

function normalizeOrder(order, index = 0) {
  const paymentMethod =
    order.paymentMethod ||
    order.payment ||
    order.metodePembayaran ||
    order.metode ||
    "Tunai";

  return {
    ...order,
    id: order.id || order.id_order || order.orderId || order.nota ||
      `RL-${String(index + 1).padStart(3, "0")}`,
    nota: order.nota || order.id || order.id_order || order.orderId || "",
    customerName: order.customerName || order.pelanggan || order.nama ||
      order.customer || order.namaPelanggan || "Pelanggan",
    phone: order.phone || order.telepon || order.no_whatsapp ||
      order.noWhatsapp || order.whatsapp || "",
    service: order.service || order.layanan || order.namaLayanan ||
      "Layanan Laundry",
    qty: Number(order.qty || order.jumlah || order.berat ||
      order.quantity || 1) || 1,
    unit: order.unit || order.satuan || "Kg",
    total: Number(order.total || order.totalHarga ||
      order.hargaTotal || order.amount || 0) || 0,
    status: toCashierStatus(order.status || order.statusOrder),
    paymentMethod,
    payment: paymentMethod,
    metodePembayaran: paymentMethod,
    paymentStatus: toPaymentStatus(order),
    address: order.address || order.alamat || "",
    delivery: order.delivery || order.antarJemput || "Diantar sendiri",
    notes: order.notes || order.catatan || "",
    createdAt: order.createdAt || order.tanggal ||
      order.created_at || new Date().toISOString(),
    updatedAt: order.updatedAt || new Date().toISOString(),
  };
}

function getOrders() {
  const merged = [];

  ORDER_KEYS.forEach((key) => {
    readArray(key).forEach((item) => {
      const normalized = normalizeOrder(item, merged.length);
      const index = merged.findIndex(
        (order) => String(order.id) === String(normalized.id)
      );

      if (index === -1) {
        merged.push(normalized);
      } else if (key === "rl_orders") {
        merged[index] = normalized;
      }
    });
  });

  return merged;
}

function saveOrders(orders) {
  const cleanOrders = orders.map((order, index) =>
    normalizeOrder(order, index)
  );

  ["rachma_orders", "rachma_demo_orders", "orders"].forEach((key) => {
    localStorage.setItem(key, JSON.stringify(cleanOrders));
  });

  const customerOrders = cleanOrders.map((order) => ({
    ...order,
    id: order.id,
    nota: order.nota || order.id,
    pelanggan: order.customerName,
    telepon: order.phone,
    layanan: order.service,
    jumlah: order.qty,
    satuan: order.unit,
    total: Number(order.total || 0),
    status: toCustomerStatus(order.status),
    bayar: order.paymentStatus === "Lunas" ? "lunas" : "belum",
    metode: order.paymentMethod || "",
    estimasi: order.estimasi || order.estimatedAt || "",
    catatan: order.notes || "",
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  }));

  localStorage.setItem("rl_orders", JSON.stringify(customerOrders));
  window.dispatchEvent(new Event("rachma-orders-changed"));
  window.dispatchEvent(new Event("rl-store-change"));
}

function getCustomers() {
  const customers = [];

  USER_KEYS.forEach((key) => {
    readArray(key).forEach((user) => {
      const role = String(user.role || user.userRole || "pelanggan").toLowerCase();

      if (["pelanggan", "masyarakat", "customer", "user"].includes(role)) {
        const name = user.nama || user.name || user.customerName;
        if (name) {
          customers.push({
            name,
            phone: user.phone || user.no_whatsapp || user.noWhatsapp || user.telepon || "",
            address: user.alamat || user.address || "",
          });
        }
      }
    });
  });

  return customers;
}

function getUserName(user) {
  return user?.nama || user?.name || "Kasir";
}

function getUserPhone(user) {
  return user?.phone || user?.no_whatsapp || user?.noWhatsapp ||
    user?.telepon || user?.whatsapp || "";
}

function getUserAddress(user) {
  return user?.alamat || user?.address || "";
}

function getUserPhoto(user) {
  return user?.foto || user?.photo || user?.avatar || "";
}

function getInitials(name) {
  const parts = String(name || "K").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "K";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function normalizePhone(value) {
  let digits = String(value || "").replace(/[^\d+]/g, "");
  if (digits.startsWith("+62")) digits = "0" + digits.slice(3);
  else if (digits.startsWith("62")) digits = "0" + digits.slice(2);
  return digits.replace(/\D/g, "");
}

function isValidPhone(value) {
  return /^08\d{8,12}$/.test(normalizePhone(value));
}

function isValidEmail(value) {
  return !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function resizeImage(file, size = 256) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file."));

    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("File bukan gambar."));

      img.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        const min = Math.min(img.width, img.height);
        ctx.drawImage(
          img,
          (img.width - min) / 2,
          (img.height - min) / 2,
          min,
          min,
          0,
          0,
          size,
          size
        );
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };

      img.src = reader.result;
    };

    reader.readAsDataURL(file);
  });
}

function persistProfile(oldUser, newUser) {
  localStorage.setItem("user", JSON.stringify(newUser));

  const session = readObject("rachma_session");
  if (Object.keys(session).length) {
    const nextSession = { ...session };

    if (session.user && typeof session.user === "object") {
      nextSession.user = { ...session.user, ...newUser };
    } else {
      Object.assign(nextSession, newUser);
    }

    localStorage.setItem("rachma_session", JSON.stringify(nextSession));
  }

  USER_KEYS.forEach((key) => {
    const list = readArray(key);
    if (!list.length) return;

    const next = list.map((item) => {
      const sameId = oldUser.id != null && item.id != null &&
        String(item.id) === String(oldUser.id);
      const sameUsername = oldUser.username && item.username === oldUser.username;
      const sameEmail = oldUser.email && item.email === oldUser.email;
      const sameName = !oldUser.id && !oldUser.username && !oldUser.email &&
        getUserName(item) === getUserName(oldUser);

      if (sameId || sameUsername || sameEmail || sameName) {
        return {
          ...item,
          nama: newUser.nama,
          name: newUser.nama,
          phone: newUser.phone,
          no_whatsapp: newUser.phone,
          noWhatsapp: newUser.phone,
          telepon: newUser.phone,
          email: newUser.email,
          alamat: newUser.alamat,
          address: newUser.alamat,
          foto: newUser.foto,
          ...(newUser.password ? { password: newUser.password } : {}),
        };
      }

      return item;
    });

    localStorage.setItem(key, JSON.stringify(next));
  });

  window.dispatchEvent(new Event("rachma-session-changed"));
}

function formatRupiah(value) {
  return Number(value || 0).toLocaleString("id-ID");
}

function getPayment(order) {
  return order.paymentMethod || order.payment ||
    order.metodePembayaran || "Tunai";
}

function isToday(date) {
  if (!date) return false;
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return false;

  const now = new Date();
  return parsed.getFullYear() === now.getFullYear() &&
    parsed.getMonth() === now.getMonth() &&
    parsed.getDate() === now.getDate();
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export default function KasirDashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState({});
  const [orders, setOrders] = useState(() => getOrders());
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua");
  const [paymentFilter, setPaymentFilter] = useState("Semua");
  const [showTransaction, setShowTransaction] = useState(false);
  const [paymentModal, setPaymentModal] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [toast, setToast] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    try {
      setUser(JSON.parse(localStorage.getItem("user") || "{}"));
    } catch {
      setUser({});
    }
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(""), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const refresh = () => setOrders(getOrders());
    window.addEventListener("rachma-orders-changed", refresh);
    window.addEventListener("rl-store-change", refresh);
    window.addEventListener("storage", refresh);

    const interval = setInterval(refresh, 2000);

    return () => {
      window.removeEventListener("rachma-orders-changed", refresh);
      window.removeEventListener("rl-store-change", refresh);
      window.removeEventListener("storage", refresh);
      clearInterval(interval);
    };
  }, []);

  const refreshOrders = () => {
    setRefreshing(true);
    setOrders(getOrders());
    setTimeout(() => setRefreshing(false), 400);
  };

  const incoming = orders.filter((o) =>
    ["Menunggu Kasir", "Menunggu"].includes(o.status)
  );

  const processing = orders.filter((o) =>
    ["Disetujui", "Pencucian", "Pengeringan", "Setrika", "Diproses"].includes(o.status)
  );

  const finished = orders.filter((o) =>
    ["Siap Diambil", "Selesai"].includes(o.status)
  );

  const todayOrders = orders.filter((o) => isToday(o.createdAt));
  const paidOrders = orders.filter((o) => o.paymentStatus === "Lunas");
  const unpaidOrders = orders.filter((o) => o.paymentStatus !== "Lunas");

  const revenue = paidOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);
  const todayRevenue = todayOrders
    .filter((o) => o.paymentStatus === "Lunas")
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  const filteredOrders = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return orders.filter((order) => {
      const searchable = [
        order.id,
        order.customerName,
        order.phone,
        order.service,
        order.status,
        getPayment(order),
      ].join(" ").toLowerCase();

      return (!keyword || searchable.includes(keyword)) &&
        (statusFilter === "Semua" || order.status === statusFilter) &&
        (paymentFilter === "Semua" || getPayment(order) === paymentFilter);
    });
  }, [orders, search, statusFilter, paymentFilter]);

  const updateStatus = (orderId, status) => {
    const updated = orders.map((order) =>
      order.id === orderId
        ? {
            ...order,
            status,
            approvedBy: getUserName(user),
            updatedAt: new Date().toISOString(),
          }
        : order
    );

    saveOrders(updated);
    setOrders(updated);
    setToast(`Status order diperbarui: ${status}`);
  };

  const savePayment = (orderId, paymentMethod, paymentStatus) => {
    const updated = orders.map((order) =>
      order.id === orderId
        ? {
            ...order,
            paymentMethod,
            payment: paymentMethod,
            metodePembayaran: paymentMethod,
            paymentStatus,
            statusPembayaran: paymentStatus,
            bayar: paymentStatus === "Lunas" ? "lunas" : "belum",
            metode: paymentMethod,
            paymentUpdatedBy: getUserName(user),
            updatedAt: new Date().toISOString(),
          }
        : order
    );

    saveOrders(updated);
    setOrders(updated);
    setPaymentModal(null);
    setToast("Pembayaran berhasil diperbarui.");
  };

  const saveProfile = (profile) => {
    const next = {
      ...user,
      nama: profile.nama,
      name: profile.nama,
      username: profile.username,
      phone: profile.phone,
      no_whatsapp: profile.phone,
      noWhatsapp: profile.phone,
      telepon: profile.phone,
      email: profile.email,
      alamat: profile.alamat,
      address: profile.alamat,
      foto: profile.foto,
      profileUpdatedAt: new Date().toISOString(),
    };

    if (profile.newPassword) next.password = profile.newPassword;

    persistProfile(user, next);
    setUser(next);
    setShowProfile(false);
    setToast("Profil berhasil disimpan.");
  };

  const createTransaction = (form) => {
    const id = `RL${Date.now().toString().slice(-6)}`;
    const now = new Date().toISOString();

    const newOrder = {
      id,
      id_order: id,
      nota: id,
      customerName: form.customerName,
      nama: form.customerName,
      pelanggan: form.customerName,
      phone: form.phone,
      no_whatsapp: form.phone,
      telepon: form.phone,
      service: form.service,
      layanan: form.service,
      qty: Number(form.qty),
      jumlah: Number(form.qty),
      unit: form.unit,
      satuan: form.unit,
      total: Number(form.total),
      status: "Menunggu Kasir",
      paymentMethod: form.paymentMethod,
      payment: form.paymentMethod,
      metodePembayaran: form.paymentMethod,
      paymentStatus: form.paymentStatus,
      statusPembayaran: form.paymentStatus,
      bayar: form.paymentStatus === "Lunas" ? "lunas" : "belum",
      metode: form.paymentMethod,
      address: form.address,
      alamat: form.address,
      delivery: form.delivery,
      antarJemput: form.delivery,
      notes: form.notes,
      catatan: form.notes,
      createdAt: now,
      updatedAt: now,
      createdBy: getUserName(user),
    };

    const updated = [newOrder, ...orders];
    saveOrders(updated);
    setOrders(updated);
    setShowTransaction(false);
    setToast("Transaksi baru berhasil dibuat.");
  };

  const printReceipt = (order) => {
    const popup = window.open("", "_blank", "width=520,height=780");

    if (!popup) {
      alert("Popup diblokir. Izinkan popup browser untuk mencetak nota.");
      return;
    }

    const logoUrl = new URL(LogoRachma, window.location.href).href;
    const backgroundUrl = new URL(ServicesBackground, window.location.href).href;
    const createdDate = order.createdAt
      ? new Date(order.createdAt).toLocaleString("id-ID", {
          day: "2-digit", month: "long", year: "numeric",
          hour: "2-digit", minute: "2-digit",
        })
      : "-";

    popup.document.open();
    popup.document.write(`
      <!doctype html>
      <html lang="id">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Nota ${escapeHtml(order.nota || order.id)}</title>
        <style>
          * { box-sizing: border-box; }
          html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          body {
            margin: 0; padding: 22px; background: #f1f5f9;
            color: #1f2937; font-family: Arial, Helvetica, sans-serif;
            -webkit-print-color-adjust: exact; print-color-adjust: exact;
          }
          .receipt {
            position: relative; isolation: isolate; overflow: hidden;
            max-width: 440px; margin: 0 auto; padding: 26px 24px;
            border: 1px solid #fecaca; border-radius: 14px;
            background-color: #fff;
            background-image: linear-gradient(rgba(255,255,255,.88), rgba(255,255,255,.92)), url("${escapeHtml(backgroundUrl)}");
            background-size: cover; background-position: center; background-repeat: no-repeat;
            box-shadow: 0 8px 26px rgba(15,23,42,.10);
          }
          .center { text-align: center; }
          .logo { display: block; width: 82px; height: 82px; object-fit: contain; margin: 0 auto 8px; }
          h2 { margin: 5px 0; color: #b91c1c; font-size: 22px; letter-spacing: .5px; }
          .muted { color: #64748b; font-size: 11px; }
          .subtitle { margin-top: 5px; color: #475569; font-size: 12px; }
          .line { border-top: 1px dashed #9ca3af; margin: 15px 0; }
          .row { display: flex; justify-content: space-between; align-items: flex-start; gap: 14px; margin: 10px 0; font-size: 12px; }
          .row span:first-child { color: #475569; flex: 0 0 42%; }
          .row span:last-child, .row strong { text-align: right; overflow-wrap: anywhere; }
          .row strong { flex: 1; }
          .total { margin-top: 14px; padding: 12px; border: 1px solid #fecaca; border-radius: 9px; background: rgba(255,241,242,.94); color: #b91c1c; font-size: 17px; font-weight: 800; }
          .total span:first-child { color: #991b1b; }
          .payment { padding: 12px; border: 1px solid #e2e8f0; border-radius: 9px; background: rgba(248,250,252,.92); font-size: 12px; line-height: 1.9; }
          .payment-title { margin-bottom: 3px; color: #111827; font-weight: 800; }
          .notes { margin: 13px 0; font-size: 12px; line-height: 1.6; overflow-wrap: anywhere; }
          .thanks { margin: 7px 0 5px; font-size: 12px; font-weight: 700; }
          .footer { margin-top: 10px; text-align: center; }
          @page { size: auto; margin: 8mm; }
          @media print {
            body { padding: 0; background: #fff; }
            .receipt { max-width: none; margin: 0; border-radius: 0; box-shadow: none; break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <main class="receipt">
          <header class="center">
            <img class="logo" src="${escapeHtml(logoUrl)}" alt="Logo Rachma Laundry" />
            <h2>RACHMA LAUNDRY</h2>
            <div class="subtitle">Nota Transaksi Laundry</div>
            <div class="muted">Bersih, rapi, dan terpercaya</div>
          </header>
          <div class="line"></div>
          <div class="row"><span>No. Nota</span><strong>${escapeHtml(order.nota || order.id)}</strong></div>
          <div class="row"><span>Tanggal</span><span>${escapeHtml(createdDate)}</span></div>
          <div class="row"><span>Pelanggan</span><strong>${escapeHtml(order.customerName || "Pelanggan")}</strong></div>
          <div class="row"><span>WhatsApp</span><span>${escapeHtml(order.phone || "-")}</span></div>
          <div class="line"></div>
          <div class="row"><span>Layanan</span><strong>${escapeHtml(order.service || "-")}</strong></div>
          <div class="row"><span>Jumlah</span><span>${escapeHtml(order.qty ?? "-")} ${escapeHtml(order.unit || "")}</span></div>
          <div class="row"><span>Antar/Jemput</span><span>${escapeHtml(order.delivery || "Diantar sendiri")}</span></div>
          ${order.address ? `<div class="row"><span>Alamat</span><span>${escapeHtml(order.address)}</span></div>` : ""}
          <div class="row total"><span>Total</span><span>Rp ${formatRupiah(order.total)}</span></div>
          <section class="payment">
            <div class="payment-title">Informasi Pembayaran</div>
            <div>Metode: <strong>${escapeHtml(getPayment(order))}</strong></div>
            <div>Status: <strong>${escapeHtml(order.paymentStatus || "Belum Dibayar")}</strong></div>
          </section>
          ${order.notes ? `<div class="notes"><strong>Catatan:</strong><br />${escapeHtml(order.notes)}</div>` : ""}
          <div class="line"></div>
          <footer class="footer">
            <p class="thanks">Terima kasih telah menggunakan Rachma Laundry!</p>
            <div class="muted">Dicetak oleh ${escapeHtml(getUserName(user))}</div>
          </footer>
        </main>
        <script>
          const images = Array.from(document.images);
          Promise.all(images.map((img) => img.complete ? Promise.resolve() : new Promise((resolve) => {
            img.onload = resolve; img.onerror = resolve;
          }))).then(() => setTimeout(() => { window.focus(); window.print(); }, 350));
        <\/script>
      </body>
      </html>
    `);
    popup.document.close();
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("rachma_session");
    window.dispatchEvent(new Event("rachma-session-changed"));
    navigate("/login", { replace: true });
  };

  const userName = getUserName(user);
  const userPhoto = getUserPhoto(user);
  const userPhone = getUserPhone(user);

  return (
    <div className="kasir-page">
       
<header className="kasir-header">
  <div className="kasir-header-inner">
    <div className="kasir-hero-main">
      <div className="kasir-logo-frame">
        <img src={LogoRachma} alt="Logo Rachma Laundry" />
      </div>
      <div className="kasir-brand-content">
        <div className="brand-small">
          <span className="brand-dot" />
          RACHMA LAUNDRY
        </div>
        <h1>Dashboard Kasir</h1>
        <p>Kelola transaksi, antrean, pembayaran, dan pelanggan dengan mudah.</p>
        <div className="header-badges">
          <span>✦ Cepat</span>
          <span>✓ Bersih</span>
          <span>• Terpercaya</span>
        </div>
      </div>
    </div>

    <div className="kasir-header-poster">
      <img src={BannerLaundry} alt="Informasi Rachma Laundry" />
    </div>

    <div className="header-actions">
      <button
        type="button"
        className="kasir-user"
        onClick={() => setShowProfile(true)}
        title="Edit profil kasir"
      >
        <span className="avatar sm">
          {userPhoto ? <img src={userPhoto} alt={userName} /> : getInitials(userName)}
        </span>
        <span className="kasir-user-text">
          <strong>{userName}</strong>
          <small>{userPhone || "Profil Kasir"}</small>
          <span className="edit-profile-label"><UserIcon size={12} /> Edit Profil</span>
        </span>
      </button>
      <button type="button" className="logout-btn" onClick={logout}>
        <LogOut size={17} /> Keluar
      </button>
    </div>
  </div>
</header>


<main className="kasir-main">
        <div className="top-actions">
          <div>
            <h2>Ringkasan Kasir</h2>
            <p>Semua aktivitas transaksi Rachma Laundry.</p>
          </div>
          <button className="new-transaction" onClick={() => setShowTransaction(true)}>
            <Plus size={19} /> Transaksi Baru
          </button>
        </div>

        <div className="stat-grid">
          <StatCard icon={<ShoppingBag />} title="Pesanan Masuk" value={incoming.length} red />
          <StatCard icon={<Clock3 />} title="Sedang Diproses" value={processing.length} />
          <StatCard icon={<CheckCircle2 />} title="Siap / Selesai" value={finished.length} />
          <StatCard icon={<Package />} title="Total Order" value={orders.length} />
          <StatCard icon={<BarChart3 />} title="Omzet Lunas" value={`Rp ${formatRupiah(revenue)}`} money />
          <StatCard icon={<FileText />} title="Belum Dibayar" value={unpaidOrders.length} />
        </div>

        <div className="quick-grid">
          <QuickCard icon={<ShoppingBag size={20} />} title="Order Hari Ini" value={todayOrders.length} />
          <QuickCard icon={<Banknote size={20} />} title="Pendapatan Hari Ini" value={`Rp ${formatRupiah(todayRevenue)}`} green />
          <QuickCard icon={<CreditCard size={20} />} title="Transaksi Lunas" value={paidOrders.length} blue />
        </div>

        <div className="filter-box">
          <div className="search-wrap">
            <Search size={18} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nomor order, pelanggan, WhatsApp, layanan..."
            />
          </div>

          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            {[
              "Semua", "Menunggu Kasir", "Disetujui", "Pencucian",
              "Pengeringan", "Setrika", "Siap Diambil", "Selesai", "Dibatalkan",
            ].map((value) => (
              <option key={value} value={value}>
                {value === "Semua" ? "Semua Status" : value}
              </option>
            ))}
          </select>

          <select value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)}>
            <option value="Semua">Semua Pembayaran</option>
            {PAYMENT_OPTIONS.map((item) => (
              <option key={item.value} value={item.value}>{item.label}</option>
            ))}
          </select>

          <button className="refresh-btn" onClick={refreshOrders}>
            <RefreshCw size={17} className={refreshing ? "spin" : ""} /> Refresh
          </button>
        </div>

        <div className="section-title">
          <div>
            <h2>Daftar Transaksi</h2>
            <span>{filteredOrders.length} transaksi</span>
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="empty-box">
            <Package size={48} />
            <h3>Belum ada transaksi</h3>
            <p>Pesanan pelanggan akan muncul di bagian ini setelah data tersimpan.</p>
            <button onClick={() => setShowTransaction(true)}>
              <Plus size={17} /> Buat Transaksi Baru
            </button>
          </div>
        ) : (
          <div className="order-list">
            {filteredOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onApprove={() => updateStatus(order.id, "Disetujui")}
                onProcess={() => updateStatus(order.id, "Pencucian")}
                onReady={() => updateStatus(order.id, "Siap Diambil")}
                onFinish={() => updateStatus(order.id, "Selesai")}
                onCancel={() => updateStatus(order.id, "Dibatalkan")}
                onPayment={() => setPaymentModal(order)}
                onPrint={() => printReceipt(order)}
              />
            ))}
          </div>
        )}
      </main>

      {showTransaction && (
        <TransactionModal
          customers={getCustomers()}
          onClose={() => setShowTransaction(false)}
          onSave={createTransaction}
        />
      )}

      {paymentModal && (
        <PaymentModal
          order={paymentModal}
          onClose={() => setPaymentModal(null)}
          onSave={savePayment}
        />
      )}

      {showProfile && (
        <ProfileModal
          user={user}
          onClose={() => setShowProfile(false)}
          onSave={saveProfile}
        />
      )}

      {toast && <div className="toast" role="status"><CheckCircle2 size={17} /> {toast}</div>}

      <style>{`
        .kasir-page, .kasir-page * { box-sizing: border-box; }
        .kasir-page {
          min-height: 100vh; background: #f8fafc; color: #111827;
          font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }

        /* HEADER: gambar langsung dari import BannerLaundry */
        .kasir-header {
          position: relative; isolation: isolate; overflow: hidden;
          padding: 28px 24px 24px; color: white;
          background-color: #991b1b;
          background-image:
            linear-gradient(115deg, rgba(127,10,20,.90), rgba(185,15,22,.60)),
            url("${BannerLaundry}");
          background-size: cover;
          background-position: center 40%;
          background-repeat: no-repeat;
        }
        .kasir-header-inner {
          position: relative; z-index: 2; max-width: 1200px; margin: auto;
          display: flex; align-items: flex-start; justify-content: space-between; gap: 20px;
        }
        .kasir-brand-content { flex: 1; min-width: 0; }
        .brand-small { display: flex; align-items: center; gap: 9px; color: #ffe4e6; font-size: 13px; font-weight: 800; letter-spacing: 1px; }
        .brand-dot { width: 9px; height: 9px; border-radius: 50%; background: white; box-shadow: 0 0 0 5px #ffffff25; }
        .kasir-header h1 { margin: 10px 0 8px; font-size: clamp(26px, 3vw, 36px); line-height: 1.15; letter-spacing: -.7px; }
        .kasir-header p { max-width: 580px; margin: 0; color: #fff1f2; font-size: 14px; line-height: 1.65; }
        .header-badges { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
        .header-badges span { padding: 7px 11px; border: 1px solid #ffffff40; border-radius: 999px; background: #ffffff20; font-size: 12px; font-weight: 750; }
        .header-actions { display: flex; align-items: flex-start; gap: 10px; flex-shrink: 0; }
        .kasir-user { display: flex; align-items: center; gap: 10px; min-width: 220px; max-width: 290px; padding: 10px 12px; border: 1px solid #ffffff50; border-radius: 16px; background: #ffffff25; color: white; box-shadow: 0 8px 24px #50001420; cursor: pointer; text-align: left; font-family: inherit; transition: .2s; }
        .kasir-user:hover { transform: translateY(-2px); background: #ffffff35; }
        .kasir-user-text { display: flex; flex: 1; flex-direction: column; gap: 3px; min-width: 0; line-height: 1.25; }
        .kasir-user-text strong, .kasir-user-text small { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .kasir-user-text strong { font-size: 13px; }
        .kasir-user-text small { color: #ffe4e6; font-size: 11px; }
        .edit-profile-label { display: inline-flex; align-items: center; gap: 4px; width: fit-content; margin-top: 3px; padding: 4px 7px; border-radius: 7px; background: white; color: #be123c; font-size: 11px; font-weight: 850; }
        .profile-edit-icon { display: grid; place-items: center; width: 30px; height: 30px; flex-shrink: 0; border-radius: 9px; background: #ffffff30; }
        .avatar { display: inline-flex; align-items: center; justify-content: center; width: 56px; height: 56px; border-radius: 50%; background: #fee2e2; color: #991b1b; overflow: hidden; flex-shrink: 0; font-weight: 900; }
        .avatar.sm { width: 44px; height: 44px; font-size: 14px; border: 2px solid #ffffffcc; }
        .avatar.lg { width: 96px; height: 96px; font-size: 32px; border: 3px solid white; box-shadow: 0 6px 18px #0002; }
        .avatar img { display: block; width: 100%; height: 100%; object-fit: cover; }
        .logout-btn { display: flex; align-items: center; justify-content: center; gap: 7px; min-height: 42px; padding: 11px 14px; border: 1px solid #ffffff80; border-radius: 12px; background: white; color: #be123c; cursor: pointer; font-weight: 800; }
        .logout-btn:hover { background: #fff1f2; color: #9f1239; }

        .kasir-banner { position: relative; z-index: 1; isolation: isolate; display: flex; align-items: center; max-width: 1200px; min-height: 180px; margin: 24px auto 0; overflow: hidden; border: 1px solid #ffffff60; border-radius: 22px; background: #4c051f; box-shadow: 0 14px 32px #50001430; }
        .kasir-banner-image { position: absolute; z-index: 0; inset: 0; display: block; width: 100%; height: 100%; object-fit: cover; object-position: center 45%; }
        .kasir-banner-overlay { position: absolute; z-index: 1; inset: 0; background: linear-gradient(90deg, #4c051fc9 0%, #88133770 55%, #88133720 100%); }
        .kasir-banner-content { position: relative; z-index: 2; max-width: 660px; padding: 25px 30px; color: white; }
        .banner-tag { display: inline-flex; padding: 6px 10px; border: 1px solid #ffffff50; border-radius: 999px; background: #ffffff30; font-size: 10px; font-weight: 900; letter-spacing: 1.3px; }
        .kasir-banner-content h2 { margin: 12px 0 7px; font-size: clamp(21px, 2.6vw, 30px); line-height: 1.2; }
        .kasir-banner-content p { margin: 0; color: #fff1f2; font-size: 14px; }

        .kasir-main { max-width: 1200px; margin: auto; padding: 26px 20px 50px; }
        .top-actions { display: flex; align-items: center; justify-content: space-between; gap: 20px; margin-bottom: 20px; }
        .top-actions h2 { margin: 0 0 4px; font-size: 22px; }
        .top-actions p { margin: 0; color: #64748b; font-size: 14px; }
        .new-transaction, .empty-box button { display: inline-flex; align-items: center; justify-content: center; gap: 7px; border: 0; border-radius: 11px; padding: 12px 16px; background: #dc2626; color: white; cursor: pointer; font-weight: 800; box-shadow: 0 8px 20px #dc26262e; }
        .new-transaction:hover, .empty-box button:hover { background: #b91c1c; }
        .stat-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; margin-bottom: 16px; }
        .stat-card { min-height: 130px; padding: 18px; border: 1px solid #e2e8f0; border-radius: 17px; background: white; box-shadow: 0 4px 14px #0f172a05; }
        .stat-card-icon { display: flex; align-items: center; justify-content: center; width: 39px; height: 39px; margin-bottom: 12px; border-radius: 11px; background: #fff1f2; color: #dc2626; }
        .stat-card-icon.blue { background: #eff6ff; color: #2563eb; }
        .stat-card-icon.green { background: #f0fdf4; color: #16a34a; }
        .stat-card-icon.purple { background: #f5f3ff; color: #7c3aed; }
        .stat-card-title { margin-bottom: 4px; color: #64748b; font-size: 12px; }
        .stat-card-value { color: #111827; font-size: 24px; font-weight: 850; overflow-wrap: anywhere; }
        .stat-card-value.money { font-size: 18px; }
        .quick-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 20px; }
        .quick-card { display: flex; align-items: center; gap: 12px; padding: 15px; border: 1px solid #e2e8f0; border-radius: 15px; background: white; }
        .quick-icon { display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; flex-shrink: 0; border-radius: 11px; background: #fff1f2; color: #dc2626; }
        .quick-icon.green { background: #f0fdf4; color: #16a34a; }
        .quick-icon.blue { background: #eff6ff; color: #2563eb; }
        .quick-card span { display: block; margin-bottom: 3px; color: #64748b; font-size: 12px; }
        .quick-card strong { font-size: 16px; overflow-wrap: anywhere; }
        .filter-box { display: flex; align-items: center; gap: 9px; margin-bottom: 22px; padding: 11px; border: 1px solid #e2e8f0; border-radius: 15px; background: white; }
        .search-wrap { display: flex; align-items: center; flex: 1; gap: 9px; min-width: 200px; color: #94a3b8; }
        .search-wrap input { width: 100%; min-width: 0; border: 0; outline: none; background: transparent; color: #111827; font-size: 14px; }
        .filter-box select { max-width: 100%; padding: 9px 11px; border: 1px solid #e2e8f0; border-radius: 9px; background: white; color: #475569; cursor: pointer; }
        .refresh-btn { display: flex; align-items: center; gap: 6px; padding: 9px 12px; border: 0; border-radius: 9px; background: #fff1f2; color: #dc2626; cursor: pointer; font-weight: 800; white-space: nowrap; }
        .spin { animation: spin .7s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }
        .section-title { display: flex; justify-content: space-between; margin-bottom: 12px; }
        .section-title h2 { margin: 0; font-size: 20px; }
        .section-title span { color: #64748b; font-size: 13px; }
        .order-list { display: grid; gap: 14px; }
        .order-card { padding: 19px; border: 1px solid #e2e8f0; border-radius: 18px; background: white; box-shadow: 0 4px 14px #0f172a05; }
        .order-top { display: flex; justify-content: space-between; gap: 15px; }
        .order-id { font-size: 17px; font-weight: 900; overflow-wrap: anywhere; }
        .customer-name { margin-top: 5px; font-weight: 750; }
        .customer-phone { margin-top: 4px; color: #64748b; font-size: 12px; }
        .order-detail { margin-top: 8px; color: #475569; font-size: 13px; }
        .order-address { margin-top: 6px; color: #64748b; font-size: 12px; }
        .order-right { text-align: right; }
        .status-badge { display: inline-block; padding: 6px 10px; border-radius: 999px; background: #fff1f2; color: #dc2626; font-size: 11px; font-weight: 850; }
        .status-badge.green { background: #dcfce7; color: #166534; }
        .status-badge.gray { background: #f1f5f9; color: #475569; }
        .order-total { margin: 9px 0 0; color: #dc2626; font-size: 19px; }
        .payment-section { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; margin-top: 16px; padding: 13px; border: 1px solid #e2e8f0; border-radius: 13px; background: #f8fafc; }
        .payment-info { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
        .payment-icon { display: flex; align-items: center; justify-content: center; width: 38px; height: 38px; border-radius: 10px; }
        .payment-label { color: #64748b; font-size: 11px; }
        .payment-status { margin-left: 8px; padding: 5px 8px; border-radius: 999px; font-size: 10px; font-weight: 850; }
        .payment-actions, .action-area { display: flex; flex-wrap: wrap; gap: 7px; }
        .action-area { gap: 8px; margin-top: 14px; }
        .small-btn, .print-btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 10px; border: 1px solid #cbd5e1; border-radius: 9px; background: white; color: #334155; cursor: pointer; font-size: 12px; font-weight: 750; }
        .paid-btn { padding: 8px 10px; border: 0; border-radius: 9px; background: #16a34a; color: white; cursor: pointer; font-size: 12px; font-weight: 800; }
        .action-btn { display: inline-flex; align-items: center; gap: 6px; padding: 9px 12px; border: 0; border-radius: 9px; background: #dc2626; color: white; cursor: pointer; font-size: 12px; font-weight: 800; }
        .action-btn.green { background: #16a34a; }
        .action-btn.danger { background: #fee2e2; color: #b91c1c; }
        .print-btn:hover, .small-btn:hover { background: #f8fafc; }
        .empty-box { padding: 50px 25px; border: 1px solid #e2e8f0; border-radius: 18px; background: white; color: #94a3b8; text-align: center; }
        .empty-box h3 { margin: 13px 0 6px; color: #475569; }
        .empty-box p { max-width: 560px; margin: auto; font-size: 13px; line-height: 1.6; }
        .empty-box button { margin-top: 18px; padding: 10px 14px; }

        .modal-overlay { position: fixed; inset: 0; z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 18px; background: #0f172a99; }
        .modal { width: 100%; max-width: 650px; max-height: 92vh; overflow-y: auto; padding: 22px; border-radius: 20px; background: white; box-shadow: 0 25px 70px #0004; }
        .modal-header { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 18px; }
        .modal-header h2 { margin: 0; font-size: 21px; }
        .modal-header p { margin: 4px 0 0; color: #64748b; font-size: 13px; }
        .close-btn { display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; flex-shrink: 0; border: 0; border-radius: 9px; background: #f1f5f9; color: #475569; cursor: pointer; }
        .form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
        .form-group { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
        .form-group.full { grid-column: 1 / -1; }
        .form-group label { color: #334155; font-size: 12px; font-weight: 800; }
        .form-group input, .form-group select, .form-group textarea, .form-group > select { width: 100%; min-width: 0; padding: 10px 11px; border: 1px solid #cbd5e1; border-radius: 10px; outline: none; background: white; font-family: inherit; font-size: 13px; }
        .form-group input:focus, .form-group select:focus, .form-group textarea:focus { border-color: #dc2626; box-shadow: 0 0 0 3px #dc26261f; }
        .form-group textarea { min-height: 80px; resize: vertical; }
        .field-error { color: #b91c1c; font-size: 11px; font-weight: 700; }
        .field-hint { color: #64748b; font-size: 11px; }
        .price-box { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 14px; padding: 13px; border: 1px solid #fecaca; border-radius: 11px; background: #fff1f2; color: #991b1b; }
        .price-box strong { font-size: 20px; }
        .payment-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; margin-top: 8px; }
        .payment-option { padding: 11px 8px; border: 1px solid #e2e8f0; border-radius: 11px; background: white; cursor: pointer; text-align: center; }
        .payment-option.active { border-color: #dc2626; background: #fff1f2; }
        .payment-option-icon { display: flex; align-items: center; justify-content: center; width: 34px; height: 34px; margin: 0 auto 6px; border-radius: 9px; }
        .payment-option strong { font-size: 12px; }
        .modal-footer { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: 9px; margin-top: 20px; }
        .cancel-btn, .save-btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; padding: 10px 14px; border-radius: 10px; cursor: pointer; font-weight: 800; }
        .cancel-btn { border: 1px solid #cbd5e1; background: white; color: #475569; }
        .save-btn { border: 0; background: #dc2626; color: white; }
        .save-btn:hover { background: #b91c1c; }
        .payment-status-options { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
        .status-payment-btn { flex: 1; min-width: 120px; padding: 10px; border: 1px solid #cbd5e1; border-radius: 9px; background: white; cursor: pointer; font-weight: 750; }
        .status-payment-btn.active { border-color: #16a34a; background: #f0fdf4; color: #166534; }
        .profile-top { display: flex; align-items: center; gap: 16px; margin-bottom: 16px; padding: 16px; border: 1px solid #fecaca; border-radius: 14px; background: #fff1f2; }
        .profile-photo-actions { display: flex; flex-direction: column; gap: 8px; }
        .profile-photo-actions strong { font-size: 15px; }
        .profile-photo-actions span { color: #64748b; font-size: 12px; }
        .photo-buttons { display: flex; flex-wrap: wrap; gap: 7px; }
        .section-label { display: flex; align-items: center; flex-wrap: wrap; grid-column: 1 / -1; gap: 7px; margin-top: 6px; padding-top: 14px; border-top: 1px solid #e2e8f0; color: #111827; font-size: 13px; font-weight: 850; }
        .input-icon { position: relative; }
        .input-icon > svg:first-child { position: absolute; top: 50%; left: 11px; transform: translateY(-50%); color: #94a3b8; pointer-events: none; }
        .input-icon input { padding-left: 34px; }
        .eye-btn { position: absolute; top: 50%; right: 8px; display: flex; padding: 4px; transform: translateY(-50%); border: 0; background: transparent; color: #64748b; cursor: pointer; }
        .input-icon.has-eye input { padding-right: 36px; }
        .toast { position: fixed; z-index: 10000; bottom: 24px; left: 50%; display: flex; align-items: center; gap: 8px; max-width: calc(100% - 24px); padding: 12px 18px; transform: translateX(-50%); border-radius: 12px; background: #166534; color: white; box-shadow: 0 14px 34px #0003; font-size: 13px; font-weight: 800; }

        @media (max-width: 800px) {
          .kasir-header-inner, .top-actions { align-items: flex-start; flex-direction: column; }
          .header-actions { width: 100%; }
          .filter-box { flex-wrap: wrap; }
          .search-wrap { flex-basis: 100%; }
          .quick-grid { grid-template-columns: 1fr; }
          .order-top { flex-direction: column; }
          .order-right { text-align: left; }
        }
        @media (max-width: 760px) {
          .kasir-header { padding: 22px 15px 17px; background-position: center; }
          .kasir-header-inner { align-items: stretch; gap: 18px; }
          .kasir-header h1 { font-size: 27px; }
          .kasir-header p { font-size: 13px; }
          .header-actions { align-items: stretch; gap: 8px; }
          .kasir-user { min-width: 0; max-width: none; flex: 1; padding: 8px; gap: 8px; }
          .kasir-user .avatar { width: 40px; height: 40px; }
          .profile-edit-icon { width: 26px; height: 26px; }
          .logout-btn { padding: 0 12px; white-space: nowrap; }
          .kasir-banner { min-height: 180px; margin-top: 18px; border-radius: 17px; }
          .kasir-banner-image { object-position: center; }
          .kasir-banner-overlay { background: linear-gradient(90deg, #4c051fc9, #88133745); }
          .kasir-banner-content { padding: 22px 18px; }
          .kasir-banner-content h2 { font-size: 22px; }
          .kasir-banner-content p { font-size: 12px; }
        }
        @media (max-width: 560px) {
          .kasir-main { padding: 20px 12px 40px; }
          .stat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
          .stat-card { padding: 13px; }
          .stat-card-value { font-size: 21px; }
          .stat-card-value.money { font-size: 16px; }
          .form-grid { grid-template-columns: 1fr; }
          .form-group.full, .section-label { grid-column: auto; }
          .payment-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .new-transaction { width: 100%; }
          .header-actions { justify-content: space-between; }
          .profile-top { flex-direction: column; text-align: center; }
          .photo-buttons { justify-content: center; }
          .modal { padding: 17px; }
          .order-card { padding: 14px; }
        }
        @media (max-width: 390px) {
          .header-actions { flex-wrap: wrap; }
          .kasir-user { flex-basis: 100%; }
          .logout-btn { width: 100%; }
          .header-badges span { font-size: 10px; }
          .filter-box select, .refresh-btn { flex: 1; }
          .stat-card-value { font-size: 19px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .spin { animation: none; }
          .kasir-user { transition: none; }
        }

        /* Header kasir: hero ringkas dengan logo, mengikuti desain dashboard admin */
        .kasir-header {
          padding: 28px 24px;
          background-color: #b91c1c;
          background-image:
            linear-gradient(110deg, rgba(153, 27, 27, .84), rgba(185, 28, 28, .68)),
            url("${BannerLaundry}");
          background-size: cover;
          background-position: center 48%;
          background-repeat: no-repeat;
        }
        .kasir-header-inner {
          max-width: 1200px;
          min-height: 125px;
          align-items: center;
          gap: 28px;
        }
        .kasir-hero-main {
          display: flex;
          align-items: center;
          gap: 18px;
          flex: 1;
          min-width: 0;
        }
        .kasir-header-poster {
          width: 104px;
          height: 148px;
          flex: 0 0 104px;
          overflow: hidden;
          display: grid;
          place-items: center;
          padding: 3px;
          border: 2px solid rgba(255,255,255,.82);
          border-radius: 12px;
          background: #fff;
          box-shadow: 0 10px 26px rgba(69,10,10,.22);
        }
        .kasir-header-poster img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: contain;
          object-position: center;
          border-radius: 8px;
        }
        .kasir-logo-frame {
          display: grid;
          place-items: center;
          width: 94px;
          height: 94px;
          flex: 0 0 94px;
          padding: 7px;
          border: 3px solid rgba(255,255,255,.9);
          border-radius: 24px;
          background: #fff;
          box-shadow: 0 8px 22px rgba(69, 10, 10, .2);
        }
        .kasir-logo-frame img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          border-radius: 15px;
        }
        .kasir-brand-content h1 {
          margin: 7px 0 8px;
          font-size: clamp(27px, 3vw, 36px);
          font-weight: 850;
          letter-spacing: -.8px;
        }
        .kasir-brand-content > p { max-width: 620px; }
        .header-badges { margin-top: 13px; }
        .header-badges span {
          padding: 6px 10px;
          border: 1px solid #ffffff55;
          border-radius: 999px;
          background: #ffffff25;
          backdrop-filter: blur(5px);
        }
        .header-actions { align-items: center; }
        .kasir-user {
          min-width: 0;
          max-width: 245px;
          padding: 8px 10px;
          border-radius: 14px;
          background: #ffffff24;
          backdrop-filter: blur(8px);
        }
        .kasir-user-text strong { max-width: 140px; }
        .profile-edit-icon { display: none; }
        .logout-btn { min-height: 42px; }
        @media (max-width: 800px) {
          .kasir-header-inner { flex-direction: column; align-items: stretch; }
          .header-actions { width: 100%; align-items: center; }
        }
        @media (max-width: 560px) {
          .kasir-header { padding: 20px 14px; }
          .kasir-header-poster { width: 76px; max-width: 76px; height: 108px; flex: 0 0 76px; align-self: flex-start; }
          .kasir-hero-main { align-items: flex-start; gap: 13px; }
          .kasir-logo-frame { width: 70px; height: 70px; flex-basis: 70px; border-radius: 18px; padding: 5px; }
          .kasir-brand-content h1 { margin-top: 8px; font-size: 24px; }
          .brand-small { font-size: 10px; letter-spacing: .7px; }
          .kasir-brand-content > p { font-size: 12px; line-height: 1.45; }
          .header-badges { gap: 5px; margin-top: 10px; }
          .header-badges span { padding: 5px 7px; font-size: 10px; }
          .header-actions { flex-wrap: nowrap; }
          .kasir-user { flex: 1; }
          .logout-btn { padding: 0 10px; }
        }
        @media (max-width: 390px) {
          .kasir-hero-main { gap: 10px; }
          .kasir-logo-frame { width: 58px; height: 58px; flex-basis: 58px; }
          .kasir-brand-content h1 { font-size: 21px; }
          .header-actions { flex-wrap: wrap; }
          .kasir-user, .logout-btn { width: 100%; max-width: none; }
        }
      `}</style>
    </div>
  );
}

function StatCard({ icon, title, value, money, red }) {
  const colorClass = red ? "" :
    title.includes("Omzet") ? "green" :
    title.includes("Belum") ? "purple" : "blue";

  return (
    <div className="stat-card">
      <div className={`stat-card-icon ${colorClass}`}>{icon}</div>
      <div className="stat-card-title">{title}</div>
      <div className={`stat-card-value ${money ? "money" : ""}`}>{value}</div>
    </div>
  );
}

function QuickCard({ icon, title, value, green, blue }) {
  return (
    <div className="quick-card">
      <div className={`quick-icon ${green ? "green" : blue ? "blue" : ""}`}>{icon}</div>
      <div><span>{title}</span><strong>{value}</strong></div>
    </div>
  );
}

function OrderCard({
  order, onApprove, onProcess, onReady, onFinish, onCancel, onPayment, onPrint,
}) {
  const payment = getPayment(order);
  const config = PAYMENT_OPTIONS.find((item) => item.value === payment) || PAYMENT_OPTIONS[0];
  const PaymentIcon = config.icon;
  const paid = order.paymentStatus === "Lunas";

  return (
    <div className="order-card">
      <div className="order-top">
        <div>
          <div className="order-id">{order.id}</div>
          <div className="customer-name">{order.customerName}</div>
          {order.phone && <div className="customer-phone">WhatsApp: {order.phone}</div>}
          <div className="order-detail">{order.service} • {order.qty} {order.unit}</div>
          {order.address && (
            <div className="order-address">
              {order.delivery === "Antar Jemput" ? "Antar/Jemput: " : "Alamat: "}
              {order.address}
            </div>
          )}
        </div>
        <div className="order-right">
          <span className={`status-badge ${order.status === "Selesai" ? "green" : order.status === "Dibatalkan" ? "gray" : ""}`}>
            {order.status}
          </span>
          <h3 className="order-total">Rp {formatRupiah(order.total)}</h3>
        </div>
      </div>

      <div className="payment-section">
        <div className="payment-info">
          <div className="payment-icon" style={{ background: `${config.color}15`, color: config.color }}>
            <PaymentIcon size={18} />
          </div>
          <div><div className="payment-label">Metode Pembayaran</div><strong>{payment}</strong></div>
          <span className="payment-status" style={{
            background: paid ? "#dcfce7" : "#fef3c7",
            color: paid ? "#166534" : "#92400e",
          }}>
            {order.paymentStatus}
          </span>
        </div>
        <div className="payment-actions">
          <button className="small-btn" onClick={onPayment}><CreditCard size={14} /> Atur Pembayaran</button>
        </div>
      </div>

      <div className="action-area">
        {order.status === "Menunggu Kasir" && <>
          <button className="action-btn" onClick={onApprove}><CheckCircle2 size={15} /> Approve</button>
          <button className="action-btn danger" onClick={onCancel}><XCircle size={15} /> Tolak</button>
        </>}
        {order.status === "Disetujui" && (
          <button className="action-btn" onClick={onProcess}><ShoppingBag size={15} /> Mulai Cucian</button>
        )}
        {["Pencucian", "Pengeringan", "Setrika"].includes(order.status) && (
          <button className="action-btn" onClick={onReady}><CheckCircle2 size={15} /> Siap Diambil</button>
        )}
        {order.status === "Siap Diambil" && (
          <button className="action-btn green" onClick={onFinish}><Check size={15} /> Tandai Selesai</button>
        )}
        <button className="print-btn" onClick={onPrint}><Printer size={15} /> Cetak Nota</button>
      </div>
    </div>
  );
}

function ProfileModal({ user, onClose, onSave }) {
  const fileRef = useRef(null);
  const [form, setForm] = useState({
    nama: user?.nama || user?.name || "",
    username: user?.username || "",
    phone: getUserPhone(user),
    email: user?.email || "",
    alamat: getUserAddress(user),
    foto: getUserPhoto(user),
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [showPass, setShowPass] = useState(false);
  const [photoError, setPhotoError] = useState("");

  const change = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const pickPhoto = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setPhotoError("File harus berupa gambar JPG/PNG.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Ukuran foto maksimal 5 MB.");
      return;
    }

    try {
      change("foto", await resizeImage(file));
      setPhotoError("");
    } catch (error) {
      setPhotoError(error.message || "Foto gagal diproses.");
    }
  };

  const submit = (event) => {
    event.preventDefault();
    const next = {};

    if (!form.nama.trim()) next.nama = "Nama wajib diisi.";
    if (!form.phone.trim()) next.phone = "Nomor WhatsApp wajib diisi.";
    else if (!isValidPhone(form.phone)) next.phone = "Contoh format: 081234567890";
    if (!isValidEmail(form.email.trim())) next.email = "Format email tidak valid.";

    const wantsPassword = form.oldPassword || form.newPassword || form.confirmPassword;
    if (wantsPassword) {
      if (user?.password && form.oldPassword !== user.password) {
        next.oldPassword = "Password lama tidak sesuai.";
      }
      if (form.newPassword.length < 6) {
        next.newPassword = "Password baru minimal 6 karakter.";
      }
      if (form.newPassword !== form.confirmPassword) {
        next.confirmPassword = "Konfirmasi password tidak sama.";
      }
    }

    setErrors(next);
    if (Object.keys(next).length) return;

    onSave({
      ...form,
      nama: form.nama.trim(),
      username: form.username.trim(),
      phone: normalizePhone(form.phone),
      email: form.email.trim(),
      alamat: form.alamat.trim(),
    });
  };

  return (
    <div className="modal-overlay">
      <form className="modal" onSubmit={submit}>
        <div className="modal-header">
          <div><h2>Edit Profil</h2><p>Ubah data akun kasir Anda.</p></div>
          <button type="button" className="close-btn" onClick={onClose}><X size={19} /></button>
        </div>

        <div className="profile-top">
          <div className="avatar lg">
            {form.foto ? <img src={form.foto} alt="Foto profil" /> : getInitials(form.nama || "Kasir")}
          </div>
          <div className="profile-photo-actions">
            <strong>{form.nama || "Kasir"}</strong>
            <span>JPG/PNG, maksimal 5 MB.</span>
            <div className="photo-buttons">
              <button type="button" className="small-btn" onClick={() => fileRef.current?.click()}>
                <Camera size={14} /> Ganti Foto
              </button>
              {form.foto && (
                <button type="button" className="small-btn" onClick={() => change("foto", "")}>
                  <Trash2 size={14} /> Hapus Foto
                </button>
              )}
            </div>
            {photoError && <span className="field-error">{photoError}</span>}
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickPhoto} />
          </div>
        </div>

        <div className="form-grid">
          <Field label="Nama Lengkap" value={form.nama} onChange={(v) => change("nama", v)} error={errors.nama} />
          <Field label="Username" value={form.username} onChange={(v) => change("username", v)} />
          <Field label="Nomor WhatsApp" value={form.phone} onChange={(v) => change("phone", v)} error={errors.phone} />
          <Field label="Email" type="email" value={form.email} onChange={(v) => change("email", v)} error={errors.email} />
          <Field label="Alamat" value={form.alamat} onChange={(v) => change("alamat", v)} full />

          <div className="section-label"><Lock size={15} /> Ganti Password <span className="field-hint">(kosongkan jika tidak diubah)</span></div>
          <Field label="Password Lama" type={showPass ? "text" : "password"} value={form.oldPassword} onChange={(v) => change("oldPassword", v)} error={errors.oldPassword} full />
          <Field label="Password Baru" type={showPass ? "text" : "password"} value={form.newPassword} onChange={(v) => change("newPassword", v)} error={errors.newPassword} />
          <Field label="Konfirmasi Password" type={showPass ? "text" : "password"} value={form.confirmPassword} onChange={(v) => change("confirmPassword", v)} error={errors.confirmPassword} />
          <div className="form-group full">
            <button type="button" className="small-btn" onClick={() => setShowPass((v) => !v)}>
              {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              {showPass ? "Sembunyikan Password" : "Tampilkan Password"}
            </button>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="cancel-btn" onClick={onClose}>Batal</button>
          <button type="submit" className="save-btn"><Check size={17} /> Simpan Profil</button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, value, onChange, error, type = "text", full = false }) {
  return (
    <div className={`form-group ${full ? "full" : ""}`}>
      <label>{label}</label>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete={type === "password" ? "new-password" : undefined}
      />
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}

function TransactionModal({ customers, onClose, onSave }) {
  const [form, setForm] = useState({
    customerName: "",
    phone: "",
    service: SERVICES[0].name,
    qty: 1,
    unit: SERVICES[0].unit,
    paymentMethod: "Tunai",
    paymentStatus: "Belum Dibayar",
    delivery: "Diantar sendiri",
    address: "",
    notes: "",
    total: SERVICES[0].price,
  });

  const selectedService = SERVICES.find((s) => s.name === form.service) || SERVICES[0];

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      unit: selectedService.unit,
      total: Math.max(0, Number(prev.qty || 0)) * selectedService.price,
    }));
  }, [form.qty, form.service]);

  const change = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const submit = (event) => {
    event.preventDefault();
    if (!form.customerName.trim()) return alert("Nama pelanggan wajib diisi.");
    if (Number(form.qty) <= 0) return alert("Jumlah harus lebih dari 0.");
    onSave({ ...form, customerName: form.customerName.trim() });
  };

  return (
    <div className="modal-overlay">
      <form className="modal" onSubmit={submit}>
        <div className="modal-header">
          <div><h2>Transaksi Baru</h2><p>Buat transaksi langsung dari kasir.</p></div>
          <button type="button" className="close-btn" onClick={onClose}><X size={19} /></button>
        </div>

        {customers.length > 0 && (
          <div className="form-group full" style={{ marginBottom: 14 }}>
            <label>Pilih pelanggan terdaftar</label>
            <select
              defaultValue=""
              onChange={(event) => {
                const customer = customers[Number(event.target.value)];
                if (customer) {
                  setForm((prev) => ({
                    ...prev,
                    customerName: customer.name,
                    phone: customer.phone,
                    address: customer.address,
                  }));
                }
              }}
            >
              <option value="">Pilih pelanggan...</option>
              {customers.map((customer, index) => (
                <option key={`${customer.name}-${index}`} value={index}>
                  {customer.name}{customer.phone ? ` - ${customer.phone}` : ""}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="form-grid">
          <Field label="Nama Pelanggan" value={form.customerName} onChange={(v) => change("customerName", v)} />
          <Field label="Nomor WhatsApp" value={form.phone} onChange={(v) => change("phone", v)} />

          <div className="form-group">
            <label>Layanan</label>
            <select value={form.service} onChange={(e) => change("service", e.target.value)}>
              {SERVICES.map((service) => (
                <option key={service.name} value={service.name}>
                  {service.name} - Rp {formatRupiah(service.price)}/{service.unit}
                </option>
              ))}
            </select>
          </div>

          <Field label="Jumlah" type="number" value={String(form.qty)} onChange={(v) => change("qty", v)} />

          <div className="form-group">
            <label>Antar / Jemput</label>
            <select value={form.delivery} onChange={(e) => change("delivery", e.target.value)}>
              <option>Diantar sendiri</option>
              <option>Antar Jemput</option>
            </select>
          </div>

          <div className="form-group">
            <label>Metode Pembayaran</label>
            <select value={form.paymentMethod} onChange={(e) => change("paymentMethod", e.target.value)}>
              {PAYMENT_OPTIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </div>

          <div className="form-group full">
            <label>Status Pembayaran</label>
            <div className="payment-status-options">
              {["Belum Dibayar", "Lunas"].map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`status-payment-btn ${form.paymentStatus === status ? "active" : ""}`}
                  onClick={() => change("paymentStatus", status)}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <Field label="Alamat" value={form.address} onChange={(v) => change("address", v)} full />
          <div className="form-group full">
            <label>Catatan</label>
            <textarea value={form.notes} onChange={(e) => change("notes", e.target.value)} placeholder="Catatan transaksi..." />
          </div>
        </div>

        <div className="price-box">
          <span>Total Transaksi</span>
          <strong>Rp {formatRupiah(form.total)}</strong>
        </div>

        <div className="modal-footer">
          <button type="button" className="cancel-btn" onClick={onClose}>Batal</button>
          <button type="submit" className="save-btn"><Check size={17} /> Simpan Transaksi</button>
        </div>
      </form>
    </div>
  );
}

function PaymentModal({ order, onClose, onSave }) {
  const [payment, setPayment] = useState(getPayment(order));
  const [status, setStatus] = useState(order.paymentStatus || "Belum Dibayar");

  return (
    <div className="modal-overlay">
      <div className="modal">
        <div className="modal-header">
          <div><h2>Pembayaran</h2><p>Order {order.id} • {order.customerName}</p></div>
          <button type="button" className="close-btn" onClick={onClose}><X size={19} /></button>
        </div>

        <div className="price-box">
          <span>Total Pembayaran</span>
          <strong>Rp {formatRupiah(order.total)}</strong>
        </div>

        <div style={{ marginTop: 18, fontWeight: 800, fontSize: 13 }}>Pilih Metode Pembayaran</div>
        <div className="payment-grid">
          {PAYMENT_OPTIONS.map((option) => {
            const Icon = option.icon;
            const active = payment === option.value;

            return (
              <button
                key={option.value}
                type="button"
                className={`payment-option ${active ? "active" : ""}`}
                onClick={() => setPayment(option.value)}
              >
                <div className="payment-option-icon" style={{
                  background: active ? option.color : "#f1f5f9",
                  color: active ? "white" : "#64748b",
                }}>
                  <Icon size={17} />
                </div>
                <strong>{option.label}</strong>
              </button>
            );
          })}
        </div>

        <div style={{ marginTop: 18, fontWeight: 800, fontSize: 13 }}>Status Pembayaran</div>
        <div className="payment-status-options">
          {["Belum Dibayar", "Lunas"].map((item) => (
            <button
              key={item}
              type="button"
              className={`status-payment-btn ${status === item ? "active" : ""}`}
              onClick={() => setStatus(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="modal-footer">
          <button type="button" className="cancel-btn" onClick={onClose}>Batal</button>
          <button type="button" className="save-btn" onClick={() => onSave(order.id, payment, status)}>
            <Check size={17} /> Simpan Pembayaran
          </button>
        </div>
      </div>
    </div>
  );
}
