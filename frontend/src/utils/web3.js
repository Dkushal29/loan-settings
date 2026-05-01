import { ethers } from 'ethers';

// These will be replaced by the output of scripts/deploy.js
export const CONTRACT_ADDRESSES = {
    LOAN_MANAGER: '0x0000000000000000000000000000000000000000',
    LIQUIDITY_POOL: '0x0000000000000000000000000000000000000000',
    VAULT: '0x0000000000000000000000000000000000000000',
    WBTC: '0x0000000000000000000000000000000000000000',
    USDC: '0x0000000000000000000000000000000000000000',
};

export const getProvider = () => {
    if (window.ethereum) {
        return new ethers.BrowserProvider(window.ethereum);
    }
    return null;
};

export const getSigner = async () => {
    const provider = getProvider();
    if (provider) {
        return await provider.getSigner();
    }
    return null;
};
