import React, { useState, useEffect } from 'react';
import { Users, CheckCircle, Shirt, Flame, Bed } from 'lucide-react';

function Home() {
  // Sediakan data cadangan agar jika backend/tabel orders bermasalah, web tidak ngeblank hitam
  const dataCadangan = [
    { id_order: 'RL001', nama_pelanggan: 'Baju Misbah', progress: 60, status: 'Pencucian' },
    { id_order: 'RL002', nama_pelanggan: 'Baju Misbah', progress: 85, status: 'Pengeringan' },
    { id_order: 'RL003', nama_pelanggan: 'Baju Misbah', progress: 30, status: 'Antrean' },
  ];

  const [statusCucian, setStatusCucian] = useState(dataCadangan);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/auth/orders');
        if (response.ok) {
          const data = await response.json();
          // Jika data dari backend ada dan berupa array, pakai data tersebut
          if (Array.isArray(data) && data.length > 0) {
            setStatusCucian(data);
          }
        }
      } catch (error) {
        console.log("Menggunakan data lokal sementara karena API orders belum siap:", error.message);
      }
    };

    fetchOrders();
  }, []);

  return (
    <div style={styles.pageWrapper}>
      {/* Sub-Navbar Merah Solid khas Portal ELENA */}
      <div style={styles.subNavbar}>
        <div style={styles.navLinks}>
          <a href="#" style={{ ...styles.navLink, ...styles.activeLink }}>Beranda</a>
          <a href="#" style={styles.navLink}>Layanan</a>
          <a href="#" style={styles.navLink}>Order Online</a>
          <a href="#" style={styles.navLink}>Cek Nota</a>
          <a href="#" style={styles.navLink}>Status Cucian</a>
          <a href="#" style={styles.navLink}>Member VIP</a>
          <a href="#" style={styles.navLink}>Kontak</a>
        </div>
      </div>

      {/* Container Utama */}
      <div style={styles.mainContainer}>
        {/* Banner Selamat Datang */}
        <div style={styles.welcomeBanner}>
          <h2 style={styles.bannerTitle}>Selamat Datang di Portal</h2>
          <h1 style={styles.bannerBrand}>RACHMA LAUNDRY</h1>
          <p style={styles.bannerSubtitle}>Sistem Manajemen Laundry Terintegrasi</p>
        </div>

        {/* Layout dua kolom */}
        <div style={styles.contentGrid}>
          {/* Kolom Kiri */}
          <div style={styles.leftColumn}>
            {/* Ringkasan Akun */}
            <div style={styles.sectionCard}>
              <h3 style={styles.sectionTitle}>
                <Users size={18} color="#CE1126" /> Ringkasan Akun
              </h3>
              <div style={styles.statsGrid}>
                <div style={styles.statBox}>
                  <div style={styles.statIconWrapper}><Users size={20} color="#CE1126" /></div>
                  <div>
                    <span style={styles.statLabel}>Pelanggan Aktif</span>
                    <div style={styles.statNumber}>12</div>
                  </div>
                </div>
                <div style={styles.statBox}>
                  <div style={styles.statIconWrapper}><Shirt size={20} color="#CE1126" /></div>
                  <div>
                    <span style={styles.statLabel}>Cucian Sedang Proses</span>
                    <div style={styles.statNumber}>45 Kg</div>
                  </div>
                </div>
                <div style={styles.statBox}>
                  <div style={styles.statIconWrapper}><CheckCircle size={20} color="#CE1126" /></div>
                  <div>
                    <span style={styles.statLabel}>Nota Siap Diambil</span>
                    <div style={styles.statNumber}>08</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Layanan Unggulan */}
            <div style={styles.sectionCard}>
              <h3 style={styles.sectionTitle}>
                <Shirt size={18} color="#CE1126" /> Layanan Unggulan
              </h3>
              <div style={styles.servicesGrid}>
                <div style={styles.serviceCard}>
                  <div style={styles.serviceHeader}>
                    <Shirt size={24} color="#CE1126" />
                    <h4 style={styles.serviceName}>Cuci Kering + Setrika</h4>
                  </div>
                  <p style={styles.serviceDesc}>Cuci Kering + Setrika reguler, wangi dan rapi.</p>
                  <div style={styles.servicePrice}>Rp 20.000</div>
                  <button style={styles.orderBtn}>Order</button>
                </div>
                <div style={styles.serviceCard}>
                  <div style={styles.serviceHeader}>
                    <Flame size={24} color="#CE1126" />
                    <h4 style={styles.serviceName}>Cuci Express</h4>
                  </div>
                  <p style={styles.serviceDesc}>Cuci kilat express selesai dalam waktu 6 jam.</p>
                  <div style={styles.servicePrice}>Rp 15.000</div>
                  <button style={styles.orderBtn}>Order</button>
                </div>
                <div style={styles.serviceCard}>
                  <div style={styles.serviceHeader}>
                    <Bed size={24} color="#CE1126" />
                    <h4 style={styles.serviceName}>Bed Cover / Satuan</h4>
                  </div>
                  <p style={styles.serviceDesc}>Pencucian khusus Bed Cover besar dan kain tebal.</p>
                  <div style={styles.servicePrice}>Rp 12.000</div>
                  <button style={styles.orderBtn}>Order</button>
                </div>
              </div>
            </div>
          </div>

          {/* Kolom Kanan (Sidebar Progress Cucian) */}
          <div style={styles.rightColumn}>
            <div style={styles.sectionCard}>
              <h3 style={styles.sectionTitle}>
                <CheckCircle size={18} color="#CE1126" /> Status Cucian Terupdate
              </h3>
              <span style={styles.orderLabel}>Daftar Order</span>
              
              <div style={styles.statusList}>
                {statusCucian.map((item, index) => (
                  <div key={index} style={styles.statusItem}>
                    <div style={styles.statusInfo}>
                      <span>Order {item.id_order} - {item.nama_pelanggan} - {item.status} ({item.progress}%)</span>
                    </div>
                    <div style={styles.progressBarBg}>
                      <div style={{
                        ...styles.progressBarFill, 
                        width: `${item.progress}%`,
                        backgroundColor: item.progress === 100 ? '#22c55e' : '#CE1126'
                      }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

// Pengaturan Style Objek Portal ELENA
const styles = {
  pageWrapper: { backgroundColor: '#f4f6f9', minHeight: '100vh', fontFamily: 'Segoe UI, sans-serif' },
  subNavbar: { backgroundColor: '#A31D1D', padding: '0 50px', display: 'flex', height: '48px', alignItems: 'center' },
  navLinks: { display: 'flex', gap: '2px', height: '100%' },
  navLink: { color: '#ffffff', textDecoration: 'none', fontSize: '14px', fontWeight: '500', padding: '0 20px', display: 'flex', height: '100%', alignItems: 'center' },
  activeLink: { backgroundColor: '#CE1126', borderBottom: '3px solid #ffffff' },
  mainContainer: { maxWidth: '1300px', margin: '30px auto', padding: '0 20px' },
  welcomeBanner: { backgroundColor: '#ffffff', border: '1px solid #e0e4ec', borderRadius: '8px', padding: '30px', textAlign: 'center', marginBottom: '25px' },
  bannerTitle: { fontSize: '22px', fontWeight: '400', color: '#333333' },
  bannerBrand: { fontSize: '32px', fontWeight: '700', color: '#CE1126', margin: '5px 0' },
  bannerSubtitle: { fontSize: '15px', color: '#666666' },
  contentGrid: { display: 'grid', gridTemplateColumns: '1fr 400px', gap: '25px' },
  leftColumn: { display: 'flex', flexDirection: 'column', gap: '25px' },
  rightColumn: { height: 'fit-content' },
  sectionCard: { backgroundColor: '#ffffff', border: '1px solid #e0e4ec', borderRadius: '8px', padding: '20px' },
  sectionTitle: { fontSize: '16px', fontWeight: '600', color: '#1a1a1a', display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid #eee', paddingBottom: '12px', marginBottom: '15px' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' },
  statBox: { border: '1px solid #f0f2f5', backgroundColor: '#fffcfc', borderRadius: '6px', padding: '15px', display: 'flex', alignItems: 'center', gap: '15px' },
  statIconWrapper: { backgroundColor: '#fff0f0', padding: '10px', borderRadius: '50%' },
  statLabel: { display: 'block', fontSize: '13px', color: '#666666' },
  statNumber: { fontSize: '20px', fontWeight: '700', color: '#1a1a1a' },
  servicesGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' },
  serviceCard: { border: '1px solid #e0e4ec', borderRadius: '6px', padding: '15px', display: 'flex', flexDirection: 'column' },
  serviceHeader: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' },
  serviceName: { fontSize: '14px', fontWeight: '600', color: '#1a1a1a' },
  serviceDesc: { fontSize: '13px', color: '#666666', marginBottom: '15px', flexGrow: 1 },
  servicePrice: { fontSize: '15px', fontWeight: '700', marginBottom: '10px' },
  orderBtn: { backgroundColor: '#ffffff', border: '1px solid #CE1126', color: '#CE1126', padding: '6px 0', borderRadius: '4px', cursor: 'pointer', fontWeight: '600' },
  orderLabel: { fontSize: '13px', fontWeight: '600', color: '#666', display: 'block', marginBottom: '10px' },
  statusList: { display: 'flex', flexDirection: 'column', gap: '15px' },
  statusItem: { display: 'flex', flexDirection: 'column', gap: '6px' },
  statusInfo: { fontSize: '13px', fontWeight: '500' },
  progressBarBg: { backgroundColor: '#e9ecef', height: '10px', borderRadius: '5px', overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: '5px' }
};

export default Home;