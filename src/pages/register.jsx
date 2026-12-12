import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import antarJemput from "../assets/antar-jemput.jpeg";

import {
  ShieldCheck,
  Receipt,
  UserRound,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  UserPlus,
  Loader2,
  Sparkles,
  Smartphone,
  Clock3,
  Shirt,
  ChevronRight,
} from "lucide-react";

// ======================================================
// ROLE CONFIG
// ======================================================

const ROLE_CONFIG = {
  admin: {
    label: "Admin",
    description: "Kelola seluruh operasional laundry.",
    icon: ShieldCheck,
    color: "#dc2626",
    dashboard: "/admin/dashboard",
  },

  kasir: {
    label: "Kasir",
    description: "Kelola transaksi dan pesanan.",
    icon: Receipt,
    color: "#ea580c",
    dashboard: "/kasir/dashboard",
  },

  pelanggan: {
    label: "Pelanggan",
    description: "Pesan dan pantau cucian kamu.",
    icon: UserRound,
    color: "#2563eb",
    dashboard: "/pelanggan/dashboard",
  },
};

// ======================================================
// REGISTER
// ======================================================

function Register() {
  const navigate = useNavigate();

  const [role, setRole] = useState("pelanggan");

  const [form, setForm] = useState({
    nama: "",
    email: "",
    no_whatsapp: "",
    password: "",
    konfirmasiPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // ====================================================
  // BODY LOADING
  // ====================================================

  useEffect(() => {
    document.body.style.cursor = loading ? "wait" : "default";

    return () => {
      document.body.style.cursor = "default";
    };
  }, [loading]);

  // ====================================================
  // HANDLE INPUT
  // ====================================================

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  // ====================================================
  // GET USERS
  // ====================================================

  const getUsers = () => {
    try {
      const raw =
        localStorage.getItem("users") ||
        localStorage.getItem("rachma_demo_users");

      if (!raw) {
        return [];
      }

      const users = JSON.parse(raw);

      return Array.isArray(users) ? users : [];
    } catch (err) {
      console.error("Gagal membaca users:", err);
      return [];
    }
  };

  // ====================================================
  // SAVE USERS
  // ====================================================

  const saveUsers = (users) => {
    const data = JSON.stringify(users);

    localStorage.setItem("users", data);
    localStorage.setItem("rachma_demo_users", data);
  };

  // ====================================================
  // NORMALIZE PHONE
  // ====================================================

  const normalizePhone = (value) => {
    return String(value || "")
      .replace(/\s/g, "")
      .replace(/-/g, "")
      .replace(/\(/g, "")
      .replace(/\)/g, "");
  };

  // ====================================================
  // ERROR
  // ====================================================

  const showError = (message) => {
    setError(message);
    setSuccess("");
    setLoading(false);
  };

  // ====================================================
  // REGISTER
  // ====================================================

  const handleSubmit = (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!ROLE_CONFIG[role]) {
      showError("Silakan pilih jenis akun.");
      return;
    }

    if (!form.nama.trim()) {
      showError("Nama lengkap wajib diisi.");
      return;
    }

    if (form.nama.trim().length < 3) {
      showError("Nama lengkap minimal 3 karakter.");
      return;
    }

    if (!form.email.trim()) {
      showError("Email wajib diisi.");
      return;
    }

    const email = form.email.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      showError("Format email tidak valid.");
      return;
    }

    if (!form.no_whatsapp.trim()) {
      showError("Nomor WhatsApp wajib diisi.");
      return;
    }

    const phone = normalizePhone(form.no_whatsapp);

    if (!/^(08|\+628|628)\d{8,13}$/.test(phone)) {
      showError(
        "Nomor WhatsApp tidak valid. Contoh: 081234567890"
      );
      return;
    }

    if (!form.password) {
      showError("Password wajib diisi.");
      return;
    }

    if (form.password.length < 6) {
      showError("Password minimal 6 karakter.");
      return;
    }

    if (!form.konfirmasiPassword) {
      showError("Konfirmasi password wajib diisi.");
      return;
    }

    if (form.password !== form.konfirmasiPassword) {
      showError("Konfirmasi password tidak sama.");
      return;
    }

    setLoading(true);

    const users = getUsers();

    const emailExists = users.some(
      (user) =>
        String(user.email || "")
          .trim()
          .toLowerCase() === email
    );

    if (emailExists) {
      showError(
        "Email sudah terdaftar. Gunakan email lain."
      );
      return;
    }

    const phoneExists = users.some(
      (user) =>
        normalizePhone(user.no_whatsapp) === phone
    );

    if (phoneExists) {
      showError(
        "Nomor WhatsApp sudah terdaftar."
      );
      return;
    }

    const newUser = {
      id: Date.now(),
      nama: form.nama.trim(),
      email,
      no_whatsapp: phone,
      password: form.password,
      role,
      created_at: new Date().toISOString(),
    };

    const updatedUsers = [
      ...users,
      newUser,
    ];

    saveUsers(updatedUsers);

    const roleName =
      ROLE_CONFIG[role].label;

    setSuccess(
      `Registrasi akun ${roleName} berhasil! Mengarahkan ke halaman login...`
    );

    setForm({
      nama: "",
      email: "",
      no_whatsapp: "",
      password: "",
      konfirmasiPassword: "",
    });

    setLoading(false);

    setTimeout(() => {
      navigate("/login", {
        replace: true,
        state: {
          registeredRole: role,
          registeredEmail: email,
        },
      });
    }, 1200);
  };

  // ====================================================
  // ROLE
  // ====================================================

  const handleRoleSelect = (roleKey) => {
    if (loading) return;

    setRole(roleKey);
    setError("");
    setSuccess("");
  };

  // ====================================================
  // BACK
  // ====================================================

  const handleBack = () => {
    if (loading) return;

    navigate("/");
  };

  // ====================================================
  // ROLE CARD
  // ====================================================

  const renderRoleCard = (roleKey) => {
    const config = ROLE_CONFIG[roleKey];

    const Icon = config.icon;

    const active = role === roleKey;

    return (
      <button
        key={roleKey}
        type="button"
        onClick={() => handleRoleSelect(roleKey)}
        disabled={loading}
        className={`role-card ${
          active ? "role-card-active" : ""
        }`}
        style={{
          "--role-color": config.color,
        }}
      >
        <div className="role-icon">
          <Icon size={22} />
        </div>

        <div className="role-content">
          <strong>{config.label}</strong>

          <span>{config.description}</span>
        </div>

        <div className="role-check">
          {active && (
            <CheckCircle2 size={20} />
          )}

          {!active && (
            <ChevronRight size={18} />
          )}
        </div>
      </button>
    );
  };

  const selectedConfig =
    ROLE_CONFIG[role];

  // ====================================================
  // RENDER
  // ====================================================

  return (
    <>
      <div className="register-page">

        {/* ==================================================
            VISUAL SIDE
        ================================================== */}

        <section className="visual-section">

          <div className="visual-overlay" />

          <div className="floating-shape shape-one" />
          <div className="floating-shape shape-two" />

          <div className="visual-content">

            <button
              type="button"
              onClick={handleBack}
              disabled={loading}
              className="back-button"
            >
              <ArrowLeft size={17} />
              Kembali ke Beranda
            </button>

            <div className="brand-badge">
              <Shirt size={17} />
              Rachma Laundry
            </div>

            <div className="hero-copy">

              <div className="sparkle">
                <Sparkles size={18} />
              </div>

              <h1>
                Laundry lebih
                <span> mudah & praktis.</span>
              </h1>

              <p>
                Buat akun Rachma Laundry dan
                nikmati pengalaman mengelola
                pesanan laundry dengan lebih
                cepat dan nyaman.
              </p>

            </div>

            {/* IMAGE */}
            <div className="laundry-image-card">

              
              <img
                src={antarJemput}
                alt="Layanan Antar Jemput Rachma Laundry"
              />

              <div className="image-gradient" />

              <div className="image-caption">
                <div className="caption-icon">
                  <Clock3 size={18} />
                </div>

                <div>
                  <strong>
                    Praktis setiap hari
                  </strong>

                  <span>
                    Kelola laundry dalam satu sistem
                  </span>
                </div>
              </div>

            </div>

            {/* BENEFITS */}

            <div className="benefit-grid">

              <div className="benefit-item">
                <div className="benefit-icon">
                  <CheckCircle2 size={17} />
                </div>

                <span>
                  Dashboard sesuai role
                </span>
              </div>

              <div className="benefit-item">
                <div className="benefit-icon">
                  <Smartphone size={17} />
                </div>

                <span>
                  Responsif di semua perangkat
                </span>
              </div>

              <div className="benefit-item">
                <div className="benefit-icon">
                  <ShieldCheck size={17} />
                </div>

                <span>
                  Data tersimpan otomatis
                </span>
              </div>

              <div className="benefit-item">
                <div className="benefit-icon">
                  <Receipt size={17} />
                </div>

                <span>
                  Kelola pesanan dengan mudah
                </span>
              </div>

            </div>

          </div>

        </section>

        {/* ==================================================
            FORM SIDE
        ================================================== */}

        <section className="form-section">

          <div className="form-container">

            {/* MOBILE BRAND */}

            <div className="mobile-brand">
              <div className="mobile-logo">
                <Shirt size={22} />
              </div>

              <strong>
                Rachma Laundry
              </strong>
            </div>

            {/* HEADER */}

            <div className="form-header">

              <div className="header-icon">
                <UserPlus size={23} />
              </div>

              <div>
                <div className="eyebrow">
                  MULAI SEKARANG
                </div>

                <h2>
                  Buat Akun
                </h2>

                <p>
                  Daftarkan akun kamu untuk
                  menggunakan Rachma Laundry.
                </p>
              </div>

            </div>

            {/* PROGRESS */}

            <div className="progress-wrapper">

              <div className="progress-step active">
                <span>1</span>
                <div>
                  <strong>
                    Pilih Role
                  </strong>

                  <small>
                    Jenis akun
                  </small>
                </div>
              </div>

              <div className="progress-line" />

              <div className="progress-step">
                <span>2</span>
                <div>
                  <strong>
                    Data Akun
                  </strong>

                  <small>
                    Lengkapi data
                  </small>
                </div>
              </div>

            </div>

            {/* ALERT */}

            {error && (
              <div className="alert error-box">
                <div className="alert-icon">
                  <AlertCircle size={18} />
                </div>

                <span>
                  {error}
                </span>
              </div>
            )}

            {success && (
              <div className="alert success-box">
                <div className="alert-icon">
                  <CheckCircle2 size={18} />
                </div>

                <span>
                  {success}
                </span>
              </div>
            )}

            {/* ROLE */}

            <div className="role-section">

              <div className="section-heading">
                <div>
                  <label>
                    Daftar Sebagai
                  </label>

                  <p>
                    Pilih akses yang sesuai
                    dengan kebutuhan kamu.
                  </p>
                </div>

                <span className="required-badge">
                  Wajib
                </span>
              </div>

              <div className="role-grid">
                {renderRoleCard("admin")}
                {renderRoleCard("kasir")}
                {renderRoleCard("pelanggan")}
              </div>

            </div>

            {/* FORM */}

            <form
              onSubmit={handleSubmit}
              noValidate
            >

              {/* NAMA */}

              <div className="field">

                <label htmlFor="nama">
                  Nama Lengkap
                </label>

                <input
                  id="nama"
                  type="text"
                  name="nama"
                  value={form.nama}
                  onChange={handleChange}
                  placeholder="Masukkan nama lengkap"
                  autoComplete="name"
                  disabled={loading}
                />

              </div>

              {/* EMAIL */}

              <div className="field">

                <label htmlFor="email">
                  Email
                </label>

                <input
                  id="email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="contoh@email.com"
                  autoComplete="email"
                  disabled={loading}
                />

              </div>

              {/* WHATSAPP */}

              <div className="field">

                <label htmlFor="whatsapp">
                  Nomor WhatsApp
                </label>

                <input
                  id="whatsapp"
                  type="tel"
                  name="no_whatsapp"
                  value={form.no_whatsapp}
                  onChange={handleChange}
                  placeholder="08xxxxxxxxxx"
                  autoComplete="tel"
                  inputMode="numeric"
                  disabled={loading}
                />

              </div>

              {/* PASSWORD GRID */}

              <div className="password-grid">

                {/* PASSWORD */}

                <div className="field">

                  <label htmlFor="password">
                    Password
                  </label>

                  <div className="password-wrapper">

                    <input
                      id="password"
                      type={
                        showPassword
                          ? "text"
                          : "password"
                      }
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="Minimal 6 karakter"
                      autoComplete="new-password"
                      disabled={loading}
                    />

                    <button
                      type="button"
                      className="eye-button"
                      onClick={() =>
                        setShowPassword(
                          (prev) => !prev
                        )
                      }
                      disabled={loading}
                      aria-label={
                        showPassword
                          ? "Sembunyikan password"
                          : "Tampilkan password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>

                  </div>

                </div>

                {/* CONFIRM */}

                <div className="field">

                  <label htmlFor="confirm-password">
                    Konfirmasi
                  </label>

                  <div className="password-wrapper">

                    <input
                      id="confirm-password"
                      type={
                        showConfirmPassword
                          ? "text"
                          : "password"
                      }
                      name="konfirmasiPassword"
                      value={
                        form.konfirmasiPassword
                      }
                      onChange={handleChange}
                      placeholder="Ulangi password"
                      autoComplete="new-password"
                      disabled={loading}
                    />

                    <button
                      type="button"
                      className="eye-button"
                      onClick={() =>
                        setShowConfirmPassword(
                          (prev) => !prev
                        )
                      }
                      disabled={loading}
                      aria-label={
                        showConfirmPassword
                          ? "Sembunyikan konfirmasi"
                          : "Tampilkan konfirmasi"
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>

                  </div>

                </div>

              </div>

              {/* SELECTED ROLE */}

              <div
                className="selected-role"
                style={{
                  "--selected-color":
                    selectedConfig.color,
                }}
              >

                <div className="selected-role-icon">
                  {React.createElement(
                    selectedConfig.icon,
                    {
                      size: 18,
                    }
                  )}
                </div>

                <div>
                  <small>
                    Jenis akun yang dipilih
                  </small>

                  <strong>
                    {selectedConfig.label}
                  </strong>
                </div>

                <CheckCircle2
                  size={18}
                  className="selected-check"
                />

              </div>

              {/* SUBMIT */}

              <button
                type="submit"
                disabled={loading}
                className="submit-button"
                style={{
                  "--button-color":
                    selectedConfig.color,
                }}
              >

                {loading ? (
                  <>
                    <Loader2
                      size={18}
                      className="spin"
                    />

                    Membuat akun...
                  </>
                ) : (
                  <>
                    <UserPlus size={18} />

                    Daftar sebagai{" "}
                    {selectedConfig.label}

                    <ChevronRight size={17} />
                  </>
                )}

              </button>

            </form>

            {/* LOGIN */}

            <div className="login-area">

              <span>
                Sudah punya akun?
              </span>

              <Link
                to="/login"
                className="login-link"
              >
                Login sekarang
              </Link>

            </div>

            <div className="form-footer">
              <span>
                Rachma Laundry
              </span>

              <span>•</span>

              <span>
                Sistem Laundry Digital
              </span>
            </div>

          </div>

        </section>

      </div>

      {/* ==================================================
          CSS
      ================================================== */}

      <style>{`

        * {
          box-sizing: border-box;
        }

        html,
        body,
        #root {
          margin: 0;
          min-height: 100%;
        }

        body {
          font-family:
            Inter,
            ui-sans-serif,
            system-ui,
            -apple-system,
            BlinkMacSystemFont,
            "Segoe UI",
            sans-serif;

          background: #f8fafc;
          color: #111827;
        }

        button,
        input {
          font-family: inherit;
        }

        button {
          -webkit-tap-highlight-color: transparent;
        }

        /* ==================================================
           PAGE
        ================================================== */

        .register-page {
          min-height: 100vh;

          display: grid;

          grid-template-columns:
            minmax(420px, .95fr)
            minmax(500px, 1.05fr);

          background: #ffffff;
        }

        /* ==================================================
           VISUAL
        ================================================== */

        .visual-section {
          position: relative;

          min-height: 100vh;

          overflow: hidden;

          display: flex;
          align-items: center;
          justify-content: center;

          padding: 50px;

          background:
            linear-gradient(
              145deg,
              #7f1d1d 0%,
              #b91c1c 32%,
              #dc2626 65%,
              #ef4444 100%
            );

          color: #ffffff;
        }

        .visual-overlay {
          position: absolute;

          inset: 0;

          background:
            radial-gradient(
              circle at 15% 15%,
              rgba(255,255,255,.16),
              transparent 28%
            ),
            radial-gradient(
              circle at 85% 80%,
              rgba(255,255,255,.13),
              transparent 30%
            );
        }

        .visual-content {
          position: relative;

          z-index: 2;

          width: 100%;

          max-width: 570px;
        }

        /* ==================================================
           FLOATING SHAPES
        ================================================== */

        .floating-shape {
          position: absolute;

          border-radius: 999px;

          background:
            rgba(255,255,255,.08);

          filter: blur(1px);

          animation:
            floating 7s ease-in-out infinite;
        }

        .shape-one {
          width: 260px;
          height: 260px;

          top: -90px;
          right: -90px;
        }

        .shape-two {
          width: 190px;
          height: 190px;

          bottom: -70px;
          left: -70px;

          animation-delay: -3s;
        }

        @keyframes floating {
          0%,
          100% {
            transform:
              translateY(0)
              scale(1);
          }

          50% {
            transform:
              translateY(-18px)
              scale(1.04);
          }
        }

        /* ==================================================
           BACK
        ================================================== */

        .back-button {
          display: inline-flex;

          align-items: center;

          gap: 8px;

          margin-bottom: 42px;

          padding: 0;

          border: 0;

          background: transparent;

          color: rgba(255,255,255,.9);

          font-size: 13px;

          font-weight: 700;

          cursor: pointer;

          transition:
            transform .2s ease,
            color .2s ease;
        }

        .back-button:hover {
          color: #ffffff;

          transform:
            translateX(-4px);
        }

        .back-button:disabled {
          opacity: .5;

          cursor: not-allowed;
        }

        /* ==================================================
           BRAND
        ================================================== */

        .brand-badge {
          width: fit-content;

          display: inline-flex;

          align-items: center;

          gap: 8px;

          padding: 8px 13px;

          margin-bottom: 20px;

          border:
            1px solid
            rgba(255,255,255,.2);

          border-radius: 999px;

          background:
            rgba(255,255,255,.1);

          backdrop-filter:
            blur(12px);

          font-size: 12px;

          font-weight: 800;

          letter-spacing: .2px;
        }

        /* ==================================================
           HERO
        ================================================== */

        .hero-copy {
          position: relative;

          max-width: 520px;

          margin-bottom: 27px;
        }

        .sparkle {
          width: 37px;
          height: 37px;

          display: flex;

          align-items: center;
          justify-content: center;

          margin-bottom: 13px;

          border-radius: 11px;

          background:
            rgba(255,255,255,.14);

          border:
            1px solid
            rgba(255,255,255,.16);
        }

        .hero-copy h1 {
          margin: 0;

          font-size: clamp(
            38px,
            4vw,
            56px
          );

          line-height: 1.04;

          letter-spacing: -2px;

          font-weight: 850;
        }

        .hero-copy h1 span {
          display: block;

          color: #fecaca;
        }

        .hero-copy p {
          max-width: 500px;

          margin: 19px 0 0;

          color:
            rgba(255,255,255,.84);

          font-size: 15px;

          line-height: 1.75;
        }

        /* ==================================================
           IMAGE
        ================================================== */

        .laundry-image-card {
          position: relative;

          height: 225px;

          overflow: hidden;

          border-radius: 24px;

          border:
            1px solid
            rgba(255,255,255,.22);

          box-shadow:
            0 25px 60px
            rgba(80,0,0,.28);

          background: #991b1b;
        }

        .laundry-image-card img {
          width: 100%;
          height: 100%;

          display: block;

          object-fit: cover;

          object-position: center;

          transition:
            transform .7s ease;
        }

        .laundry-image-card:hover img {
          transform: scale(1.055);
        }

        .image-gradient {
          position: absolute;

          inset: 0;

          background:
            linear-gradient(
              180deg,
              transparent 25%,
              rgba(0,0,0,.68) 100%
            );
        }

        .image-caption {
          position: absolute;

          left: 17px;
          right: 17px;
          bottom: 16px;

          display: flex;

          align-items: center;

          gap: 11px;
        }

        .caption-icon {
          width: 39px;
          height: 39px;

          flex-shrink: 0;

          display: flex;

          align-items: center;
          justify-content: center;

          border-radius: 12px;

          background:
            rgba(255,255,255,.15);

          border:
            1px solid
            rgba(255,255,255,.2);

          backdrop-filter:
            blur(10px);
        }

        .image-caption div:last-child {
          display: grid;

          gap: 2px;
        }

        .image-caption strong {
          font-size: 13px;
        }

        .image-caption span {
          color:
            rgba(255,255,255,.72);

          font-size: 11px;
        }

        /* ==================================================
           BENEFITS
        ================================================== */

        .benefit-grid {
          display: grid;

          grid-template-columns:
            repeat(2, 1fr);

          gap: 9px;

          margin-top: 17px;
        }

        .benefit-item {
          display: flex;

          align-items: center;

          gap: 9px;

          min-width: 0;

          padding: 9px 10px;

          border:
            1px solid
            rgba(255,255,255,.11);

          border-radius: 12px;

          background:
            rgba(255,255,255,.06);

          backdrop-filter:
            blur(8px);

          color:
            rgba(255,255,255,.86);

          font-size: 11px;

          font-weight: 650;
        }

        .benefit-icon {
          width: 27px;
          height: 27px;

          flex-shrink: 0;

          display: flex;

          align-items: center;
          justify-content: center;

          border-radius: 8px;

          background:
            rgba(255,255,255,.13);
        }

        /* ==================================================
           FORM SECTION
        ================================================== */

        .form-section {
          min-height: 100vh;

          display: flex;

          justify-content: center;

          padding:
            50px 60px;

          overflow-y: auto;

          background:
            radial-gradient(
              circle at 90% 5%,
              #fff1f2 0,
              transparent 25%
            ),
            #ffffff;
        }

        .form-container {
          width: 100%;

          max-width: 590px;

          margin: auto;
        }

        /* ==================================================
           MOBILE BRAND
        ================================================== */

        .mobile-brand {
          display: none;
        }

        /* ==================================================
           FORM HEADER
        ================================================== */

        .form-header {
          display: flex;

          align-items: center;

          gap: 14px;

          margin-bottom: 25px;
        }

        .header-icon {
          width: 50px;
          height: 50px;

          flex-shrink: 0;

          display: flex;

          align-items: center;
          justify-content: center;

          border-radius: 15px;

          background:
            linear-gradient(
              135deg,
              #fee2e2,
              #fff1f2
            );

          color: #dc2626;

          box-shadow:
            inset 0 0 0 1px
            #fecaca;
        }

        .eyebrow {
          margin-bottom: 3px;

          color: #dc2626;

          font-size: 10px;

          font-weight: 850;

          letter-spacing: 1.4px;
        }

        .form-header h2 {
          margin: 0;

          color: #111827;

          font-size: 31px;

          line-height: 1.15;

          letter-spacing: -.7px;

          font-weight: 850;
        }

        .form-header p {
          margin: 5px 0 0;

          color: #64748b;

          font-size: 13px;

          line-height: 1.5;
        }

        /* ==================================================
           PROGRESS
        ================================================== */

        .progress-wrapper {
          display: flex;

          align-items: center;

          margin-bottom: 23px;

          padding: 13px 15px;

          border:
            1px solid #f1f5f9;

          border-radius: 16px;

          background: #f8fafc;
        }

        .progress-step {
          display: flex;

          align-items: center;

          gap: 9px;

          min-width: 125px;
        }

        .progress-step > span {
          width: 28px;
          height: 28px;

          flex-shrink: 0;

          display: flex;

          align-items: center;
          justify-content: center;

          border-radius: 50%;

          background: #e2e8f0;

          color: #64748b;

          font-size: 11px;

          font-weight: 800;
        }

        .progress-step.active > span {
          background: #dc2626;

          color: #ffffff;

          box-shadow:
            0 4px 12px
            rgba(220,38,38,.25);
        }

        .progress-step div {
          display: grid;

          gap: 1px;
        }

        .progress-step strong {
          color: #334155;

          font-size: 11px;
        }

        .progress-step small {
          color: #94a3b8;

          font-size: 9px;
        }

        .progress-line {
          flex: 1;

          height: 1px;

          margin: 0 12px;

          background: #e2e8f0;
        }

        /* ==================================================
           ALERT
        ================================================== */

        .alert {
          display: flex;

          align-items: flex-start;

          gap: 10px;

          padding: 12px 14px;

          margin-bottom: 17px;

          border-radius: 12px;

          font-size: 12px;

          line-height: 1.5;

          animation:
            alertIn .25s ease;
        }

        @keyframes alertIn {
          from {
            opacity: 0;
            transform: translateY(-5px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .alert-icon {
          flex-shrink: 0;

          margin-top: 1px;
        }

        .error-box {
          background: #fff1f2;

          border:
            1px solid #fecdd3;

          color: #be123c;
        }

        .success-box {
          align-items: center;

          background: #f0fdf4;

          border:
            1px solid #bbf7d0;

          color: #166534;
        }

        /* ==================================================
           SECTION HEADING
        ================================================== */

        .role-section {
          margin-bottom: 23px;
        }

        .section-heading {
          display: flex;

          align-items: flex-start;

          justify-content: space-between;

          gap: 10px;

          margin-bottom: 10px;
        }

        .section-heading label {
          display: block;

          color: #1e293b;

          font-size: 13px;

          font-weight: 800;
        }

        .section-heading p {
          margin: 3px 0 0;

          color: #94a3b8;

          font-size: 11px;
        }

        .required-badge {
          padding: 4px 8px;

          border-radius: 999px;

          background: #fff1f2;

          color: #dc2626;

          font-size: 9px;

          font-weight: 800;
        }

        /* ==================================================
           ROLE
        ================================================== */

        .role-grid {
          display: grid;

          grid-template-columns:
            repeat(3, 1fr);

          gap: 9px;
        }

        .role-card {
          position: relative;

          width: 100%;

          min-width: 0;

          display: flex;

          flex-direction: column;

          align-items: flex-start;

          gap: 10px;

          padding: 13px;

          border:
            1.5px solid #e2e8f0;

          border-radius: 15px;

          background: #ffffff;

          color: #111827;

          text-align: left;

          cursor: pointer;

          transition:
            transform .2s ease,
            border-color .2s ease,
            box-shadow .2s ease,
            background .2s ease;
        }

        .role-card:hover:not(:disabled) {
          transform: translateY(-3px);

          border-color:
            var(--role-color);

          box-shadow:
            0 12px 25px
            rgba(15,23,42,.08);
        }

        .role-card-active {
          border-color:
            var(--role-color);

          background:
            color-mix(
              in srgb,
              var(--role-color) 5%,
              white
            );

          box-shadow:
            0 0 0 3px
            color-mix(
              in srgb,
              var(--role-color) 10%,
              transparent
            );
        }

        .role-icon {
          width: 38px;
          height: 38px;

          display: flex;

          align-items: center;
          justify-content: center;

          border-radius: 11px;

          background: #f8fafc;

          color: #64748b;

          transition:
            background .2s ease,
            color .2s ease,
            transform .2s ease;
        }

        .role-card-active .role-icon {
          background:
            var(--role-color);

          color: #ffffff;

          transform: scale(1.04);
        }

        .role-content {
          width: 100%;

          display: grid;

          gap: 3px;
        }

        .role-content strong {
          color: #1e293b;

          font-size: 12px;
        }

        .role-content span {
          color: #94a3b8;

          font-size: 9px;

          line-height: 1.35;
        }

        .role-check {
          position: absolute;

          top: 12px;
          right: 11px;

          color:
            var(--role-color);
        }

        .role-card:not(.role-card-active)
          .role-check {
          color: #cbd5e1;
        }

        /* ==================================================
           FIELD
        ================================================== */

        .field {
          display: grid;

          gap: 6px;

          margin-bottom: 14px;
        }

        .field label {
          color: #334155;

          font-size: 11px;

          font-weight: 800;
        }

        .field input {
          width: 100%;

          height: 45px;

          padding:
            0 13px;

          border:
            1px solid #dbe3ec;

          border-radius: 11px;

          outline: none;

          background: #ffffff;

          color: #111827;

          font-size: 12px;

          transition:
            border-color .2s ease,
            box-shadow .2s ease,
            transform .2s ease;
        }

        .field input::placeholder {
          color: #a1aec0;
        }

        .field input:hover {
          border-color: #b8c4d2;
        }

        .field input:focus {
          border-color: #dc2626;

          box-shadow:
            0 0 0 3px
            rgba(220,38,38,.08);
        }

        .field input:disabled {
          background: #f8fafc;

          color: #94a3b8;

          cursor: not-allowed;
        }

        /* ==================================================
           PASSWORD
        ================================================== */

        .password-grid {
          display: grid;

          grid-template-columns:
            repeat(2, 1fr);

          gap: 12px;
        }

        .password-wrapper {
          position: relative;
        }

        .password-wrapper input {
          padding-right: 43px;
        }

        .eye-button {
          position: absolute;

          right: 5px;
          top: 50%;

          transform:
            translateY(-50%);

          width: 35px;
          height: 35px;

          display: flex;

          align-items: center;
          justify-content: center;

          border: none;

          border-radius: 9px;

          background: transparent;

          color: #94a3b8;

          cursor: pointer;

          transition:
            background .2s ease,
            color .2s ease;
        }

        .eye-button:hover {
          background: #f1f5f9;

          color: #334155;
        }

        /* ==================================================
           SELECTED ROLE
        ================================================== */

        .selected-role {
          display: flex;

          align-items: center;

          gap: 10px;

          padding: 10px 12px;

          margin:
            3px 0 14px;

          border:
            1px solid
            color-mix(
              in srgb,
              var(--selected-color) 20%,
              #ffffff
            );

          border-radius: 12px;

          background:
            color-mix(
              in srgb,
              var(--selected-color) 5%,
              white
            );
        }

        .selected-role-icon {
          width: 32px;
          height: 32px;

          flex-shrink: 0;

          display: flex;

          align-items: center;
          justify-content: center;

          border-radius: 9px;

          background:
            var(--selected-color);

          color: #ffffff;
        }

        .selected-role > div:nth-child(2) {
          flex: 1;

          display: grid;

          gap: 1px;
        }

        .selected-role small {
          color: #94a3b8;

          font-size: 8px;
        }

        .selected-role strong {
          color: #1e293b;

          font-size: 11px;
        }

        .selected-check {
          color:
            var(--selected-color);
        }

        /* ==================================================
           SUBMIT
        ================================================== */

        .submit-button {
          width: 100%;

          height: 47px;

          display: flex;

          align-items: center;
          justify-content: center;

          gap: 8px;

          border: none;

          border-radius: 12px;

          background:
            var(--button-color);

          color: #ffffff;

          font-size: 12px;

          font-weight: 800;

          cursor: pointer;

          box-shadow:
            0 9px 20px
            color-mix(
              in srgb,
              var(--button-color) 24%,
              transparent
            );

          transition:
            transform .2s ease,
            box-shadow .2s ease,
            filter .2s ease;
        }

        .submit-button:hover:not(:disabled) {
          transform:
            translateY(-2px);

          filter: brightness(.97);

          box-shadow:
            0 13px 27px
            color-mix(
              in srgb,
              var(--button-color) 27%,
              transparent
            );
        }

        .submit-button:active:not(:disabled) {
          transform:
            translateY(0);
        }

        .submit-button:disabled {
          opacity: .65;

          cursor: not-allowed;

          box-shadow: none;
        }

        .spin {
          animation:
            spin 1s linear infinite;
        }

        @keyframes spin {
          to {
            transform:
              rotate(360deg);
          }
        }

        /* ==================================================
           LOGIN
        ================================================== */

        .login-area {
          display: flex;

          justify-content: center;

          gap: 5px;

          margin-top: 19px;

          color: #94a3b8;

          font-size: 11px;
        }

        .login-link {
          color: #dc2626;

          font-weight: 800;

          text-decoration: none;

          transition:
            color .2s ease;
        }

        .login-link:hover {
          color: #991b1b;

          text-decoration: underline;
        }

        /* ==================================================
           FOOTER
        ================================================== */

        .form-footer {
          display: flex;

          align-items: center;
          justify-content: center;

          gap: 7px;

          margin-top: 27px;

          color: #cbd5e1;

          font-size: 9px;
        }

        .form-footer span:first-child {
          color: #94a3b8;

          font-weight: 700;
        }

        /* ==================================================
           TABLET
        ================================================== */

        @media (max-width: 1050px) {

          .register-page {
            grid-template-columns:
              0.85fr 1.15fr;
          }

          .visual-section {
            padding: 35px;
          }

          .form-section {
            padding:
              40px 35px;
          }

          .hero-copy h1 {
            font-size: 42px;
          }

          .benefit-grid {
            grid-template-columns: 1fr;
          }

        }

        /* ==================================================
           TABLET / MOBILE
        ================================================== */

        @media (max-width: 850px) {

          .register-page {
            display: block;
          }

          .visual-section {
            min-height: auto;

            padding:
              28px 24px 30px;
          }

          .visual-content {
            max-width: 700px;
          }

          .back-button {
            margin-bottom: 25px;
          }

          .hero-copy h1 {
            font-size: 40px;
          }

          .laundry-image-card {
            height: 250px;
          }

          .benefit-grid {
            grid-template-columns:
              repeat(2, 1fr);
          }

          .form-section {
            min-height: auto;

            padding:
              38px 24px 45px;
          }

          .form-container {
            max-width: 650px;
          }

          .mobile-brand {
            display: none;
          }

        }

        /* ==================================================
           MOBILE
        ================================================== */

        @media (max-width: 600px) {

          .visual-section {
            padding:
              23px 18px 24px;
          }

          .back-button {
            margin-bottom: 22px;

            font-size: 12px;
          }

          .brand-badge {
            margin-bottom: 16px;

            padding:
              7px 11px;

            font-size: 10px;
          }

          .hero-copy {
            margin-bottom: 20px;
          }

          .sparkle {
            width: 34px;
            height: 34px;
          }

          .hero-copy h1 {
            font-size: 34px;

            letter-spacing:
              -1.5px;
          }

          .hero-copy p {
            margin-top: 13px;

            font-size: 13px;

            line-height: 1.6;
          }

          .laundry-image-card {
            height: 190px;

            border-radius: 19px;
          }

          .image-caption {
            left: 12px;
            right: 12px;
            bottom: 12px;
          }

          .caption-icon {
            width: 34px;
            height: 34px;

            border-radius: 9px;
          }

          .image-caption strong {
            font-size: 11px;
          }

          .image-caption span {
            font-size: 9px;
          }

          .benefit-grid {
            grid-template-columns: 1fr;

            gap: 7px;

            margin-top: 12px;
          }

          .benefit-item {
            padding: 8px;

            font-size: 10px;
          }

          .form-section {
            padding:
              30px 18px 35px;
          }

          .mobile-brand {
            display: flex;

            align-items: center;

            gap: 9px;

            margin-bottom: 23px;

            color: #111827;

            font-size: 13px;
          }

          .mobile-logo {
            width: 35px;
            height: 35px;

            display: flex;

            align-items: center;
            justify-content: center;

            border-radius: 10px;

            background: #dc2626;

            color: white;
          }

          .form-header {
            margin-bottom: 20px;
          }

          .header-icon {
            width: 43px;
            height: 43px;

            border-radius: 12px;
          }

          .form-header h2 {
            font-size: 27px;
          }

          .form-header p {
            font-size: 11px;
          }

          .progress-wrapper {
            padding:
              11px 10px;

            border-radius: 13px;
          }

          .progress-step {
            min-width: auto;

            gap: 7px;
          }

          .progress-step > span {
            width: 25px;
            height: 25px;
          }

          .progress-step strong {
            font-size: 9px;
          }

          .progress-step small {
            display: none;
          }

          .progress-line {
            margin:
              0 8px;
          }

          .role-grid {
            grid-template-columns: 1fr;
          }

          .role-card {
            flex-direction: row;

            align-items: center;

            min-height: 62px;

            padding: 10px 12px;
          }

          .role-content {
            flex: 1;
          }

          .role-icon {
            width: 38px;
            height: 38px;
          }

          .role-content strong {
            font-size: 11px;
          }

          .role-content span {
            font-size: 9px;
          }

          .password-grid {
            grid-template-columns: 1fr;

            gap: 0;
          }

          .field {
            margin-bottom: 13px;
          }

          .field input {
            height: 44px;
          }

          .submit-button {
            height: 48px;
          }

          .form-footer {
            margin-top: 22px;
          }

        }

        /* ==================================================
           REDUCED MOTION
        ================================================== */

        @media (prefers-reduced-motion: reduce) {

          *,
          *::before,
          *::after {
            scroll-behavior: auto !important;

            animation-duration:
              0.01ms !important;

            animation-iteration-count:
              1 !important;

            transition-duration:
              0.01ms !important;
          }

        }

      `}</style>
    </>
  );
}

export default Register;