import React from 'react';
import { Shirt, LogIn, UserPlus, LogOut, User, LayoutDashboard } from 'lucide-react';

function Navbar() {
  // Mengambil token dan data user yang disimpan saat login sukses
  const token = localStorage.getItem('token');
  
  let user = null;
  const storedUser = localStorage.getItem('user');
  if (storedUser && storedUser !== "undefined") {
    try {
      user = JSON.parse(storedUser);
    } catch (e) {
      console.error("Gagal membaca data user", e);
    }
  }

  const handleLogout = () => {
    localStorage.clear(); // Bersihkan token & session
    window.location.href = '/login'; // Tendang balik ke login
  };

  return (
    <nav style={styles.navbar}>
      {/* KIRI: Logo Utama */}
      <div style={styles.logoContainer} onClick={() => window.location.href = '/'}>
        <Shirt size={28} color="#CE1126" style={styles.logoIcon} />
        <span style={styles.logoText}>
          Rachma<span style={{ color: '#CE1126' }}>Laundry</span>
        </span>
      </div>

      {/* KANAN: Navigasi Menu */}
      <div style={styles.menuContainer}>
        <a href="/" style={styles.navLink}>Home</a>
        <a href="#layanan" style={styles.navLink}>Layanan</a>
        <a href="#cek-nota" style={styles.navLink}>Cek Nota</a>

        {/* 🛠️ DINAMIS NAVBAR: Jika yang login adalah ADMIN, munculkan tombol dashboard tambahan */}
        {token && user?.role === 'admin' && (
          <a href="/admin/dashboard" style={{ ...styles.navLink, color: '#CE1126', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <LayoutDashboard size={16} />
            Kelola Laundry
          </a>
        )}

        <div style={styles.divider}></div>

        {/* KONDISI AUTENTIKASI: Belum Login vs Sudah Login */}
        {!token ? (
          <>
            <a href="/login" style={styles.loginBtn}>
              <LogIn size={18} />
              <span>Login</span>
            </a>
            <a href="/register" style={styles.registerBtn}>
              <UserPlus size={18} />
              <span>Daftar</span>
            </a>
          </>
        ) : (
          <div style={styles.profileArea}>
            <div style={{ ...styles.userInfo, backgroundColor: user?.role === 'admin' ? '#fff0f0' : '#f0fdf4', borderColor: user?.role === 'admin' ? '#CE1126' : '#22c55e' }}>
              <User size={16} color={user?.role === 'admin' ? '#CE1126' : '#22c55e'} />
              <span style={styles.userName}>{user?.nama}</span>
              <span style={{ ...styles.userRole, color: user?.role === 'admin' ? '#CE1126' : '#22c55e' }}>
                [{user?.role}]
              </span>
            </div>
            <button onClick={handleLogout} style={styles.logoutBtn}>
              <LogOut size={18} />
              <span>Keluar</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}

// Desain Styling UI Portal
const styles = {
  navbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '15px 50px',
    backgroundColor: '#ffffff',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    fontFamily: "'Segoe UI', Roboto, sans-serif",
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    cursor: 'pointer',
  },
  logoIcon: {
    marginRight: '10px',
  },
  logoText: {
    fontSize: '22px',
    fontWeight: '700',
    color: '#1a1a1a',
  },
  menuContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '25px',
  },
  navLink: {
    textDecoration: 'none',
    color: '#444444',
    fontSize: '15px',
    fontWeight: '500',
  },
  divider: {
    width: '1px',
    height: '20px',
    backgroundColor: '#e0e0e0',
  },
  loginBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    textDecoration: 'none',
    color: '#CE1126',
    fontSize: '14px',
    fontWeight: '600',
    padding: '6px 14px',
    borderRadius: '6px',
    border: '1.5px solid #CE1126',
  },
  registerBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    textDecoration: 'none',
    backgroundColor: '#CE1126',
    color: '#ffffff',
    fontSize: '14px',
    fontWeight: '600',
    padding: '7px 16px',
    borderRadius: '6px',
  },
  profileArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '4px 12px',
    borderRadius: '15px',
    border: '1px solid',
  },
  userName: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#1a1a1a',
  },
  userRole: {
    fontSize: '11px',
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  logoutBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    backgroundColor: 'transparent',
    color: '#666',
    border: 'none',
    fontSize: '14px',
    cursor: 'pointer',
  },
};

export default Navbar;