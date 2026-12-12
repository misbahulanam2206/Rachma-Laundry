
import React from "react";
import { useNavigate } from "react-router-dom";
import logo from "./assets/logo.jpg";
import logo1 from "./assets/logo1.jpeg";
import tarifLaundry from "./assets/tarif-laundry.jpeg";
import "./Home.css";

import {
  ArrowRight,
  ShoppingBag,
  ExternalLink,
  CheckCircle2,
  Clock3,
  LayoutDashboard,
  Zap,
  WashingMachine,
  UserRound,
  Calculator,
  ShieldCheck,
  Package,
  Sparkles,
  Droplets,
  Shirt,
  Box,
  Settings,
} from "lucide-react";

const services = [
  {
    number: "01",
    icon: Shirt,
    title: "Cuci Kering + Setrika",
    description:
      "Pakaian dicuci, dikeringkan, kemudian disetrika hingga siap digunakan.",
    price: "Rp10.000/Kg",
  },
  {
    number: "02",
    icon: Zap,
    title: "Cuci Express 2 Hari",
    description:
      "Layanan laundry kiloan dengan estimasi pengerjaan 2 hari.",
    price: "Rp15.000/Kg",
  },
  {
    number: "03",
    icon: Zap,
    title: "Cuci Express 1 Hari",
    description:
      "Layanan laundry kiloan dengan estimasi pengerjaan 1 hari.",
    price: "Rp20.000/Kg",
  },
  {
    number: "04",
    icon: Clock3,
    title: "Cuci Express 6 Jam",
    description:
      "Layanan laundry kiloan express dengan estimasi pengerjaan 6 jam.",
    price: "Rp30.000/Kg",
  },
  {
    number: "05",
    icon: Box,
    title: "Bed Cover / Selimut",
    description:
      "Perawatan khusus untuk bed cover dan selimut agar bersih, wangi, dan nyaman.",
    price: "Rp25.000/Pcs",
  },
  {
    number: "06",
    icon: Package,
    title: "Cuci Karpet",
    description:
      "Layanan pencucian karpet dengan tarif berdasarkan panjang.",
    price: "Rp25.000/Meter",
  },
  {
    number: "07",
    icon: Package,
    title: "Cuci Boneka",
    description:
      "Perawatan boneka agar kembali bersih dan nyaman.",
    price: "Mulai Rp10.000/Pcs",
  },
  {
    number: "08",
    icon: Package,
    title: "Cuci Sprei",
    description:
      "Pencucian sprei agar bersih dan segar untuk digunakan kembali.",
    price: "Mulai Rp15.000/Pcs",
  },
  {
    number: "09",
    icon: ShoppingBag,
    title: "Gratis Antar-Jemput",
    description:
      "Layanan antar-jemput gratis untuk full service laundry kiloan dengan minimal cucian 5 kg. Konfirmasikan ketersediaan layanan kepada tim Rachma Laundry.",
    price: "GRATIS • Min. 5 Kg",
  },
];

const dashboards = [
  {
    type: "customer",
    icon: UserRound,
    role: "Pelanggan",
    title: "Dashboard Pelanggan",
    description:
      "Pelanggan dapat membuat pesanan, melihat status cucian, mengecek nota, dan memantau transaksi.",
    features: [
      "Order Online",
      "Cek Nota",
      "Status Cucian",
      "Member VIP",
      "Riwayat Pesanan",
      "Profil Pelanggan",
    ],
    path: "/masyarakat/dashboard",
  },
  {
    type: "cashier",
    icon: Calculator,
    role: "Kasir",
    title: "Dashboard Kasir",
    description:
      "Kasir dapat mengelola transaksi masuk, pembayaran, antrean cucian, dan mencetak nota.",
    features: [
      "Transaksi Baru",
      "Antrean Cucian",
      "Pembayaran",
      "Data Pelanggan",
      "Approval Order",
      "Cetak Nota",
    ],
    path: "/kasir/dashboard",
  },
  {
    type: "admin",
    icon: ShieldCheck,
    role: "Admin",
    title: "Dashboard Admin",
    description:
      "Admin dapat memantau aktivitas laundry, layanan, pelanggan, order, dan laporan.",
    features: [
      "Ringkasan",
      "Kelola Layanan",
      "Semua Order",
      "Data Pelanggan",
      "Laporan",
      "Monitoring",
    ],
    path: "/admin/dashboard",
  },
];

