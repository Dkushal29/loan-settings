import axios from 'axios';

const BASE = 'http://localhost:5000/api';
const api = axios.create({ baseURL: BASE, timeout: 8000 });

// ── Auth & Users ──
export async function registerUser(email) {
    const { data } = await api.post('/users/register', { email });
    return data;
}

export async function fetchUserProfile(userId) {
    const { data } = await api.get(`/users/${userId}`);
    return data;
}

// ── Loans ──
export async function fetchPortfolio(userId) {
    if (!userId) return { loans: [] };
    const { data } = await api.get(`/loans/portfolio/${userId}`);
    return data;
}

export async function applyForLoan(payload) {
    // payload: { userId, type, principal, termMonths, collateralToken, collateralAmount }
    const { data } = await api.post('/loans/apply', payload);
    return data;
}

export async function repayEmi(loanId, paymentAmount) {
    const { data } = await api.post(`/loans/${loanId}/repay`, { paymentAmount });
    return data;
}

export async function fetchPrices() {
    const { data } = await api.get('/prices');
    return data;
}
