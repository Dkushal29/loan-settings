import React, { useState, useMemo } from 'react';
import TxConfirmModal from './TxConfirmModal';
import { signTransaction, isMetaMaskInstalled } from '../utils/metamask';

const TOKENS = [
  { symbol: 'ETH',  name: 'Ethereum',       icon: 'Ξ' },
  { symbol: 'WBTC', name: 'Wrapped Bitcoin', icon: '₿' },
  { symbol: 'USDC', name: 'USD Coin',        icon: '$' },
];

function MetricRow({ label, value, valueColor }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
      <span style={{ fontSize: 13, color: '#64748b' }}>{label}</span>
      <span style={{ fontSize: 13, fontWeight: 600, color: valueColor || '#f8fafc' }}>{value}</span>
    </div>
  );
}

const TAB_LABELS = { deposit: 'Deposit Collateral', withdraw: 'Withdraw Collateral', borrow: 'Borrow USDC', repay: 'Repay Loan' };
const TAB_ICONS  = { deposit: '↑', withdraw: '↓', borrow: '⚡', repay: '↩' };

export default function ActionPanel({ portfolio, prices, onAction, actionLoading }) {
  const [activeTab, setActiveTab]   = useState('deposit');
  const [amount, setAmount]         = useState('');
  const [emiMonths, setEmiMonths]   = useState('');
  const [token, setToken]           = useState(TOKENS[0]);
  const [showModal, setShowModal]   = useState(false);
  const [sigError, setSigError]     = useState(null);
  const tabs = ['deposit', 'withdraw', 'borrow', 'repay'];

  const maxAmounts = useMemo(() => {
    const colAmt   = portfolio?.collateral?.amount || 0;
    const available = portfolio?.availableToBorrow || 0;
    const borrowed  = (portfolio?.borrowed || 0) + (portfolio?.interestAccrued || 0);
    return { deposit: null, withdraw: colAmt, borrow: available, repay: borrowed };
  }, [portfolio]);

  const tokenPrice = prices?.[token.symbol]?.price || 1;
  const usdValue   = amount ? parseFloat(amount) * tokenPrice : 0;

  const previewHF = useMemo(() => {
    if (!amount || !portfolio) return portfolio?.healthFactor ?? 0;
    const colUSD    = portfolio.collateral?.usdValue || 0;
    const borrowed  = portfolio.borrowed || 0;
    const inputUSD  = parseFloat(amount) * tokenPrice;
    let newColUSD   = colUSD;
    let newBorrowed = borrowed;
    if (activeTab === 'deposit')  newColUSD   += inputUSD;
    if (activeTab === 'withdraw') newColUSD   -= inputUSD;
    if (activeTab === 'borrow')   newBorrowed += parseFloat(amount);
    if (activeTab === 'repay')    newBorrowed  = Math.max(0, newBorrowed - parseFloat(amount));
    if (newBorrowed <= 0) return 999;
    return (newColUSD * 0.8) / newBorrowed;
  }, [amount, activeTab, portfolio, tokenPrice]);

  const hfColor   = previewHF >= 1.5 ? '#10b981' : previewHF >= 1.1 ? '#f59e0b' : '#ef4444';
  const hfDisplay = previewHF >= 99 ? '∞' : previewHF.toFixed(2);

  const handleMax = () => {
    const max = maxAmounts[activeTab];
    if (max != null) setAmount(max.toFixed(6));
  };

  // Step 1: click → open confirm modal
  const handleSubmitClick = () => {
    if (!amount || parseFloat(amount) <= 0) return;
    setSigError(null);
    setShowModal(true);
  };

  // Step 2: user clicks "Sign & Confirm" in modal → MetaMask popup
  const handleModalConfirm = async () => {
    try {
      let sigData = null;

      if (isMetaMaskInstalled()) {
        // Real MetaMask signing
        sigData = await signTransaction({
          action: activeTab,
          amount: parseFloat(amount),
          token: token.symbol,
          address: portfolio?.address || 'demo',
        });
      }
      // sigData = { signature, signerAddress, message, nonce, timestamp }

      setShowModal(false);
      await onAction(activeTab, {
        token: token.symbol,
        amount: parseFloat(amount),
        emiMonths: activeTab === 'borrow' ? parseInt(emiMonths) || 0 : undefined,
        signature: sigData?.signature || null,
        signerAddress: sigData?.signerAddress || null,
        signedMessage: sigData?.message || null,
        nonce: sigData?.nonce || null,
      });
      setAmount('');
      setEmiMonths('');
    } catch (err) {
      if (err.code === 4001) {
        // User rejected MetaMask
        setSigError('Signature rejected. You must sign in MetaMask to authorize the transaction.');
      } else {
        setSigError(err.message || 'Signing failed.');
      }
      setShowModal(false);
    }
  };

  const borrowLimit = portfolio
    ? `$${(portfolio.availableToBorrow || 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}`
    : '…';
  const colRatio = portfolio?.borrowed > 0 && portfolio?.collateral?.usdValue > 0
    ? `${((portfolio.collateral.usdValue / portfolio.borrowed) * 100).toFixed(0)}%`
    : '∞';

  const mmInstalled = isMetaMaskInstalled();

  return (
    <>
      <TxConfirmModal
        isOpen={showModal}
        action={activeTab}
        amount={amount}
        token={token.symbol}
        usdValue={usdValue}
        previewHF={previewHF}
        onConfirm={handleModalConfirm}
        onCancel={() => setShowModal(false)}
        loading={actionLoading}
      />

      <div className="glass" style={{ padding: 24 }}>
        {/* MetaMask status badge */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <p style={{ fontSize: 15, fontWeight: 700 }}>Actions</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 8,
            background: mmInstalled ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
            border: `1px solid ${mmInstalled ? 'rgba(16,185,129,0.25)' : 'rgba(245,158,11,0.25)'}` }}>
            <span style={{ fontSize: 13 }}>🦊</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: mmInstalled ? '#10b981' : '#f59e0b' }}>
              {mmInstalled ? 'MetaMask Ready' : 'MetaMask Not Found'}
            </span>
          </div>
        </div>

        {/* Tab Switcher */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4,
          background: 'rgba(255,255,255,0.04)', borderRadius: 12, padding: 4, marginBottom: 24,
          border: '1px solid rgba(255,255,255,0.05)' }}>
          {tabs.map(tab => (
            <button key={tab} onClick={() => { setActiveTab(tab); setAmount(''); setSigError(null); }}
              style={{ padding: '8px 4px', border: 'none', borderRadius: 9, cursor: 'pointer',
                fontSize: 12, fontWeight: 600, fontFamily: 'inherit', transition: 'all 0.2s', textTransform: 'capitalize',
                background: activeTab === tab ? 'linear-gradient(135deg, #6366f1, #818cf8)' : 'transparent',
                color: activeTab === tab ? 'white' : '#64748b',
                boxShadow: activeTab === tab ? '0 2px 12px rgba(99,102,241,0.35)' : 'none' }}>
              {tab}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Amount Input */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <label style={{ fontSize: 13, color: '#64748b', fontWeight: 500 }}>{TAB_LABELS[activeTab]}</label>
              {maxAmounts[activeTab] != null && (
                <span onClick={handleMax} style={{ fontSize: 12, color: '#6366f1', cursor: 'pointer', fontWeight: 600 }}>
                  MAX {maxAmounts[activeTab] > 0 ? `(${maxAmounts[activeTab].toFixed(4)})` : ''}
                </span>
              )}
            </div>
            <div style={{ position: 'relative' }}>
              <input className="defi-input" type="number" placeholder="0.00" value={amount}
                onChange={e => setAmount(e.target.value)} style={{ paddingRight: 110 }} min="0" step="any" />
              <div style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)',
                display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 24, height: 24, borderRadius: 12, background: 'rgba(99,102,241,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#818cf8' }}>
                  {token.icon}
                </div>
                <select className="token-select" value={token.symbol}
                  onChange={e => setToken(TOKENS.find(t => t.symbol === e.target.value))}
                  style={{ background: 'transparent', border: 'none', color: '#f8fafc', fontSize: 13, fontWeight: 600, cursor: 'pointer', padding: 0 }}>
                  {TOKENS.map(t => <option key={t.symbol} value={t.symbol} style={{ background: '#0d1117' }}>{t.symbol}</option>)}
                </select>
              </div>
            </div>
            <p style={{ fontSize: 12, color: '#475569', marginTop: 6 }}>
              ≈ ${usdValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD · 1 {token.symbol} = ${tokenPrice.toLocaleString()}
            </p>
          </div>

          {/* EMI Options for Borrowing */}
          {activeTab === 'borrow' && (
            <div style={{ background: 'rgba(99,102,241,0.05)', borderRadius: 12, padding: 16, border: '1px solid rgba(99,102,241,0.15)' }}>
              <p style={{ fontSize: 13, fontWeight: 700, color: '#818cf8', marginBottom: 10 }}>Structured Repayment (EMI)</p>
              <div style={{ display: 'flex', gap: 8, marginBottom: amount ? 12 : 0 }}>
                {['', '3', '6', '12'].map(months => (
                  <button key={months} onClick={() => setEmiMonths(months)}
                    style={{ flex: 1, padding: '8px 0', border: '1px solid', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer',
                      borderColor: emiMonths === months ? 'rgba(99,102,241,0.6)' : 'rgba(255,255,255,0.1)',
                      background: emiMonths === months ? 'rgba(99,102,241,0.2)' : 'transparent',
                      color: emiMonths === months ? '#f8fafc' : '#94a3b8' }}>
                    {months === '' ? 'None' : `${months} Months`}
                  </button>
                ))}
              </div>
              {emiMonths && amount && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                  <span style={{ fontSize: 12, color: '#94a3b8' }}>Estimated Monthly Installment</span>
                  <span style={{ fontSize: 14, fontWeight: 700, color: '#10b981' }}>
                    ${((parseFloat(amount) + (parseFloat(amount) * 0.021 * (parseInt(emiMonths)/12))) / parseInt(emiMonths)).toFixed(2)}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Strict Repayment Warning for Repay */}
          {activeTab === 'repay' && portfolio?.emi?.active && (
            <div style={{ padding: 16, background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 12 }}>
              <p style={{ fontSize: 13, fontWeight: 700, color: '#f59e0b', marginBottom: 4 }}>Strict EMI Payment Required</p>
              <p style={{ fontSize: 12, color: '#cbd5e1' }}>
                Minimum payment: <strong style={{ color: '#10b981' }}>${(portfolio.emi.installmentUSD + portfolio.emi.penaltyAccrued).toFixed(2)}</strong>.
                Includes ${portfolio.emi.penaltyAccrued.toFixed(2)} in late penalties.
              </p>
            </div>
          )}

          {/* Preview Metrics */}
          <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: 12, padding: '4px 0', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div style={{ padding: '0 16px' }}>
              <MetricRow label="Borrow Limit" value={borrowLimit} />
              <MetricRow label="Preview Health Factor" value={hfDisplay} valueColor={hfColor} />
              <MetricRow label="Collateralization Ratio" value={colRatio} valueColor="#6366f1" />
              <MetricRow label="Interest Rate (APR)" value={`${((portfolio?.interestRate || 0.021) * 100).toFixed(1)}%`} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10 }}>
                <span style={{ fontSize: 13, color: '#64748b' }}>Gas estimate</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#f8fafc' }}>~0.0004 ETH</span>
              </div>
            </div>
          </div>

          {/* Limit Validation Error */}
          {activeTab === 'borrow' && amount && parseFloat(amount) > maxAmounts.borrow && (
            <div style={{ padding: '12px 16px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 10, fontSize: 13, color: '#ef4444' }}>
              ⚠️ Amount exceeds your maximum borrow limit of ${maxAmounts.borrow.toLocaleString()}.
            </div>
          )}

          {/* MetaMask/Signature Errors */}
          {sigError && (
            <div style={{ padding: '12px 16px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 10, fontSize: 13, color: '#ef4444' }}>
              ❌ {sigError}
            </div>
          )}

          {/* CTA */}
          <button className="btn-primary" onClick={handleSubmitClick}
            disabled={actionLoading || !amount || parseFloat(amount) <= 0 || (activeTab === 'borrow' && parseFloat(amount) > maxAmounts.borrow)}
            style={{ width: '100%', justifyContent: 'center', padding: '14px 24px', fontSize: 15,
              borderRadius: 12, fontFamily: 'inherit', 
              opacity: (actionLoading || !amount || parseFloat(amount) <= 0 || (activeTab === 'borrow' && parseFloat(amount) > maxAmounts.borrow)) ? 0.5 : 1,
              cursor: (actionLoading || (activeTab === 'borrow' && parseFloat(amount) > maxAmounts.borrow)) ? 'not-allowed' : 'pointer' }}>
            {actionLoading ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <span style={{ display: 'inline-block', width: 16, height: 16, borderRadius: '50%',
                  border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white',
                  animation: 'spin 0.8s linear infinite' }} />
                Processing…
              </span>
            ) : (
              <span>🦊&nbsp;{TAB_ICONS[activeTab]}&nbsp;{TAB_LABELS[activeTab]}</span>
            )}
          </button>

          <p style={{ fontSize: 11, color: '#334155', textAlign: 'center' }}>
            Transactions are verified with MetaMask signatures ·{' '}
            <span style={{ color: '#6366f1', cursor: 'pointer' }}>Terms &amp; Conditions</span>
          </p>
        </div>
      </div>
    </>
  );
}
