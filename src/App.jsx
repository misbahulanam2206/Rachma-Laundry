import React, { Suspense, lazy, useEffect, useState } from "react";
import {
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
  Link,
} from "react-router-dom";

import "./App.css";

/* =========================================================
   AUTO DETECT HALAMAN (Home, Login, Register)
   ========================================================= */

const modules = import.meta.glob(["./**/*.jsx", "!./main.jsx", "!./App.jsx"], {
  eager: false,
});

function lazyPage(names) {
  const list = Array.isArray(names) ? names : [names];

  for (const name of list) {
    const key = Object.keys(modules).find((path) =>
      path.endsWith(`/${name}.jsx`)
    );

    if (key) {
      return lazy(modules[key]);
    }
  }

  return lazy(() =>
    Promise.resolve({
      default: () => <MissingFile names={list} />,
    })
  );
}

const Home = lazyPage("Home");
const Login = lazyPage("Login");
const Register = lazyPage("Register");

/* =========================================================
   DASHBOARD
   ========================================================= */

const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard.jsx"));

const KasirDashboard = lazy(() => import("./pages/kasir/kasirDashboard.jsx"));

// Dashboard pelanggan: cari otomatis file *dashboard.jsx di src/pages/pelanggan/
// (cocok untuk Dashboard.jsx, dashboard.jsx, pelangganDashboard.jsx, dst.)
const pelangganModules = import.meta.glob("./pages/pelanggan/*.jsx");

const pelangganKey = Object.keys(pelangganModules).find((path) =>
  /dashboard\.jsx$/i.test(path)
);

const PelangganDashboard = pelangganKey
  ? lazy(pelangganModules[pelangganKey])
  : lazy(() =>
      Promise.resolve({
        default: () => <MissingFile names={["pelanggan/Dashboard"]} />,
      })
    );

/* =========================================================
   MISSING FILE
   ========================================================= */

function MissingFile({ names }) {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#fff7f7",
        padding: 24,
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 520,
          background: "#fff",
          borderRadius: 24,
          padding: 36,
          textAlign: "center",
          boxShadow: "0 20px 60px rgba(0,0,0,.08)",
        }}
      >
        <div
          style={{
            width: 72,
            height: 72,
            margin: "0 auto 20px",
            borderRadius: "50%",
            background: "#fee2e2",
            color: "#dc2626",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 28,
            fontWeight: 800,
          }}
        >
          !
        </div>

        <h1 style={{ margin: "0 0 10px", color: "#111827", fontSize: 22 }}>
          File halaman belum ditemukan
        </h1>

        <p style={{ color: "#6b7280", lineHeight: 1.6, margin: "0 0 8px" }}>
          Tidak menemukan:
        </p>

        <p style={{ color: "#dc2626", fontWeight: 700, marginBottom: 22 }}>
          {names.map((name) => `${name}.jsx`).join(" / ")}
        </p>

        <button
          type="button"
          onClick={() => navigate("/")}
          style={{
            border: 0,
            borderRadius: 12,
            padding: "12px 22px",
            background: "#dc2626",
            color: "#fff",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Kembali ke Beranda
        </button>
      </div>
    </div>
  );
}

/* =========================================================
   LOADING
   ========================================================= */

function PageLoading() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#dc2626",
        fontWeight: 700,
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      Memuat Rachma Laundry...
    </div>
  );
}

/* =========================================================
   ERROR HELPER
   ========================================================= */

function explainError(message = "") {
  const text = String(message);

  if (
    /dynamically imported module|Failed to fetch dynamically|Importing a module script failed/i.test(
      text
    )
  ) {
    return "File halaman gagal dimuat. Periksa path import, nama file (huruf besar/kecil), gambar, CSS, atau komponen di halaman tersebut.";
  }

  if (/does not provide an export named/i.test(text)) {
    return "Pastikan Login, Register, dan Dashboard menggunakan export default.";
  }

  if (
    /useNavigate\(\) may be used only|useLocation\(\) may be used only|Router/i.test(
      text
    )
  ) {
    return "Pastikan hanya ada satu BrowserRouter di main.jsx.";
  }

  if (/is not defined/i.test(text)) {
    return "Ada variabel atau komponen yang belum di-import.";
  }

  if (/Cannot read properties of (undefined|null)/i.test(text)) {
    return "Ada data yang dibaca sebelum tersedia.";
  }

  return "";
}

