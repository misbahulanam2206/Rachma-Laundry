import React, { useState } from 'react';
import { Shirt, Flame, Bed, Search, Layers, Sparkles, Clock } from 'lucide-react';

function Layanan({ onPilihLayanan }) { // <-- Terima props di sini
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedKategori, setSelectedKategori] = useState('Semua');

  const daftarLayanan = [
    { id: 1, nama: 'Cuci Kering + Setrika', kategori: 'Kiloan', harga: 7000, displayHarga: 'Rp 7.000 / Kg', estimasi: '2-3 Hari', deskripsi: 'Cuci bersih, setrika rapi, dan harum maksimal.', icon: <Shirt size={24} color="#CE1126" /> },
    { id: 2, nama: 'Cuci Express (6 Jam)', kategori: 'Express', harga: 15000, displayHarga: 'Rp 15.000 / Kg', estimasi: '6 Jam', deskripsi: 'Solusi kilat untuk kebutuhan pakaian mendesak.', icon: <Flame size={24} color="#CE1126" /> },
    { id: 3, nama: 'Bed Cover / Selimut', kategori: 'Satuan', harga: 25000, displayHarga: 'Rp 25.000 / Pcs', estimasi: '3 Hari', deskripsi: 'Pencucian intensif menggunakan mesin khusus kain tebal.', icon: <Bed size={24} color="#CE1126" /> },
    { id: 4, nama: 'Setrika Saja', kategori: 'Kiloan', harga: 5000, displayHarga: 'Rp 5.000 / Kg', estimasi: '1-2 Hari', deskripsi: 'Hanya penyetrikaan menggunakan setrika uap khusus.', icon: <Sparkles size={24} color="#CE1126" /> },
    { id: 5, nama: 'Jas / Blazer', kategori: 'Satuan', harga: 30000, displayHarga: 'Rp 30.000 / Pcs', estimasi: '3 Hari', deskripsi: 'Perawatan khusus dry cleaning pakaian formal.', icon: <Shirt size={24} color="#CE1126" /> },
    { id: 6, nama: 'Sepatu / Tas', kategori: 'Satuan', harga: 35000, displayHarga: 'Rp 35.000 / Pcs', estimasi: '4 Hari', deskripsi: 'Pembersihan mendalam noda membandel secara manual.', icon: <Sparkles size={24} color="#CE1126" /> },
    { id: 7, nama: 'Cuci Kiloan + Pewangi Laundry', kategori: 'Kiloan & Satuan', harga: 9000, displayHarga: 'Rp 9.000 / Kg', estimasi: '2-3 Hari', deskripsi: 'Cuci bersih dengan aroma wangi tahan lama.', icon: <Flame size={24} color="#CE1126" /> },
  ];

  const dataTerfilter = daftarLayanan.filter(item => {
    const cocokKategori = selectedKategori === 'Semua' || item.kategori === selectedKategori;
    const cocokPencarian = item.nama.toLowerCase().includes(searchQuery.toLowerCase());
    return cocokKategori && cocokPencarian;
  });

  return (
    <div style={styles.container}>
      <div style={styles.headerSection}>
        <h3 style={styles.title}><Layers size={20} color="#CE1126" /> Daftar Layanan Kami</h3>
        <p style={styles.subtitle}>Pilih jenis layanan laundry terbaik sesuai kebutuhan pakaian Anda.</p>
      </div>

      <div style={styles.toolbar}>
        <div style={styles.filterGroup}>
          {['Semua', 'Kiloan', 'Satuan', 'Express'].map((kat) => (
            <button
              key={kat}
              onClick={() => setSelectedKategori(kat)}
              style={{ ...styles.filterBtn, ...(selectedKategori === kat ? styles.filterBtnActive : {}) }}
            >
              {kat}
            </button>
          ))}
        </div>

        <div style={styles.searchWrapper}>
          <Search size={18} color="#888" style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Cari layanan..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchInput}
          />
        </div>
      </div>

      {dataTerfilter.length > 0 ? (
        <div style={styles.grid}>
          {dataTerfilter.map((layanan) => (
            <div key={layanan.id} style={styles.card}>
              <div style={styles.cardHeader}>
                <div style={styles.iconBox}>{layanan.icon}</div>
                <div>
                  <h4 style={styles.layananNama}>{layanan.nama}</h4>
                  <span style={styles.badge}>{layanan.kategori}</span>
                </div>
              </div>
              <p style={styles.layananDesc}>{layanan.deskripsi}</p>
              
              <div style={styles.cardFooter}>
                <div>
                  <div style={styles.layananHarga}>{layanan.displayHarga}</div>
                  <div style={styles.estimasiText}>
                    <Clock size={12} style={{ marginRight: '4px' }} /> {layanan.estimasi}
                  </div>
                </div>
                {/* Pemicu Klik Pilih */}
                <button 
                  onClick={() => onPilihLayanan(layanan)} 
                  style={styles.pilihBtn}
                >
                  Pilih
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={styles.emptyState}>Layanan yang Anda cari tidak ditemukan.</div>
      )}
    </div>
  );
}

const styles = {
  container: { backgroundColor: '#ffffff', border: '1px solid #e0e4ec', borderRadius: '8px', padding: '25px' },
  headerSection: { borderBottom: '1px solid #eee', paddingBottom: '15px', marginBottom: '20px' },
  title: { fontSize: '18px', fontWeight: '600', color: '#1a1a1a', display: 'flex', alignItems: 'center', gap: '10px', margin: 0 },
  subtitle: { fontSize: '13px', color: '#666', marginTop: '5px', marginBottom: 0 },
  toolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', marginBottom: '25px' },
  filterGroup: { display: 'flex', gap: '8px' },
  filterBtn: { backgroundColor: '#f8f9fa', border: '1px solid #e0e4ec', padding: '6px 16px', borderRadius: '20px', fontSize: '13px', fontWeight: '500', color: '#555', cursor: 'pointer' },
  filterBtnActive: { backgroundColor: '#CE1126', borderColor: '#CE1126', color: '#ffffff' },
  searchWrapper: { position: 'relative', display: 'flex', alignItems: 'center' },
  searchIcon: { position: 'absolute', left: '12px' },
  searchInput: { padding: '8px 12px 8px 38px', border: '1px solid #e0e4ec', borderRadius: '6px', fontSize: '13px', width: '240px', outline: 'none' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' },
  card: { border: '1px solid #e0e4ec', borderRadius: '8px', padding: '20px', display: 'flex', flexDirection: 'column', backgroundColor: '#fffcfc' },
  cardHeader: { display: 'flex', gap: '15px', alignItems: 'start', marginBottom: '12px' },
  iconBox: { backgroundColor: '#fff0f0', padding: '10px', borderRadius: '8px' },
  layananNama: { fontSize: '15px', fontWeight: '600', color: '#1a1a1a', margin: '0 0 4px 0' },
  badge: { display: 'inline-block', backgroundColor: '#e9ecef', color: '#495057', fontSize: '11px', fontWeight: '600', padding: '2px 8px', borderRadius: '4px' },
  layananDesc: { fontSize: '13px', color: '#666', lineHeight: '1.5', marginBottom: '20px', flexGrow: 1 },
  cardFooter: { display: 'flex', justifycontent: 'space-between', alignItems: 'center', borderTop: '1px dashed #e0e4ec', paddingTop: '12px', justifyContent: 'space-between' },
  layananHarga: { fontSize: '16px', fontWeight: '700', color: '#CE1126' },
  estimasiText: { fontSize: '11px', color: '#888', display: 'flex', alignItems: 'center', marginTop: '2px' },
  pilihBtn: { backgroundColor: '#ffffff', border: '1px solid #CE1126', color: '#CE1126', padding: '6px 16px', borderRadius: '4px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' },
  emptyState: { textAlign: 'center', padding: '40px', color: '#888', fontSize: '14px', border: '1px dashed #e0e4ec', borderRadius: '8px' }
};

export default Layanan;