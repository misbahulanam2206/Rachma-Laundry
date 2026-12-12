import React from 'react';
import { statusTone, payTone } from '../lib/helpers';

export const GlobalStyle = () => (
  <style>{`
    * { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body { margin: 0; background: #f6f7fb; font-family: Inter, Segoe UI, Arial, sans-serif; color: #172033; }
    button, input, select, textarea { font: inherit; }
    button { -webkit-tap-highlight-color: transparent; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .rl-btn { transition: transform .2s ease, filter .2s ease, box-shadow .2s ease; }
    .rl-btn:hover { transform: translateY(-1px); filter: brightness(.97); box-shadow: 0 5px 14px rgba(0,0,0,.08); }
    .rl-btn:active { transform: translateY(0); }
    .rl-input:focus, .rl-select:focus, .rl-textarea:focus { outline: none; }
    .rl-table { width: 100%; border-collapse: collapse; }
    .rl-table th { text-align: left; font-size: 11px; color: #7b8494; padding: 12px; background: #f8f9fb; border-bottom: 1px solid #e7eaf0; white-space: nowrap; }
    .rl-table td { padding: 12px; border-bottom: 1px solid #edf0f4; font-size: 12px; vertical-align: middle; }
    .rl-table tr:hover td { background: #fff9fa; }
    .rl-scroll { overflow-x: auto; }
    .g2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .g3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
    .g4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
    .rl-nav-list::-webkit-scrollbar { height: 4px; }
    .rl-nav-list::-webkit-scrollbar-thumb { background: rgba(255,255,255,.25); border-radius: 10px; }
    .rl-bars { height: 240px; display: flex; align-items: flex-end; gap: 10px; padding: 10px 6px 0; overflow-x: auto; }
    .rl-bar { width: 34px; min-height: 5px; border-radius: 8px 8px 3px 3px; background: linear-gradient(180deg, #ef4444, #a31d1d); }
    @media (max-width: 900px) { .g4 { grid-template-columns: 1fr 1fr; } .g3 { grid-template-columns: 1fr 1fr; } }
    @media (max-width: 640px) {
      .g2, .g3, .g4 { grid-template-columns: 1fr; }
      .rl-main { padding: 14px !important; }
      .rl-header { padding: 12px 14px !important; }
    }
  `}</style>
);

export const Card = ({ children, style }) => (
  <section
    style={{
      background: '#fff',
      border: '1px solid #e7eaf0',
      borderRadius: 18,
      padding: 22,
      boxShadow: '0 5px 20px rgba(20,30,50,.035)',
      ...style,
    }}
  >
    {children}
  </section>
);

export const Title = ({ icon: Icon, title, sub }) => (
  <div style={{ marginBottom: 18 }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span
        style={{
          width: 36, height: 36, borderRadius: 11, display: 'grid',
          placeItems: 'center', background: '#fff0f2', color: '#ce1126',
        }}
      >
        <Icon size={19} />
      </span>
      <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>{title}</h3>
    </div>
    {sub && (
      <p style={{ margin: '8px 0 0 46px', color: '#70798b', fontSize: 13 }}>{sub}</p>
    )}
  </div>
);

export const Btn = ({ children, icon: Icon, color = '#ce1126', style, ...props }) => (
  <button
    className="rl-btn"
    {...props}
    style={{
      border: 0, borderRadius: 11, background: color, color: '#fff',
      padding: '10px 15px', fontWeight: 700, cursor: 'pointer',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      gap: 7, ...style,
    }}
  >
    {Icon && <Icon size={16} />}
    {children}
  </button>
);

export const fieldBase = {
  border: 0, outline: 0, width: '100%', padding: '11px 0',
  background: 'transparent', color: '#172033', fontSize: 14,
};

export const Field = ({ label, icon: Icon, textarea, select, options = [], style, ...props }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 7, ...style }}>
    <label style={{ fontSize: 13, fontWeight: 700, color: '#344054' }}>{label}</label>

    <div
      style={{
        display: 'flex',
        alignItems: textarea ? 'flex-start' : 'center',
        gap: 9,
        border: '1px solid #dfe3ea',
        borderRadius: 12,
        padding: textarea ? '9px 12px' : '0 12px',
        background: '#fff',
      }}
    >
      {Icon && <Icon size={17} color="#8b93a3" />}

      {select ? (
        <select className="rl-select" {...props} style={fieldBase}>
          <option value="">-- Pilih --</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      ) : textarea ? (
        <textarea
          className="rl-textarea"
          {...props}
          style={{ ...fieldBase, minHeight: 80, resize: 'vertical' }}
        />
      ) : (
        <input className="rl-input" {...props} style={fieldBase} />
      )}
    </div>
  </div>
);

const TONES = {
  success: ['#ecfdf3', '#15803d'],
  info: ['#eff6ff', '#2563eb'],
  warning: ['#fff7ed', '#c2410c'],
  danger: ['#fef2f2', '#b91c1c'],
};

export const Badge = ({ tone, children }) => (
  <span
    style={{
      background: TONES[tone][0], color: TONES[tone][1], padding: '5px 10px',
      borderRadius: 999, fontSize: 11, fontWeight: 800, whiteSpace: 'nowrap',
    }}
  >
    {children}
  </span>
);

export const StatusBadge = ({ status }) => (
  <Badge tone={statusTone(status)}>{status || '-'}</Badge>
);

export const PayBadge = ({ status }) => (
  <Badge tone={payTone(status)}>{status || 'Belum Dibayar'}</Badge>
);

export const Stat = ({ icon: Icon, label, value }) => (
  <div
    style={{
      border: '1px solid #e7eaf0', borderRadius: 15, padding: 15,
      display: 'flex', alignItems: 'center', gap: 12, background: '#fff',
    }}
  >
    <div
      style={{
        width: 42, height: 42, borderRadius: 12, display: 'grid',
        placeItems: 'center', background: '#fff0f2', color: '#ce1126', flexShrink: 0,
      }}
    >
      <Icon size={20} />
    </div>
    <div style={{ minWidth: 0 }}>
      <div style={{ color: '#7b8494', fontSize: 11 }}>{label}</div>
      <strong style={{ display: 'block', marginTop: 3, fontSize: 18 }}>{value}</strong>
    </div>
  </div>
);

export const Progress = ({ value }) => (
  <div style={{ height: 8, background: '#edf0f4', borderRadius: 999, overflow: 'hidden' }}>
    <div
      style={{
        width: `${Math.min(100, Math.max(0, value || 0))}%`,
        height: '100%',
        background: value >= 100 ? '#22c55e' : 'linear-gradient(90deg,#ce1126,#f97316)',
        transition: 'width .3s ease',
      }}
    />
  </div>
);

export const Empty = ({ text }) => (
  <div
    style={{
      padding: 30, textAlign: 'center', color: '#8992a2',
      border: '1px dashed #dfe3ea', borderRadius: 14, fontSize: 13,
    }}
  >
    {text}
  </div>
);

export const sel = {
  height: 38, border: '1px solid #dfe3ea', borderRadius: 9,
  padding: '0 8px', background: '#fff', fontSize: 12,
};