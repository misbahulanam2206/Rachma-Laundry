import React, { isValidElement, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, Home as HomeIcon, Inbox } from "lucide-react";

// Logo dicari otomatis di src/assets/logo.* (jpg/png/webp/svg) -> tidak error bila file tidak ada
const logoFiles = import.meta.glob("/src/assets/logo.*", {
  eager: true,
  import: "default",
});
const logo = Object.values(logoFiles)[0] || "";

/* =========================================================
   DashboardLayout.jsx
   Semua export yang dipakai AdminDashboard:
     default  -> DashboardLayout
     named    -> StatCard, Panel, StatusBadge, PayBadge, Empty, useTab
   ========================================================= */

/* ---------- helper ---------- */

// Icon bisa berupa komponen lucide (Icon) atau elemen (<Icon />)
function renderIcon(icon, size = 18) {
  if (!icon) return null;
  if (isValidElement(icon)) return icon;
  const Icon = icon;
  return <Icon size={size} />;
}

function readUser() {
  try {
    const u = JSON.parse(localStorage.getItem("user"));
    return u && typeof u === "object" ? u : {};
  } catch {
    return {};
  }
}

/* =========================================================
   useTab
   Dipakai sebagai:  const [tab, setTab] = useTab("ringkasan");
   atau:             const { tab, setTab } = useTab("ringkasan");
   ========================================================= */

export function useTab(initial = "") {
  const [tab, setTab] = useState(initial);

  const result = [tab, setTab];
  result.tab = tab;
  result.setTab = setTab;

  return result;
}

/* =========================================================
   CSS
   ========================================================= */

