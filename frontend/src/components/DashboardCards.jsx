import React, { useEffect, useState } from 'react';

function useCountUp(target, duration = 1000) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!target) return;
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setValue(target); clearInterval(timer); }
      else setValue(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);
  return value;
}

function Tooltip({ text, children }) {
  return (
    <span className="tooltip" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      {children}
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2" style={{ flexShrink: 0 }}>
        <circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>
      </svg>
      <span className="tooltip-text">{text}</span>
    </span>
  );
}

function StatCard({ title, value, sub, icon, accent, tooltip, loading }) {
  const accents = {
    indigo: { bg: 'rgba(99,102,241,0.15)', color: '#6366f1', cls: 'card-accent-indigo' },
    emerald: { bg: 'rgba(16,185,129,0.15)', color: '#10b981', cls: 'card-accent-emerald' },
    amber: { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b', cls: 'card-accent-amber' },
    purple: { bg: 'rgba(168,85,247,0.15)', color: '#a855f7', cls: 'card-accent-purple' },
  };
  const a = accents[accent] || accents.indigo;
  return (
    <div className={`glass ${a.cls}`} style={{ padding: 24, position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, transparent, ${a.color}, transparent)`, opacity: 0.5 }} />
      <div style={{ marginBottom: 20 }}>
        <div style={{ background: a.bg, borderRadius: 12, width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ color: a.color, fontSize: 20 }}>{icon}</span>
        </div>
      </div>
      {loading ? (
        <>
          <div className="skeleton" style={{ height: 36, width: '60%', marginBottom: 8 }} />
          <div className="skeleton" style={{ height: 16, width: '40%' }} />
        </>
      ) : (
        <>
          <p className="stat-label" style={{ marginBottom: 8 }}>
            {tooltip ? <Tooltip text={tooltip}>{title}</Tooltip> : title}
          </p>
          <p className="stat-value count-anim">{value}</p>
          {sub && <p style={{ fontSize: 13, color: '#64748b', marginTop: 6 }}>{sub}</p>}
        </>
      )}
    </div>
  );
}

function HealthBar({ value }) {
  const pct = Math.min((value / 3) * 100, 100);
  const color = value >= 1.5 ? '#10b981' : value >= 1.1 ? '#f59e0b' : '#ef4444';
  const label = value >= 1.5 ? 'Safe' : value >= 1.1 ? 'Warning' : 'At Risk';
  const display = value >= 99 ? '∞' : value.toFixed(2);
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ fontSize: 13, color: '#94a3b8' }}>Health Factor</span>
        <span style={{ fontSize: 13, fontWeight: 700, color }}>{display} · {label}</span>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${color}88, ${color})`, transition: 'width 0.8s ease' }} />
      </div>
    </div>
  );
}

