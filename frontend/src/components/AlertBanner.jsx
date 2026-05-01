import React, { useState } from 'react';

const LEVEL_STYLES = {
  warning: { border: 'rgba(245,158,11,0.3)', bg: 'rgba(245,158,11,0.07)', title: '#f59e0b', btn: 'rgba(245,158,11,0.15)', btnColor: '#f59e0b' },
  danger:  { border: 'rgba(239,68,68,0.3)',  bg: 'rgba(239,68,68,0.07)',  title: '#ef4444', btn: 'rgba(239,68,68,0.15)',  btnColor: '#ef4444' },
  success: { border: 'rgba(16,185,129,0.3)', bg: 'rgba(16,185,129,0.07)', title: '#10b981', btn: 'rgba(16,185,129,0.15)', btnColor: '#10b981' },
  info:    { border: 'rgba(99,102,241,0.3)', bg: 'rgba(99,102,241,0.07)', title: '#818cf8', btn: 'rgba(99,102,241,0.15)', btnColor: '#818cf8' },
};

function buildAlerts(portfolio) {
  if (!portfolio) return [];
  const alerts = [];
  const hf = portfolio.healthFactor;
  const ltvRatio = portfolio.ltvRatio || 0;
  const rewards = portfolio.claimableRewards || 0;
  const liqPrice = portfolio.liquidationPrice;
  const colToken = portfolio.collateral?.token || 'ETH';

  if (hf > 0 && hf < 1.1) {
    alerts.push({
      id: 'liquidation-imminent',
      level: 'danger',
      icon: '🚨',
      title: 'Liquidation Imminent',
      message: `Your health factor is critically low (${hf.toFixed(2)}). Your position will be liquidated if it drops to 1.0. Add collateral immediately.`,
      action: 'Add Collateral Now',
    });
  } else if (hf > 0 && hf < 1.5) {
    alerts.push({
      id: 'liquidation-risk',
      level: 'warning',
      icon: '⚠️',
      title: 'Liquidation Risk Approaching',
      message: `Health factor is ${hf.toFixed(2)}.${liqPrice > 0 ? ` If ${colToken} drops below $${liqPrice.toLocaleString(undefined, { maximumFractionDigits: 0 })}, your position will be eligible for liquidation.` : ''} Consider adding collateral.`,
      action: 'Add Collateral',
    });
  }

  if (ltvRatio > 0.55) {
    alerts.push({
      id: 'high-ltv',
      level: 'warning',
      icon: '📊',
      title: 'High LTV Ratio',
      message: `Your LTV is at ${(ltvRatio * 100).toFixed(1)}%, approaching the 60% borrow cap. Repay some debt to free up borrowing capacity.`,
      action: 'Repay Debt',
    });
  }

  if (rewards > 5) {
    alerts.push({
      id: 'rewards',
      level: 'success',
      icon: '✅',
      title: 'Rewards Ready to Claim',
      message: `You have $${rewards.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDC in claimable rewards. Rewards are auto-compounding.`,
      action: 'View Earnings',
    });
  }

  if (portfolio.borrowed > 0 && portfolio.interestAccrued > 1) {
    alerts.push({
      id: 'interest',
      level: 'info',
      icon: '💰',
      title: 'Interest Accruing',
      message: `$${portfolio.interestAccrued.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDC interest has accrued on your loan at ${(portfolio.interestRate * 100).toFixed(1)}% APR.`,
      action: 'Repay Now',
    });
  }

  return alerts;
}

export default function AlertBanner({ portfolio }) {
  const [dismissed, setDismissed] = useState([]);
  const alerts = buildAlerts(portfolio).filter(a => !dismissed.includes(a.id));

  if (!alerts.length) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {alerts.map(alert => {
        const s = LEVEL_STYLES[alert.level];
        return (
          <div key={alert.id} style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: 14, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ fontSize: 20, flexShrink: 0 }}>{alert.icon}</span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: 14, fontWeight: 700, color: s.title, margin: 0, marginBottom: 2 }}>{alert.title}</p>
              <p style={{ fontSize: 13, color: '#94a3b8', margin: 0, lineHeight: 1.5 }}>{alert.message}</p>
            </div>
            <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
              <button style={{ padding: '6px 14px', borderRadius: 8, background: s.btn, border: 'none', color: s.btnColor, fontSize: 12, fontWeight: 700, cursor: 'pointer', fontFamily: 'inherit' }}>
                {alert.action}
              </button>
              <button onClick={() => setDismissed(p => [...p, alert.id])}
                style={{ width: 28, height: 28, borderRadius: 8, background: 'rgba(255,255,255,0.05)', border: 'none', color: '#64748b', fontSize: 16, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'inherit' }}>
                ×
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