const CSS = `
.dl-root,.dl-root *,.dl-root *::before,.dl-root *::after{box-sizing:border-box}
.dl-root{min-height:100vh;display:flex;background:#f5f6f8;color:#171717;font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
.dl-root button{font:inherit}

.dl-side{width:248px;flex:0 0 248px;background:#fff;border-right:1px solid #eee;padding:18px 14px;display:flex;flex-direction:column;gap:6px;position:sticky;top:0;height:100vh;overflow-y:auto}
.dl-brand{display:flex;align-items:center;gap:10px;padding:4px 6px 16px;border-bottom:1px solid #f1f1f1;margin-bottom:10px}
.dl-brand img{width:40px;height:40px;border-radius:12px;object-fit:cover;border:1px solid #eee}
.dl-brand strong{display:block;font-size:14px;font-weight:800;line-height:1.2}
.dl-brand span{display:block;font-size:11px;color:#8a8a8a;margin-top:2px}

.dl-nav{display:flex;flex-direction:column;gap:4px}
.dl-nav-btn{display:flex;align-items:center;gap:10px;width:100%;padding:11px 12px;border:0;border-radius:12px;background:transparent;color:#555;font-size:13.5px;font-weight:700;text-align:left;cursor:pointer;transition:background .15s,color .15s}
.dl-nav-btn:hover{background:#fef2f2;color:#b91c1c}
.dl-nav-btn.active{background:#dc2626;color:#fff;box-shadow:0 8px 18px rgba(220,38,38,.22)}

.dl-side-foot{margin-top:auto;display:flex;flex-direction:column;gap:6px;padding-top:12px;border-top:1px solid #f1f1f1}
.dl-foot-btn{display:flex;align-items:center;gap:9px;width:100%;padding:10px 12px;border:1px solid #eee;border-radius:12px;background:#fff;color:#444;font-size:12.5px;font-weight:700;cursor:pointer}
.dl-foot-btn:hover{background:#f8f8f8}
.dl-foot-btn.danger{background:#fff0f1;border-color:#fecaca;color:#b91c1c}

.dl-main{flex:1;min-width:0;display:flex;flex-direction:column}
.dl-top{position:sticky;top:0;z-index:20;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 24px;background:rgba(255,255,255,.95);backdrop-filter:blur(12px);border-bottom:1px solid #eee}
.dl-top h1{margin:0;font-size:20px;font-weight:850;line-height:1.2}
.dl-top p{margin:3px 0 0;font-size:12px;color:#8a8a8a}
.dl-top-right{display:flex;align-items:center;gap:12px}
.dl-user{display:flex;align-items:center;gap:9px}
.dl-avatar{width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#dc2626,#f97316);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px}
.dl-user strong{display:block;font-size:12.5px;line-height:1.2}
.dl-user span{display:block;font-size:10.5px;color:#8a8a8a;margin-top:2px}
.dl-content{padding:22px 24px 40px;width:100%;max-width:1280px;margin:0 auto}

.dl-mobile-nav{display:none}

.dl-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:14px;margin-bottom:18px}
.dl-stat{display:flex;align-items:center;gap:13px;padding:16px;background:#fff;border:1px solid #eee;border-radius:18px;box-shadow:0 5px 18px rgba(0,0,0,.035)}
.dl-stat-ic{width:44px;height:44px;flex:0 0 44px;border-radius:13px;display:flex;align-items:center;justify-content:center;background:#fff0f1;color:#dc2626}
.dl-stat-ic.orange{background:#fff5e7;color:#f97316}
.dl-stat-ic.green{background:#eaf8ef;color:#16a34a}
.dl-stat-ic.blue{background:#edf3ff;color:#2563eb}
.dl-stat-ic.purple{background:#f1ebff;color:#7c3aed}
.dl-stat-ic.gold{background:#fff7df;color:#d89b00}
.dl-stat-body{min-width:0}
.dl-stat-label{display:block;font-size:12px;color:#8a8a8a;font-weight:600}
.dl-stat-value{display:block;margin-top:3px;font-size:21px;font-weight:850;line-height:1.15;overflow-wrap:anywhere}
.dl-stat-hint{display:block;margin-top:3px;font-size:11px;color:#aaa}

.dl-panel{background:#fff;border:1px solid #eee;border-radius:18px;padding:18px;margin-bottom:18px;box-shadow:0 5px 18px rgba(0,0,0,.035);min-width:0}
.dl-panel-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;flex-wrap:wrap}
.dl-panel-head h2{margin:0;font-size:16px;font-weight:850}
.dl-panel-body{min-width:0;overflow-x:auto}

.dl-badge{display:inline-flex;align-items:center;padding:4px 9px;border-radius:999px;font-size:11px;font-weight:800;white-space:nowrap}
.dl-badge.process{background:#fff4df;color:#c77900}
.dl-badge.ready{background:#e9f1ff;color:#2162d1}
.dl-badge.success{background:#eaf8ef;color:#16803a}
.dl-badge.danger{background:#ffebed;color:#c51c27}
.dl-badge.neutral{background:#f1f5f9;color:#64748b}

.dl-empty{display:flex;flex-direction:column;align-items:center;gap:8px;padding:30px 12px;text-align:center;color:#8a8a8a;font-size:13px}
.dl-empty svg{color:#d1d5db}

.dl-logo-fallback{width:40px;height:40px;border-radius:12px;background:#dc2626;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:850;font-size:18px}

.dl-table{width:100%;border-collapse:collapse;font-size:13px;min-width:560px}
.dl-table th{text-align:left;padding:10px 12px;font-size:11px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:#8a8a8a;border-bottom:1px solid #eee;white-space:nowrap}
.dl-table td{padding:11px 12px;border-bottom:1px solid #f4f4f4;vertical-align:middle}
.dl-table tr:last-child td{border-bottom:0}
.dl-table small{display:block;color:#8a8a8a;font-size:11px;margin-top:2px}
.dl-table .r{text-align:right;white-space:nowrap}

.dl-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:1px solid #fecaca;background:#fef2f2;color:#b91c1c;border-radius:10px;padding:8px 12px;font-weight:700;font-size:12.5px;cursor:pointer;white-space:nowrap}
.dl-btn:hover{background:#fee2e2}
.dl-btn.primary{background:#dc2626;border-color:#dc2626;color:#fff}
.dl-btn.primary:hover{background:#b91c1c}
.dl-btn.ghost{background:#fff;border-color:#e5e7eb;color:#444}
.dl-btn.ghost:hover{background:#f8f8f8}
.dl-btn.icon{padding:7px}
.dl-btn.green{background:#16a34a;border-color:#16a34a;color:#fff}
.dl-btn:disabled{opacity:.5;cursor:not-allowed}
.dl-actions{display:flex;gap:6px;flex-wrap:wrap}

.dl-label{display:block;margin:0 0 5px;font-size:12px;font-weight:700;color:#444}
.dl-in{width:100%;padding:10px 12px;border:1px solid #e2e8f0;border-radius:10px;font:inherit;font-size:13.5px;background:#fff;color:#171717}
.dl-in:focus{outline:2px solid #fecaca;border-color:#dc2626}
.dl-form-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;align-items:end}
.dl-toolbar{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px}
.dl-toolbar .dl-in{flex:1;min-width:160px}
.dl-err{padding:10px 12px;border-radius:10px;margin-bottom:12px;background:#fde8ea;color:#a61e2c;font-weight:600;font-size:13px}

.dl-bars{display:flex;align-items:flex-end;gap:10px;height:170px;padding-top:6px}
.dl-bar{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px;height:100%}
.dl-bar-fill{width:100%;max-width:46px;border-radius:9px 9px 4px 4px;background:linear-gradient(180deg,#f87171,#dc2626);min-height:4px}
.dl-bar-val{font-size:10px;color:#8a8a8a;font-weight:700;white-space:nowrap}
.dl-bar-lbl{font-size:11px;color:#555;font-weight:700}

.dl-two{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:18px}
@media(max-width:1000px){.dl-two{grid-template-columns:1fr}}

.dl-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:14px}
.dl-card{background:#fff;border:1px solid #eee;border-radius:16px;padding:15px;display:flex;flex-direction:column;gap:10px;box-shadow:0 4px 14px rgba(0,0,0,.03)}
.dl-card-head{display:flex;justify-content:space-between;gap:10px;align-items:flex-start}
.dl-card-head strong{font-size:14px}
.dl-card-head small{display:block;color:#8a8a8a;font-size:11.5px;margin-top:2px}
.dl-card-row{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px}
.dl-card-note{font-size:12px;color:#777;background:#f8fafc;border-radius:10px;padding:8px 10px}
.dl-toast{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);background:#172033;color:#fff;padding:10px 16px;border-radius:999px;font-size:12.5px;font-weight:600;z-index:90;white-space:nowrap}

@media(max-width:860px){
  .dl-side{display:none}
  .dl-top{padding:12px 14px}
  .dl-top h1{font-size:17px}
  .dl-user div{display:none}
  .dl-content{padding:16px 14px 90px}
  .dl-mobile-nav{display:flex;gap:6px;position:fixed;left:0;right:0;bottom:0;z-index:50;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));background:rgba(255,255,255,.98);border-top:1px solid #eee;box-shadow:0 -8px 24px rgba(0,0,0,.07);overflow-x:auto}
  .dl-mobile-btn{flex:1 0 auto;min-width:68px;display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 8px;border:0;border-radius:12px;background:transparent;color:#999;font-size:10px;font-weight:700;cursor:pointer}
  .dl-mobile-btn.active{background:#fff0f1;color:#dc2626}
}
`;

