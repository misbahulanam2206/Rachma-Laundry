// src/CekNota.jsx
import React, { useState } from 'react';
import { FileText, Search, Printer, DollarSign } from 'lucide-react';

function CekNota() {
  const [notaId, setNotaId] = useState('');
  const [hasilNota, setHasilNota] = useState(null);

  const handleCariNota = (e) => {
    e.preventDefault();
    if (!notaId) return;

    // Simulasi data nota berdasarkan ID
    setHasilNota({
      id_order: notaId.toUpperCase(),
      nama: 'Baju Misbah',
      tanggal: '11 Juli 2026',
      layanan: 'Cuci Kering + Setrika',
      berat: '5 Kg',
      total: 35000,
      status_bayar: 'Lunas',
    });
  };

  return (
    <div style={styles.container}>
      <div style={styles.headerSection}>
        <h3 style={styles.title}><FileText size={20} color="#CE1126" /> Cek Riwayat Rincian Nota</h3>
        <p style={styles.subtitle}>Masukkan nomor nota / ID order Anda untuk melihat detail transaksi.</p>
      </div>

      <form onSubmit={handleCariNota} style={styles.searchForm}>
        <input
          type="text"
          placeholder="Contoh: RL001"
          value={notaId}
          onChange={(e) => setNotaId(e.target.value)}
          style={styles.input}
          required
        />
        <button type="submit" style={styles.btnCari}>
          <Search size={16} /> Cari Nota
        </button>
      </form>

      {hasilNota && (
        <div style={styles.notaCard}>
          <div style={styles.notaHeader}>
            <h4>NOTA RESMI RACHMA LAUNDRY</h4>
            <span>{hasilNota.id_order}</span>
          </div>
          <div style={styles.notaBody}>
            <div style={styles.row}><span style={styles.label}>Pelanggan:</span><span>{hasilNota.nama}</span></div>
            <div style={styles.row}><span style={styles.label}>Tanggal In:</span><span>{hasilNota.tanggal}</span></div>
            <div style={styles.row}><span style={styles.label}>Layanan:</span><span>{hasilNota.layanan}</span></div>
            <div style={styles.row}><span style={styles.label}>Jumlah:</span><span>{hasilNota.berat}</span></div>
            <hr style={styles.line}/>
            <div style={styles.row}>
              <span style={styles.totalLabel}>Total Bayar:</span>
              <span style={styles.totalHarga}>Rp {hasilNota.total.toLocaleString('id-ID')}</span>
            </div>
            <div style={styles.row}>
              <span style={styles.label}>Status Pembayaran:</span>
              <span style={styles.statusBadge}>{hasilNota.status_bayar}</span>
            </div>
          </div>
          <button onClick={() => alert('Fitur printer belum terhubung')} style={styles.btnPrint}>
            <Printer size={16} /> Cetak Nota
          </button>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { backgroundColor: '#ffffff', border: '1px solid #e0e4ec', borderRadius: '8px', padding: '25px' },
  headerSection: { borderBottom: '1px solid #eee', paddingBottom: '15px', marginBottom: '20px' },
  title: { fontSize: '18px', fontWeight: '600', color: '#1a1a1a', display: 'flex', alignItems: 'center', gap: '10px', margin: 0 },
  subtitle: { fontSize: '13px', color: '#666', marginTop: '5px' },
  searchForm: { display: 'flex', gap: '10px', maxWidth: '400px', marginBottom: '25px' },
  input: { flexGrow: 1, padding: '10px 12px', border: '1px solid #e0e4ec', borderRadius: '6px', fontSize: '14px', outline: 'none' },
  btnCari: { backgroundColor: '#CE1126', color: '#fff', border: 'none', padding: '0 20px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' },
  notaCard: { border: '1px solid #CE1126', borderRadius: '8px', overflow: 'hidden', maxWidth: '500px', backgroundColor: '#fffcfc' },
  notaHeader: { backgroundColor: '#A31D1D', color: '#fff', padding: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: '600' },
  notaBody: { padding: '20px' },
  row: { display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '14px' },
  label: { color: '#666' },
  line: { border: 'none', borderTop: '1px dashed #ccc', margin: '15px 0' },
  totalLabel: { fontWeight: '700', color: '#1a1a1a' },
  totalHarga: { fontWeight: '700', color: '#CE1126', fontSize: '16px' },
  statusBadge: { backgroundColor: '#dcfce7', color: '#15803d', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '600' },
  btnPrint: { width: '100%', border: 'none', backgroundColor: '#e0e4ec', padding: '10px', fontWeight: '600', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', color: '#333' }
};

export default CekNota;