const equipment = [
  {
    icon: WashingMachine,
    category: "MESIN LAUNDRY",
    title: "Mesin Cuci Front Load",
    description:
      "Mesin cuci dengan kapasitas besar untuk membantu proses pencucian pakaian secara optimal.",
    type: "washer",
  },
  {
    icon: Droplets,
    category: "MESIN LAUNDRY",
    title: "Mesin Pengering",
    description:
      "Digunakan untuk mempercepat proses pengeringan pakaian setelah pencucian.",
    type: "dryer",
  },
  {
    icon: Sparkles,
    category: "PERALATAN LAUNDRY",
    title: "Setrika Uap",
    description:
      "Membantu menghasilkan pakaian yang lebih rapi, halus, dan siap dikemas.",
    type: "iron",
  },
  {
    icon: Box,
    category: "PERALATAN LAUNDRY",
    title: "Keranjang Laundry",
    description:
      "Digunakan untuk mengelompokkan pakaian pelanggan berdasarkan pesanan.",
    type: "basket",
  },
  {
    icon: Shirt,
    category: "PERALATAN LAUNDRY",
    title: "Meja Packing",
    description:
      "Area untuk melipat, mengemas, dan mempersiapkan pakaian sebelum diserahkan.",
    type: "packing",
  },
  {
    icon: Settings,
    category: "PERALATAN LAUNDRY",
    title: "Timbangan Digital",
    description:
      "Digunakan untuk menimbang berat pakaian dengan akurat sebelum transaksi.",
    type: "scale",
  },
];

