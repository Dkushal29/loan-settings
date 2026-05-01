import React from 'react';

const TYPE_META = {
  DEPOSIT:  { bg: 'rgba(16,185,129,0.12)',  color: '#10b981', icon: '↑', label: 'Deposit' },
  BORROW:   { bg: 'rgba(99,102,241,0.12)',   color: '#818cf8', icon: '⚡', label: 'Borrow' },
  REPAY:    { bg: 'rgba(245,158,11,0.12)',   color: '#f59e0b', icon: '↩', label: 'Repay' },
  WITHDRAW: { bg: 'rgba(239,68,68,0.12)',    color: '#ef4444', icon: '↓', label: 'Withdraw' },
};

const STATUS_COLORS = { success: '#10b981', pending: '#f59e0b', failed: '#ef4444' };

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60)  return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

function TxRow({ tx }) {
  const meta = TYPE_META[tx.type] || TYPE_META.DEPOSIT;
  return (
    <tr style={{ cursor: 'default' }}>
      <td>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: meta.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: meta.color, fontWeight: 700 }}>
            {meta.icon}
          </div>
          <span style={{ fontWeight: 600, color: '#f8fafc', fontSize: 14 }}>{meta.label}</span>
        </div>
      </td>
      <td style={{ fontWeight: 700, color: '#f8fafc', fontVariantNumeric: 'tabular-nums' }}>
        {tx.amount.toLocaleString(undefined, { maximumFractionDigits: 6 })}
      </td>
      <td>
        <span style={{ display: 'inline-block', padding: '3px 10px', background: 'rgba(255,255,255,0.06)', borderRadius: 6, fontSize: 12, fontWeight: 700, color: '#94a3b8' }}>
          {tx.token}
        </span>
      </td>
      <td style={{ fontSize: 13, color: '#64748b' }}>
        ${tx.usdValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}
      </td>
      <td>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 10px', borderRadius: 6, fontSize: 12, fontWeight: 600,
          background: tx.status === 'success' ? 'rgba(16,185,129,0.1)' : tx.status === 'pending' ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)',
          color: STATUS_COLORS[tx.status] || '#94a3b8' }}>
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
          {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
        </span>
      </td>
      <td style={{ fontSize: 13, color: '#475569' }}>{timeAgo(tx.createdAt)}</td>
    </tr>
  );
}

export default function TransactionTable({ transactions, loading }) {
  return (
    <div className="glass-no-hover" style={{ overflow: 'hidden' }}>
      <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div>
          <p style={{ fontSize: 15, fontWeight: 700, color: '#f8fafc', marginBottom: 2 }}>Transaction History</p>
          <p style={{ fontSize: 12, color: '#475569' }}>Your recent protocol interactions</p>
        </div>
        <span style={{ fontSize: 12, color: '#475569' }}>
          {transactions?.length || 0} transaction{transactions?.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table className="defi-table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Amount</th>
              <th>Asset</th>
              <th>USD Value</th>
              <th>Status</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [1,2,3].map(i => (
                <tr key={i}>
                  {[1,2,3,4,5,6].map(j => (
                    <td key={j}><div className="skeleton" style={{ height: 14, borderRadius: 4 }} /></td>
                  ))}
                </tr>
              ))
            ) : transactions?.length > 0 ? (
              transactions.map((tx, i) => <TxRow key={i} tx={tx} />)
            ) : (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '40px 0', color: '#475569', fontSize: 14 }}>
                  No transactions yet. Deposit collateral to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
