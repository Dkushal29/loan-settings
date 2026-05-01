import React, { useState } from 'react';

const ACTION_META = {
  deposit:  { icon: '↑', color: '#10b981', label: 'Deposit Collateral', desc: 'Add collateral to your position. Earns supply APY.' },
  borrow:   { icon: '⚡', color: '#818cf8', label: 'Borrow USDC',         desc: 'Borrow stablecoins against your collateral.' },
  repay:    { icon: '↩', color: '#f59e0b', label: 'Repay Loan',           desc: 'Repay borrowed amount + accrued interest.' },
  withdraw: { icon: '↓', color: '#ef4444', label: 'Withdraw Collateral',  desc: 'Remove collateral from your position.' },
};

export default function TxConfirmModal({ isOpen, action, amount, token, usdValue, previewHF, onConfirm, onCancel, loading }) {
  const [step, setStep] = useState('review'); // 'review' | 'signing'
  if (!isOpen) return null;

  const meta = ACTION_META[action] || ACTION_META.deposit;

  const handleConfirm = async () => {
    setStep('signing');
    await onConfirm();
    setStep('review');
  };

  return (
    // Backdrop
    <div style={{ position: 'fixed', inset: 0, zIndex: 9000, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}
      onClick={(e) => e.target === e.currentTarget && onCancel()}>

      <div style={{ width: '100%', maxWidth: 460, background: 'linear-gradient(145deg, #0f1629, #0d1117)',
        border: '1px solid rgba(255,255,255,0.1)', borderRadius: 24, overflow: 'hidden',
        boxShadow: `0 24px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.05), inset 0 1px 0 rgba(255,255,255,0.08)` }}>

        {/* Header */}
        <div style={{ padding: '24px 28px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)',
          background: `linear-gradient(135deg, ${meta.color}10, transparent)` }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: `${meta.color}20`,
                border: `1px solid ${meta.color}40`, display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontSize: 22, color: meta.color, fontWeight: 700 }}>
                {meta.icon}
              </div>
              <div>
                <p style={{ fontSize: 18, fontWeight: 800, color: '#f8fafc' }}>Confirm Transaction</p>
                <p style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>{meta.label}</p>
              </div>
            </div>
            <button onClick={onCancel} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 8, color: '#64748b', width: 32, height: 32, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, fontFamily: 'inherit' }}>✕</button>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: '24px 28px' }}>
          {/* Amount */}
          <div style={{ padding: 20, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: 16, marginBottom: 20, textAlign: 'center' }}>
            <p style={{ fontSize: 42, fontWeight: 900, color: meta.color, letterSpacing: '-1px', lineHeight: 1 }}>
              {parseFloat(amount).toLocaleString(undefined, { maximumFractionDigits: 6 })}
            </p>
            <p style={{ fontSize: 16, color: '#94a3b8', fontWeight: 600, marginTop: 4 }}>{token}</p>
            {usdValue > 0 && <p style={{ fontSize: 14, color: '#475569', marginTop: 4 }}>≈ ${usdValue.toLocaleString(undefined, { maximumFractionDigits: 2 })} USD</p>}
          </div>

          {/* Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
            {[
              { label: 'Action', value: meta.label },
              { label: 'Network', value: 'Ethereum (Simulation)' },
              { label: 'Gas Estimate', value: '~0.0004 ETH' },
              previewHF != null && { label: 'Health Factor After', value: previewHF >= 99 ? '∞ Safe' : `${previewHF.toFixed(2)} ${previewHF >= 1.5 ? '· Safe' : previewHF >= 1.1 ? '· Warning' : '· At Risk'}`,
                valueColor: previewHF >= 1.5 ? '#10b981' : previewHF >= 1.1 ? '#f59e0b' : '#ef4444' },
            ].filter(Boolean).map(({ label, value, valueColor }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '10px 14px', background: 'rgba(255,255,255,0.02)', borderRadius: 10 }}>
                <span style={{ fontSize: 13, color: '#64748b' }}>{label}</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: valueColor || '#f8fafc' }}>{value}</span>
              </div>
            ))}
          </div>

          {/* MetaMask note */}
          <div style={{ padding: '14px 16px', background: 'rgba(245,158,11,0.07)', border: '1px solid rgba(245,158,11,0.2)',
            borderRadius: 12, marginBottom: 20, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <span style={{ fontSize: 20 }}>🦊</span>
            <div>
              <p style={{ fontSize: 13, fontWeight: 700, color: '#f59e0b', marginBottom: 3 }}>MetaMask Signature Required</p>
              <p style={{ fontSize: 12, color: '#78716c', lineHeight: 1.5 }}>
                You'll be asked to sign a message in MetaMask. This proves you authorized this transaction.
                <strong style={{ color: '#f8fafc' }}> No ETH is transferred and no gas is charged.</strong>
              </p>
            </div>
          </div>

          {/* Buttons */}
          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={onCancel} style={{ flex: 1, padding: '14px 0', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 14, background: 'transparent', color: '#64748b', fontWeight: 600,
              fontSize: 15, cursor: 'pointer', fontFamily: 'inherit' }}>
              Cancel
            </button>
            <button onClick={handleConfirm} disabled={loading || step === 'signing'}
              style={{ flex: 2, padding: '14px 0', border: 'none', borderRadius: 14,
                background: step === 'signing' ? 'rgba(245,158,11,0.2)' : `linear-gradient(135deg, ${meta.color}, ${meta.color}cc)`,
                color: step === 'signing' ? '#f59e0b' : 'white', fontWeight: 700, fontSize: 15,
                cursor: loading || step === 'signing' ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                boxShadow: step !== 'signing' ? `0 4px 20px ${meta.color}44` : 'none',
                transition: 'all 0.2s' }}>
              {step === 'signing' ? (
                <>
                  <span style={{ width: 16, height: 16, border: '2px solid #f59e0b', borderTopColor: 'transparent',
                    borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }} />
                  Waiting for MetaMask…
                </>
              ) : (
                <>🦊 Sign & Confirm</>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