/* =========================================================
   LAYOUT
   Props yang diterima (nama alternatif juga didukung):
     title, subtitle
     nav | tabs | menu   : [{ key|id|value, label|title, icon }]
     tab | active        : tab yang sedang aktif
     onTab | onChange | setTab : fungsi ganti tab
     user, roleLabel, actions, onLogout
   ========================================================= */

export default function DashboardLayout({
  title = "Dashboard",
  subtitle = "",
  nav,
  tabs,
  menu,
  tab,
  active,
  onTab,
  onChange,
  setTab,
  user,
  roleLabel = "",
  actions = null,
  onLogout,
  children,
}) {
  const navigate = useNavigate();

  const items = (nav || tabs || menu || []).map((item, i) => {
    const key = item.key ?? item.id ?? item.value ?? item.name ?? String(i);
    return {
      key,
      label: item.label ?? item.title ?? item.name ?? String(key),
      icon: item.icon,
    };
  });

  const current = tab ?? active ?? items[0]?.key;
  const change = onTab || onChange || setTab || (() => {});

  const u = user || readUser();
  const name = u.nama || u.name || u.username || "Pengguna";
  const initial = String(name).trim().charAt(0).toUpperCase() || "P";
  const role = roleLabel || u.role || "";

  const logout = () => {
    if (typeof onLogout === "function") return onLogout();
    navigate("/logout", { replace: true });
  };

  return (
    <div className="dl-root">
      <style>{CSS}</style>

      {/* SIDEBAR (desktop) */}
      <aside className="dl-side">
        <div className="dl-brand">
          {logo ? (
            <img src={logo} alt="Rachma Laundry" />
          ) : (
            <div className="dl-logo-fallback">R</div>
          )}
          <div>
            <strong>Rachma Laundry</strong>
            <span>Laundry Management</span>
          </div>
        </div>

        <nav className="dl-nav">
          {items.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`dl-nav-btn ${current === item.key ? "active" : ""}`}
              onClick={() => change(item.key)}
            >
              {renderIcon(item.icon)}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="dl-side-foot">
          <button type="button" className="dl-foot-btn" onClick={() => navigate("/")}>
            <HomeIcon size={16} /> Halaman Utama
          </button>
          <button type="button" className="dl-foot-btn danger" onClick={logout}>
            <LogOut size={16} /> Keluar
          </button>
        </div>
      </aside>

      {/* MAIN */}
      <div className="dl-main">
        <header className="dl-top">
          <div>
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>

          <div className="dl-top-right">
            {actions}
            <div className="dl-user">
              <div className="dl-avatar">{initial}</div>
              <div>
                <strong>{name}</strong>
                {role && <span style={{ textTransform: "capitalize" }}>{role}</span>}
              </div>
            </div>
          </div>
        </header>

        <main className="dl-content">{children}</main>
      </div>

      {/* NAV BAWAH (mobile) */}
      <nav className="dl-mobile-nav">
        {items.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`dl-mobile-btn ${current === item.key ? "active" : ""}`}
            onClick={() => change(item.key)}
          >
            {renderIcon(item.icon, 19)}
            <span>{item.label}</span>
          </button>
        ))}
        <button type="button" className="dl-mobile-btn" onClick={logout}>
          <LogOut size={19} />
          <span>Keluar</span>
        </button>
      </nav>
    </div>
  );
}

