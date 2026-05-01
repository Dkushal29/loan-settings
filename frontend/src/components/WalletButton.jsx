import React, { useState } from 'react';
import { NETWORKS } from '../hooks/useWallet';

// ── Network switch dropdown ────────────────────────────────────────────────────
function NetworkMenu({ chainId, networkInfo, switchNetwork, onClose }) {
  const networks = [
    { id: '0x1',      label: 'Ethereum Mainnet' },
    { id: '0xaa36a7', label: 'Sepolia Testnet'  },
    { id: '0x7a69',   label: 'Hardhat Local'    },
    { id: '0x539',    label: 'Localhost 8545'   },
  ];
  return (
    <div style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, zIndex: 200, minWidth: 200,
      background: 'linear-gradient(145deg, #0f1629, #0d1117)',
      border: '1px solid rgba(255,255,255,0.1)', borderRadius: 14,
      boxShadow: '0 16px 48px rgba(0,0,0,0.5)', overflow: 'hidden' }}>
      <p style={{ padding: '12px 14px 8px', fontSize: 11, fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: 1 }}>
        Switch Network
      </p>
      {networks.map(n => {
        const info = NETWORKS[n.id] || {};
        const active = parseInt(chainId, 16) === parseInt(n.id, 16);
        return (
          <button key={n.id}
            onClick={() => { switchNetwork(n.id); onClose(); }}
            style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '11px 14px',
              border: 'none', background: active ? 'rgba(99,102,241,0.12)' : 'transparent',
              cursor: 'pointer', fontFamily: 'inherit', transition: 'background 0.15s',
              borderLeft: active ? `3px solid #6366f1` : '3px solid transparent' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: info.color || '#64748b', flexShrink: 0 }} />
            <span style={{ fontSize: 13, fontWeight: active ? 700 : 500, color: active ? '#f8fafc' : '#64748b' }}>{n.label}</span>
            {active && <span style={{ marginLeft: 'auto', fontSize: 10, color: '#6366f1', fontWeight: 700 }}>ACTIVE</span>}
          </button>
        );
      })}
    </div>
  );
}

