// src/MemberVip.jsx
import React from 'react';
import { Award, Check, Crown } from 'lucide-react';

function MemberVip() {
  return (
    <div style={styles.container}>
      <div style={styles.headerSection}>
        <h3 style={styles.title}><Crown size={20} color="#CE1126" /> Member VIP Rachma Laundry</h3>
        <p style={styles.subtitle}>Dapatkan keuntungan eksklusif dan potongan harga melimpah sepanjang tahun.</p>
      </div>

      <div style={styles.vipCard}>
        <div style={styles.cardHeader}>
          <Crown size={32} color="#fff" />
          <div>
            <h4 style={styles.cardTitle}>RACHMA VIP CARD</h4>
            <span style={styles.cardSerial}>SERIES ELENA - PREMIUM</span>
          </div>
        </div>  
        <div style={styles.cardBody}>
          <div style={styles.benefit}><Check size={16} color="#22c55e" /> <span>Diskon tetap **10%** setiap transaksi cuci Kiloan/Satuan</span></div>
          <div style={styles.benefit}><Check size={16} color="#22c55e" /> <span>Prioritas antrean utama (Lebih Cepat Selesai)</span></div>
          <div style={styles.benefit}><Check size={16} color="#22c55e" /> <span>Gratis Layanan Antar-Jemput radius 3 km</span></div>
        </div>
        <div style={styles.cardFooter}>
          <span style={styles.hargaVip}>Rp 150.000 <small style={{fontSize:'12px', fontWeight:'400'}}>/ Tahun</small></span>
          <button onClick={() => alert('Pendaftaran dikirim. Silakan konfirmasi di outlet.')} style={styles.btnGabung}>Gabung Sekarang</button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { backgroundColor: '#ffffff', border: '1px solid #e0e4ec', borderRadius: '8px', padding: '25px' },
  headerSection: { borderBottom: '1px solid #eee', paddingBottom: '15px', marginBottom: '20px' },
  title: { fontSize: '18px', fontWeight: '600', color: '#1a1a1a', display: 'flex', alignItems: 'center', gap: '10px', margin: 0 },
  subtitle: { fontSize: '13px', color: '#666', marginTop: '5px' },
  vipCard: { maxWidth: '450px', border: '1px solid #e0e4ec', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' },
  cardHeader: { backgroundColor: '#A31D1D', padding: '20px', display: 'flex', alignItems: 'center', gap: '15px', color: '#fff' },
  cardTitle: { margin: 0, fontSize: '18px', fontWeight: '700', letterSpacing: '1px' },
  cardSerial: { fontSize: '11px', opacity: 0.8 },
  cardBody: { padding: '20px', backgroundColor: '#fffcfc', display: 'flex', flexDirection: 'column', gap: '12px' },
  benefit: { display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', color: '#444' },
  cardFooter: { padding: '15px 20px', borderTop: '1px solid #eee', backgroundColor: '#f8f9fa', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  hargaVip: { fontSize: '18px', fontWeight: '700', color: '#CE1126' },
  btnGabung: { backgroundColor: '#CE1126', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', fontWeight: '600', cursor: 'pointer', fontSize: '13px' }
};

export default MemberVip;