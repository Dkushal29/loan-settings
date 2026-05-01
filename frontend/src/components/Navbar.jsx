import React, { useState } from 'react';

function PriceTicker({ prices }) {
  if (!prices) return null;
  const items = [
    { symbol: 'ETH',  data: prices.ETH },
    { symbol: 'BTC',  data: prices.BTC },
  ].filter(i => i.data);

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
      {items.map(({ symbol, data }) => {
        const up = data.change24h >= 0;
        const color = up ? '#10b981' : '#ef4444';
        return (
          <div key={symbol} style={{ display: 'flex', alignItems: 'center', gap: 6,
            padding: '4px 12px', borderRadius: 8,
            background: up ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)',
            border: `1px solid ${up ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`,
          }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8' }}>{symbol}</span>
            <span style={{ fontSize: 12, fontWeight: 800, color: '#f8fafc' }}>
              ${data.price.toLocaleString()}
            </span>
            <span style={{ fontSize: 11, fontWeight: 600, color }}>
              {up ? '▲' : '▼'} {Math.abs(data.change24h).toFixed(2)}%
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function Navbar({ address, connectWallet, prices }) {
  const [activeNav, setActiveNav] = useState('Dashboard');
  const navItems = ['Dashboard', 'Markets', 'Borrow', 'Lend', 'History'];

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      background: 'rgba(8,11,20,0.8)', backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
    }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 68 }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #6366f1, #818cf8)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 16px rgba(99,102,241,0.4)' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
          </div>
          <span style={{ fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: 18, letterSpacing: '-0.3px' }}>
            Aether<span style={{ color: '#818cf8' }}>Loan</span>
          </span>
        </div>

        {/* Price Ticker */}
        <PriceTicker prices={prices} />

        {/* Desktop Nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px', background: 'rgba(255,255,255,0.04)', borderRadius: 12, border: '1px solid rgba(255,255,255,0.06)' }}>
          {navItems.map(item => (
            <button key={item} onClick={() => setActiveNav(item)}
              className={`btn-ghost ${activeNav === item ? 'tab-active' : ''}`}
              style={{ padding: '7px 16px', fontSize: 14, fontWeight: activeNav === item ? 600 : 500, transition: 'all 0.2s' }}>
              {item}
            </button>
          ))}
        </div>

        {/* Wallet */}
        <button onClick={connectWallet}
          style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 12, border: 'none', cursor: 'pointer', color: 'white', fontWeight: 600, fontSize: 14, fontFamily: 'inherit' }}
          className="wallet-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 7H4a2 2 0 00-2 2v10a2 2 0 002 2h16a2 2 0 002-2V9a2 2 0 00-2-2z"/>
            <circle cx="17" cy="14" r="1.5" fill="currentColor"/>
          </svg>
          {address ? `${address.slice(0, 6)}...${address.slice(-4)}` : 'Connect Wallet'}
        </button>
      </div>
    </nav>
  );
}