/* =========================================================
   KOMPONEN KECIL
   ========================================================= */

export function StatCard({ label, title, value, hint, sub, icon, tone = "red" }) {
  return (
    <div className="dl-stat">
      <div className={`dl-stat-ic ${tone}`}>{renderIcon(icon, 21)}</div>
      <div className="dl-stat-body">
        <span className="dl-stat-label">{label ?? title}</span>
        <strong className="dl-stat-value">{value}</strong>
        {(hint ?? sub) && <span className="dl-stat-hint">{hint ?? sub}</span>}
      </div>
    </div>
  );
}

export function Panel({ title, action, right, children }) {
  return (
    <section className="dl-panel">
      {(title || action || right) && (
        <div className="dl-panel-head">
          {title && <h2>{title}</h2>}
          {action ?? right}
        </div>
      )}
      <div className="dl-panel-body">{children}</div>
    </section>
  );
}

const STATUS = {
  baru: ["Baru masuk", "process"],
  dicuci: ["Sedang dicuci", "process"],
  disetrika: ["Disetrika", "process"],
  siap: ["Siap Diambil", "ready"],
  selesai: ["Selesai", "success"],
  batal: ["Dibatalkan", "danger"],
};

export function StatusBadge({ status, label }) {
  const [text, tone] = STATUS[status] || [label || String(status || "-"), "neutral"];
  return <span className={`dl-badge ${tone}`}>{label || text}</span>;
}

export function PayBadge({ bayar, status, paid }) {
  const value = bayar ?? status ?? (paid ? "lunas" : "belum");
  const lunas = value === "lunas" || value === true;
  return (
    <span className={`dl-badge ${lunas ? "success" : "danger"}`}>
      {lunas ? "Lunas" : "Belum bayar"}
    </span>
  );
}

export function Empty({ children, text, message }) {
  return (
    <div className="dl-empty">
      <Inbox size={32} />
      <span>{children ?? text ?? message ?? "Belum ada data."}</span>
    </div>
  );
}
