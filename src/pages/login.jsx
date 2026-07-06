import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, Shirt, LogIn } from 'lucide-react';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Email atau password salah.');
      }

      // Amankan data token dan user ke localStorage jika login sukses
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      alert(`Selamat datang kembali, ${data.user.nama}!`);
      
      // Redirect paksa ke halaman utama agar Navbar langsung berubah dinamis
      window.location.href = '/';

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.logoCircle}>
            <Shirt size={32} color="#ffffff" />
          </div>
          <h2 style={styles.title}>Masuk Portal</h2>
          <p style={styles.subtitle}>Sistem Manajemen Rachma Laundry</p>
        </div>

        {/* Error Alert */}
        {error && <div style={styles.errorAlert}>{error}</div>}

        {/* Form Login */}
        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.inputGroup}>
            <label style={styles.label}>Alamat Email</label>
            <div style={styles.inputWrapper}>
              <Mail size={18} color="#888" style={styles.icon} />
              <input
                type="email"
                placeholder="contoh@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={styles.input}
                required
              />
            </div>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Password</label>
            <div style={styles.inputWrapper}>
              <Lock size={18} color="#888" style={styles.icon} />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Masukkan password Anda"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={styles.input}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
              >
                {showPassword ? <EyeOff size={18} color="#888" /> : <Eye size={18} color="#888" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} style={styles.submitBtn}>
            <LogIn size={18} />
            <span>{loading ? 'Memvalidasi...' : 'Masuk Sekarang'}</span>
          </button>
        </form>

        <p style={styles.footerText}>
          Belum punya akun? <a href="/register" style={styles.link}>Daftar Member di sini</a>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', fontFamily: "'Segoe UI', sans-serif" },
  card: { backgroundColor: '#ffffff', padding: '40px', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0, 0, 0, 0.05)', width: '100%', maxWidth: '420px', border: '1px solid #f0f0f0' },
  header: { textAlign: 'center', marginBottom: '25px' },
  logoCircle: { backgroundColor: '#CE1126', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 15px auto', boxShadow: '0 4px 10px rgba(206, 17, 38, 0.3)' },
  title: { fontSize: '24px', fontWeight: '700', color: '#1a1a1a' },
  subtitle: { fontSize: '14px', color: '#666666', marginTop: '5px' },
  errorAlert: { backgroundColor: '#fff5f5', color: '#CE1126', padding: '12px', borderRadius: '8px', fontSize: '14px', marginBottom: '20px', border: '1px solid rgba(206, 17, 38, 0.15)', fontWeight: '500' },
  form: { display: 'flex', flexDirection: 'column', gap: '20px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '14px', fontWeight: '600', color: '#444' },
  inputWrapper: { position: 'relative', display: 'flex', alignItems: 'center' },
  icon: { position: 'absolute', left: '12px' },
  input: { width: '100%', padding: '12px 12px 12px 40px', borderRadius: '8px', border: '1.5px solid #e0e0e0', fontSize: '15px', outline: 'none' },
  eyeButton: { position: 'absolute', right: '12px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' },
  submitBtn: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', backgroundColor: '#CE1126', color: '#ffffff', padding: '14px', borderRadius: '8px', border: 'none', fontSize: '16px', fontWeight: '600', cursor: 'pointer', boxShadow: '0 4px 6px rgba(206, 17, 38, 0.2)' },
  footerText: { textAlign: 'center', fontSize: '14px', color: '#666', marginTop: '25px' },
  link: { color: '#CE1126', textDecoration: 'none', fontWeight: '600' },
};

export default Login;