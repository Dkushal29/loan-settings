/**
 * useWallet — Full MetaMask integration hook
 *
 * Handles:
 * - Auto-reconnect on page load (if previously connected)
 * - eth_requestAccounts connection
 * - Account switching (accountsChanged event)
 * - Network switching (chainChanged event)
 * - Live ETH balance polling
 * - Disconnect handling
 */
import { useState, useEffect, useCallback, useRef } from 'react';

export const NETWORKS = {
  '0x1':       { name: 'Ethereum Mainnet', color: '#10b981', testnet: false },
  '0xaa36a7':  { name: 'Sepolia Testnet',  color: '#818cf8', testnet: true  },
  '0x5':       { name: 'Goerli Testnet',   color: '#f59e0b', testnet: true  },
  '0x89':      { name: 'Polygon',          color: '#8b5cf6', testnet: false },
  '0x7a69':    { name: 'Hardhat Local',    color: '#06b6d4', testnet: true  },
  '0x539':     { name: 'Localhost 8545',   color: '#06b6d4', testnet: true  },
  '0x13881':   { name: 'Mumbai Testnet',   color: '#f97316', testnet: true  },
};

function getNetworkInfo(chainId) {
  if (!chainId) return null;
  // Normalize to lowercase hex
  const hex = '0x' + parseInt(chainId, 16).toString(16);
  return NETWORKS[hex] || NETWORKS[chainId] || { name: `Chain ${parseInt(chainId, 16)}`, color: '#64748b', testnet: false };
}

async function getEthBalance(address) {
  if (!window.ethereum || !address) return null;
  try {
    const hex = await window.ethereum.request({
      method: 'eth_getBalance',
      params: [address, 'latest'],
    });
    // Convert wei hex to ETH
    const wei = BigInt(hex);
    const eth = Number(wei) / 1e18;
    return eth;
  } catch { return null; }
}

export default function useWallet() {
  const [address, setAddress]       = useState(null);
  const [chainId, setChainId]       = useState(null);
  const [ethBalance, setEthBalance] = useState(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError]           = useState(null);
  const balanceTimer = useRef(null);

  const isInstalled = typeof window.ethereum !== 'undefined' && !!window.ethereum.isMetaMask;

  // ── Fetch balance ────────────────────────────────────────────────────────────
  const refreshBalance = useCallback(async (addr) => {
    const bal = await getEthBalance(addr);
    if (bal !== null) setEthBalance(bal);
  }, []);

  const startBalancePolling = useCallback((addr) => {
    clearInterval(balanceTimer.current);
    refreshBalance(addr);
    balanceTimer.current = setInterval(() => refreshBalance(addr), 12000); // ~1 Ethereum block
  }, [refreshBalance]);

  const stopBalancePolling = useCallback(() => {
    clearInterval(balanceTimer.current);
    setEthBalance(null);
  }, []);

  // ── Handle account set ───────────────────────────────────────────────────────
  const handleAccountsChanged = useCallback((accounts) => {
    if (!accounts || accounts.length === 0) {
      // Disconnected
      setAddress(null);
      stopBalancePolling();
    } else {
      setAddress(accounts[0]);
      startBalancePolling(accounts[0]);
    }
  }, [startBalancePolling, stopBalancePolling]);

  const handleChainChanged = useCallback((newChainId) => {
    setChainId(newChainId);
    // Reload is recommended by MetaMask on chain change
    window.location.reload();
  }, []);

  // ── Auto-connect on mount ────────────────────────────────────────────────────
  useEffect(() => {
    if (!isInstalled) return;

    // Silently check if already authorised (no popup)
    window.ethereum.request({ method: 'eth_accounts' }).then((accounts) => {
      if (accounts && accounts.length > 0) {
        setAddress(accounts[0]);
        startBalancePolling(accounts[0]);
      }
    }).catch(() => {});

    // Get current chain
    window.ethereum.request({ method: 'eth_chainId' }).then(setChainId).catch(() => {});

    // Listen for events
    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum.removeListener('chainChanged', handleChainChanged);
      clearInterval(balanceTimer.current);
    };
  }, [isInstalled, handleAccountsChanged, handleChainChanged, startBalancePolling]);

  // ── Connect (shows MetaMask popup) ───────────────────────────────────────────
  const connect = useCallback(async () => {
    if (!isInstalled) {
      window.open('https://metamask.io/download/', '_blank');
      return;
    }
    setError(null);
    setConnecting(true);
    try {
      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      const chain    = await window.ethereum.request({ method: 'eth_chainId' });
      setAddress(accounts[0]);
      setChainId(chain);
      startBalancePolling(accounts[0]);
    } catch (err) {
      if (err.code === 4001) {
        setError('Connection rejected. Please approve MetaMask access.');
      } else {
        setError(err.message || 'Failed to connect.');
      }
    } finally {
      setConnecting(false);
    }
  }, [isInstalled, startBalancePolling]);

  // ── Disconnect (clears local state; MetaMask handles the rest) ───────────────
  const disconnect = useCallback(() => {
    setAddress(null);
    stopBalancePolling();
  }, [stopBalancePolling]);

  // ── Switch to a network ──────────────────────────────────────────────────────
  const switchNetwork = useCallback(async (targetChainId) => {
    if (!isInstalled) return;
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: targetChainId }],
      });
    } catch (err) {
      console.error('Network switch failed:', err);
    }
  }, [isInstalled]);

  return {
    address,
    chainId,
    ethBalance,
    connecting,
    error,
    isInstalled,
    networkInfo: getNetworkInfo(chainId),
    connect,
    disconnect,
    switchNetwork,
    refreshBalance: () => address && refreshBalance(address),
  };
}
