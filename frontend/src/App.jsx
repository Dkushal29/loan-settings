import React, { useState, useEffect, useCallback } from 'react';
import {
  createBrowserRouter, RouterProvider,
  useNavigate, useLocation, Outlet, useOutletContext,
} from 'react-router-dom';
import { fetchPortfolio, fetchPrices, fetchUserProfile, registerUser } from './services/api';
import useWallet from './hooks/useWallet';
import WalletButton from './components/WalletButton';

import DashboardPage from './pages/DashboardPage';
import MarketsPage from './pages/MarketsPage';
import BorrowPage from './pages/BorrowPage';
import LendPage from './pages/LendPage';
import HistoryPage from './pages/HistoryPage';

// ── Auth Overlay (Mocked Login) ────────────────────────────────────────────────
function AuthOverlay({ onLogin }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await registerUser(email);
      onLogin(user);
    } catch (err) {
      // If user exists, mock login by just setting email (in a real app, this would be a proper login)
      // For demo we assume the backend returns 400 'User already exists', so we just create a mock session
      alert('In a real app, you would log in here. For demo, we are mocking a session.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'rgba(8,11,20,0.9)', backdropFilter: 'blur(10px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#1e293b', padding: 40, borderRadius: 20, width: 400, border: '1px solid #334155' }}>
        <h2 style={{ color: 'white', marginBottom: 20, textAlign: 'center' }}>AetherLoan Login</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
          <input
            type="email"
            placeholder="Enter Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ padding: 12, borderRadius: 8, border: '1px solid #475569', background: '#0f172a', color: 'white' }}
            required
          />
          <button type="submit" disabled={loading} style={{ padding: 12, borderRadius: 8, background: '#6366f1', color: 'white', border: 'none', cursor: 'pointer', fontWeight: 'bold' }}>
            {loading ? 'Processing...' : 'Continue'}
          </button>
        </form>
      </div>
    </div>
  );
}

// ── Live Price Ticker ─────────────────────────────────────────────────────────
function PriceTicker({ prices }) {
  if (!prices) return null;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      {[['ETH'], ['BTC']].map(([sym]) => {
        const d = prices[sym];
        if (!d) return null;
        const up = d.change24h >= 0;
        const col = up ? '#10b981' : '#ef4444';
        return (
          <div key={sym} style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '4px 12px',
            borderRadius: 8, background: up ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)',
            border: `1px solid ${up ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`
          }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8' }}>{sym}</span>
            <span style={{ fontSize: 12, fontWeight: 800, color: '#f8fafc' }}>${d.price.toLocaleString()}</span>
            <span style={{ fontSize: 11, fontWeight: 600, color: col }}>
              {up ? '▲' : '▼'} {Math.abs(d.change24h).toFixed(2)}%
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ── Navbar ────────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { label: 'Dashboard', path: '/' },
  { label: 'Markets', path: '/markets' },
  { label: 'Borrow', path: '/borrow' },
  { label: 'Lend', path: '/lend' },
  { label: 'History', path: '/history' },
];

function Navbar({ prices, wallet, user }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      background: 'rgba(8,11,20,0.88)', backdropFilter: 'blur(24px)',
      borderBottom: '1px solid rgba(255,255,255,0.06)'
    }}>
      <div style={{
        maxWidth: 1280, margin: '0 auto', padding: '0 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 68
      }}>

        {/* Logo */}
        <div onClick={() => navigate('/')}
          style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, #6366f1, #818cf8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 16px rgba(99,102,241,0.45)'
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <span style={{
            fontFamily: 'Poppins, sans-serif', fontWeight: 700, fontSize: 18,
            letterSpacing: '-0.3px', color: '#f8fafc'
          }}>
            Aether<span style={{ color: '#818cf8' }}>Loan</span>
          </span>
        </div>

        {/* Nav Links */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 2, padding: 4,
          background: 'rgba(255,255,255,0.04)', borderRadius: 12,
          border: '1px solid rgba(255,255,255,0.06)'
        }}>
          {NAV_ITEMS.map(({ label, path }) => {
            const active = pathname === path;
            return (
              <button key={path} onClick={() => navigate(path)}
                style={{
                  padding: '8px 18px', border: 'none', borderRadius: 9, cursor: 'pointer',
                  fontSize: 14, fontWeight: active ? 600 : 500, fontFamily: 'inherit',
                  transition: 'all 0.2s',
                  background: active ? 'linear-gradient(135deg, #6366f1, #818cf8)' : 'transparent',
                  color: active ? 'white' : '#64748b',
                  boxShadow: active ? '0 2px 12px rgba(99,102,241,0.35)' : 'none'
                }}>
                {label}
              </button>
            );
          })}
        </div>

        {/* Right: Prices + Web3 Link */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {user && <span style={{ color: '#94a3b8', fontSize: 13, marginRight: 10 }}>Score: <strong>{user.credit?.score || 600}</strong></span>}
          <PriceTicker prices={prices} />
          <WalletButton {...wallet} />
        </div>
      </div>
    </nav>
  );
}

