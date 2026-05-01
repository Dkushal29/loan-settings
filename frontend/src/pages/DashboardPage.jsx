import React from 'react';
import AlertBanner   from '../components/AlertBanner';
import DashboardCards from '../components/DashboardCards';

export default function DashboardPage({ portfolio, prices, loading, user, wallet }) {
  const kycStatus = user?.kyc?.status || 'PENDING';
  const kycColor = kycStatus === 'APPROVED' ? '#10b981' : (kycStatus === 'REJECTED' ? '#ef4444' : '#f59e0b');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Page Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ fontSize: 26, fontWeight: 800, color: '#f8fafc', marginBottom: 6 }}>Portfolio Overview</h2>
          <p style={{ fontSize: 14, color: '#475569' }}>Your live collateral, loan position, and risk metrics.</p>
        </div>

        {/* User Stats Chips */}
        <div style={{ display: 'flex', gap: 12 }}>
          {/* KYC Chip */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px',
            background: `rgba(${kycStatus === 'APPROVED' ? '16,185,129' : '245,158,11'}, 0.08)`, 
            border: `1px solid ${kycColor}`,
            borderRadius: 14 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: kycColor, boxShadow: `0 0 8px ${kycColor}` }} />
            <div>
              <p style={{ fontSize: 11, color: '#475569', marginBottom: 1 }}>KYC Status</p>
              <p style={{ fontSize: 13, fontWeight: 700, color: '#f8fafc' }}>{kycStatus}</p>
            </div>
          </div>

          {/* Credit Score Chip */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 16px',
            background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)',
            borderRadius: 14 }}>
            <span style={{ fontSize: 16 }}>📊</span>
            <div>
              <p style={{ fontSize: 11, color: '#475569', marginBottom: 1 }}>Credit Score</p>
              <p style={{ fontSize: 14, fontWeight: 800, color: '#818cf8' }}>
                {user?.credit?.score || 600} <span style={{ fontSize: 11, fontWeight: 600, color: '#475569' }}>({user?.credit?.tier?.replace('_', ' ') || 'MEDIUM RISK'})</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Alerts */}
      <AlertBanner portfolio={portfolio} />

      {/* Dashboard Cards + Risk/Earnings */}
      <DashboardCards loading={loading} portfolio={portfolio} prices={prices} />
    </div>
  );
}
