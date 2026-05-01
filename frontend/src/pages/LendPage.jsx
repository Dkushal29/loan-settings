import React from 'react';

function EarningCard({ label, value, color, sub, icon }) {
  return (
    <div style={{ padding: 24, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <span style={{ fontSize: 24 }}>{icon}</span>
        <span style={{ fontSize: 12, color: '#475569', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</span>
      </div>
      <p style={{ fontSize: 30, fontWeight: 800, color: color || '#f8fafc', marginBottom: 6 }}>{value}</p>
      {sub && <p style={{ fontSize: 13, color: '#475569' }}>{sub}</p>}
    </div>
  );
}

function ApyRow({ label, base, reward, net, color }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
      <span style={{ fontSize: 14, color: '#94a3b8' }}>{label}</span>
      <div style={{ display: 'flex', gap: 32 }}>
        <span style={{ fontSize: 14, fontWeight: 600, color: '#f8fafc', minWidth: 50, textAlign: 'right' }}>{base}</span>
        <span style={{ fontSize: 14, fontWeight: 600, color: '#a855f7', minWidth: 50, textAlign: 'right' }}>{reward}</span>
        <span style={{ fontSize: 14, fontWeight: 700, color: color || '#10b981', minWidth: 50, textAlign: 'right' }}>{net}</span>
      </div>
    </div>
  );
}

export default function LendPage({ portfolio }) {
  const totalEarned = portfolio?.totalInterestEarned || 0;
  const claimable = portfolio?.claimableRewards || 0;
  const baseAPY = portfolio?.baseAPY || 2.1;
  const rewardAPY = portfolio?.rewardAPY || 2.1;
  const netAPY = portfolio?.netAPY || 4.2;
  const colUSD = portfolio?.collateral?.usdValue || 0;

  // Projected earnings
  const dailyEarning = (colUSD * (netAPY / 100)) / 365;
  const monthlyEarning = dailyEarning * 30;
  const yearlyEarning = colUSD * (netAPY / 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div>
        <h2 style={{ fontSize: 26, fontWeight: 800, color: '#f8fafc', marginBottom: 6 }}>Lend & Earn</h2>
        <p style={{ fontSize: 14, color: '#475569' }}>Track your earnings, APY breakdown, and projected yield from supplying collateral.</p>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        <EarningCard label="Total Earned" value={`$${totalEarned.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} color="#10b981" sub="All-time interest + rewards" icon="💰" />
        <EarningCard label="Claimable Rewards" value={`$${claimable.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`} color="#a855f7" sub="Ready to withdraw" icon="🎁" />
        <EarningCard label="Net APY" value={`${netAPY.toFixed(1)}%`} color="#818cf8" sub="Base + rewards combined" icon="📈" />
      </div>

      {/* APY Breakdown */}
      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, overflow: 'hidden' }}>
        <div style={{ padding: '18px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <p style={{ fontSize: 15, fontWeight: 700, color: '#f8fafc' }}>APY Breakdown</p>
          <div style={{ display: 'flex', gap: 24 }}>
            <span style={{ fontSize: 12, color: '#475569' }}>Base APY</span>
            <span style={{ fontSize: 12, color: '#a855f7' }}>Reward APY</span>
            <span style={{ fontSize: 12, color: '#10b981' }}>Net APY</span>
          </div>
        </div>
        <div style={{ padding: '0 24px' }}>
          <ApyRow label="ETH Collateral Supply" base={`${baseAPY.toFixed(1)}%`} reward={`${rewardAPY.toFixed(1)}%`} net={`${netAPY.toFixed(1)}%`} />
          <ApyRow label="USDC Stablecoin" base="4.5%" reward="0.5%" net="5.0%" color="#10b981" />
          <ApyRow label="WBTC Collateral" base="1.8%" reward="2.1%" net="3.9%" color="#10b981" />
        </div>
      </div>

      {/* Projected Yield */}
      <div style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.07), rgba(99,102,241,0.05))', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 16, padding: 28 }}>
        <p style={{ fontSize: 15, fontWeight: 700, color: '#f8fafc', marginBottom: 20 }}>📊 Projected Yield on ${colUSD.toLocaleString(undefined, { maximumFractionDigits: 0 })} Collateral</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
          {[
            { label: 'Daily', value: `$${dailyEarning.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
            { label: 'Monthly', value: `$${monthlyEarning.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
            { label: 'Yearly', value: `$${yearlyEarning.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` },
          ].map(({ label, value }) => (
            <div key={label} style={{ textAlign: 'center', padding: '20px 16px', background: 'rgba(255,255,255,0.04)', borderRadius: 12 }}>
              <p style={{ fontSize: 24, fontWeight: 800, color: '#10b981', marginBottom: 6 }}>{value}</p>
              <p style={{ fontSize: 12, color: '#475569' }}>{label} at {netAPY.toFixed(1)}% APY</p>
            </div>
          ))}
        </div>
        <p style={{ fontSize: 12, color: '#334155', marginTop: 16, textAlign: 'center' }}>
          * Projections are estimates based on current APY rates and may vary.
        </p>
      </div>

      {/* Claim Button */}
      {claimable > 0 && (
        <div style={{ padding: 24, background: 'rgba(168,85,247,0.07)', border: '1px solid rgba(168,85,247,0.2)', borderRadius: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p style={{ fontSize: 15, fontWeight: 700, color: '#f8fafc', marginBottom: 4 }}>Rewards Available</p>
            <p style={{ fontSize: 13, color: '#94a3b8' }}>You have ${claimable.toFixed(2)} USDC in claimable rewards. Auto-compounding is active.</p>
          </div>
          <button style={{ padding: '12px 24px', background: 'linear-gradient(135deg, #a855f7, #818cf8)', border: 'none', borderRadius: 12, color: 'white', fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: 'inherit', whiteSpace: 'nowrap' }}>
            🎁 Claim ${claimable.toFixed(2)}
          </button>
        </div>
      )}
    </div>
  );
}
