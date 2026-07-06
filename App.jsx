import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';

// Komponen halaman sementara biar ga nyari file Login / Register dulu yang mungkin bikin crash
const LoginPlaceholder = () => (
  <div style={{ textAlign: 'center', padding: '100px 20px', color: '#1a1a1a' }}>
    <h2 style={{ color: '#CE1126' }}>Halaman Login 🔐</h2>
    <p>Form login siap dipasang disini jika tampilan utama sudah muncul.</p>
  </div>
);

const RegisterPlaceholder = () => (
  <div style={{ textAlign: 'center', padding: '100px 20px', color: '#1a1a1a' }}>
    <h2 style={{ color: '#CE1126' }}>Halaman Daftar Member 📝</h2>
  </div>
);

function App() {
  return (
    <Router>
      <div style={{ backgroundColor: '#f4f6f9', minHeight: '100vh', color: '#1a1a1a', width: '100%' }}>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<LoginPlaceholder />} />
          <Route path="/register" element={<RegisterPlaceholder />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;