import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';

function App() {
  return (
    <Router>
      <div style={{ backgroundColor: '#f4f6f9', minHeight: '100vh', color: '#1a1a1a', width: '100%' }}>
        {/* Navbar utama bertema Merah Putih akan selalu muncul di bagian atas setiap halaman */}
        <Navbar />
        
        {/* Sistem Navigasi Antar Halaman Portal */}
        <Routes>
          {/* Halaman Utama (Beranda ala Portal ELENA STT NF) */}
          <Route path="/" element={<Home />} />
          
          {/* Halaman Login */}
          <Route path="/login" element={<Login />} />
          
          {/* Halaman Register */}
          <Route path="/register" element={<Register />} />
          
          {/* Proteksi Otomatis: Jika user mengetik URL ngasal, otomatis dikembalikan ke Beranda */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;