export default function DashboardCards({ loading = false, portfolio, prices }) {
  const collateralUSD = portfolio?.collateral?.usdValue || 0;
  const borrowedAmt = portfolio?.borrowed || 0;
  const available = portfolio?.availableToBorrow || 0;
  const netAPY = portfolio?.netAPY || 4.2;
  const hf = portfolio?.healthFactor || 0;
  const ltvRatio = portfolio?.ltvRatio || 0;
  const liqThresh = portfolio?.liquidationThreshold || 0.8;
  const liqPrice = portfolio?.liquidationPrice || 0;
  const earned = portfolio?.totalInterestEarned || 0;
  const rewards = portfolio?.claimableRewards || 0;
  const baseAPY = portfolio?.baseAPY || 2.1;
  const rewardAPY = portfolio?.rewardAPY || 2.1;
  const colToken = portfolio?.collateral?.token || 'ETH';
  const colAmt = portfolio?.collateral?.amount || 0;
  const change = prices?.[colToken]?.change24h;
  const changeStr = change != null ? ` · ${change >= 0 ? '+' : ''}${change.toFixed(2)}% today` : '';

  const colAnim = useCountUp(Math.round(collateralUSD), 1000);
  const borAnim = useCountUp(Math.round(borrowedAmt), 900);
  const avaAnim = useCountUp(Math.round(available), 1100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
        <StatCard title="Total Collateral" value={`$${colAnim.toLocaleString()}`} sub={`≈ ${colAmt.toFixed(4)} ${colToken}${changeStr}`} icon="🛡️" accent="indigo" loading={loading} />
        <StatCard title="Borrowed Amount" value={`$${borAnim.toLocaleString()}`} sub="USDC stablecoin" icon="💸" accent="purple" loading={loading} />
        <StatCard title="Available to Borrow" value={`$${avaAnim.toLocaleString()}`} sub={`at ${(ltvRatio * 100).toFixed(1)}% / 60% LTV`} icon="⚡" accent="emerald" loading={loading} />
        <StatCard title="Net APY" value={`${netAPY.toFixed(1)}%`} sub="+2.1% liquidity rewards" icon="📈" accent="amber" loading={loading} tooltip="Annual Percentage Yield including base rate and rewards" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: portfolio?.emi?.active ? '1fr 1fr 1fr' : '1fr 1fr', gap: 16 }}>
        <div className="glass-no-hover" style={{ padding: 24 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 20 }}>Risk Metrics</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {loading ? (
              <><div className="skeleton" style={{ height: 40, borderRadius: 8 }} /><div className="skeleton" style={{ height: 20 }} /><div className="skeleton" style={{ height: 20 }} /></>
            ) : (
              <>
                <HealthBar value={hf} />
                <div className="divider" />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Tooltip text="Loan-to-Value ratio: borrowed / collateral"><span style={{ fontSize: 13, color: '#94a3b8' }}>LTV Ratio</span></Tooltip>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div className="progress-bar" style={{ width: 80 }}>
                      <div className="progress-fill" style={{ width: `${Math.min(ltvRatio * 100, 100)}%`, background: '#6366f1', transition: 'width 0.8s ease' }} />
                    </div>
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#f8fafc' }}>{(ltvRatio * 100).toFixed(1)}%</span>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Tooltip text="Position gets liquidated above this LTV"><span style={{ fontSize: 13, color: '#94a3b8' }}>Liquidation Threshold</span></Tooltip>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#f59e0b' }}>{(liqThresh * 100).toFixed(0)}%</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 13, color: '#94a3b8' }}>Liquidation Price</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#ef4444' }}>{liqPrice > 0 ? `$${liqPrice.toLocaleString(undefined, { maximumFractionDigits: 0 })}` : 'N/A'}</span>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="glass-no-hover" style={{ padding: 24, background: 'linear-gradient(135deg, rgba(16,185,129,0.06), rgba(6,182,212,0.04))' }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 20 }}>Earnings</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {loading ? (
              <><div className="skeleton" style={{ height: 40, borderRadius: 8 }} /><div className="skeleton" style={{ height: 20 }} /><div className="skeleton" style={{ height: 20 }} /></>
            ) : (
              <>
                <div>
                  <p style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>Total Interest Earned</p>
                  <p style={{ fontSize: 26, fontWeight: 700, color: '#10b981' }}>${earned.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                </div>
                <div className="divider" />
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div><p style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>Base APY</p><p style={{ fontSize: 16, fontWeight: 700, color: '#f8fafc' }}>{baseAPY.toFixed(1)}%</p></div>
                  <div style={{ textAlign: 'center' }}><p style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>Reward APY</p><p style={{ fontSize: 16, fontWeight: 700, color: '#a855f7' }}>{rewardAPY.toFixed(1)}%</p></div>
                  <div style={{ textAlign: 'right' }}><p style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>Net APY</p><p style={{ fontSize: 16, fontWeight: 700, color: '#10b981' }}>{netAPY.toFixed(1)}%</p></div>
                </div>
                <div style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 10, padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 13, color: '#64748b' }}>Claimable Rewards</span>
                  <span style={{ fontSize: 14, fontWeight: 700, color: '#10b981' }}>${rewards.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDC</span>
                </div>
              </>
            )}
          </div>
        </div>
        
        {portfolio?.emi?.active && !loading && (
          <div className="glass-no-hover" style={{ padding: 24, background: 'linear-gradient(135deg, rgba(245,158,11,0.06), rgba(239,68,68,0.04))', border: '1px solid rgba(245,158,11,0.2)' }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: '#f59e0b', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 20 }}>Active EMI Plan</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <p style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>Next Installment Due</p>
                <p style={{ fontSize: 26, fontWeight: 700, color: '#f8fafc' }}>
                  ${(portfolio.emi.installmentUSD + portfolio.emi.penaltyAccrued).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                {portfolio.emi.penaltyAccrued > 0 && (
                  <p style={{ fontSize: 12, color: '#ef4444', marginTop: 4 }}>Includes ${portfolio.emi.penaltyAccrued.toFixed(2)} late penalty</p>
                )}
              </div>
              <div className="divider" />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, color: '#94a3b8' }}>Due Date</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#f8fafc' }}>
                  {new Date(portfolio.emi.nextDueDate).toLocaleDateString()}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, color: '#94a3b8' }}>Progress</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div className="progress-bar" style={{ width: 80 }}>
                    <div className="progress-fill" style={{ width: `${(portfolio.emi.monthsPaid / portfolio.emi.totalMonths) * 100}%`, background: '#f59e0b' }} />
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#f8fafc' }}>{portfolio.emi.monthsPaid} / {portfolio.emi.totalMonths}</span>
                </div>
              </div>
              <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 10, padding: '10px 14px', marginTop: 'auto' }}>
                <span style={{ fontSize: 12, color: '#fca5a5' }}>⚠️ Missed payments incur a 5% penalty. Use the Borrow tab to repay.</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
