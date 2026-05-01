import React, { useState } from 'react';
import axios from 'axios';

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
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

const FILTERS = ['All', 'DEPOSIT', 'BORROW', 'REPAY', 'WITHDRAW'];

// ── Verify Modal ──────────────────────────────────────────────────────────────
function VerifyModal({ txHash, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  React.useEffect(() => {
    if (!txHash) return;
    setLoading(true);
    axios.get(`http://localhost:5000/api/loans/verify/${txHash}`)
      .then(r => { setData(r.data); setLoading(false); })
      .catch(e => { setError(e.response?.data?.error || e.message); setLoading(false); });
  }, [txHash]);

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9000, background: 'rgba(0,0,0,0.75)',
      backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ width: '100%', maxWidth: 560, background: 'linear-gradient(145deg, #0f1629, #0d1117)',
        border: '1px solid rgba(255,255,255,0.1)', borderRadius: 24,
        boxShadow: '0 24px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)' }}>
        {/* Header */}
        <div style={{ padding: '22px 28px', borderBottom: '1px solid rgba(255,255,255,0.06)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <p style={{ fontSize: 17, fontWeight: 800, color: '#f8fafc' }}>🔍 Transaction Verification</p>
            <p style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>Cryptographic proof of authorization</p>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 8, color: '#64748b', width: 32, height: 32, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontFamily: 'inherit' }}>✕</button>
        </div>

        <div style={{ padding: '24px 28px' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '32px 0', color: '#475569' }}>
              <div style={{ width: 32, height: 32, border: '3px solid rgba(99,102,241,0.3)', borderTopColor: '#6366f1',
                borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
              Fetching verification data…
            </div>
          ) : error ? (
            <div style={{ padding: 20, background: 'rgba(239,68,68,0.1)', borderRadius: 12, color: '#ef4444' }}>❌ {error}</div>
          ) : data ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Verified banner */}
              <div style={{ padding: '16px 20px', borderRadius: 14, textAlign: 'center',
                background: data.verified ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
                border: `1px solid ${data.verified ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)'}` }}>
                <p style={{ fontSize: 28, marginBottom: 4 }}>{data.verified ? '✅' : '⚠️'}</p>
                <p style={{ fontSize: 16, fontWeight: 800, color: data.verified ? '#10b981' : '#f59e0b', marginBottom: 4 }}>
                  {data.verified ? 'Signature Verified' : 'Unverified (Demo Mode)'}
                </p>
                <p style={{ fontSize: 12, color: '#475569' }}>
                  {data.verified
                    ? 'The MetaMask signature matches the declared signer address. This transaction is cryptographically authenticated.'
                    : 'No MetaMask signature found. Connect your wallet to authorize future transactions.'}
                </p>
              </div>

              {/* Fields */}
              {[
                { label: 'Transaction Hash', value: data.txHash, mono: true, short: true },
                { label: 'Type', value: data.type },
                { label: 'Amount', value: `${data.amount} ${data.token}` },
                { label: 'USD Value', value: `$${data.usdValue?.toFixed(2)}` },
                { label: 'Status', value: data.status },
                { label: 'Wallet / Signer', value: data.signerAddress || data.walletAddress || '—', mono: true, short: true },
                { label: 'Timestamp', value: data.createdAt ? new Date(data.createdAt).toLocaleString() : '—' },
                data.nonce && { label: 'Nonce', value: data.nonce, mono: true },
              ].filter(Boolean).map(({ label, value, mono, short }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', gap: 12,
                  padding: '10px 14px', background: 'rgba(255,255,255,0.02)', borderRadius: 10 }}>
                  <span style={{ fontSize: 12, color: '#64748b', flexShrink: 0 }}>{label}</span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#f8fafc',
                    fontFamily: mono ? 'monospace' : 'inherit', textAlign: 'right', wordBreak: 'break-all' }}>
                    {short && value?.length > 24 ? `${value.slice(0, 14)}…${value.slice(-8)}` : value}
                  </span>
                </div>
              ))}

              {/* Signature box */}
              {data.signature && (
                <div>
                  <p style={{ fontSize: 12, color: '#64748b', marginBottom: 6 }}>Raw Signature (EIP-191 personal_sign)</p>
                  <div style={{ padding: '12px 14px', background: 'rgba(0,0,0,0.3)', borderRadius: 10,
                    fontFamily: 'monospace', fontSize: 10, color: '#334155', wordBreak: 'break-all', lineHeight: 1.6 }}>
                    {data.signature}
                  </div>
                </div>
              )}

              {/* Signed message */}
              {data.signedMessage && (
                <div>
                  <p style={{ fontSize: 12, color: '#64748b', marginBottom: 6 }}>Signed Message</p>
                  <pre style={{ padding: '12px 14px', background: 'rgba(0,0,0,0.3)', borderRadius: 10,
                    fontFamily: 'monospace', fontSize: 10, color: '#475569', whiteSpace: 'pre-wrap',
                    lineHeight: 1.6, margin: 0 }}>{data.signedMessage}</pre>
                </div>
              )}

              <p style={{ fontSize: 11, color: '#334155', textAlign: 'center' }}>
                Verified on-server using <strong style={{ color: '#818cf8' }}>ethers.verifyMessage</strong> (EIP-191)
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function HistoryPage({ transactions, loading }) {
  const [filter, setFilter]       = useState('All');
  const [verifyTxHash, setVerifyTxHash] = useState(null);

  const filtered = (transactions || []).filter(tx => filter === 'All' || tx.type === filter);

  const totalDeposited = (transactions || []).filter(t => t.type === 'DEPOSIT').reduce((s, t) => s + t.usdValue, 0);
  const totalBorrowed  = (transactions || []).filter(t => t.type === 'BORROW').reduce((s, t) => s + t.usdValue, 0);
  const totalRepaid    = (transactions || []).filter(t => t.type === 'REPAY').reduce((s, t) => s + t.usdValue, 0);
  const totalWithdrawn = (transactions || []).filter(t => t.type === 'WITHDRAW').reduce((s, t) => s + t.usdValue, 0);

  return (
    <>
      {verifyTxHash && <VerifyModal txHash={verifyTxHash} onClose={() => setVerifyTxHash(null)} />}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        <div>
          <h2 style={{ fontSize: 26, fontWeight: 800, color: '#f8fafc', marginBottom: 6 }}>Transaction History</h2>
          <p style={{ fontSize: 14, color: '#475569' }}>All on-protocol interactions with MetaMask signature verification.</p>
        </div>

        {/* Summary Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
          {[
            { label: 'Total Deposited', value: `$${totalDeposited.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, color: '#10b981' },
            { label: 'Total Borrowed',  value: `$${totalBorrowed.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,  color: '#818cf8' },
            { label: 'Total Repaid',    value: `$${totalRepaid.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,    color: '#f59e0b' },
            { label: 'Total Withdrawn', value: `$${totalWithdrawn.toLocaleString(undefined, { maximumFractionDigits: 0 })}`, color: '#ef4444' },
          ].map(({ label, value, color }) => (
            <div key={label} style={{ padding: '18px 20px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14 }}>
              <p style={{ fontSize: 22, fontWeight: 800, color, marginBottom: 4 }}>{value}</p>
              <p style={{ fontSize: 12, color: '#475569', fontWeight: 500 }}>{label}</p>
            </div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div style={{ display: 'flex', gap: 8 }}>
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)}
              style={{ padding: '8px 18px', borderRadius: 10, border: 'none', cursor: 'pointer',
                fontSize: 13, fontWeight: 600, fontFamily: 'inherit', transition: 'all 0.2s',
                background: filter === f ? 'linear-gradient(135deg, #6366f1, #818cf8)' : 'rgba(255,255,255,0.05)',
                color: filter === f ? 'white' : '#64748b',
                boxShadow: filter === f ? '0 2px 12px rgba(99,102,241,0.35)' : 'none' }}>
              {f === 'All' ? `All (${(transactions||[]).length})` : `${f.charAt(0) + f.slice(1).toLowerCase()} (${(transactions||[]).filter(t=>t.type===f).length})`}
            </button>
          ))}
        </div>

        {/* Table */}
        <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table className="defi-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Asset</th>
                  <th>USD Value</th>
                  <th>Tx Hash</th>
                  <th>Verified</th>
                  <th>Status</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [1,2,3,4,5].map(i => (
                    <tr key={i}>{[1,2,3,4,5,6,7,8].map(j => <td key={j}><div className="skeleton" style={{ height: 14, borderRadius: 4 }} /></td>)}</tr>
                  ))
                ) : filtered.length > 0 ? (
                  filtered.map((tx, i) => {
                    const meta = TYPE_META[tx.type] || TYPE_META.DEPOSIT;
                    return (
                      <tr key={i}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ width: 32, height: 32, borderRadius: 8, background: meta.bg,
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: 14, color: meta.color, fontWeight: 700 }}>{meta.icon}</div>
                            <span style={{ fontWeight: 600, color: '#f8fafc' }}>{meta.label}</span>
                          </div>
                        </td>
                        <td style={{ fontWeight: 700, color: '#f8fafc' }}>{tx.amount.toLocaleString(undefined, { maximumFractionDigits: 6 })}</td>
                        <td><span style={{ padding: '3px 10px', background: 'rgba(255,255,255,0.06)', borderRadius: 6, fontSize: 12, fontWeight: 700, color: '#94a3b8' }}>{tx.token}</span></td>
                        <td style={{ color: '#64748b' }}>${tx.usdValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}</td>
                        <td>
                          <span style={{ fontSize: 11, color: '#334155', fontFamily: 'monospace' }}>
                            {tx.txHash ? `${tx.txHash.slice(0,10)}…` : '—'}
                          </span>
                        </td>
                        {/* Verified column */}
                        <td>
                          <button onClick={() => setVerifyTxHash(tx.txHash)}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 5,
                              padding: '4px 10px', borderRadius: 7, border: 'none', cursor: 'pointer', fontFamily: 'inherit',
                              fontSize: 12, fontWeight: 700, transition: 'all 0.15s',
                              background: tx.verified ? 'rgba(16,185,129,0.12)' : 'rgba(255,255,255,0.05)',
                              color: tx.verified ? '#10b981' : '#475569' }}>
                            {tx.verified ? '✅ Verified' : '🔍 Inspect'}
                          </button>
                        </td>
                        <td>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5,
                            padding: '3px 10px', borderRadius: 6, fontSize: 12, fontWeight: 600,
                            background: tx.status === 'success' ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
                            color: STATUS_COLORS[tx.status] || '#94a3b8' }}>
                            <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }} />
                            {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
                          </span>
                        </td>
                        <td style={{ fontSize: 13, color: '#475569' }}>{timeAgo(tx.createdAt)}</td>
                      </tr>
                    );
                  })
                ) : (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: '48px 0', color: '#475569' }}>
                    No {filter === 'All' ? '' : filter.toLowerCase()} transactions found.
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Verification legend */}
        <div style={{ padding: '16px 20px', background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: 14, display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: '#818cf8' }}>🔐 Verification Layer</p>
          <div style={{ display: 'flex', gap: 20, fontSize: 12, color: '#64748b' }}>
            <span>✅ <strong style={{ color: '#10b981' }}>Verified</strong> — MetaMask signature confirmed by ethers.verifyMessage on the server</span>
            <span>🔍 <strong style={{ color: '#475569' }}>Inspect</strong> — Click to view transaction details (unverified = demo/unsigned)</span>
          </div>
        </div>
      </div>
    </>
  );
}