/* =========================================================
   ERROR BOUNDARY
   ========================================================= */

class ErrorBoundary extends React.Component {
  state = { error: null, info: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("[Rachma Laundry] Error:", error, info);
    this.setState({ info });
  }

  componentDidUpdate(prevProps) {
    // Reset error saat pindah halaman
    if (
      this.state.error &&
      prevProps.resetKey !== this.props.resetKey
    ) {
      this.setState({ error: null, info: null });
    }
  }

  render() {
    const { error, info } = this.state;

    if (!error) {
      return this.props.children;
    }

    const message = error?.message || String(error);
    const hint = explainError(message);

    return (
      <div
        style={{
          minHeight: "100vh",
          padding: 24,
          background: "#fff7f7",
          fontFamily: "Inter, system-ui, sans-serif",
        }}
      >
        <div
          style={{
            maxWidth: 850,
            margin: "0 auto",
            background: "#fff",
            border: "1px solid #fecaca",
            borderRadius: 20,
            padding: 24,
            boxShadow: "0 20px 60px rgba(220,38,38,.10)",
          }}
        >
          <span
            style={{
              display: "inline-block",
              padding: "5px 10px",
              borderRadius: 999,
              background: "#fee2e2",
              color: "#b91c1c",
              fontSize: 11,
              fontWeight: 800,
            }}
          >
            TERJADI ERROR
          </span>

          <h1 style={{ margin: "12px 0 8px", fontSize: 22 }}>
            Halaman tidak bisa ditampilkan
          </h1>

          <div
            style={{
              padding: 14,
              borderRadius: 12,
              background: "#fef2f2",
              border: "1px solid #fecaca",
              color: "#991b1b",
              fontWeight: 700,
              wordBreak: "break-word",
            }}
          >
            {error?.name || "Error"}: {message}
          </div>

          {hint && (
            <p
              style={{
                marginTop: 14,
                padding: 12,
                borderRadius: 12,
                background: "#fffbeb",
                border: "1px solid #fde68a",
                color: "#92400e",
                lineHeight: 1.6,
              }}
            >
              <b>Penyebab:</b> {hint}
            </p>
          )}

          {info?.componentStack && (
            <pre
              style={{
                marginTop: 16,
                padding: 14,
                borderRadius: 12,
                background: "#0f172a",
                color: "#e2e8f0",
                fontSize: 12,
                lineHeight: 1.5,
                overflow: "auto",
                maxHeight: 180,
                whiteSpace: "pre-wrap",
              }}
            >
              {info.componentStack}
            </pre>
          )}

          <pre
            style={{
              marginTop: 16,
              padding: 14,
              borderRadius: 12,
              background: "#111827",
              color: "#e5e7eb",
              fontSize: 12,
              lineHeight: 1.5,
              overflow: "auto",
              maxHeight: 280,
              whiteSpace: "pre-wrap",
            }}
          >
            {error?.stack}
          </pre>

          <button
            type="button"
            onClick={() => (window.location.href = "/")}
            style={{
              marginTop: 16,
              border: 0,
              borderRadius: 12,
              padding: "12px 20px",
              background: "#dc2626",
              color: "#fff",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }
}

/* =========================================================
   ROLE
   "masyarakat" dan "customer" dianggap sama dengan "pelanggan"
   ========================================================= */

function normalizeRole(role) {
  const value = String(role || "").trim().toLowerCase();

  if (
    value === "pelanggan" ||
    value === "masyarakat" ||
    value === "customer" ||
    value === "user"
  ) {
    return "pelanggan";
  }

  if (value === "kasir" || value === "cashier") {
    return "kasir";
  }

  if (value === "admin" || value === "administrator") {
    return "admin";
  }

  return value;
}

function getDashboardByRole(role) {
  switch (normalizeRole(role)) {
    case "admin":
      return "/admin/dashboard";

    case "kasir":
      return "/kasir/dashboard";

    case "pelanggan":
      return "/pelanggan/dashboard";

    default:
      return "/";
  }
}

/* =========================================================
   USER STORAGE
   Tanpa database. Disimpan di key "users" supaya terbaca
   oleh Login.jsx. Data lama di "rachma_users" tetap dibaca.
   ========================================================= */

const USERS_KEY = "users";
const LEGACY_USERS_KEY = "rachma_users";

function readUsers(key) {
  try {
    const raw = localStorage.getItem(key);

    if (!raw) {
      return [];
    }

    const users = JSON.parse(raw);

    return Array.isArray(users) ? users : [];
  } catch {
    return [];
  }
}

export function getUsers() {
  const current = readUsers(USERS_KEY);
  const legacy = readUsers(LEGACY_USERS_KEY);

  if (legacy.length === 0) {
    return current;
  }

  const emails = new Set(
    current.map((user) => String(user.email || "").trim().toLowerCase())
  );

  const extra = legacy.filter(
    (user) => !emails.has(String(user.email || "").trim().toLowerCase())
  );

  return [...current, ...extra];
}

export function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

/* =========================================================
   REGISTER
   ========================================================= */

export function registerUser(userData) {
  const users = getUsers();

  const email = String(userData.email || "").trim().toLowerCase();

  const existingUser = users.find(
    (user) => String(user.email || "").trim().toLowerCase() === email
  );

  if (existingUser) {
    return {
      success: false,
      message: "Email sudah terdaftar. Silakan gunakan email lain.",
    };
  }

  const newUser = {
    id: Date.now(),
    nama: String(userData.nama || "").trim(),
    email,
    password: String(userData.password || ""),
    role: normalizeRole(userData.role || "pelanggan"),
    noWhatsapp: userData.noWhatsapp || "",
    alamat: userData.alamat || "",
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);

  saveUsers(users);

  return { success: true, user: newUser };
}

/* =========================================================
   LOGIN
   ========================================================= */

export function loginUser(email, password) {
  const users = getUsers();

  const normalizedEmail = String(email || "").trim().toLowerCase();

  const user = users.find(
    (item) =>
      String(item.email || "").trim().toLowerCase() === normalizedEmail &&
      String(item.password || "") === String(password || "")
  );

  if (!user) {
    return { success: false, message: "Email atau password salah." };
  }

  return { success: true, user };
}

/* =========================================================
   SESSION
   ========================================================= */

const SESSION_EVENT = "rachma-session-changed";

export function getSession() {
  try {
    const raw = localStorage.getItem("rachma_session");

    if (!raw) {
      return null;
    }

    const session = JSON.parse(raw);

    if (!session || typeof session !== "object" || !session.role) {
      return null;
    }

    return { ...session, role: normalizeRole(session.role) };
  } catch {
    return null;
  }
}

export function saveSession(user) {
  if (!user) {
    return;
  }

  const role = normalizeRole(user.role);

  const session = {
    id: user.id,
    nama: user.nama || user.name || "Pengguna",
    email: user.email || "",
    role,
    noWhatsapp: user.noWhatsapp || "",
    alamat: user.alamat || "",
    loginAt: new Date().toISOString(),
  };

  localStorage.setItem("rachma_session", JSON.stringify(session));
  localStorage.setItem(`rachma_session_${role}`, JSON.stringify(session));
  localStorage.setItem("rachma_active_role", role);
  localStorage.setItem("user", JSON.stringify(session));

  window.dispatchEvent(new Event(SESSION_EVENT));
}

export function logoutUser() {
  [
    "rachma_session",
    "rachma_user",
    "rachma_session_admin",
    "rachma_session_kasir",
    "rachma_session_pelanggan",
    "rachma_active_role",
    "rachma_token_admin",
    "rachma_token_kasir",
    "rachma_token_pelanggan",
    "user",
    "token",
    "auth_token",
  ].forEach((key) => localStorage.removeItem(key));

  window.dispatchEvent(new Event(SESSION_EVENT));
}

/* =========================================================
   LANDING HEADER
   ========================================================= */

function LandingHeader() {
  const navigate = useNavigate();
  const session = getSession();

  return (
    <header
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        height: 72,
        background: "rgba(255,255,255,.96)",
        borderBottom: "1px solid #f1f5f9",
        backdropFilter: "blur(12px)",
      }}
    >
      <div
        style={{
          maxWidth: 1200,
          height: "100%",
          margin: "0 auto",
          padding: "0 20px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 20,
        }}
      >
        {/* LOGO */}
        <button
          type="button"
          onClick={() => navigate("/")}
          style={{
            border: 0,
            background: "transparent",
            display: "flex",
            alignItems: "center",
            gap: 10,
            cursor: "pointer",
            padding: 0,
          }}
        >
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              background: "#dc2626",
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 900,
              fontSize: 18,
            }}
          >
            R
          </div>

