import React, { useMemo, useState } from 'react';
import { FileText, Receipt, Wallet, Banknote, CheckCircle, BarChart3, Shirt } from 'lucide-react';
import { Card, Title, Stat, Empty, sel } from '../../components/ui';
import { BULAN } from '../../lib/config';
import { rp, today, orderDate, orderTotal, isLunas } from '../../lib/helpers';

const Laporan = ({ orders }) => {
  const now = new Date();

  const [periode, setPeriode] = useState('bulan');
  const [tahun, setTahun] = useState(String(now.getFullYear()));
  const [bulan, setBulan] = useState(String(now.getMonth() + 1).padStart(2, '0'));
  const [tgl, setTgl] = useState(today());

  const data = useMemo(
    () =>
      orders.filter((order) => {
        const d = orderDate(order);

        if (periode === 'hari') return d === tgl;
        if (periode === 'bulan') return d.substring(0, 4) === tahun && d.substring(5, 7) === bulan;
        return d.substring(0, 4) === tahun;
      }),
    [orders, periode, tahun, bulan, tgl]
  );

  const pendapatan = data.reduce((sum, o) => sum + orderTotal(o), 0);
  const diterima = data.filter(isLunas).reduce((sum, o) => sum + orderTotal(o), 0);

  const chart = useMemo(() => {
    const grouped = {};

    data.forEach((order) => {
      const d = orderDate(order);
      const key = periode === 'tahun' ? d.substring(5, 7) : d.substring(8, 10);
      grouped[key] = (grouped[key] || 0) + orderTotal(order);
    });

    return Object.entries(grouped).sort(([a], [b]) => Number(a) - Number(b));
  }, [data, periode]);

  const max = Math.max(...chart.map(([, v]) => v), 1);

  const perLayanan = useMemo(() => {
    const grouped = {};

    data.forEach((order) => {
      const key = order.layanan || 'Lainnya';

      if (!grouped[key]) grouped[key] = { nama: key, trx: 0, qty: 0, total: 0 };

      grouped[key].trx += 1;
      grouped[key].qty += Number(order.qty) || 0;
      grouped[key].total += orderTotal(order);
    });

    return Object.values(grouped);
  }, [data]);

  const years = [now.getFullYear() - 2, now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <Card>
        <Title icon={FileText} title="Laporan Laundry" sub="Pilih periode laporan." />

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <select value={periode} onChange={(e) => setPeriode(e.target.value)} style={sel}>
            <option value="hari">Harian</option>
            <option value="bulan">Bulanan</option>
            <option value="tahun">Tahunan</option>
          </select>

          {periode === 'hari' && (
            <input type="date" value={tgl} onChange={(e) => setTgl(e.target.value)} style={sel} />
          )}

          {periode === 'bulan' && (
            <select value={bulan} onChange={(e) => setBulan(e.target.value)} style={sel}>
              {BULAN.map((name, index) => (
                <option key={name} value={String(index + 1).padStart(2, '0')}>{name}</option>
              ))}
            </select>
          )}

          {periode !== 'hari' && (
            <select value={tahun} onChange={(e) => setTahun(e.target.value)} style={sel}>
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          )}
        </div>
      </Card>

      <div className="g4">
        <Stat icon={Receipt} label="Total Transaksi" value={data.length} />
        <Stat icon={Wallet} label="Total Pendapatan" value={rp(pendapatan)} />
        <Stat icon={Banknote} label="Sudah Diterima" value={rp(diterima)} />
        <Stat icon={CheckCircle} label="Order Lunas" value={data.filter(isLunas).length} />
      </div>

      <Card>
        <Title
          icon={BarChart3}
          title="Grafik Pendapatan"
          sub={periode === 'tahun' ? 'Per bulan' : 'Per hari'}
        />

        {chart.length === 0 ? (
          <Empty text="Belum ada data pada periode ini." />
        ) : (
          <div className="rl-bars">
            {chart.map(([key, value]) => (
              <div
                key={key}
                title={rp(value)}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  justifyContent: 'flex-end', height: '100%', gap: 6,
                }}
              >
                <div className="rl-bar" style={{ height: `${Math.max(4, (value / max) * 85)}%` }} />
                <span style={{ fontSize: 10, color: '#7b8494' }}>
                  {periode === 'tahun' ? BULAN[Number(key) - 1]?.substring(0, 3) : key}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card>
        <Title icon={Shirt} title="Rekap per Layanan" />

        <div className="rl-scroll">
          <table className="rl-table">
            <thead>
              <tr>
                <th>Layanan</th>
                <th>Transaksi</th>
                <th>Jumlah</th>
                <th>Pendapatan</th>
              </tr>
            </thead>

            <tbody>
              {perLayanan.length === 0 && (
                <tr>
                  <td colSpan="4" style={{ textAlign: 'center', padding: 24, color: '#8992a2' }}>
                    Belum ada data.
                  </td>
                </tr>
              )}

              {perLayanan.map((item) => (
                <tr key={item.nama}>
                  <td><strong>{item.nama}</strong></td>
                  <td>{item.trx}</td>
                  <td>{item.qty}</td>
                  <td><strong style={{ color: '#ce1126' }}>{rp(item.total)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default Laporan; 