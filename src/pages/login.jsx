import React, { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  LogIn,
  ShieldCheck,
  Receipt,
  User,
  AlertCircle,
  CheckCircle2,
  Loader2,
  ArrowLeft,
} from "lucide-react";

import logo from "../assets/logo.jpg";
import rachmaGroup from "../assets/Rachma-Group.jpeg";

// ======================================================
// ROLE CONFIG
// ======================================================

const ROLE_CONFIG = {
  admin: {
    label: "Admin",
    description: "Kelola seluruh operasional Rachma Laundry.",
    icon: ShieldCheck,
    dashboard: "/admin/dashboard",
    buttonText: "Masuk Sebagai Admin",
    placeholder: "admin@rachmalaundry.com",
  },
  kasir: {
    label: "Kasir",
    description: "Kelola transaksi dan pesanan laundry.",
    icon: Receipt,
    dashboard: "/kasir/dashboard",
    buttonText: "Masuk Sebagai Kasir",
    placeholder: "kasir@rachmalaundry.com",
  },
  pelanggan: {
    label: "Pelanggan",
    description: "Pesan dan pantau cucian kamu.",
    icon: User,
    dashboard: "/masyarakat/dashboard",
    buttonText: "Masuk Sebagai Pelanggan",
    placeholder: "nama@email.com",
  },
};

// ======================================================
// NORMALIZE ROLE
// ======================================================

function normalizeRole(role) {
  const value = String(role || "").toLowerCase().trim();

  if (value === "admin" || value === "administrator") return "admin";
  if (value === "kasir" || value === "cashier") return "kasir";

  if (
    value === "pelanggan" ||
    value === "customer" ||
    value === "masyarakat" ||
    value === "user"
  ) {
    return "pelanggan";
  }

  return "";
}

// ======================================================
// LOCAL STORAGE
// ======================================================

function readArray(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error(`Gagal membaca ${key}:`, error);
    return [];
  }
}

function getLocalUsers() {
  const users = readArray("users");
  if (users.length > 0) return users;

  return readArray("rachma_demo_users");
}

// ======================================================
// CREATE SESSION
// ======================================================

function createSession(user, role) {
  return {
    id: user.id || Date.now(),
    nama: user.nama || user.name || user.namaLengkap || "Pengguna",
    email: user.email || "",
    role,
    noWhatsapp: user.noWhatsapp || user.no_whatsapp || user.phone || "",
    alamat: user.alamat || user.address || "",
    loginAt: new Date().toISOString(),
  };
}

