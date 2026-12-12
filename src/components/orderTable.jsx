import React, { useState } from 'react';
import { PackageCheck, Trash2 } from 'lucide-react';
import { Card, Title, Btn, PayBadge, Progress, sel } from './ui';
import CetakStruk from './CetakStruk';
import { STATUS_STEPS } from '../lib/config';
import { orderDate, orderTotal, isLunas, rp } from '../lib/helpers';

const small = { color: '#8992a2', fontSize: 10 };

const OrderTable = ({ orders, onUpdate, onDelete, title, sub }) => {
  const [q, setQ] = useState('');

  const list = orders.filter((order) =>
    [order.id_order, order.nama_pelanggan, order.layanan, order.status].some((v) =>
      String(v || '').toLowerCase().includes(q.trim().toLowerCase())
    )
  );

  const setStatus = (order, status) => {
    const step = STATUS_STEPS.find((item) => item.s === status);
    onUpdate(order.id_order, { status, progress: step?.p ?? order.progress });
  };

  return (
    <Card>
      <Title icon={PackageCheck} title={title} sub={sub} />

      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Cari nota / pelanggan / layanan..."
        style={{ ...sel, width: '100%', maxWidth: 340, height: 42, marginBottom: 14, padding: '0 12px' }}
      />

      <div className="rl-scroll">
        <table className="rl-table">
          <thead>
            <tr>
              <th>Nota</th>
              <th>Pelanggan</th>
              <th>Layanan</th>
              <th>Total</th>
              <th>Pembayaran</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>

          <tbody>
            {list.length === 0 && (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: 30, color: '#8992a2' }}>
                  Tidak ada order.
                </td>
              </tr>
            )}

            {list.map((order) => (
              <tr key={order.id_order}>
                <td>
                  <strong>{order.id_order}</strong>
                  <div style={small}>{orderDate(order)}</div>
                </td>

                <td>
                  {order.nama_pelanggan}
                  <div style={small}>{order.no_whatsapp}</div>
                </td>

                <td>
                  {order.layanan} <span style={{ color: '#8992a2' }}>× {order.qty}</span>
                </td>

                <td>
                  <strong style={{ color: '#ce1126' }}>{rp(orderTotal(order))}</strong>
                </td>

                <td>
                  <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 4 }}>
                    {order.metodePembayaran}
                  </div>
                  <PayBadge status={order.statusPembayaran} />
                </td>

                <td>
                  <select
                    value={order.status}
                    onChange={(e) => setStatus(order, e.target.value)}
                    style={sel}
                  >
                    {STATUS_STEPS.map((step) => (
                      <option key={step.s} value={step.s}>{step.s}</option>
                    ))}
                  </select>

                  <div style={{ marginTop: 6, width: 110 }}>
                    <Progress value={order.progress} />
                  </div>
                </td>

                <td>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {!isLunas(order) && (
                      <Btn
                        color="#16a34a"
                        style={{ padding: '7px 10px', fontSize: 11 }}
                        onClick={() => onUpdate(order.id_order, { statusPembayaran: 'Lunas' })}
                      >
                        Lunas
                      </Btn>
                    )}

                    <CetakStruk order={order} />

                    {onDelete && (
                      <Btn
                        icon={Trash2}
                        color="#b91c1c"
                        style={{ padding: '7px 10px' }}
                        onClick={() => {
                          if (window.confirm(`Hapus order ${order.id_order}?`)) {
                            onDelete(order.id_order);
                          }
                        }}
                      />
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

export default OrderTable;