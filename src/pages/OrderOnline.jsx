import React, { useState } from 'react';

function OrderOnline() {
  const [formData, setFormData] = useState({
    nama: '',
    telepon: '',
    alamat: '',
    jenisLayanan: 'Cuci Setrika',
    berat: '',
    catatan: '',
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // TODO: kirim data ke backend/API di sini
    console.log('Data pesanan:', formData);
    setSubmitted(true);
  };

  const estimasiHarga = formData.berat
    ? (parseFloat(formData.berat) * 7000).toLocaleString('id-ID')
    : 0;

  return (
    <div style={{ maxWidth: '700px', margin: '2rem auto', padding: '0 1rem' }}>
      <h2 style={{ color: '#d32f2f', marginBottom: '0.5rem' }}>Halaman Order Online</h2>
      <p style={{ color: '#555', marginBottom: '1.5rem' }}>
        Fitur untuk pelanggan melakukan pemesanan laundry secara online.
      </p>

      {submitted ? (
        <div
          style={{
            backgroundColor: '#e8f5e9',
            border: '1px solid #66bb6a',
            borderRadius: '8px',
            padding: '1.5rem',
            textAlign: 'center',
          }}
        >
          <h3 style={{ color: '#2e7d32' }}>Pesanan Berhasil Dikirim!</h3>
          <p>Terima kasih, {formData.nama}. Pesanan cucian kamu sedang kami proses.</p>
          <p>
            Estimasi biaya: <strong>Rp {estimasiHarga}</strong>
          </p>
          <button
            onClick={() => setSubmitted(false)}
            style={{
              marginTop: '1rem',
              padding: '0.6rem 1.2rem',
              backgroundColor: '#d32f2f',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
            }}
          >
            Buat Pesanan Baru
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          style={{
            backgroundColor: '#fff',
            padding: '2rem',
            borderRadius: '8px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
          }}
        >
          <div>
            <label style={labelStyle}>Nama Lengkap</label>
            <input
              type="text"
              name="nama"
              value={formData.nama}
              onChange={handleChange}
              required
              style={inputStyle}
              placeholder="Masukkan nama kamu"
            />
          </div>

          <div>
            <label style={labelStyle}>Nomor Telepon</label>
            <input
              type="tel"
              name="telepon"
              value={formData.telepon}
              onChange={handleChange}
              required
              style={inputStyle}
              placeholder="08xxxxxxxxxx"
            />
          </div>

          <div>
            <label style={labelStyle}>Alamat Penjemputan</label>
            <textarea
              name="alamat"
              value={formData.alamat}
              onChange={handleChange}
              required
              rows={3}
              style={inputStyle}
              placeholder="Alamat lengkap untuk penjemputan cucian"
            />
          </div>

          <div>
            <label style={labelStyle}>Jenis Layanan</label>
            <select
              name="jenisLayanan"
              value={formData.jenisLayanan}
              onChange={handleChange}
              style={inputStyle}
            >
              <option>Cuci Setrika</option>
              <option>Cuci Kering</option>
              <option>Setrika Saja</option>
              <option>Cuci Sepatu</option>
              <option>Cuci Selimut/Bed Cover</option>
            </select>
          </div>

          <div>
            <label style={labelStyle}>Estimasi Berat (kg)</label>
            <input
              type="number"
              name="berat"
              value={formData.berat}
              onChange={handleChange}
              min="1"
              required
              style={inputStyle}
              placeholder="Contoh: 3"
            />
          </div>

          <div>
            <label style={labelStyle}>Catatan Tambahan (opsional)</label>
            <textarea
              name="catatan"
              value={formData.catatan}
              onChange={handleChange}
              rows={2}
              style={inputStyle}
              placeholder="Contoh: pisahkan baju putih dan berwarna"
            />
          </div>

          {formData.berat && (
            <p style={{ color: '#555' }}>
              Estimasi biaya: <strong>Rp {estimasiHarga}</strong> (Rp 7.000/kg)
            </p>
          )}

          <button
            type="submit"
            style={{
              padding: '0.8rem',
              backgroundColor: '#d32f2f',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              fontWeight: 'bold',
              cursor: 'pointer',
              marginTop: '0.5rem',
            }}
          >
            Kirim Pesanan
          </button>
        </form>
      )}
    </div>
  );
}

const labelStyle = {
  display: 'block',
  marginBottom: '0.3rem',
  fontWeight: 500,
  color: '#333',
};

const inputStyle = {
  width: '100%',
  padding: '0.6rem',
  borderRadius: '6px',
  border: '1px solid #ccc',
  fontSize: '1rem',
  boxSizing: 'border-box',
};

export default OrderOnline;