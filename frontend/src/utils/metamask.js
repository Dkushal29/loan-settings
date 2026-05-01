/**
 * MetaMask utilities
 * - connectWallet: request accounts
 * - signTransaction: personal_sign a structured message and return signature
 * - buildMessage: deterministic human-readable message for signing
 */

export function isMetaMaskInstalled() {
  return typeof window.ethereum !== 'undefined' && window.ethereum.isMetaMask;
}

export async function connectWallet() {
  if (!isMetaMaskInstalled()) throw new Error('MetaMask is not installed');
  const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
  return accounts[0];
}

export function buildSignMessage({ action, amount, token, address, nonce, timestamp }) {
  return [
    '╔═══════════════════════════════════╗',
    '║   AetherLoan — Transaction Auth   ║',
    '╚═══════════════════════════════════╝',
    '',
    `Action    : ${action.toUpperCase()}`,
    `Amount    : ${amount} ${token}`,
    `Wallet    : ${address}`,
    `Protocol  : AetherLoan DeFi`,
    `Network   : Ethereum (Simulation)`,
    `Timestamp : ${new Date(timestamp).toUTCString()}`,
    `Nonce     : ${nonce}`,
    '',
    'By signing this message you authorize the',
    'above action on the AetherLoan protocol.',
    'This signature does NOT transfer funds.',
  ].join('\n');
}

export async function signTransaction({ action, amount, token, address }) {
  if (!isMetaMaskInstalled()) throw new Error('MetaMask is not installed. Please install it to verify transactions.');

  const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
  const signerAddress = accounts[0];

  const nonce = Math.random().toString(36).slice(2, 12).toUpperCase();
  const timestamp = Date.now();
  const message = buildSignMessage({ action, amount, token, address: signerAddress, nonce, timestamp });

  // personal_sign encodes the message with the Ethereum prefix automatically
  const msgHex = '0x' + Array.from(new TextEncoder().encode(message)).map(b => b.toString(16).padStart(2, '0')).join('');
  const signature = await window.ethereum.request({
    method: 'personal_sign',
    params: [msgHex, signerAddress],
  });

  return { signature, signerAddress, message, nonce, timestamp };
}

export function truncateSig(sig) {
  if (!sig) return '—';
  return `${sig.slice(0, 12)}…${sig.slice(-8)}`;
}
