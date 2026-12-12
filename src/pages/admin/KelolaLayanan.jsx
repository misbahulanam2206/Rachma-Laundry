import React, { useState } from 'react';
import { Settings, Trash2, Plus } from 'lucide-react';
import { Card, Title, Btn, sel } from '../../components/ui';

const KelolaLayanan = ({ layanan, setLayanan }) => {
  const [baru, setBaru] = useState({ nama: '', harga: '', satuan: 'Kg' });

  const edit = (index, patch) =>
    setLayanan((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));

  const tambah = () => {
    if (!baru.nama.trim() || !Number(baru.harga)) {
      alert('Isi nama layanan dan harga.');
      return;
    }

    const exists = layanan.some(
      (item) => item.nama.toLowerCase() === baru.nama.trim().toLowerCase()
    );

    if (exists) {
      alert('Nama layanan sudah ada.');
      return;
    }

    setLayanan((prev) => [
      ...prev,
      {
        nama: baru.nama.trim(),
        harga: Number(baru.harga),
        satuan: baru.satuan,
        ikon: 'Shirt',
        warna: '#ce1126',
        desc: 'Layanan laundry Rachma.',
      },
    ]);

    setBaru({ nama: '', harga: '', satuan: 'Kg' });
  };

  return (
    <Card>
      <Title icon={Settings} title="Kelola Layanan" sub="Ubah harga atau tambah layanan." />

      <div className="rl-scroll">
        <table className="rl-table">
          <thead>
            <tr>
              <th>Layanan</th>
              <th>Harga</th>
              <th>Satuan</th>
              <th>Aksi</th>
            </tr>
          </thead>

          <tbody>
            {layanan.map((item, index) => (
              <tr key={item.nama}>
                <td><strong>{item.nama}</strong></td>

                <td>
                  <input
                    type="number"
                    min="0"
                    value={item.harga}
                    onChange={(e) => edit(index, { harga: Number(e.target.value) || 0 })}
                    style={{ ...sel, width: 110 }}
                  />
                </td>

                <td>{item.satuan}</td>

                <td>
                  <Btn
                    icon={Trash2}
                    color="#b91c1c"
                    style={{ padding: '7px 10px' }}
                    onClick={() => {
                      if (window.confirm(`Hapus layanan ${item.nama}?`)) {
                        setLayanan((prev) => prev.filter((_, i) => i !== index));
                      }
                    }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
        <input
          placeholder="Nama layanan baru"
          value={baru.nama}
          onChange={(e) => setBaru((p) => ({ ...p, nama: e.target.value }))}
          style={{ ...sel, flex: 1, minWidth: 180, height: 42 }}
        />

        <input
          type="number"
          placeholder="Harga"
          value={baru.harga}
          onChange={(e) => setBaru((p) => ({ ...p, harga: e.target.value }))}
          style={{ ...sel, width: 120, height: 42 }}
        />

        <select
          value={baru.satuan}
          onChange={(e) => setBaru((p) => ({ ...p, satuan: e.target.value }))}
          style={{ ...sel, height: 42 }}
        >
          <option value="Kg">Kg</option>
          <option value="Pcs">Pcs</option>
        </select>

        <Btn icon={Plus} onClick={tambah}>Tambah</Btn>
      </div>
    </Card>
  );
};

export default KelolaLayanan;