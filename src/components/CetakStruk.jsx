import React from 'react';
import { Printer } from 'lucide-react';
import LogoRachma from '../assets/logo.jpg';
import { Btn } from './ui';
import { rp, orderDate, orderTotal } from '../lib/helpers';

const CetakStruk = ({ order }) => {
  const print = () => {
    const w = window.open('', '_blank', 'width=420,height=700');

    if (!w) {
      alert('Popup diblokir browser. Izinkan popup untuk mencetak struk.');
      return;
    }

    const safe = (value) =>
      String(value ?? '-')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    const logo = new URL(LogoRachma, window.location.origin).href;

    w.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Struk ${safe(order.id_order)}</title>
        <style>
          * { box-sizing: border-box; }
          body { margin: 0; padding: 20px; font-family: Arial, sans-serif; color: #111; }
          .struk { width: 300px; margin: auto; }
          .c { text-align: center; }
          .logo { width: 65px; height: 65px; object-fit: cover; border-radius: 10px; margin-bottom: 8px; }
          h2 { margin: 0; font-size: 20px; }
          p { margin: 4px 0; font-size: 11px; }
          hr { border: 0; border-top: 1px dashed #555; margin: 12px 0; }
          .row { display: flex; justify-content: space-between; gap: 10px; margin: 7px 0; font-size: 12px; }
          .row span:last-child { text-align: right; }
          .total { font-size: 16px; font-weight: bold; }
          .pay { background: #f5f5f5; padding: 8px; border-radius: 6px; }
          .ft { margin-top: 20px; text-align: center; font-size: 11px; }
          @media print { body { padding: 0; } .struk { width: 100%; } }
        </style>
      </head>
      <body>
        <div class="struk">
          <div class="c">
            <img src="${logo}" class="logo" />
            <h2>RACHMA LAUNDRY</h2>
            <p>Cepat • Rapi • Terpercaya</p>
          </div>
          <hr />
          <div class="row"><span>No. Nota</span><strong>${safe(order.id_order)}</strong></div>
          <div class="row"><span>Tanggal</span><span>${safe(orderDate(order))}</span></div>
          <div class="row"><span>Pelanggan</span><span>${safe(order.nama_pelanggan)}</span></div>
          <div class="row"><span>No. WhatsApp</span><span>${safe(order.no_whatsapp)}</span></div>
          <hr />
          <div class="row"><span>Layanan</span><span>${safe(order.layanan)}</span></div>
          <div class="row"><span>Jumlah</span><span>${safe(order.qty)}</span></div>
          <div class="row"><span>Harga</span><span>${safe(rp(order.harga))}</span></div>
          <hr />
          <div class="row total"><span>Total</span><span>${safe(rp(orderTotal(order)))}</span></div>
          <hr />
          <div class="pay">
            <div class="row"><span>Metode</span><strong>${safe(order.metodePembayaran)}</strong></div>
            <div class="row"><span>Status</span><strong>${safe(order.statusPembayaran)}</strong></div>
            ${
              order.metodePembayaran === 'Tunai' && order.uangDibayar
                ? `
                  <div class="row"><span>Dibayar</span><span>${safe(rp(order.uangDibayar))}</span></div>
                  <div class="row"><strong>Kembalian</strong><strong>${safe(rp(order.kembalian))}</strong></div>
                `
                : ''
            }
          </div>
          <div class="ft">
            <p>Terima kasih telah menggunakan</p>
            <strong>RACHMA LAUNDRY</strong>
            <p>Simpan struk ini sebagai bukti transaksi.</p>
          </div>
        </div>
        <script>
          window.onload = function() { window.print(); };
        </script>
      </body>
      </html>
    `);

    w.document.close();
  };

  return (
    <Btn icon={Printer} color="#172033" onClick={print}>
      Cetak Struk
    </Btn>
  );
};

export default CetakStruk;