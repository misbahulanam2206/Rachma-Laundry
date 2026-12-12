import React, { useEffect, useState } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
  useSearchParams,
} from "react-router-dom";
import {
  Home as HomeIcon,
  LogOut,
  LayoutDashboard,
  ClipboardList,
  Tags,
  Crown,
  Trash2,
  Pencil,
  ListChecks,
  PlusCircle,
  Printer,
} from "lucide-react";

import Navbar from "./components/Navbar";
import Home from "./Home";
import Login from "./pages/login";
import Register from "./pages/Register";
import Layanan from "./pages/Layanan";
import MemberVIP from "./pages/MemberVIP";
import OrderOnline from "./pages/OrderOnline";
import StatusCucian from "./pages/StatusCucian";
import CekNota from "./pages/CekNota";
import PelangganDashboard from "./pelangganDashboard";

/* ======================================================
   DATA (localStorage, tanpa database)
====================================================== */

const KEYS = { services: "rl_services", orders: "rl_orders", members: "rl_members" };
const EVENT = "rl-store-change";
const VIP_DISCOUNT = 0.1;

const STATUS_FLOW = ["baru", "dicuci", "disetrika", "siap", "selesai"];
const STATUS_LABEL = {
  baru: "Baru masuk",
  dicuci: "Sedang dicuci",
  disetrika: "Disetrika",
  siap: "Siap diambil",
  selesai: "Selesai",
  batal: "Dibatalkan",
};

const SEED_SERVICES = [
  { id: "svc-1", nama: "Cuci Kiloan", harga: 6000, satuan: "kg", estimasi: 2 },
  { id: "svc-2", nama: "Cuci + Setrika", harga: 8000, satuan: "kg", estimasi: 3 },
  { id: "svc-3", nama: "Setrika Saja", harga: 5000, satuan: "kg", estimasi: 1 },
  { id: "svc-4", nama: "Bedcover", harga: 25000, satuan: "pcs", estimasi: 3 },
];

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

/* ---------- User & role ---------- */

const ADMIN_ROLES = ["admin", "administrator"];
const KASIR_ROLES = ["kasir", "cashier"];
const CUSTOMER_ROLES = ["masyarakat", "customer", "pelanggan", "user"];

function getAuth() {
  const token = localStorage.getItem("token");
  let user = null;
  try {
    const raw = localStorage.getItem("user");
    if (raw) user = JSON.parse(raw);
  } catch (error) {
    console.error("Gagal membaca data user:", error);
  }
  return { token, user: user && typeof user === "object" ? user : null };
}

const getRole = (u) =>
  String((u && (u.role || u.user_role || u.jabatan || u.level)) || "").toLowerCase().trim();
const getUserName = (u) =>
  (u && (u.nama || u.nama_lengkap || u.name || u.username || u.email)) || "User";

/* ---------- Format ---------- */

const pad = (n) => String(n).padStart(2, "0");
const rupiah = (n) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(Number(n) || 0);
const tanggal = (iso) =>
  new Date(iso).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
const dayKey = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const todayKey = () => dayKey(new Date());
const lastDays = (n) =>
  Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (n - 1 - i));
    return { key: dayKey(d), label: d.toLocaleDateString("id-ID", { weekday: "short" }) };
  });
const customerKey = (o) =>
  String(o.telepon || "").replace(/\D/g, "") || String(o.pelanggan || "").trim().toLowerCase();
const sum = (list) => list.reduce((a, o) => a + o.total, 0);

/* ---------- Orders ---------- */

function calcTotal(service, jumlah, telepon, pelanggan) {
  const subtotal = (service ? service.harga : 0) * (Number(jumlah) || 0);
  const vip = load("members")[customerKey({ telepon, pelanggan })] === "vip";
  const diskon = vip ? Math.round(subtotal * VIP_DISCOUNT) : 0;
  return { subtotal, diskon, total: subtotal - diskon, vip };
}

