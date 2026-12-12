import React, { useEffect, useState } from 'react';
import {
  ShoppingCart, Users, Phone, MapPin, Shirt, FileText,
  CreditCard, QrCode, Banknote,
} from 'lucide-react';
import qrisImage from '../assets/qris.jpeg';
import { Card, Title, Field, Btn } from './ui';
import { METODE } from '../lib/config';
import { rp, today } from '../lib/helpers';

const emptyForm = {
  nama_pelanggan: '',
  no_whatsapp: '',
  alamat: '',
  layanan: '',
  qty: 1,
  antarJemput: 'Tidak',
  metodePembayaran: 'Tunai',
  uangDibayar: '',
  catatan: '',
};

const OrderForm = ({ layanan, onSubmit, mode, user, initialService }) => {
  const kasir = mode === 'kasir';

  const base = {
    ...emptyForm,
    nama_pelanggan: user?.nama || '',
    no_whatsapp: user?.wa || '',
    alamat: user?.alamat || '',
  };

  const [form, setForm] = useState({ ...base, layanan: initialService?.nama || '' });

  useEffect(() => {
    if (initialService) {
      setForm((prev) => ({ ...prev, layanan: initialService.nama }));
    }
  }, [initialService]);

  const svc = layanan.find((item) => item.nama === form.layanan);
  const qty = Math.max(1, Number(form.qty) || 1);
  const total = svc ? svc.harga * qty : 0;
  const dibayar = Number(form.uangDibayar) || 0;
  const kembalian = Math.max(0, dibayar - total);
  const tunai = form.metodePembayaran === 'Tunai';

  const change = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();

    if (!form.nama_pelanggan.trim()) return alert('Nama pelanggan wajib diisi.');
    if (!form.no_whatsapp.trim()) return alert('Nomor WhatsApp wajib diisi.');
    if (!kasir && !form.alamat.trim()) return alert('Alamat wajib diisi.');
    if (!svc) return alert('Pilih layanan terlebih dahulu.');

    if (kasir && tunai && dibayar < total) {
      return alert(`Uang kurang.\n\nTotal: ${rp(total)}\nDibayar: ${rp(dibayar)}`);
    }

    const lunas = kasir && tunai;

    onSubmit({
      ...form,
      nama_pelanggan: form.nama_pelanggan.trim(),
      alamat: form.alamat.trim() || '-',
      catatan: form.catatan.trim() || '-',
      qty,
      harga: svc.harga,
      total,
      uangDibayar: lunas ? dibayar : 0,
      kembalian: lunas ? kembalian : 0,
      statusPembayaran: lunas ? 'Lunas' : tunai ? 'Belum Dibayar' : 'Menunggu Pembayaran',
      progress: 10,
      status: 'Antrean',
      tanggal: today(),
    });

    setForm({ ...base, layanan: '' });
  };

  return (
    <Card>
      <Title
        icon={ShoppingCart}
        title={kasir ? 'Transaksi Baru' : 'Order Laundry Online'}
        sub={
          kasir
            ? 'Input pesanan pelanggan dan pembayaran.'
            : 'Isi data, pilih layanan, lalu tentukan metode pembayaran.'
        }
      />

      <form onSubmit={submit}>
        <div className="g2">
          <Field label="Nama Pelanggan *" icon={Users} name="nama_pelanggan"
            value={form.nama_pelanggan} onChange={change} placeholder="Nama lengkap" />

          <Field label="No. WhatsApp *" icon={Phone} name="no_whatsapp"
            value={form.no_whatsapp} onChange={change} placeholder="085712987757" type="tel" />

          <Field label={kasir ? 'Alamat (opsional)' : 'Alamat *'} icon={MapPin} name="alamat"
            value={form.alamat} onChange={change} placeholder="Alamat lengkap" textarea
            style={{ gridColumn: '1 / -1' }} />

          <Field label="Pilih Layanan *" icon={Shirt} name="layanan"
            value={form.layanan} onChange={change} select
            options={layanan.map((item) => ({
              value: item.nama,
              label: `${item.nama} — ${rp(item.harga)} / ${item.satuan}`,
            }))} />

          <Field label={`Jumlah ${svc ? `(${svc.satuan})` : ''}`} name="qty"
            type="number" min="1" value={form.qty} onChange={change} />

          <Field label="Antar / Jemput" name="antarJemput" value={form.antarJemput}
            onChange={change} select
            options={[
              { value: 'Tidak', label: 'Tidak — antar sendiri' },
              { value: 'Antar', label: 'Antar — laundry menjemput' },
              { value: 'Jemput', label: 'Jemput — laundry mengantarkan' },
              { value: 'Antar & Jemput', label: 'Antar & Jemput' },
            ]} />

          <Field label="Catatan" icon={FileText} name="catatan" value={form.catatan}
            onChange={change} placeholder="Contoh: pisahkan pakaian putih" textarea />
        </div>

        {svc && (
          <div
            style={{
              marginTop: 18, borderRadius: 16, padding: 16, background: '#fff5f6',
              border: '1px solid #f2c5ca', display: 'flex',
              justifyContent: 'space-between', alignItems: 'center', gap: 10,
            }}
          >
            <span style={{ fontSize: 13 }}>{svc.nama} × {qty} {svc.satuan}</span>
            <strong style={{ color: '#ce1126', fontSize: 20 }}>{rp(total)}</strong>
          </div>
        )}

        <div style={{ marginTop: 18 }}>
          <Field label="Metode Pembayaran" icon={CreditCard} name="metodePembayaran"
            value={form.metodePembayaran}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, metodePembayaran: e.target.value, uangDibayar: '' }))
            }
            select options={METODE.map((m) => ({ value: m, label: m }))} />

          {form.metodePembayaran === 'QRIS' && (
            <div
              style={{
                marginTop: 14, padding: 16, borderRadius: 14, background: '#f8f9fb',
                border: '1px solid #e7eaf0', textAlign: 'center',
              }}
            >
              <QrCode size={22} color="#ce1126" />
              <div style={{ fontWeight: 800, margin: '6px 0' }}>Scan QRIS Rachma Laundry</div>
              <img
                src={qrisImage}
                alt="QRIS"
                style={{
                  width: 220, height: 220, objectFit: 'contain',
                  background: '#fff', borderRadius: 12, padding: 10,
                }}
              />
            </div>
          )}

          {kasir && tunai && (
            <div className="g2" style={{ marginTop: 14 }}>
              <Field label="Uang Dibayar" icon={Banknote} name="uangDibayar" type="number"
                min="0" value={form.uangDibayar} onChange={change} placeholder="Nominal" />

              <div
                style={{
                  padding: '0 15px', borderRadius: 12, background: '#fff5f6',
                  border: '1px solid #f3c4c8', display: 'flex', flexDirection: 'column',
                  justifyContent: 'center', minHeight: 60,
                }}
              >
                <span style={{ fontSize: 12, color: '#7b8494' }}>Kembalian</span>
                <strong style={{ color: '#ce1126', fontSize: 20 }}>{rp(kembalian)}</strong>
              </div>
            </div>
          )}

          {!(kasir && tunai) && (
            <div
              style={{
                marginTop: 14, padding: 13, borderRadius: 12,
                background: '#eff6ff', color: '#1d4ed8', fontSize: 12,
              }}
            >
              {tunai ? (
                <>Pembayaran tunai dilakukan di kasir. Status: <strong>Belum Dibayar</strong>.</>
              ) : (
                <>
                  Pembayaran <strong>{form.metodePembayaran}</strong> menunggu konfirmasi kasir.
                </>
              )}
            </div>
          )}
        </div>

        <Btn type="submit" icon={ShoppingCart} style={{ width: '100%', marginTop: 18, padding: 14 }}>
          {kasir ? 'Simpan & Buat Nota' : 'Buat Pesanan'}
        </Btn>
      </form>
    </Card>
  );
};

export default OrderForm;