// ======================================================
// LOGIN COMPONENT
// ======================================================

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const activeRole = useMemo(() => {
    const params = new URLSearchParams(location.search);
    const role = normalizeRole(params.get("role"));

    return ROLE_CONFIG[role] ? role : "admin";
  }, [location.search]);

  const roleConfig = ROLE_CONFIG[activeRole];
  const RoleIcon = roleConfig.icon;

  const [email, setEmail] = useState(
    location.state?.registeredEmail || ""
  );
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(
    location.state?.registeredEmail
      ? "Akun berhasil dibuat. Silakan login."
      : ""
  );

  // ====================================================
  // CHANGE ROLE
  // ====================================================

  const changeRole = (role) => {
    if (loading) return;

    const normalized = normalizeRole(role);
    if (!ROLE_CONFIG[normalized]) return;

    setError("");
    setSuccess("");
    setPassword("");

    navigate(`/login?role=${normalized}`, {
      replace: true,
      state: { registeredEmail: "" },
    });
  };

  // ====================================================
  // SUBMIT LOGIN
  // ====================================================

  const handleSubmit = (event) => {
    event.preventDefault();

    if (loading) return;

    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Email wajib diisi.");
      return;
    }

    if (!password) {
      setError("Kata sandi wajib diisi.");
      return;
    }

    setLoading(true);

    const users = getLocalUsers();

    if (users.length === 0) {
      setError(
        "Belum ada akun terdaftar. Silakan daftar terlebih dahulu."
      );
      setLoading(false);
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    const foundUser = users.find((user) => {
      const userEmail = String(user.email || "")
        .trim()
        .toLowerCase();

      const userPassword = String(user.password || "");

      return (
        userEmail === normalizedEmail &&
        userPassword === String(password)
      );
    });

    if (!foundUser) {
      setError("Email atau kata sandi salah.");
      setLoading(false);
      return;
    }

    const userRole = normalizeRole(foundUser.role);

    if (!ROLE_CONFIG[userRole]) {
      setError(
        `Role "${foundUser.role}" tidak dikenali oleh aplikasi.`
      );
      setLoading(false);
      return;
    }

    if (userRole !== activeRole) {
      setError(
        `Akun ini adalah akun ${ROLE_CONFIG[userRole].label}. Silakan gunakan login ${ROLE_CONFIG[userRole].label}.`
      );
      setLoading(false);
      return;
    }

    const session = createSession(foundUser, userRole);

    localStorage.setItem(
      "user",
      JSON.stringify({ ...foundUser, role: userRole })
    );
    localStorage.setItem("rachma_session", JSON.stringify(session));
    localStorage.setItem(
      `rachma_session_${userRole}`,
      JSON.stringify(session)
    );
    localStorage.setItem("rachma_active_role", userRole);

    const token = `rachma_demo_${foundUser.id || Date.now()}_${Date.now()}`;

    localStorage.setItem("token", token);
    localStorage.setItem(`rachma_token_${userRole}`, token);

    window.dispatchEvent(new Event("rachma-session-changed"));

    setSuccess(`Login berhasil sebagai ${roleConfig.label}.`);

    setTimeout(() => {
      navigate(roleConfig.dashboard, { replace: true });
    }, 500);
  };

  const handleBack = () => {
    if (loading) return;
    navigate("/", { replace: true });
  };

  // ====================================================
  // RENDER
  // ====================================================

  return (
    <div className="login-page">
      <div className="login-layout">

        {/* HERO: FOTO ASLI RACHMA LAUNDRY */}
        <section
          className="login-visual"
          aria-label="Rachma Laundry"
        >
          <img
            className="login-hero-image"
            src={rachmaGroup}
            alt="Tim Rachma Laundry"
          />

          <div className="visual-overlay" />

          <div className="visual-brand">
            <img src={logo} alt="Logo Rachma Laundry" />

            <div>
              <strong>Rachma Laundry</strong>
              <span>Fresh clothes, happier days.</span>
            </div>
          </div>

          <div className="visual-copy">
            <span className="visual-kicker">
              LAUNDRY CARE, MADE EASY
            </span>

            <h2>
              Baju bersih,
              <br />
              hari lebih cerah.
            </h2>

            <p>
              Nikmati layanan laundry praktis, rapi, dan terpercaya.
              Pantau pesananmu dengan mudah dari mana saja.
            </p>

            <div className="visual-points">
              <span>✓ Perawatan terpercaya</span>
              <span>✓ Proses mudah dan cepat</span>
            </div>
          </div>

          <div className="visual-bubble bubble-one" />
          <div className="visual-bubble bubble-two" />
        </section>

        {/* LOGIN CARD */}
        <div className="login-card">
          <button
            type="button"
            className="back-button"
            onClick={handleBack}
            disabled={loading}
          >
            <ArrowLeft size={17} />
            Kembali
          </button>

          <div className="login-header">
            <h1>Masuk Akun</h1>
            <p>Pilih tipe akun Anda untuk melanjutkan</p>
          </div>

          {/* ROLE TABS */}
          <div className="role-tabs">
            {Object.entries(ROLE_CONFIG).map(([key, config]) => {
              const TabIcon = config.icon;

              return (
                <button
                  key={key}
                  type="button"
                  className={
                    activeRole === key
                      ? "role-tab active"
                      : "role-tab"
                  }
                  onClick={() => changeRole(key)}
                  disabled={loading}
                >
                  <TabIcon size={17} />
                  <span>{config.label}</span>
                </button>
              );
            })}
          </div>

          {/* ROLE INFO */}
          <div className="role-info">
            <div className="role-icon">
              <RoleIcon size={22} />
            </div>

            <div className="role-text">
              <strong>Login {roleConfig.label}</strong>
              <span>{roleConfig.description}</span>
            </div>
          </div>

          {/* SUCCESS MESSAGE */}
          {success && (
            <div className="success-box" role="status">
              <CheckCircle2 size={18} />
              <span>{success}</span>
            </div>
          )}

          {/* ERROR MESSAGE */}
          {error && (
            <div className="error-box" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* FORM */}
          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="email">Email</label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                  setSuccess("");
                }}
                placeholder={roleConfig.placeholder}
                autoComplete="email"
                disabled={loading}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="password">Kata Sandi</label>

              <div className="password-wrapper">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    setError("");
                    setSuccess("");
                  }}
                  placeholder="Masukkan kata sandi"
                  autoComplete="current-password"
                  disabled={loading}
                  required
                />

                <button
                  type="button"
                  className="eye-button"
                  onClick={() =>
                    setShowPassword((value) => !value)
                  }
                  disabled={loading}
                  aria-label={
                    showPassword
                      ? "Sembunyikan password"
                      : "Tampilkan password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 size={19} className="spin" />
                  Memproses...
                </>
              ) : (
                <>
                  <LogIn size={19} />
                  {roleConfig.buttonText}
                </>
              )}
            </button>
          </form>

          {/* REGISTER */}
          {activeRole === "pelanggan" && (
            <div className="register-area">
              <span>Belum punya akun?</span>

              <Link to="/register" className="register-link">
                Daftar sekarang
              </Link>
            </div>
          )}

          {/* INFO */}
          <div className="demo-info">
            <div>
              <CheckCircle2 size={15} />
              <span>Login tanpa database</span>
            </div>

            <div>
              <CheckCircle2 size={15} />
              <span>Data tersimpan di browser</span>
            </div>

            <div>
              <CheckCircle2 size={15} />
              <span>
                Login khusus dashboard {roleConfig.label}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* CSS */}
      <style>{`
        .login-page,
        .login-page * {
          box-sizing: border-box;
        }

        .login-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 28px;
          font-family: Inter, ui-sans-serif, system-ui, -apple-system,
            BlinkMacSystemFont, "Segoe UI", sans-serif;
          background:
            radial-gradient(
              circle at 12% 12%,
              rgba(255, 215, 219, .8),
              transparent 30%
            ),
            radial-gradient(
              circle at 90% 85%,
              rgba(255, 226, 177, .65),
              transparent 28%
            ),
            #fff8f7;
        }

        .login-layout {
          width: 100%;
          max-width: 1120px;
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(390px, 450px);
          align-items: stretch;
          gap: 26px;
        }

        /* HERO */
        .login-visual {
          min-height: 690px;
          position: relative;
          overflow: hidden;
          isolation: isolate;
          border-radius: 30px;
          background: linear-gradient(145deg, #e31b2b, #a90f20);
          box-shadow: 0 24px 60px rgba(159, 24, 39, .22);
          color: #fff;
        }

        .login-hero-image {
          position: absolute;
          inset: 0;
          z-index: -2;
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
        }

        .visual-overlay {
          position: absolute;
          inset: 0;
          z-index: -1;
          background: linear-gradient(
            180deg,
            rgba(94, 8, 21, .12) 0%,
            rgba(126, 8, 25, .58) 48%,
            rgba(99, 4, 20, .94) 100%
          );
        }

        .visual-brand {
          position: absolute;
          top: 28px;
          left: 30px;
          right: 24px;
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .visual-brand img {
          width: 52px;
          height: 52px;
          object-fit: cover;
          border-radius: 15px;
          background: #fff;
          padding: 3px;
          box-shadow: 0 8px 20px rgba(0, 0, 0, .15);
        }

        .visual-brand div {
          display: grid;
          gap: 3px;
        }

        .visual-brand strong {
          font-size: 17px;
          letter-spacing: -.3px;
        }

        .visual-brand span {
          font-size: 12px;
          color: rgba(255, 255, 255, .85);
        }

        .visual-copy {
          position: absolute;
          left: 34px;
          right: 34px;
          bottom: 42px;
          max-width: 440px;
        }

        .visual-kicker {
          display: inline-flex;
          padding: 8px 11px;
          border: 1px solid rgba(255, 255, 255, .35);
          border-radius: 999px;
          background: rgba(255, 255, 255, .14);
          backdrop-filter: blur(8px);
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.4px;
        }

        .visual-copy h2 {
          margin: 18px 0 12px;
          color: #fff;
          font-size: clamp(34px, 4vw, 52px);
          line-height: 1.05;
          letter-spacing: -1.8px;
          font-weight: 850;
        }

        .visual-copy p {
          max-width: 390px;
          margin: 0;
          color: rgba(255, 255, 255, .9);
          font-size: 14px;
          line-height: 1.8;
        }

        .visual-points {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 22px;
        }

        .visual-points span {
          padding: 9px 11px;
          border: 1px solid rgba(255, 255, 255, .2);
          border-radius: 10px;
          background: rgba(255, 255, 255, .12);
          font-size: 11px;
          font-weight: 650;
        }

        .visual-bubble {
          position: absolute;
          border: 1px solid rgba(255, 255, 255, .24);
          border-radius: 50%;
          pointer-events: none;
        }

        .bubble-one {
          width: 190px;
          height: 190px;
          top: 20%;
          right: -75px;
        }

        .bubble-two {
          width: 95px;
          height: 95px;
          top: 34%;
          right: 45px;
        }

        /* LOGIN CARD */
        .login-card {
          width: 100%;
          max-width: 450px;
          justify-self: center;
          align-self: center;
          padding: 27px 30px 30px;
          background: rgba(255, 255, 255, .97);
          border: 1px solid #ffe0e2;
          border-radius: 26px;
          box-shadow: 0 18px 50px rgba(130, 25, 40, .11);
        }

        .back-button {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 18px;
          padding: 0;
          border: none;
          background: transparent;
          color: #64748b;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        .back-button:hover {
          color: #dc2626;
        }

        .back-button:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        .login-header {
          text-align: center;
          margin-bottom: 24px;
        }

        .login-header h1 {
          margin: 0;
          color: #0f172a;
          font-size: 28px;
          line-height: 1.2;
          font-weight: 800;
        }

        .login-header p {
          margin: 7px 0 0;
          color: #64748b;
          font-size: 13px;
        }

        /* ROLE TABS */
        .role-tabs {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 4px;
          padding: 5px;
          margin-bottom: 19px;
          background: #f1f5f9;
          border-radius: 15px;
        }

        .role-tab {
          min-height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          border: none;
          border-radius: 11px;
          background: transparent;
          color: #475569;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: background .2s ease, color .2s ease,
            transform .2s ease;
        }

        .role-tab:hover:not(:disabled) {
          background: #e2e8f0;
        }

        .role-tab.active {
          color: #fff;
          background: #dc2626;
          box-shadow: 0 5px 12px rgba(220, 38, 38, .20);
        }

        .role-tab:disabled {
          opacity: .55;
          cursor: not-allowed;
        }

        /* ROLE INFO */
        .role-info {
          display: flex;
          align-items: center;
          gap: 11px;
          margin-bottom: 20px;
          padding: 12px;
          border: 1px solid #fecaca;
          border-radius: 12px;
          background: #fff7f7;
        }

        .role-icon {
          width: 40px;
          height: 40px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          color: #dc2626;
          background: #fff;
        }

        .role-text {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .role-text strong {
          color: #991b1b;
          font-size: 13px;
        }

        .role-text span {
          color: #64748b;
          font-size: 11px;
          line-height: 1.4;
        }

        /* ALERT */
        .success-box,
        .error-box {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          padding: 11px 13px;
          margin-bottom: 17px;
          border-radius: 10px;
          font-size: 13px;
          line-height: 1.45;
        }

        .success-box {
          color: #166534;
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
        }

        .error-box {
          color: #b91c1c;
          background: #fef2f2;
          border: 1px solid #fecaca;
        }

        .success-box svg,
        .error-box svg {
          flex-shrink: 0;
        }

        /* FORM FIELD */
        .field {
          display: grid;
          gap: 7px;
          margin-bottom: 17px;
        }

        .field label {
          color: #334155;
          font-size: 13px;
          font-weight: 700;
        }

        .field input {
          width: 100%;
          height: 52px;
          padding: 0 14px;
          border: 1px solid #cbd5e1;
          border-radius: 11px;
          outline: none;
          background: #fff;
          color: #0f172a;
          font-size: 14px;
          transition: border-color .2s ease, box-shadow .2s ease;
        }

        .field input::placeholder {
          color: #94a3b8;
        }

        .field input:focus {
          border-color: #dc2626;
          box-shadow: 0 0 0 3px rgba(220, 38, 38, .10);
        }

        .field input:disabled {
          background: #f1f5f9;
          cursor: not-allowed;
        }

        .password-wrapper {
          position: relative;
        }

        .password-wrapper input {
          padding-right: 50px;
        }

        .eye-button {
          position: absolute;
          top: 50%;
          right: 7px;
          width: 38px;
          height: 38px;
          display: flex;
          align-items: center;
          justify-content: center;
          transform: translateY(-50%);
          border: none;
          border-radius: 8px;
          background: transparent;
          color: #64748b;
          cursor: pointer;
        }

        .eye-button:hover {
          color: #dc2626;
          background: #fef2f2;
        }

        .eye-button:disabled {
          opacity: .5;
          cursor: not-allowed;
        }

        /* LOGIN BUTTON */
        .login-button {
          width: 100%;
          min-height: 50px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 4px;
          border: none;
          border-radius: 11px;
          background: #dc2626;
          color: #fff;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          box-shadow: 0 7px 16px rgba(220, 38, 38, .20);
          transition: background .2s ease, transform .2s ease;
        }

        .login-button:hover:not(:disabled) {
          background: #b91c1c;
          transform: translateY(-1px);
        }

        .login-button:active:not(:disabled) {
          transform: translateY(0);
        }

        .login-button:disabled {
          background: #94a3b8;
          cursor: not-allowed;
          box-shadow: none;
        }

        /* REGISTER */
        .register-area {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 5px;
          margin-top: 18px;
          color: #64748b;
          font-size: 13px;
        }

        .register-link {
          color: #dc2626;
          font-weight: 700;
          text-decoration: none;
        }

        .register-link:hover {
          text-decoration: underline;
        }

        /* INFO */
        .demo-info {
          display: grid;
          gap: 7px;
          margin-top: 22px;
          padding-top: 17px;
          border-top: 1px solid #e2e8f0;
        }

        .demo-info div {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #64748b;
          font-size: 11px;
        }

        .demo-info svg {
          color: #16a34a;
          flex-shrink: 0;
        }

        /* SPINNER */
        .spin {
          animation: login-spin 1s linear infinite;
        }

        @keyframes login-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        /* TABLET */
        @media (max-width: 900px) {
          .login-page {
            padding: 18px;
          }

          .login-layout {
            max-width: 520px;
            grid-template-columns: 1fr;
            gap: 0;
          }

          .login-visual {
            min-height: 250px;
            border-radius: 24px 24px 0 0;
          }

          .login-hero-image {
            object-position: center 45%;
          }

          .visual-brand {
            top: 18px;
            left: 20px;
          }

          .visual-brand img {
            width: 42px;
            height: 42px;
            border-radius: 12px;
          }

          .visual-copy {
            left: 22px;
            right: 22px;
            bottom: 20px;
          }

          .visual-kicker,
          .visual-points,
          .visual-bubble {
            display: none;
          }

          .visual-copy h2 {
            margin: 0 0 7px;
            font-size: 29px;
            letter-spacing: -.8px;
          }

          .visual-copy p {
            font-size: 12px;
            line-height: 1.5;
            max-width: 420px;
          }

          .login-card {
            max-width: none;
            border-radius: 0 0 24px 24px;
            border-top: 0;
            padding: 22px 24px 26px;
          }
        }

        /* MOBILE */
        @media (max-width: 500px) {
          .login-page {
            padding: 10px;
          }

          .login-visual {
            min-height: 215px;
          }

          .visual-copy h2 {
            font-size: 25px;
          }

          .login-card {
            padding: 20px 17px 24px;
          }

          .login-header h1 {
            font-size: 25px;
          }

          .role-tab {
            font-size: 11px;
          }

          .role-tab svg {
            width: 15px;
            height: 15px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .spin {
            animation: none;
          }

          .role-tab,
          .login-button {
            transition: none;
          }
        }
      `}</style>
    </div>
  );
}

export default Login;
