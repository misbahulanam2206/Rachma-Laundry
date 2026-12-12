import React from 'react';
import { StatusBadge, PayBadge, Progress } from './ui';
import CetakStruk from './CetakStruk';
import { rp, orderTotal } from '../lib/helpers';

const OrderCard = ({ o }) => (
  <div style={{ border: '1px solid #e7eaf0', borderRadius: 16, padding: 16, background: '#fff' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'flex-start' }}>
      <div>
        <strong>{o.id_order}</strong>
        <div style={{ fontSize: 12, color: '#667085', marginTop: 3 }}>
          {o.layanan} × {o.qty}
        </div>
      </div>
      <StatusBadge status={o.status} />
    </div>

    <div
      style={{
        margin: '12px 0 6px', display: 'flex', justifyContent: 'space-between',
        fontSize: 12, color: '#667085',
      }}
    >
      <span>Progress</span>
      <strong>{o.progress}%</strong>
    </div>

    <Progress value={o.progress} />

    <div
      style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        margin: '12px 0', gap: 8, flexWrap: 'wrap',
      }}
    >
      <strong style={{ color: '#ce1126' }}>{rp(orderTotal(o))}</strong>
      <span style={{ fontSize: 12 }}>
        {o.metodePembayaran} <PayBadge status={o.statusPembayaran} />
      </span>
    </div>

    <CetakStruk order={o} />
  </div>
);

export default OrderCard;