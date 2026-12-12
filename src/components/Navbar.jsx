import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LogIn,
  UserPlus,
  LogOut,
  User,
  LayoutDashboard,
  Menu,
  X,
  Home as HomeIcon,
  Shirt,
  FileText,
} from "lucide-react";

import LogoRachma from "../assets/logo.jpg";

function Navbar() {
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  const isHome = location.pathname === "/";
  const hash = location.hash.replace("#", "");

  const isAdmin = ["admin", "administrator"].includes(
    String(user?.role || "").toLowerCase()
  );

  useEffect(() => {
    const readAuth = () => {
      const savedToken = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");

      setToken(savedToken);

      try {
        setUser(
          storedUser &&
            storedUser !== "undefined" &&
            storedUser !== "null"
            ? JSON.parse(storedUser)
            : null
        );
      } catch {
        setUser(null);
      }
    };

    readAuth();

    window.addEventListener("storage", readAuth);

    return () => {
      window.removeEventListener("storage", readAuth);
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const navItems = [
    {
      label: "Home",
      to: "/",
      icon: HomeIcon,
      active: isHome && !hash,
    },
    {
      label: "Layanan",
      to: "/#layanan",
      icon: Shirt,
      active: isHome && hash === "layanan",
    },
    {
      label: "Cek Nota",
      to: "/#ceknota",
      icon: FileText,
      active: isHome && hash === "ceknota",
    },
  ];

  return (
    <>
      <nav className="rachma-navbar">
        {/* LOGO: KLIK UNTUK KEMBALI KE HOME */}
        <Link
          to="/"
          className="rachma-brand"
          aria-label="Rachma Laundry - Beranda"
          onClick={() => setMobileOpen(false)}
        >
          <img
            src={LogoRachma}
            alt="Logo Rachma Laundry"
            className="rachma-brand-logo"
          />

          <span className="rachma-brand-text">
            <strong>Rachma</strong>
            <span>LAUNDRY</span>
          </span>
        </Link>

        {/* TOMBOL MENU MOBILE */}
        <button
          type="button"
          className="rachma-mobile-toggle"
          aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((previous) => !previous)}
        >
          {mobileOpen ? <X size={23} /> : <Menu size={23} />}
        </button>

        {/* MENU NAVIGASI */}
        <div
          className={`rachma-nav-content ${
            mobileOpen ? "rachma-nav-open" : ""
          }`}
        >
          <div className="rachma-nav-links">
            {navItems.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`rachma-nav-link ${
                    item.active ? "active" : ""
                  }`}
                  onClick={() => setMobileOpen(false)}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {/* MENU KHUSUS ADMIN */}
            {token && isAdmin && (
              <Link
                to="/admin/dashboard"
                className="rachma-admin-link"
                onClick={() => setMobileOpen(false)}
              >
                <LayoutDashboard size={17} />
                <span>Kelola Laundry</span>
              </Link>
            )}
          </div>

          {/* LOGIN / DAFTAR / PROFIL */}
          <div className="rachma-nav-actions">
            {!token ? (
              <>
                <Link
                  to="/login"
                  className="rachma-login-button"
                  onClick={() => setMobileOpen(false)}
                >
                  <LogIn size={17} />
                  <span>Login</span>
                </Link>

                <Link
                  to="/register"
                  className="rachma-register-button"
                  onClick={() => setMobileOpen(false)}
                >
                  <UserPlus size={17} />
                  <span>Daftar</span>
                </Link>
              </>
            ) : (
              <div className="rachma-account">
                <Link
                  to={isAdmin ? "/admin/dashboard" : "/"}
                  className={`rachma-user-chip ${
                    isAdmin ? "admin" : ""
                  }`}
                  onClick={() => setMobileOpen(false)}
                >
                  <span className="rachma-user-icon">
                    <User size={17} />
                  </span>

                  <span className="rachma-user-details">
                    <strong>
                      {user?.nama ||
                        user?.nama_lengkap ||
                        user?.name ||
                        "User"}
                    </strong>
                    <small>{user?.role || "user"}</small>
                  </span>
                </Link>

                <button
                  type="button"
                  className="rachma-logout-button"
                  onClick={handleLogout}
                >
                  <LogOut size={17} />
                  <span>Keluar</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      <style>{`
        .rachma-navbar,
        .rachma-navbar * {
          box-sizing: border-box;
        }

        .rachma-navbar {
          --rachma-red: #e5232e;
          --rachma-dark-red: #b91420;
          --rachma-ink: #25283a;

          width: 100%;
          min-height: 76px;
          padding: 12px clamp(18px, 5vw, 72px);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          position: sticky;
          top: 0;
          z-index: 1000;
          background: rgba(255, 255, 255, 0.97);
          border-bottom: 1px solid #f1e5e6;
          box-shadow: 0 5px 24px rgba(67, 20, 25, 0.06);
          font-family: Inter, "Segoe UI", Arial, sans-serif;
          backdrop-filter: blur(14px);
        }

        .rachma-brand {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          flex-shrink: 0;
          text-decoration: none;
          color: var(--rachma-ink);
        }

        .rachma-brand-logo {
          display: block;
          width: 46px;
          height: 46px;
          object-fit: contain;
          border-radius: 11px;
        }

        .rachma-brand-text {
          display: flex;
          flex-direction: column;
          line-height: 1.15;
        }

        .rachma-brand-text strong {
          color: var(--rachma-ink);
          font-size: 19px;
          font-weight: 800;
          letter-spacing: -0.5px;
        }

        .rachma-brand-text > span {
          margin-top: 4px;
          color: var(--rachma-red);
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1.3px;
        }

        .rachma-nav-content,
        .rachma-nav-links,
        .rachma-nav-actions {
          display: flex;
          align-items: center;
        }

        .rachma-nav-content {
          flex: 1;
          justify-content: flex-end;
          gap: clamp(16px, 2.5vw, 32px);
        }

        .rachma-nav-links {
          gap: clamp(12px, 2vw, 25px);
        }

        .rachma-nav-link {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 11px 0;
          color: #5c6070;
          font-size: 14px;
          font-weight: 650;
          text-decoration: none;
          white-space: nowrap;
          transition: color 0.2s ease;
        }

        .rachma-nav-link::after {
          content: "";
          position: absolute;
          bottom: 2px;
          left: 0;
          width: 0;
          height: 2px;
          border-radius: 10px;
          background: var(--rachma-red);
          transition: width 0.2s ease;
        }

        .rachma-nav-link:hover,
        .rachma-nav-link.active {
          color: var(--rachma-red);
        }

        .rachma-nav-link:hover::after,
        .rachma-nav-link.active::after {
          width: 100%;
        }

        .rachma-admin-link {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 10px 13px;
          border: 1px solid #ffd9dc;
          border-radius: 11px;
          background: #fff4f5;
          color: var(--rachma-dark-red);
          font-size: 13px;
          font-weight: 750;
          text-decoration: none;
          white-space: nowrap;
        }

        .rachma-admin-link:hover {
          background: #ffe4e6;
        }

        .rachma-nav-actions {
          gap: 10px;
          flex-shrink: 0;
        }

        .rachma-login-button,
        .rachma-register-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 42px;
          padding: 0 16px;
          border-radius: 11px;
          font-size: 13px;
          font-weight: 750;
          text-decoration: none;
          white-space: nowrap;
          transition: 0.2s ease;
        }

        .rachma-login-button {
          color: var(--rachma-red);
          border: 1px solid #f1b8bd;
          background: #fff;
        }

        .rachma-login-button:hover {
          background: #fff1f2;
        }

        .rachma-register-button {
          color: #fff;
          background: linear-gradient(135deg, #f13a43, #c91624);
          box-shadow: 0 5px 12px rgba(229, 35, 46, 0.18);
        }

        .rachma-register-button:hover {
          background: linear-gradient(135deg, #d9212d, #a80f1b);
          transform: translateY(-1px);
        }

        .rachma-account {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .rachma-user-chip {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 7px 12px;
          border: 1px solid #f5c4c8;
          border-radius: 13px;
          background: #fff5f5;
          color: #303143;
          text-decoration: none;
        }

        .rachma-user-chip:hover {
          background: #ffe9eb;
        }

        .rachma-user-icon {
          display: grid;
          width: 32px;
          height: 32px;
          place-items: center;
          border-radius: 10px;
          background: var(--rachma-red);
          color: white;
        }

        .rachma-user-details {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .rachma-user-details strong {
          max-width: 120px;
          overflow: hidden;
          color: #292b3a;
          font-size: 12px;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .rachma-user-details small {
          color: var(--rachma-red);
          font-size: 10px;
          font-weight: 800;
          text-transform: uppercase;
        }

        .rachma-logout-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 10px 0;
          border: none;
          background: transparent;
          color: #696b78;
          font-size: 13px;
          font-weight: 700;
          cursor: pointer;
        }

        .rachma-logout-button:hover {
          color: var(--rachma-red);
        }

        .rachma-mobile-toggle {
          display: none;
          width: 42px;
          height: 42px;
          align-items: center;
          justify-content: center;
          border: 1px solid #f1d9db;
          border-radius: 11px;
          background: #fff5f5;
          color: var(--rachma-red);
          cursor: pointer;
        }

        @media (max-width: 1050px) {
          .rachma-navbar {
            padding-right: 24px;
            padding-left: 24px;
            gap: 16px;
          }

          .rachma-nav-content {
            gap: 16px;
          }

          .rachma-nav-links {
            gap: 13px;
          }

          .rachma-nav-link {
            font-size: 13px;
          }

          .rachma-login-button,
          .rachma-register-button {
            padding-right: 12px;
            padding-left: 12px;
          }
        }

        @media (max-width: 800px) {
          .rachma-navbar {
            min-height: 70px;
            padding: 10px 18px;
            flex-wrap: wrap;
          }

          .rachma-brand-logo {
            width: 43px;
            height: 43px;
          }

          .rachma-brand-text strong {
            font-size: 18px;
          }

          .rachma-mobile-toggle {
            display: inline-flex;
          }

          .rachma-nav-content {
            display: none;
            width: 100%;
            flex: 0 0 100%;
            align-items: stretch;
            flex-direction: column;
            gap: 16px;
            padding: 15px 0 8px;
            border-top: 1px solid #f3e6e7;
          }

          .rachma-nav-content.rachma-nav-open {
            display: flex;
          }

          .rachma-nav-links {
            width: 100%;
            align-items: stretch;
            flex-direction: column;
            gap: 4px;
          }

          .rachma-nav-link {
            width: 100%;
            padding: 12px;
            border-radius: 10px;
            font-size: 14px;
          }

          .rachma-nav-link::after {
            display: none;
          }

          .rachma-nav-link:hover,
          .rachma-nav-link.active {
            background: #fff0f1;
          }

          .rachma-admin-link {
            justify-content: flex-start;
            padding: 12px;
          }

          .rachma-nav-actions {
            width: 100%;
            align-items: stretch;
            flex-direction: column;
          }

          .rachma-login-button,
          .rachma-register-button {
            width: 100%;
            min-height: 44px;
          }

          .rachma-account {
            width: 100%;
            align-items: stretch;
            flex-direction: column;
          }

          .rachma-user-chip {
            width: 100%;
          }

          .rachma-user-details strong {
            max-width: none;
          }

          .rachma-logout-button {
            min-height: 42px;
            border: 1px solid #f1d9db;
            border-radius: 10px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .rachma-navbar *,
          .rachma-navbar *::before,
          .rachma-navbar *::after {
            transition: none !important;
          }
        }
      `}</style>
    </>
  );
}

export default Navbar;