// ── Wallet dropdown (when connected) ─────────────────────────────────────────
function WalletMenu({ address, ethBalance, networkInfo, chainId, switchNetwork, disconnect, onClose }) {
  const [showNetworks, setShowNetworks] = useState(false);

  const copyAddress = () => {
    navigator.clipboard.writeText(address).catch(() => {});
  };

  const openEtherscan = () => {
    const base = networkInfo?.name?.includes('Sepolia') ? 'sepolia.etherscan.io' : 'etherscan.io';
    window.open(`https://${base}/address/${address}`, '_blank');
  };

  return (
    <div style={{ position: 'absolute', top: 'calc(100% + 8px)', right: 0, zIndex: 200, width: 280,
      background: 'linear-gradient(145deg, #0f1629, #0d1117)',
      border: '1px solid rgba(255,255,255,0.1)', borderRadius: 18,
      boxShadow: '0 24px 64px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.06)' }}>

      {/* Header */}
      <div style={{ padding: '18px 18px 14px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          {/* Blockie avatar */}
          <div style={{ width: 40, height: 40, borderRadius: 12, flexShrink: 0, overflow: 'hidden',
            background: `linear-gradient(135deg, #${address.slice(2,8)}, #${address.slice(8,14)})`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 2px 12px rgba(0,0,0,0.4)', border: '2px solid rgba(255,255,255,0.1)' }}>
            <span style={{ fontSize: 16 }}>🦊</span>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#f8fafc', marginBottom: 2 }}>MetaMask</p>
            <p style={{ fontSize: 11, color: '#475569', fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {address}
            </p>
          </div>
        </div>

        {/* ETH Balance */}
        <div style={{ padding: '12px 14px', background: 'rgba(255,255,255,0.04)', borderRadius: 12,
          border: '1px solid rgba(255,255,255,0.06)', marginBottom: 12 }}>
          <p style={{ fontSize: 11, color: '#475569', marginBottom: 4 }}>ETH Balance</p>
          <p style={{ fontSize: 22, fontWeight: 900, color: '#f8fafc', letterSpacing: '-0.5px' }}>
            {ethBalance !== null ? `${ethBalance.toFixed(4)} ETH` : '…'}
          </p>
          {ethBalance !== null && ethBalance === 0 && (
            <p style={{ fontSize: 11, color: '#f59e0b', marginTop: 4 }}>⚠ No ETH for gas fees</p>
          )}
        </div>

        {/* Network */}
        <div style={{ position: 'relative' }}>
          <button onClick={() => setShowNetworks(v => !v)}
            style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '9px 12px',
              background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: 10, cursor: 'pointer', fontFamily: 'inherit' }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: networkInfo?.color || '#64748b',
              boxShadow: `0 0 6px ${networkInfo?.color || '#64748b'}` }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: '#94a3b8', flex: 1, textAlign: 'left' }}>
              {networkInfo?.name || 'Unknown Network'}
            </span>
            <span style={{ fontSize: 10, color: '#475569' }}>▼</span>
          </button>
          {showNetworks && (
            <NetworkMenu chainId={chainId} networkInfo={networkInfo} switchNetwork={switchNetwork}
              onClose={() => setShowNetworks(false)} />
          )}
        </div>
      </div>

      {/* Actions */}
      <div style={{ padding: '10px 10px' }}>
        {[
          { icon: '📋', label: 'Copy Address',       action: copyAddress },
          { icon: '🔗', label: 'View on Etherscan',  action: openEtherscan },
          { icon: '🔄', label: 'Switch Network',     action: () => setShowNetworks(v => !v) },
        ].map(({ icon, label, action }) => (
          <button key={label} onClick={() => { action(); onClose(); }}
            style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%',
              padding: '10px 12px', border: 'none', borderRadius: 10, cursor: 'pointer',
              background: 'transparent', fontFamily: 'inherit', transition: 'background 0.15s' }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <span style={{ fontSize: 15 }}>{icon}</span>
            <span style={{ fontSize: 13, fontWeight: 500, color: '#94a3b8' }}>{label}</span>
          </button>
        ))}
        <div style={{ margin: '8px 0 2px', height: 1, background: 'rgba(255,255,255,0.06)' }} />
        <button onClick={() => { disconnect(); onClose(); }}
          style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%',
            padding: '10px 12px', border: 'none', borderRadius: 10, cursor: 'pointer',
            background: 'transparent', fontFamily: 'inherit' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
          <span style={{ fontSize: 15 }}>🔌</span>
          <span style={{ fontSize: 13, fontWeight: 600, color: '#ef4444' }}>Disconnect</span>
        </button>
      </div>
    </div>
  );
}

// ── Main WalletButton ─────────────────────────────────────────────────────────
export default function WalletButton({ address, ethBalance, chainId, networkInfo, connecting, isInstalled, connect, disconnect, switchNetwork }) {
  const [open, setOpen] = useState(false);

  // Close on outside click
  React.useEffect(() => {
    if (!open) return;
    const handler = () => setOpen(false);
    setTimeout(() => document.addEventListener('click', handler), 0);
    return () => document.removeEventListener('click', handler);
  }, [open]);

  if (!address) {
    // Not connected state
    return (
      <button onClick={connect} disabled={connecting}
        style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 20px', borderRadius: 12,
          border: '1px solid rgba(99,102,241,0.4)', cursor: connecting ? 'wait' : 'pointer',
          background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(129,140,248,0.1))',
          color: 'white', fontWeight: 700, fontSize: 14, fontFamily: 'inherit',
          transition: 'all 0.2s', backdropFilter: 'blur(8px)' }}>
        {connecting ? (
          <>
            <span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white',
              borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }} />
            Connecting…
          </>
        ) : (
          <>
            <span style={{ fontSize: 16 }}>🦊</span>
            {isInstalled ? 'Connect Wallet' : 'Install MetaMask'}
          </>
        )}
      </button>
    );
  }

  // Connected state
  return (
    <div style={{ position: 'relative' }} onClick={e => e.stopPropagation()}>
      <button onClick={() => setOpen(v => !v)}
        style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px', borderRadius: 12,
          border: `1px solid ${networkInfo?.color || '#6366f1'}44`,
          background: `${networkInfo?.color || '#6366f1'}12`,
          cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.2s' }}>
        {/* Network dot */}
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: networkInfo?.color || '#6366f1',
          boxShadow: `0 0 8px ${networkInfo?.color || '#6366f1'}`, animation: 'pulse 2s infinite' }} />
        {/* Balance */}
        <span style={{ fontSize: 13, fontWeight: 700, color: '#94a3b8' }}>
          {ethBalance !== null ? `${ethBalance.toFixed(4)} ETH` : '…'}
        </span>
        {/* Address chip */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px',
          background: 'rgba(255,255,255,0.06)', borderRadius: 8,
          border: '1px solid rgba(255,255,255,0.08)' }}>
          <span style={{ fontSize: 14 }}>🦊</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: '#f8fafc', fontFamily: 'monospace' }}>
            {address.slice(0, 6)}…{address.slice(-4)}
          </span>
        </div>
        <span style={{ fontSize: 10, color: '#475569', marginLeft: 2 }}>▼</span>
      </button>

      {open && (
        <WalletMenu
          address={address}
          ethBalance={ethBalance}
          networkInfo={networkInfo}
          chainId={chainId}
          switchNetwork={switchNetwork}
          disconnect={disconnect}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}
