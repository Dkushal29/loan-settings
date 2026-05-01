import React from 'react';
import ActionPanel from '../components/ActionPanel';

function RiskCard({ label, value, color, sub }) {
  return (
    <div style={{ padding: 20, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14 }}>
      <p style={{ fontSize: 12, color: '#475569', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>{label}</p>
      <p style={{ fontSize: 26, fontWeight: 800, color: color || '#f8fafc' }}>{value}</p>
      {sub && <p style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>{sub}</p>}
    </div>
  );
}

function HealthBar({ value }) {
  const pct = Math.min((value / 3) * 100, 100);
  const color = value >= 1.5 ? '#10b981' : value >= 1.1 ? '#f59e0b' : '#ef4444';
  const label = value >= 1.5 ? 'Safe' : value >= 1.1 ? 'Warning' : 'At Risk';
  const display = value >= 99 ? '∞' : value.toFixed(2);
  return (
    <div style={{ padding: 24, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
        <span style={{ fontSize: 13, color: '#94a3b8', fontWeight: 600 }}>Health Factor</span>
        <span style={{ fontSize: 15, fontWeight: 800, color }}>{display} · {label}</span>
      </div>
      <div style={{ height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.08)', overflow: 'hidden', marginBottom: 8 }}>
        <div style={{ height: '100%', borderRadius: 5, width: `${pct}%`, background: `linear-gradient(90deg, ${color}88, ${color})`, transition: 'width 0.8s ease' }} />
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 11, color: '#ef4444' }}>1.0 Liquidation</span>
        <span style={{ fontSize: 11, color: '#f59e0b' }}>1.5 Warning</span>
        <span style={{ fontSize: 11, color: '#10b981' }}>Safe ▶</span>
      </div>
    </div>
  );
}

export default function BorrowPage({ portfolio, prices, onAction, actionLoading }) {
  const hf = portfolio?.healthFactor || 0;
  const ltvRatio = portfolio?.ltvRatio || 0;
  const liqThresh = portfolio?.liquidationThreshold || 0.8;
  const liqPrice = portfolio?.liquidationPrice || 0;
  const colToken = portfolio?.collateral?.token || 'ETH';
  const colAmt = portfolio?.collateral?.amount || 0;
  const colUSD = portfolio?.collateral?.usdValue || 0;
  const borrowed = portfolio?.borrowed || 0;
  const available = portfolio?.availableToBorrow || 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div>
        <h2 style={{ fontSize: 26, fontWeight: 800, color: '#f8fafc', marginBottom: 6 }}>Borrow & Manage</h2>
        <p style={{ fontSize: 14, color: '#475569' }}>Deposit collateral, borrow USDC, repay your loan, or withdraw collateral.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: 28, alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <HealthBar value={hf} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <RiskCard label="Collateral" value={`$${colUSD.toLocaleString(undefined, { maximumFractionDigits: 0 })}`} color="#818cf8" sub={`${colAmt.toFixed(4)} ${colToken}`} />
            <RiskCard label="Borrowed" value={`$${borrowed.toLocaleString(undefined, { maximumFractionDigits: 0 })}`} color="#a855f7" sub="USDC stablecoin" />
            <RiskCard label="Available to Borrow" value={`$${available.toLocaleString(undefined, { maximumFractionDigits: 0 })}`} color="#10b981" sub="incl. $20k free limit + 140% LTV" />
            <RiskCard label="LTV Ratio" value={`${(ltvRatio * 100).toFixed(1)}%`} color={ltvRatio > 1.30 ? '#f59e0b' : '#f8fafc'} sub={`Liq. threshold: ${(liqThresh * 100).toFixed(0)}%`} />
          </div>
          {liqPrice > 0 && (
            <div style={{ padding: 20, background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <span style={{ fontSize: 18 }}>⚠️</span>
                <span style={{ fontSize: 14, fontWeight: 700, color: '#ef4444' }}>Liquidation Zone</span>
              </div>
              <p style={{ fontSize: 13, color: '#94a3b8', lineHeight: 1.6 }}>
                If <strong style={{ color: '#f8fafc' }}>{colToken}</strong> drops below{' '}
                <strong style={{ color: '#ef4444' }}>${liqPrice.toLocaleString(undefined, { maximumFractionDigits: 0 })}</strong>,
                your position will be eligible for liquidation. Keep health factor above 1.5.
              </p>
            </div>
          )}
          <div style={{ padding: 24, background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 14 }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: '#818cf8', marginBottom: 16 }}>📖 How it works</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[['1. Free Limit', 'Get an instant $20,000 credit limit without collateral.'],['2. Deposit','Add ETH or WBTC as collateral to boost limit.'],['3. Borrow','Borrow up to 140% of your collateral value in USDC.'],['4. EMI Repay','Opt for flexible EMI plans to structure repayment.']].map(([t, d]) => (
                <div key={t} style={{ display: 'flex', gap: 12 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: '#6366f1', minWidth: 80 }}>{t}</span>
                  <span style={{ fontSize: 13, color: '#64748b' }}>{d}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={{ position: 'sticky', top: 88 }}>
          <ActionPanel portfolio={portfolio} prices={prices} onAction={onAction} actionLoading={actionLoading} />
        </div>
      </div>
    </div>
  );
}
