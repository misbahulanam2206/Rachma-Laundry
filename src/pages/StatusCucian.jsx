// src/StatusCucian.jsx
import React from 'react';
import { RefreshCw, CheckCircle2 } from 'lucide-react';

function StatusCucian({ statusData }) {
  return (
    <div style={styles.container}>
      <div style={styles.headerSection}>
        <h3 style={styles.title}><RefreshCw size={20} color="#CE1126" /> Status Cucian</h3>
        <p style={styles.subtitle}>Pantau jalannya proses pencucian baju Anda secara real-time.</p>
      </div>

      <div style={styles.list}>
        {statusData.map((item, index) => (
          <div key={index} style={styles.itemCard}>
            <div style={styles.infoRow}>
              <div>
                <span style={styles.idOrder}>{item.id_order}</span>
                <strong style={styles.nama}>{item.nama_pelanggan}</strong>
              </div>
              <span style={{...styles.badge, backgroundColor: item.progress === 100 ? '#dcfce7' : '#fff0f0', color: item.progress === 100 ? '#16a34a' : '#CE1126'}}>
                {item.status}
              </span>
            </div>
            
            <div style={styles.progressContainer}>
              <div style={styles.barBg}>
                <div style={{...styles.barFill, width: `${item.progress}%`, backgroundColor: item.progress === 100 ? '#22c55e' : '#CE1126'}} />
              </div>
              <span style={styles.percentText}>{item.progress}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: { backgroundColor: '#ffffff', border: '1px solid #e0e4ec', borderRadius: '8px', padding: '25px' },
  headerSection: { borderBottom: '1px solid #eee', paddingBottom: '15px', marginBottom: '20px' },
  title: { fontSize: '18px', fontWeight: '600', color: '#1a1a1a', display: 'flex', alignItems: 'center', gap: '10px', margin: 0 },
  subtitle: { fontSize: '13px', color: '#666', marginTop: '5px' },
  list: { display: 'flex', flexDirection: 'column', gap: '15px' },
  itemCard: { border: '1px solid #e0e4ec', padding: '15px', borderRadius: '8px', backgroundColor: '#fffcfc' },
  infoRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' },
  idOrder: { backgroundColor: '#e9ecef', padding: '3px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: '600', marginRight: '10px', color: '#495057' },
  nama: { fontSize: '15px', color: '#1a1a1a' },
  badge: { fontSize: '12px', fontWeight: '700', padding: '4px 10px', borderRadius: '20px' },
  progressContainer: { display: 'flex', alignItems: 'center', gap: '15px' },
  barBg: { backgroundColor: '#e9ecef', height: '8px', flexGrow: 1, borderRadius: '4px', overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: '4px', transition: 'width 0.5s ease-in-out' },
  percentText: { fontSize: '13px', fontWeight: '600', color: '#555', minWidth: '35px', textAlign: 'right' }
};

export default StatusCucian;