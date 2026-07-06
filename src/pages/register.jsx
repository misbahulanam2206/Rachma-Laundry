import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, MapPin, Lock, Eye, EyeOff, Shirt } from 'lucide-react';

function Register() {
  const [formData, setFormData] = useState({
    nama: '',
    email: '',
    telepon: '',
    alamat: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Menangani semua perubahan input secara dinamis berdasarkan atribut 'name'
  const handleChange = (e) => {
    setFormData({ 
      ...formData, 
      [e.target.name]: e.target.value 
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Registrasi gagal, silakan coba lagi.');
      }

      alert(data.message || 'Pendaftaran sukses! Silakan login.');
      navigate('/login'); 

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.logoCircle}>
            <Shirt size={32} color="#ffffff" />
          </div>
          <h2 style={styles.title}>Daftar Member</h2>
          <p style={styles.subtitle}>Bergabung dengan Rachma Laundry</p>
        </div>

        {error && <div style={styles.errorAlert}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Input Nama */}
          <div style={styles.inputGroup}>
            <label style={styles.label}>Nama Lengkap *</label>
            <div style={styles.inputWrapper}>
              <User size={18} color="#888" style={styles.icon} />
              <input
                type="text"
                name="nama"
                placeholder="Nama Lengkap Anda"
                value={formData.nama}
                onChange={handleChange}
                style={styles.input}
                required
              />
            </div>
          </div>

          {/* Input Email */}
          <div style={styles.inputGroup}>
            <label style={styles.label}>Email *</label>
            <div style={styles.inputWrapper}>
              <Mail size={18} color="#888" style={styles.icon} />
              <input
                type="email"
                name="email"
                placeholder="contoh@email.com"
                value={formData.email}
                onChange={handleChange}
                style={styles.input}
                required
              />
            </div>
          </div>

          {/* Input Telepon */}
          <div style={styles.inputGroup}>
            <label style={styles.label}>No. Telepon / WhatsApp</label>
            <div style={styles.inputWrapper}>
              <Phone size={18} color="#888" style={styles.icon} />
              <input
                type="tel"
                name="telepon"
                placeholder="081234xxxxxx"
                value={formData.telepon}
                onChange={handleChange}
                style={styles.input}
              />
            </div>
          </div>

          {/* Input Alamat */}
          <div style={styles.inputGroup}>
            <label style={styles.label}>Alamat Rumah</label>
            <div style={styles.inputWrapper}>
              <MapPin size={18} color="#888" style={styles.icon} />
              <input
                type="text"
                name="alamat"
                placeholder="Alamat lengkap untuk jemput laundry"
                value={formData.alamat}
                onChange={handleChange}
                style={styles.input}
              />
            </div>
          </div>

          {/* Input Password */}
          <div style={styles.inputGroup}>
            <label style={styles.label}>Password *</label>
            <div style={styles.inputWrapper}>
              <Lock size={18} color="#888" style={styles.icon} />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Minimal 6 karakter"
                value={formData.password}
                onChange={handleChange}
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
            {loading ? 'Mendaftarkan Akun...' : 'Daftar Sekarang'}
          </button>
        </form>

        <p style={styles.footerText}>
          Sudah punya akun? <a href="/login" style={styles.link}>Masuk di sini</a>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: { display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '90vh', fontFamily: "'Segoe UI', sans-serif", padding: '40px 20px' },
  card: { backgroundColor: '#ffffff', padding: '40px', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0, 0, 0, 0.05)', width: '100%', maxWidth: '460px', border: '1px solid #f0f0f0' },
  header: { textAlign: 'center', marginBottom: '25px' },
  logoCircle: { backgroundColor: '#CE1126', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 15px auto', boxShadow: '0 4px 10px rgba(206, 17, 38, 0.3)' },
  title: { fontSize: '24px', fontWeight: '700', color: '#1a1a1a' },
  subtitle: { fontSize: '14px', color: '#666666', marginTop: '5px' },
  errorAlert: { backgroundColor: '#fff5f5', color: '#CE1126', padding: '12px', borderRadius: '8px', fontSize: '14px', marginBottom: '20px', border: '1px solid rgba(206, 17, 38, 0.15)', fontWeight: '500' },
  form: { display: 'flex', flexDirection: 'column', gap: '18px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '14px', fontWeight: '600', color: '#444' },
  inputWrapper: { position: 'relative', display: 'flex', alignItems: 'center' },
  icon: { position: 'absolute', left: '12px' },
  input: { width: '100%', padding: '12px 12px 12px 40px', borderRadius: '8px', border: '1.5px solid #e0e0e0', fontSize: '15px', outline: 'none' },
  eyeButton: { position: 'absolute', right: '12px', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' },
  submitBtn: { backgroundColor: '#CE1126', color: '#ffffff', padding: '14px', borderRadius: '8px', border: 'none', fontSize: '16px', fontWeight: '600', cursor: 'pointer', boxShadow: '0 4px 6px rgba(206, 17, 38, 0.2)', marginTop: '10px' },
  footerText: { textAlign: 'center', fontSize: '14px', color: '#666', marginTop: '25px' },
  link: { color: '#CE1126', textDecoration: 'none', fontWeight: '600' },
};

export default Register;