// ── App Shell ─────────────────────────────────────────────────────────────────
function AppShell() {
  const wallet = useWallet(); // Optional Web3 state

  const [currentUser, setCurrentUser] = useState({
    _id: '662688888888888888888888',
    email: 'demo@aetherloan.com',
    credit: { score: 720, tier: 'LOW_RISK' },
    kyc: { status: 'APPROVED' }
  });
  const [portfolio, setPortfolio] = useState(null);
  const [prices, setPrices] = useState(null);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState(null);

  // ── Data fetching ────────────────────────────────────────────────────────────
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      if (!currentUser?._id || currentUser._id === '662688888888888888888888') {
        // Just load prices and mock portfolio for mock user
        const priceData = await fetchPrices();
        setPrices(priceData);
        setPortfolio({
          collateral: { token: 'ETH', amount: 8.5, usdValue: 8.5 * (priceData.ETH?.price || 3200) },
          borrowed: 4500,
          availableToBorrow: 25000,
          healthFactor: 4.8,
          ltvRatio: 0.16,
          liquidationThreshold: 0.8,
          liquidationPrice: 661,
          netAPY: 5.2,
          totalInterestEarned: 245,
          claimableRewards: 12,
          transactions: []
        });
        return;
      }

      const [userProfile, port, priceData] = await Promise.all([
        fetchUserProfile(currentUser._id),
        fetchPortfolio(currentUser._id),
        fetchPrices()
      ]);
      setCurrentUser(userProfile);
      setPortfolio(port);
      setPrices(priceData);
    } catch (err) {
      console.error('Data fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, [currentUser?._id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleLogin = (user) => {
    setCurrentUser(user);
  };

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  const handleAction = async (action, payload) => {
    setActionLoading(true);
    // Simulate a 1.2s processing delay
    await new Promise(r => setTimeout(r, 1200));
    try {
      // Optimistically update portfolio state for demo
      setPortfolio(prev => {
        if (!prev) return prev;
        const amt = parseFloat(payload.amount) || 0;
        const ethPrice = prices?.ETH?.price || 3200;
        if (action === 'deposit') {
          const addedUSD = payload.token === 'ETH' ? amt * ethPrice : amt * (prices?.WBTC?.price || 65000);
          return {
            ...prev,
            collateral: { ...prev.collateral, amount: prev.collateral.amount + amt, usdValue: prev.collateral.usdValue + addedUSD },
            availableToBorrow: prev.availableToBorrow + addedUSD * 1.4,
            healthFactor: Math.min(prev.healthFactor + 0.5, 10)
          };
        }
        if (action === 'borrow') {
          return {
            ...prev,
            borrowed: prev.borrowed + amt,
            availableToBorrow: Math.max(0, prev.availableToBorrow - amt),
            healthFactor: Math.max(1.1, prev.healthFactor - 0.3)
          };
        }
        if (action === 'repay') {
          return {
            ...prev,
            borrowed: Math.max(0, prev.borrowed - amt),
            availableToBorrow: prev.availableToBorrow + amt,
            healthFactor: Math.min(prev.healthFactor + 0.4, 10)
          };
        }
        if (action === 'withdraw') {
          const removedUSD = payload.token === 'ETH' ? amt * ethPrice : amt * (prices?.WBTC?.price || 65000);
          return {
            ...prev,
            collateral: { ...prev.collateral, amount: Math.max(0, prev.collateral.amount - amt), usdValue: Math.max(0, prev.collateral.usdValue - removedUSD) },
            availableToBorrow: Math.max(0, prev.availableToBorrow - removedUSD * 1.4),
            healthFactor: Math.max(1.0, prev.healthFactor - 0.4)
          };
        }
        return prev;
      });
      const actionLabels = { deposit: 'Deposit successful', borrow: 'Borrow successful', repay: 'Repayment recorded', withdraw: 'Withdrawal successful' };
      showToast(`✅ ${actionLabels[action] || 'Transaction complete'} — ${payload.amount} ${payload.token}`);
    } catch (err) {
      showToast(`❌ Transaction failed: ${err.message}`, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const ctx = {
    user: currentUser,
    portfolio,
    prices,
    loading,
    wallet,
    onAction: handleAction,
    actionLoading
  };

  return (
    <>
      <div className="bg-mesh" />

      {/* ── Toast Notification ── */}
      {toast && (
        <div style={{
          position: 'fixed', top: 80, right: 24, zIndex: 9999,
          padding: '14px 20px', borderRadius: 14, maxWidth: 400,
          background: toast.type === 'error' ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)',
          border: `1px solid ${toast.type === 'error' ? 'rgba(239,68,68,0.4)' : 'rgba(16,185,129,0.4)'}`,
          backdropFilter: 'blur(16px)', boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', gap: 12,
          animation: 'slideIn 0.3s ease',
          color: toast.type === 'error' ? '#ef4444' : '#10b981',
          fontWeight: 600, fontSize: 14
        }}>
          <span style={{ fontSize: 20 }}>{toast.type === 'error' ? '❌' : '✅'}</span>
          {toast.msg}
        </div>
      )}

      <Navbar prices={prices} wallet={wallet} user={currentUser} />

      <main style={{ maxWidth: 1280, margin: '0 auto', padding: `88px 24px 80px` }}>
        <Outlet context={ctx} />
      </main>

      <footer style={{ borderTop: '1px solid rgba(255,255,255,0.05)', padding: '24px', textAlign: 'center' }}>
        <p style={{ fontSize: 13, color: '#334155' }}>
          AetherLoan Protocol · Built on Ethereum ·{' '}
          <span style={{ color: '#6366f1', cursor: 'pointer' }}>Audit Report</span>
        </p>
      </footer>
    </>
  );
}

// ── Page wrappers ─────────────────────────────────────────────────────────────
function PageDashboard() {
  const c = useOutletContext();
  return <DashboardPage portfolio={c.portfolio} prices={c.prices} loading={c.loading} user={c.user} wallet={c.wallet} />;
}
function PageMarkets() { const c = useOutletContext(); return <MarketsPage prices={c.prices} />; }
function PageBorrow() {
  const c = useOutletContext();
  return <BorrowPage portfolio={c.portfolio} prices={c.prices} user={c.user} onAction={c.onAction} actionLoading={c.actionLoading} />;
}
function PageLend() { const c = useOutletContext(); return <LendPage portfolio={c.portfolio} />; }
function PageHistory() {
  const c = useOutletContext();
  return <HistoryPage transactions={c.portfolio?.transactions} loading={c.loading} />;
}

// ── Router ────────────────────────────────────────────────────────────────────
const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { path: '/', element: <PageDashboard /> },
      { path: '/markets', element: <PageMarkets /> },
      { path: '/borrow', element: <PageBorrow /> },
      { path: '/lend', element: <PageLend /> },
      { path: '/history', element: <PageHistory /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