          <div style={{ textAlign: "left" }}>
            <div
              style={{
                color: "#111827",
                fontWeight: 900,
                fontSize: 16,
                lineHeight: 1,
              }}
            >
              Rachma
            </div>

            <div
              style={{
                color: "#dc2626",
                fontWeight: 800,
                fontSize: 11,
                marginTop: 3,
              }}
            >
              LAUNDRY
            </div>
          </div>
        </button>

        {/* NAV AUTH */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {session ? (
            <>
              <button
                type="button"
                onClick={() => navigate(getDashboardByRole(session.role))}
                style={{
                  border: "1px solid #fecaca",
                  borderRadius: 10,
                  padding: "10px 15px",
                  background: "#fff",
                  color: "#b91c1c",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                Dashboard
              </button>

              <button
                type="button"
                onClick={() => navigate("/logout")}
                style={{
                  border: 0,
                  borderRadius: 10,
                  padding: "10px 15px",
                  background: "#dc2626",
                  color: "#fff",
                  fontWeight: 800,
                  cursor: "pointer",
                }}
              >
                Keluar
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                style={{
                  textDecoration: "none",
                  padding: "10px 15px",
                  borderRadius: 10,
                  color: "#dc2626",
                  fontWeight: 800,
                  fontSize: 14,
                }}
              >
                Masuk
              </Link>

              <Link
                to="/register"
                style={{
                  textDecoration: "none",
                  padding: "10px 17px",
                  borderRadius: 10,
                  background: "#dc2626",
                  color: "#fff",
                  fontWeight: 800,
                  fontSize: 14,
                  boxShadow: "0 6px 18px rgba(220,38,38,.20)",
                }}
              >
                Daftar
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

/* =========================================================
   HOME WRAPPER
   ========================================================= */

function HomePage() {
  return (
    <>
      <LandingHeader />

      <div style={{ paddingTop: 72 }}>
        <Home />
      </div>
    </>
  );
}

/* =========================================================
   ROLE GUARD
   ========================================================= */

// role boleh string ("admin") atau array (["pelanggan", "kasir"])
function RoleGuard({ children, role }) {
  const session = getSession();

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  const allowed = (Array.isArray(role) ? role : [role]).map(normalizeRole);

  if (!allowed.includes(session.role)) {
    return <Navigate to={getDashboardByRole(session.role)} replace />;
  }

  return children;
}

/* =========================================================
   DASHBOARD SWITCH
   Tombol melayang agar kasir bisa pindah antara
   dashboard kasir <-> dashboard pelanggan.
   Hanya tampil untuk role kasir.
   ========================================================= */

function DashboardSwitch({ to, label }) {
  const navigate = useNavigate();
  const session = getSession();

  if (!session || session.role !== "kasir") {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => navigate(to)}
      style={{
        position: "fixed",
        right: 18,
        bottom: 18,
        zIndex: 9998,
        border: 0,
        borderRadius: 999,
        padding: "12px 18px",
        background: "#dc2626",
        color: "#fff",
        fontWeight: 800,
        fontSize: 13,
        cursor: "pointer",
        boxShadow: "0 10px 26px rgba(220,38,38,.30)",
      }}
    >
      {label}
    </button>
  );
}

/* =========================================================
   DASHBOARD REDIRECT
   ========================================================= */

function DashboardRedirect() {
  const session = getSession();

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={getDashboardByRole(session.role)} replace />;
}

/* =========================================================
   LOGIN / REGISTER PAGE
   ========================================================= */

function LoginPage() {
  const navigate = useNavigate();

  const handleLogin = (user) => {
    if (!user) {
      return;
    }

    saveSession(user);

    navigate(getDashboardByRole(user.role), { replace: true });
  };

  return <Login onLogin={handleLogin} />;
}

function RegisterPage() {
  const navigate = useNavigate();

  const handleRegister = (userData) => {
    const result = registerUser(userData);

    if (!result.success) {
      return result;
    }

    saveSession(result.user);

    navigate(getDashboardByRole(result.user.role), { replace: true });

    return result;
  };

  return <Register onRegister={handleRegister} />;
}

/* =========================================================
   LOGOUT
   ========================================================= */

function LogoutPage() {
  const navigate = useNavigate();

  useEffect(() => {
    logoutUser();
    navigate("/", { replace: true });
  }, [navigate]);

  return null;
}

/* =========================================================
   ROUTES
   ========================================================= */

function AppRoutes() {
  const location = useLocation();

  const [session, setSession] = useState(getSession());

  useEffect(() => {
    const updateSession = () => setSession(getSession());

    window.addEventListener(SESSION_EVENT, updateSession);
    window.addEventListener("storage", updateSession);

    return () => {
      window.removeEventListener(SESSION_EVENT, updateSession);
      window.removeEventListener("storage", updateSession);
    };
  }, []);

  const redirectIfLoggedIn = (page) =>
    session ? (
      <Navigate to={getDashboardByRole(session.role)} replace />
    ) : (
      page
    );

  return (
    <ErrorBoundary resetKey={location.pathname}>
      <Suspense fallback={<PageLoading />}>
        <Routes>
          {/* LANDING PAGE */}
          <Route path="/" element={<HomePage />} />

          {/* LOGIN & REGISTER */}
          <Route path="/login" element={redirectIfLoggedIn(<LoginPage />)} />

          <Route
            path="/register"
            element={redirectIfLoggedIn(<RegisterPage />)}
          />

          {/* DASHBOARD REDIRECT */}
          <Route path="/dashboard" element={<DashboardRedirect />} />

          {/* ADMIN */}
          <Route
            path="/admin/dashboard"
            element={
              <RoleGuard role="admin">
                <AdminDashboard />
              </RoleGuard>
            }
          />

          {/* KASIR */}
          <Route
            path="/kasir/dashboard"
            element={
              <RoleGuard role="kasir">
                <KasirDashboard />
                <DashboardSwitch
                  to="/pelanggan/dashboard"
                  label="Lihat Dashboard Pelanggan"
                />
              </RoleGuard>
            }
          />

          {/* PELANGGAN (kasir juga boleh membuka) */}
          <Route
            path="/pelanggan/dashboard"
            element={
              <RoleGuard role={["pelanggan", "kasir"]}>
                <div className="customer-mobile-page">
                  <PelangganDashboard />
                </div>
                <DashboardSwitch
                  to="/kasir/dashboard"
                  label="Kembali ke Dashboard Kasir"
                />
              </RoleGuard>
            }
          />

          {/* URL LAMA -> PELANGGAN (supaya bookmark lama tidak rusak) */}
          <Route
            path="/masyarakat/*"
            element={<Navigate to="/pelanggan/dashboard" replace />}
          />

          <Route
            path="/customer/*"
            element={<Navigate to="/pelanggan/dashboard" replace />}
          />

          {/* LOGOUT */}
          <Route path="/logout" element={<LogoutPage />} />

          {/* 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}

/* =========================================================
   ROOT APP

   BrowserRouter TIDAK DI SINI. BrowserRouter tetap di main.jsx.
   ========================================================= */

export default function App() {
  return (
    <ErrorBoundary>
      <AppRoutes />
    </ErrorBoundary>
  );
}