function Home() {
  const navigate = useNavigate();

  const goLogin = () => {
    navigate("/login");
  };

  const goDashboard = (path) => {
    navigate(path);
  };

  const scrollToSection = (sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <div className="home-page">
      {/* HEADER NAVBAR */}
      <header className="home-navbar">
        <a
          href="#beranda"
          className="home-navbar-brand"
          aria-label="Rachma Laundry Beranda"
          onClick={(event) => {
            event.preventDefault();
            scrollToSection("beranda");
          }}
        >
          <img src={logo} alt="Logo Rachma Laundry" />

          <div className="home-navbar-brand-text">
            <strong>Rachma Laundry</strong>
            <span>Laundry Cepat &amp; Terpercaya</span>
          </div>
        </a>

        <nav className="home-navbar-menu" aria-label="Navigasi utama">
          <a
            href="#beranda"
            className="home-nav-link active"
            onClick={(event) => {
              event.preventDefault();
              scrollToSection("beranda");
            }}
          >
            Beranda
          </a>

          <a
            href="#tentang"
            className="home-nav-link"
            onClick={(event) => {
              event.preventDefault();
              scrollToSection("tentang");
            }}
          >
            Tentang
          </a>

          <a
            href="#layanan"
            className="home-nav-link"
            onClick={(event) => {
              event.preventDefault();
              scrollToSection("layanan");
            }}
          >
            Layanan
          </a>

          <a
            href="#peralatan"
            className="home-nav-link"
            onClick={(event) => {
              event.preventDefault();
              scrollToSection("peralatan");
            }}
          >
            Peralatan
          </a>

          <a
            href="#dashboard"
            className="home-nav-link"
            onClick={(event) => {
              event.preventDefault();
              scrollToSection("dashboard");
            }}
          >
            Dashboard
          </a>
        </nav>

        <button
          type="button"
          className="home-navbar-login"
          onClick={goLogin}
        >
          Login
          <ArrowRight size={17} />
        </button>
      </header>

      {/* HERO / BERANDA */}
      <section className="hero-section" id="beranda">
        <div className="hero-container">
          <div className="hero-left">
            <div className="hero-label">
              <span />
              RACHMA LAUNDRY
            </div>

            <h2>
              Bersih.
              <br />
              Wangi.
              <br />
              <span>Rapi.</span>
            </h2>

            <div className="hero-line" />

            <p className="hero-description">
              Solusi laundry praktis untuk pakaian Anda. Pesan layanan,
              pantau proses cucian, dan cek transaksi dalam satu sistem
              Rachma Laundry.
            </p>

            <div className="hero-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={goLogin}
              >
                <ShoppingBag size={19} />
                Pesan Sekarang
                <ArrowRight size={18} />
              </button>

              <button
                type="button"
                className="btn-outline"
                onClick={() => scrollToSection("dashboard")}
              >
                <LayoutDashboard size={18} />
                Lihat Dashboard
              </button>
            </div>

            <div className="active-status">
              <span className="status-dot" />

              <div className="status-icon">
                <Clock3 size={15} />
              </div>

              <strong>Buka setiap hari</strong>
              <span>06.00 – 20.00</span>
            </div>

            <div className="hero-trust">
              <div>
                <CheckCircle2 size={17} />
                <span>Harga transparan</span>
              </div>

              <div>
                <CheckCircle2 size={17} />
                <span>Status cucian realtime</span>
              </div>

              <div>
                <CheckCircle2 size={17} />
                <span>Transaksi tercatat</span>
              </div>
            </div>
          </div>

          <div className="hero-right">
            <img
              src={logo1}
              alt="Rachma Laundry"
              className="hero-main-image"
            />
          </div>
        </div>
      </section>

      {/* INFORMASI */}
      <section className="info-section">
        <div className="info-container">
          <div className="info-card">
            <div className="info-icon">
              <Clock3 size={28} />
            </div>

            <div>
              <h3>06.00 – 20.00</h3>
              <p>Buka setiap hari untuk melayani pelanggan.</p>
            </div>
          </div>

          <div className="info-card">
            <div className="info-icon">
              <Zap size={28} />
            </div>

            <div>
              <h3>Express 6 Jam</h3>
              <p>Butuh cepat? Gunakan layanan Cuci Express.</p>
            </div>
          </div>

          <div className="info-card">
            <div className="info-icon">
              <ShieldCheck size={28} />
            </div>

            <div>
              <h3>Transaksi Aman</h3>
              <p>Pesanan dan pembayaran tercatat dalam sistem.</p>
            </div>
          </div>
        </div>
      </section>

      {/* DASHBOARD */}
      <section className="dashboard-section" id="dashboard">
        <div className="section-heading">
          <span className="section-small-title">SATU SISTEM</span>

          <h2>
            Tiga Dashboard,
            <br />
            <span>Satu Rachma Laundry</span>
          </h2>

          <p>
            Semua aktivitas laundry terhubung dalam satu sistem.
            Setiap pengguna memiliki dashboard sesuai dengan kebutuhan
            dan perannya.
          </p>
        </div>

        <div className="dashboard-grid">
          {dashboards.map((dashboard) => {
            const Icon = dashboard.icon;

            return (
              <article
                className={`dashboard-card dashboard-${dashboard.type}`}
                key={dashboard.role}
              >
                <div className="dashboard-card-top">
                  <div className="dashboard-icon">
                    <Icon size={30} />
                  </div>

                  <span className="dashboard-role">
                    {dashboard.role}
                  </span>
                </div>

                <h3>{dashboard.title}</h3>
                <p>{dashboard.description}</p>

                <div className="dashboard-features">
                  {dashboard.features.map((feature) => (
                    <span key={feature}>
                      <CheckCircle2 size={15} />
                      {feature}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  className="dashboard-card-button"
                  onClick={() => goDashboard(dashboard.path)}
                >
                  Masuk Dashboard
                  <ExternalLink size={16} />
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* LOGO BRAND */}
      <div className="home-brand-logo">
        <a
          href="#beranda"
          className="brand"
          aria-label="Kembali ke Beranda"
          onClick={(event) => {
            event.preventDefault();
            scrollToSection("beranda");
          }}
        >
          <img
            src={logo}
            alt="Logo Rachma Laundry"
            className="brand-logo"
          />
        </a>
      </div>

      {/* TENTANG KAMI */}
      <section className="about-section" id="tentang">
        <div className="about-container">
          <div className="about-icon">
            <WashingMachine size={38} />
          </div>

          <div>
            <span className="section-small-title">
              TENTANG RACHMA LAUNDRY
            </span>

            <h2>
              Laundry lebih mudah,
              <br />
              <span>semuanya terhubung.</span>
            </h2>

            <p>
              Rachma Laundry menyediakan layanan pencucian dan perawatan
              pakaian dengan dukungan sistem digital. Pelanggan dapat
              membuat pesanan dan memantau status cucian, kasir mengelola
              transaksi dan nota, sedangkan admin memantau aktivitas
              laundry dalam satu sistem.
            </p>
          </div>
        </div>
      </section>

      {/* LAYANAN */}
      <section className="service-section" id="layanan">
        <div className="service-header">
          <span className="section-small-title">LAYANAN KAMI</span>

          <h2>
            Pilihan layanan untuk
            <br />
            <span>kebutuhan laundry Anda</span>
          </h2>

          <p>
            Pilih layanan sesuai kebutuhan. Lihat daftar harga resmi
            Rachma Laundry sebelum melakukan pemesanan.
          </p>
        </div>

        {/* POSTER TARIF */}
        <div className="tarif-poster-container">
          <div className="tarif-poster-heading">
            <div>
              <span className="section-small-title">
                DAFTAR HARGA RESMI
              </span>

              <h3>Tarif Laundry Rachma Laundry</h3>

              <p>
                Simpan atau lihat poster tarif sebagai referensi harga
                layanan laundry kami.
              </p>
            </div>
          </div>

          <a
            href={tarifLaundry}
            target="_blank"
            rel="noreferrer"
            className="tarif-poster-link"
            aria-label="Buka gambar tarif laundry ukuran penuh"
          >
            <img
              src={tarifLaundry}
              alt="Daftar tarif Rachma Laundry"
              className="tarif-poster-image"
              loading="lazy"
            />

            <span className="tarif-poster-caption">
              <ExternalLink size={16} />
              Klik gambar untuk melihat ukuran penuh
            </span>
          </a>
        </div>

        {/* KARTU LAYANAN */}
        <div className="service-grid">
          {services.map((service) => {
            const Icon = service.icon;

            return (
              <article
                className="service-card"
                key={service.number}
              >
                <div className="service-icon">
                  <Icon size={27} />
                </div>

                <div className="service-number">
                  {service.number}
                </div>

                <h3>{service.title}</h3>
                <p>{service.description}</p>

                <div className="service-bottom">
                  <strong>{service.price}</strong>

                  <button type="button" onClick={goLogin}>
                    Pesan Layanan
                    <ArrowRight size={15} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {/* PROMO GRATIS ANTAR-JEMPUT */}
        <div className="tarif-pickup-note">
          <div className="tarif-pickup-icon">
            <ShoppingBag size={28} />
          </div>

          <div className="tarif-pickup-content">
            <span className="tarif-pickup-badge">
              RACHMA LAUNDRY
            </span>

            <h3>Gratis Antar-Jemput Laundry!</h3>

            <p>
              Nikmati kemudahan layanan antar-jemput gratis untuk
              full service laundry kiloan dengan minimal cucian
              <strong> 5 kg</strong>. Silakan konfirmasi ketersediaan
              layanan kepada tim Rachma Laundry.
            </p>
          </div>

          <button type="button" onClick={goLogin}>
            Pesan Sekarang
            <ArrowRight size={16} />
          </button>
        </div>
      </section>

      {/* PERALATAN */}
      <section className="equipment-section" id="peralatan">
        <div className="equipment-header">
          <div>
            <span className="section-small-title">
              PERALATAN &amp; MESIN
            </span>

            <h2>
              Peralatan laundry
              <br />
              <span>yang kami gunakan</span>
            </h2>
          </div>

          <p>
            Proses laundry didukung berbagai mesin dan peralatan untuk
            membantu menjaga kualitas cucian mulai dari pencucian
            hingga proses packing.
          </p>
        </div>

        <div className="equipment-grid">
          {equipment.map((item) => {
            const Icon = item.icon;

            return (
              <article
                className="equipment-card"
                key={item.title}
              >
                <div className="equipment-image">
                  <div
                    className={`equipment-machine equipment-${item.type}`}
                  >
                    <div className="equipment-machine-top">
                      <span />
                      <span />
                    </div>

                    <div className="equipment-machine-door">
                      <Icon size={28} />
                    </div>

                    <div className="equipment-machine-bottom">
                      <span />
                      <span />
                      <span />
                    </div>
                  </div>
                </div>

                <div className="equipment-content">
                  <span className="equipment-category">
                    {item.category}
                  </span>

                  <h3>{item.title}</h3>
                  <p>{item.description}</p>

                  <button
                    type="button"
                    onClick={() => scrollToSection("layanan")}
                  >
                    <Settings size={15} />
                    Lihat Layanan
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="cta-box">
          <div>
            <span className="section-small-title">SIAP MENCUCI?</span>

            <h2>
              Serahkan cucian Anda
              <br />
              kepada Rachma Laundry.
            </h2>

            <p>
              Pesan layanan laundry dengan mudah melalui sistem
              Rachma Laundry.
            </p>
          </div>

          <button
            type="button"
            className="cta-button"
            onClick={goLogin}
          >
            Mulai Pesanan
            <ArrowRight size={18} />
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="home-footer">
        <div className="footer-brand">
          <img src={logo} alt="Rachma Laundry" />

          <div>
            <strong>Rachma Laundry</strong>
            <span>Laundry Cepat &amp; Terpercaya</span>
          </div>
        </div>

        <p>
          © {new Date().getFullYear()} Rachma Laundry. All rights
          reserved.
        </p>
      </footer>
    </div>
  );
}

export default Home;
  