function createOrder({ pelanggan, telepon, serviceId, jumlah, catatan = "", sumber, userKey = "", bayar = "belum", metode = "" }) {
  const service = load("services").find((s) => s.id === serviceId);
  if (!service) throw new Error("Pilih layanan terlebih dahulu.");
  if (!(Number(jumlah) > 0)) throw new Error("Jumlah harus lebih dari 0.");
  if (!String(pelanggan).trim()) throw new Error("Nama pelanggan wajib diisi.");

  const { subtotal, diskon, total } = calcTotal(service, jumlah, telepon, pelanggan);
  const orders = load("orders");
  const d = new Date();
  const prefix = `RL-${String(d.getFullYear()).slice(2)}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  const notaOf = (n) => `${prefix}-${String(n).padStart(3, "0")}`;

  let seq = orders.filter((o) => dayKey(o.createdAt) === todayKey()).length + 1;
  while (orders.some((o) => o.nota === notaOf(seq))) seq++;

  const eta = new Date(d);
  eta.setDate(eta.getDate() + service.estimasi);
  const now = d.toISOString();

  const order = {
    id: `ord-${Date.now()}`,
    nota: notaOf(seq),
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
    status: "baru",
    bayar,
    metode,
    paidAt: bayar === "lunas" ? now : null,
    estimasi: eta.toISOString(),
    createdAt: now,
  };

  save("orders", [order, ...orders]);
  return order;
}

const updateOrder = (id, patch) =>
  save("orders", load("orders").map((o) => (o.id === id ? { ...o, ...patch } : o)));
const removeOrder = (id) => save("orders", load("orders").filter((o) => o.id !== id));
const payOrder = (id, metode) =>
  updateOrder(id, { bayar: "lunas", metode, paidAt: new Date().toISOString() });

function saveService(s) {
  const list = load("services");
  const item = { ...s, harga: Number(s.harga), estimasi: Number(s.estimasi) };
  save(
    "services",
    s.id ? list.map((x) => (x.id === s.id ? item : x)) : [...list, { ...item, id: `svc-${Date.now()}` }]
  );
}
const deleteService = (id) => save("services", load("services").filter((s) => s.id !== id));
const setMember = (key, level) => save("members", { ...load("members"), [key]: level });

/* ---------- Cetak nota ---------- */

const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function printNota(o) {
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

/* ======================================================
   LAYOUT & KOMPONEN BERSAMA (Admin & Kasir)
====================================================== */

const CSS = `
.rl-app{--ink:#12263a;--mute:#66788a;--line:#e1e7ed;--bg:#f2f5f8;--brand:#d62839;--foam:#e6f2fa;display:flex;min-height:100vh;background:var(--bg);color:var(--ink);font:14px system-ui,-apple-system,'Segoe UI',sans-serif}
.rl-side{width:244px;flex-shrink:0;background:var(--ink);color:#dbe6f0;padding:20px 14px;display:flex;flex-direction:column;gap:18px;position:sticky;top:0;height:100vh;box-sizing:border-box}
.rl-brand b{display:block;font-size:17px;color:#fff}.rl-brand span{font-size:12.5px;color:#8fa6ba}
.rl-nav{display:flex;flex-direction:column;gap:4px;flex:1}
.rl-nav button,.rl-foot button{display:flex;align-items:center;gap:10px;width:100%;padding:10px 12px;border:0;border-radius:8px;background:transparent;color:inherit;font:600 14px inherit;text-align:left;cursor:pointer}
.rl-nav button:hover,.rl-foot button:hover{background:rgba(255,255,255,.08)}
.rl-nav button.on{background:var(--foam);color:var(--ink)}
.rl-foot small{display:block;padding:0 12px 8px;color:#8fa6ba}
.rl-main{flex:1;min-width:0;padding:28px 32px}
.rl-main h1{margin:0 0 20px;font-size:22px;font-weight:800}
.rl-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px;margin-bottom:18px}
.rl-stat,.rl-panel{background:#fff;border:1px solid var(--line);border-radius:10px}
.rl-stat{padding:16px}.rl-stat p{margin:0;color:var(--mute);font-weight:600;font-size:12.5px}
.rl-stat h2{margin:6px 0 2px;font-size:26px;font-weight:800}.rl-stat small{color:var(--mute)}
.rl-panel{margin-bottom:18px}.rl-panel>header{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid var(--line);font-weight:700}
.rl-body{padding:16px}
.rl-scroll{overflow-x:auto}table.rl{width:100%;border-collapse:collapse}
.rl th{text-align:left;padding:10px 14px;color:var(--mute);font-size:12.5px;border-bottom:1px solid var(--line);white-space:nowrap}
.rl td{padding:11px 14px;border-bottom:1px solid var(--line);vertical-align:middle}.rl tr:last-child td{border-bottom:0}
.rl-btn{display:inline-flex;align-items:center;gap:6px;padding:8px 14px;border:1px solid var(--line);border-radius:8px;background:#fff;color:var(--ink);font:600 13.5px inherit;cursor:pointer}
.rl-btn.primary{background:var(--brand);border-color:var(--brand);color:#fff}.rl-btn.danger{color:var(--brand)}.rl-btn.sm{padding:5px 10px;font-size:12.5px}
.rl-btn:focus-visible,.rl-nav button:focus-visible,.rl-foot button:focus-visible{outline:2px solid var(--brand);outline-offset:2px}
.rl-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}
.rl-form label{display:flex;flex-direction:column;gap:5px;font-weight:600;font-size:13px}
.rl-form input,.rl-form select,.rl-input{padding:9px 11px;border:1px solid #cfd8e1;border-radius:8px;font:inherit;width:100%;box-sizing:border-box}
.rl-form input:focus,.rl-form select:focus,.rl-input:focus{outline:2px solid var(--brand);outline-offset:1px}
.rl-badge{display:inline-block;padding:3px 9px;border-radius:999px;font-size:12px;font-weight:700;white-space:nowrap}
.t-baru{background:#e6f2fa;color:#1b5b86}.t-dicuci{background:#e9e9ff;color:#3b3bb0}.t-disetrika{background:#fff1dc;color:#9a5b0b}
.t-siap{background:#dff5ea;color:#16704a}.t-selesai{background:#eceff2;color:#55636f}.t-batal{background:#fde8ea;color:#a61e2c}
.t-lunas{background:#dff5ea;color:#16704a}.t-belum{background:#fff1dc;color:#9a5b0b}
.rl-bars{display:flex;align-items:flex-end;gap:10px;height:150px}.rl-bars div{flex:1;text-align:center;font-size:11px;color:var(--mute);display:flex;flex-direction:column;justify-content:flex-end;height:100%}
.rl-bars i{display:block;background:var(--brand);border-radius:4px 4px 0 0;min-height:2px}
.rl-empty{padding:28px;text-align:center;color:var(--mute)}.rl-actions{display:flex;gap:6px;flex-wrap:wrap}
.rl-msg{padding:10px 14px;border-radius:8px;margin-bottom:14px;background:#dff5ea;color:#16704a;font-weight:600}.rl-msg.err{background:#fde8ea;color:#a61e2c}
@media(max-width:860px){.rl-app{flex-direction:column}.rl-side{width:auto;height:auto;position:static;flex-direction:row;flex-wrap:wrap;align-items:center;gap:10px}
.rl-nav{flex-direction:row;overflow-x:auto;order:3;width:100%;flex:none}.rl-nav button{width:auto;white-space:nowrap}.rl-foot{display:flex;margin-left:auto}.rl-foot small{display:none}.rl-main{padding:18px 14px}}
`;

// Tab tersimpan di URL (?tab=...) supaya tidak hilang saat refresh
function useTab(defaultTab, tabs) {
  const [params, setParams] = useSearchParams();
  const current = params.get("tab");
  const tab = tabs.some((t) => t.id === current) ? current : defaultTab;
  return [tab, (id) => setParams({ tab: id }, { replace: true })];
}

function DashboardLayout({ roleLabel, user, tabs, active, onChange, title, children }) {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/";
  };

  return (
    <div className="rl-app">
      <style>{CSS}</style>

      <aside className="rl-side">
        <div className="rl-brand">
          <b>Rachma Laundry</b>
          <span>{roleLabel}</span>
        </div>

        <nav className="rl-nav">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" className={active === id ? "on" : ""} onClick={() => onChange(id)}>
              <Icon size={17} /> {label}
            </button>
          ))}
        </nav>

        <div className="rl-foot">
          <small>{getUserName(user)}</small>
          <button type="button" onClick={() => navigate("/")}>
            <HomeIcon size={17} /> Beranda
          </button>
          <button type="button" onClick={logout}>
            <LogOut size={17} /> Keluar
          </button>
        </div>
      </aside>

      <main className="rl-main">
        <h1>{title}</h1>
        {children}
      </main>
    </div>
  );
}

const StatCard = ({ label, value, hint }) => (
  <div className="rl-stat">
    <p>{label}</p>
    <h2>{value}</h2>
    <small>{hint}</small>
  </div>
);

const Panel = ({ title, action, children, flush }) => (
  <section className="rl-panel">
    {title && (
      <header>
        <span>{title}</span>
        {action}
      </header>
    )}
    <div className={flush ? "rl-scroll" : "rl-body"}>{children}</div>
  </section>
);

const StatusBadge = ({ status }) => <span className={`rl-badge t-${status}`}>{STATUS_LABEL[status]}</span>;
const PayBadge = ({ bayar }) => (
  <span className={`rl-badge t-${bayar}`}>{bayar === "lunas" ? "Lunas" : "Belum bayar"}</span>
);
const Empty = ({ children }) => <div className="rl-empty">{children}</div>;

/* ======================================================
   1. DASHBOARD ADMIN
====================================================== */

const ADMIN_TABS = [
  { id: "ringkasan", label: "Ringkasan", icon: LayoutDashboard },
  { id: "pesanan", label: "Semua Pesanan", icon: ClipboardList },
  { id: "layanan", label: "Layanan & Harga", icon: Tags },
  { id: "member", label: "Pelanggan & Member", icon: Crown },
];
const ADMIN_TITLES = {
  ringkasan: "Ringkasan Usaha",
  pesanan: "Semua Pesanan",
  layanan: "Layanan & Harga",
  member: "Pelanggan & Member",
};

function AdminRingkasan({ orders }) {
  const paid = orders.filter((o) => o.bayar === "lunas" && o.status !== "batal");
  const today = todayKey();
  const at = (o) => dayKey(o.paidAt || o.createdAt);
  const days = lastDays(7).map((d) => ({ ...d, total: sum(paid.filter((o) => at(o) === d.key)) }));
  const max = Math.max(...days.map((d) => d.total), 1);
  const active = orders.filter((o) => ["baru", "dicuci", "disetrika", "siap"].includes(o.status)).length;

  return (
    <>
      <div className="rl-grid">
        <StatCard label="Pendapatan hari ini" value={rupiah(sum(paid.filter((o) => at(o) === today)))} hint="Pesanan lunas" />
        <StatCard label="Pendapatan bulan ini" value={rupiah(sum(paid.filter((o) => at(o).startsWith(today.slice(0, 7)))))} hint="Pesanan lunas" />
        <StatCard label="Pesanan hari ini" value={orders.filter((o) => dayKey(o.createdAt) === today).length} hint="Kasir + online" />
        <StatCard label="Sedang berjalan" value={active} hint="Belum selesai" />
        <StatCard label="Pelanggan" value={new Set(orders.map(customerKey)).size} hint="Unik dari data pesanan" />
      </div>

      <Panel title="Pendapatan 7 hari terakhir">
        <div className="rl-bars">
          {days.map((d) => (
            <div key={d.key} title={rupiah(d.total)}>
              <i style={{ height: `${(d.total / max) * 100}%` }} />
              {d.label}
            </div>
          ))}
        </div>
      </Panel>
    </>
  );
}

function AdminPesanan({ orders }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("semua");

  const rows = orders.filter(
    (o) =>
      (status === "semua" || o.status === status) &&
      `${o.nota} ${o.pelanggan} ${o.telepon}`.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <Panel
      flush
      title={`${rows.length} pesanan`}
      action={
        <div className="rl-actions">
          <input className="rl-input" style={{ width: 200 }} placeholder="Cari nota / nama" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="rl-input" style={{ width: 160 }} value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="semua">Semua status</option>
            {Object.entries(STATUS_LABEL).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </div>
      }
    >
      {rows.length === 0 ? (
        <Empty>Belum ada pesanan yang cocok.</Empty>
      ) : (
        <table className="rl">
          <thead>
            <tr><th>Nota</th><th>Pelanggan</th><th>Layanan</th><th>Total</th><th>Status</th><th>Bayar</th><th /></tr>
          </thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id}>
                <td><b>{o.nota}</b><br /><small>{tanggal(o.createdAt)} · {o.sumber}</small></td>
                <td>{o.pelanggan}<br /><small>{o.telepon}</small></td>
                <td>{o.layanan} · {o.jumlah} {o.satuan}</td>
                <td>{rupiah(o.total)}</td>
                <td>
                  <select className="rl-input" value={o.status} onChange={(e) => updateOrder(o.id, { status: e.target.value })}>
                    {Object.entries(STATUS_LABEL).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </td>
                <td><PayBadge bayar={o.bayar} /></td>
                <td>
                  <button className="rl-btn sm danger" title="Hapus pesanan" onClick={() => window.confirm(`Hapus ${o.nota}?`) && removeOrder(o.id)}>
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Panel>
  );
}

const EMPTY_SERVICE = { nama: "", harga: "", satuan: "kg", estimasi: 2 };

function AdminLayanan() {
  const services = useStore("services");
  const [form, setForm] = useState(EMPTY_SERVICE);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (!form.nama.trim() || !(Number(form.harga) > 0)) return;
    saveService({ ...form, nama: form.nama.trim() });
    setForm(EMPTY_SERVICE);
  };

  return (
    <>
      <Panel title={form.id ? "Ubah layanan" : "Tambah layanan"}>
        <form className="rl-form" onSubmit={submit}>
          <label>Nama layanan<input value={form.nama} onChange={set("nama")} required /></label>
          <label>Harga (Rp)<input type="number" min="1" value={form.harga} onChange={set("harga")} required /></label>
          <label>Satuan
            <select value={form.satuan} onChange={set("satuan")}>
              <option value="kg">per kg</option>
              <option value="pcs">per pcs</option>
            </select>
          </label>
          <label>Estimasi (hari)<input type="number" min="1" value={form.estimasi} onChange={set("estimasi")} /></label>
          <div className="rl-actions" style={{ alignItems: "flex-end" }}>
            <button className="rl-btn primary" type="submit">Simpan layanan</button>
            {form.id && <button className="rl-btn" type="button" onClick={() => setForm(EMPTY_SERVICE)}>Batal</button>}
          </div>
        </form>
      </Panel>

      <Panel flush title="Daftar layanan">
        <table className="rl">
          <thead><tr><th>Layanan</th><th>Harga</th><th>Estimasi</th><th /></tr></thead>
          <tbody>
            {services.map((s) => (
              <tr key={s.id}>
                <td><b>{s.nama}</b></td>
                <td>{rupiah(s.harga)} / {s.satuan}</td>
                <td>{s.estimasi} hari</td>
                <td className="rl-actions">
                  <button className="rl-btn sm" onClick={() => setForm(s)}><Pencil size={14} /> Ubah</button>
                  <button className="rl-btn sm danger" onClick={() => window.confirm(`Hapus ${s.nama}?`) && deleteService(s.id)}>
                    <Trash2 size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </>
  );
}

function AdminMember({ orders }) {
  const members = useStore("members");
  const map = {};

  orders.forEach((o) => {
    const k = customerKey(o);
    map[k] = map[k] || { key: k, nama: o.pelanggan, telepon: o.telepon, jumlah: 0, belanja: 0 };
    map[k].jumlah += 1;
    if (o.bayar === "lunas" && o.status !== "batal") map[k].belanja += o.total;
  });

  const rows = Object.values(map).sort((a, b) => b.belanja - a.belanja);

  return (
    <Panel flush title="Pelanggan (VIP mendapat diskon 10%)">
      {rows.length === 0 ? (
        <Empty>Pelanggan muncul otomatis setelah ada pesanan pertama.</Empty>
      ) : (
        <table className="rl">
          <thead><tr><th>Pelanggan</th><th>Pesanan</th><th>Total belanja</th><th>Member</th></tr></thead>
          <tbody>
            {rows.map((r) => {
              const vip = members[r.key] === "vip";
              return (
                <tr key={r.key}>
                  <td><b>{r.nama}</b><br /><small>{r.telepon}</small></td>
                  <td>{r.jumlah}</td>
                  <td>{rupiah(r.belanja)}</td>
                  <td>
                    <button className={`rl-btn sm ${vip ? "" : "primary"}`} onClick={() => setMember(r.key, vip ? "regular" : "vip")}>
                      {vip ? "Cabut VIP" : "Jadikan VIP"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </Panel>
  );
}

function AdminDashboard() {
  const user = getAuth().user;
  const orders = useStore("orders");
  const [tab, setTab] = useTab("ringkasan", ADMIN_TABS);

  return (
    <DashboardLayout roleLabel="Administrator" user={user} tabs={ADMIN_TABS} active={tab} onChange={setTab} title={ADMIN_TITLES[tab]}>
      {tab === "ringkasan" && <AdminRingkasan orders={orders} />}
      {tab === "pesanan" && <AdminPesanan orders={orders} />}
      {tab === "layanan" && <AdminLayanan />}
      {tab === "member" && <AdminMember orders={orders} />}
    </DashboardLayout>
  );
}

/* ======================================================
   2. DASHBOARD KASIR
====================================================== */

const KASIR_TABS = [
  { id: "antrian", label: "Antrian Cucian", icon: ListChecks },
  { id: "transaksi", label: "Transaksi Baru", icon: PlusCircle },
];
const KASIR_TITLES = { antrian: "Antrian Cucian", transaksi: "Transaksi Baru" };

function KasirAntrian({ orders }) {
  const [q, setQ] = useState("");
  const today = todayKey();
  const count = (s) => orders.filter((o) => o.status === s).length;

  const rows = orders.filter(
    (o) =>
      (q ? true : !["selesai", "batal"].includes(o.status)) &&
      `${o.nota} ${o.pelanggan} ${o.telepon}`.toLowerCase().includes(q.toLowerCase())
  );

  const advance = (o) => {
    const next = STATUS_FLOW[STATUS_FLOW.indexOf(o.status) + 1];
    if (next === "selesai" && o.bayar !== "lunas") {
      return alert("Terima pembayaran dulu sebelum menyerahkan cucian.");
    }
    updateOrder(o.id, { status: next });
  };

  return (
    <>
      <div className="rl-grid">
        <StatCard label="Baru masuk" value={count("baru")} hint="Menunggu dicuci" />
        <StatCard label="Sedang diproses" value={count("dicuci") + count("disetrika")} hint="Dicuci / disetrika" />
        <StatCard label="Siap diambil" value={count("siap")} hint="Menunggu pelanggan" />
        <StatCard label="Transaksi hari ini" value={orders.filter((o) => dayKey(o.createdAt) === today).length} hint="Semua sumber" />
      </div>

      <Panel
        flush
        title={q ? "Hasil pencarian nota" : "Pesanan yang belum selesai"}
        action={<input className="rl-input" style={{ width: 220 }} placeholder="Cek nota / nama / telepon" value={q} onChange={(e) => setQ(e.target.value)} />}
      >
        {rows.length === 0 ? (
          <Empty>{q ? "Nota tidak ditemukan." : "Tidak ada antrian. Buat transaksi baru untuk memulai."}</Empty>
        ) : (
          <table className="rl">
            <thead>
              <tr><th>Nota</th><th>Pelanggan</th><th>Layanan</th><th>Total</th><th>Status</th><th>Aksi</th></tr>
            </thead>
            <tbody>
              {rows.map((o) => {
                const canAdvance = STATUS_FLOW.includes(o.status) && o.status !== "selesai";
                return (
                  <tr key={o.id}>
                    <td><b>{o.nota}</b><br /><small>Selesai {tanggal(o.estimasi)}</small></td>
                    <td>{o.pelanggan}<br /><small>{o.telepon}</small></td>
                    <td>{o.layanan} · {o.jumlah} {o.satuan}</td>
                    <td>{rupiah(o.total)}<br /><PayBadge bayar={o.bayar} /></td>
                    <td><StatusBadge status={o.status} /></td>
                    <td>
                      <div className="rl-actions">
                        {canAdvance && (
                          <button className="rl-btn sm primary" onClick={() => advance(o)}>
                            {o.status === "siap" ? "Serahkan" : "Lanjut proses"}
                          </button>
                        )}
                        {o.bayar !== "lunas" && o.status !== "batal" && (
                          <>
                            <button className="rl-btn sm" onClick={() => payOrder(o.id, "tunai")}>Bayar tunai</button>
                            <button className="rl-btn sm" onClick={() => payOrder(o.id, "qris")}>Bayar QRIS</button>
                          </>
                        )}
                        <button className="rl-btn sm" title="Cetak nota" onClick={() => printNota(o)}>
                          <Printer size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </Panel>
    </>
  );
}

const EMPTY_TRANSAKSI = { pelanggan: "", telepon: "", serviceId: "", jumlah: "", catatan: "", bayar: "belum" };

function KasirTransaksi() {
  const services = useStore("services");
  const [f, setF] = useState(EMPTY_TRANSAKSI);
  const [msg, setMsg] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const service = services.find((s) => s.id === f.serviceId);
  const price = calcTotal(service, f.jumlah, f.telepon, f.pelanggan);

  const submit = (e) => {
    e.preventDefault();
    try {
      const order = createOrder({
        ...f,
        sumber: "kasir",
        bayar: f.bayar === "belum" ? "belum" : "lunas",
        metode: f.bayar === "belum" ? "" : f.bayar,
      });
      setMsg({ ok: true, order });
      setF(EMPTY_TRANSAKSI);
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    }
  };

  return (
    <>
      {msg && (
        <div className={`rl-msg ${msg.ok ? "" : "err"}`}>
          {msg.ok ? (
            <>
              Transaksi {msg.order.nota} tersimpan.{" "}
              <button className="rl-btn sm" onClick={() => printNota(msg.order)}>
                <Printer size={14} /> Cetak nota
              </button>
            </>
          ) : (
            msg.text
          )}
        </div>
      )}

      <Panel title="Data transaksi">
        <form className="rl-form" onSubmit={submit}>
          <label>Nama pelanggan<input value={f.pelanggan} onChange={set("pelanggan")} required /></label>
          <label>No. telepon<input value={f.telepon} onChange={set("telepon")} inputMode="tel" /></label>
          <label>Layanan
            <select value={f.serviceId} onChange={set("serviceId")} required>
              <option value="">Pilih layanan</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>{s.nama} — {rupiah(s.harga)}/{s.satuan}</option>
              ))}
            </select>
          </label>
          <label>Jumlah {service ? `(${service.satuan})` : ""}
            <input type="number" min="0.1" step="0.1" value={f.jumlah} onChange={set("jumlah")} required />
          </label>
          <label>Pembayaran
            <select value={f.bayar} onChange={set("bayar")}>
              <option value="belum">Bayar nanti</option>
              <option value="tunai">Lunas — tunai</option>
              <option value="qris">Lunas — QRIS</option>
            </select>
          </label>
          <label>Catatan
            <input value={f.catatan} onChange={set("catatan")} placeholder="Contoh: pisahkan baju putih" />
          </label>

          <div style={{ gridColumn: "1 / -1" }}>
            <p style={{ margin: "0 0 10px" }}>
              Subtotal {rupiah(price.subtotal)}
              {price.vip && <> · Diskon VIP −{rupiah(price.diskon)}</>}
              {" · "}<b>Total {rupiah(price.total)}</b>
            </p>
            <button className="rl-btn primary" type="submit">Simpan transaksi</button>
          </div>
        </form>
      </Panel>
    </>
  );
}

function KasirDashboard() {
  const user = getAuth().user;
  const orders = useStore("orders");
  const [tab, setTab] = useTab("antrian", KASIR_TABS);

  return (
    <DashboardLayout roleLabel="Kasir" user={user} tabs={KASIR_TABS} active={tab} onChange={setTab} title={KASIR_TITLES[tab]}>
      {tab === "antrian" && <KasirAntrian orders={orders} />}
      {tab === "transaksi" && <KasirTransaksi />}
    </DashboardLayout>
  );
}

/* ======================================================
   3. DASHBOARD PELANGGAN (tampilan mobile)
   -> lihat file PelangganDashboard.jsx
====================================================== */

/* ======================================================
   ROUTING
====================================================== */

function ProtectedRoute({ children, roles = [] }) {
  const { token, user } = getAuth();

  if (!token || !user) return <Navigate to="/login" replace />;
  if (roles.length === 0) return children;
  if (!roles.includes(getRole(user))) return <Navigate to="/dashboard" replace />;

  return children;
}

function DashboardRedirect() {
  const { token, user } = getAuth();

  if (!token || !user) return <Navigate to="/login" replace />;

  const role = getRole(user);

  if (ADMIN_ROLES.includes(role)) return <Navigate to="/admin/dashboard" replace />;
  if (KASIR_ROLES.includes(role)) return <Navigate to="/kasir/dashboard" replace />;
  if (CUSTOMER_ROLES.includes(role)) return <Navigate to="/pelanggan/dashboard" replace />;

  return (
    <div style={{ maxWidth: 480, margin: "120px auto", padding: 24, textAlign: "center" }}>
      <h2>Role tidak dikenali</h2>
      <p>
        Role akun kamu: <strong>{role || "(kosong)"}</strong>.
        <br />
        Role yang dikenali: admin, kasir, pelanggan.
      </p>
      <button
        type="button"
        style={{ padding: "11px 18px", border: "none", borderRadius: 8, background: "#dc2626", color: "#fff", fontWeight: 600, cursor: "pointer" }}
        onClick={() => {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          window.location.href = "/login";
        }}
      >
        Keluar
      </button>
    </div>
  );
}

// Navbar disembunyikan di halaman dashboard (dashboard punya navigasi sendiri)
const DASHBOARD_PATHS = ["/admin", "/kasir", "/pelanggan", "/masyarakat", "/customer"];

function AppNavbar() {
  const { pathname } = useLocation();
  const isDashboard = DASHBOARD_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  return isDashboard ? null : <Navbar />;
}

function App() {
  return (
    <Router>
      <AppNavbar />

      <Routes>
        {/* PUBLIC */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/layanan" element={<Layanan />} />
        <Route path="/member-vip" element={<MemberVIP />} />
        <Route path="/membervip" element={<MemberVIP />} />
        <Route path="/cek-nota" element={<CekNota />} />

        {/* HARUS LOGIN */}
        <Route path="/order-online" element={<ProtectedRoute><OrderOnline /></ProtectedRoute>} />
        <Route path="/status-cucian" element={<ProtectedRoute><StatusCucian /></ProtectedRoute>} />

        {/* DASHBOARD OTOMATIS SESUAI ROLE */}
        <Route path="/dashboard" element={<DashboardRedirect />} />

        {/* 3 DASHBOARD */}
        <Route path="/admin/dashboard" element={<ProtectedRoute roles={ADMIN_ROLES}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/kasir/dashboard" element={<ProtectedRoute roles={KASIR_ROLES}><KasirDashboard /></ProtectedRoute>} />
        <Route path="/pelanggan/Dashboard" element={<ProtectedRoute roles={CUSTOMER_ROLES}><PelangganDashboard /></ProtectedRoute>} />

        {/* ALIAS LAMA */}
        <Route path="/customer/dashboard" element={<Navigate to="/pelanggan/dashboard" replace />} />
        <Route path="/masyarakat/dashboard" element={<Navigate to="/pelanggan/dashboard" replace />} />

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
