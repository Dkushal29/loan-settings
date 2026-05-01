import React from 'react';

const ASSETS = [
  { name: 'Ethereum',        symbol: 'ETH',  icon: 'Ξ',  color: '#818cf8', maxLTV: '60%', liqThresh: '80%', supplyAPY: '2.1%', borrowAPR: '3.2%', totalSupply: '$1.2B',  totalBorrow: '$480M' },
  { name: 'Wrapped Bitcoin', symbol: 'WBTC', icon: '₿',  color: '#f59e0b', maxLTV: '60%', liqThresh: '80%', supplyAPY: '1.8%', borrowAPR: '2.9%', totalSupply: '$890M',  totalBorrow: '$310M' },
  { name: 'USD Coin',        symbol: 'USDC', icon: '$',  color: '#10b981', maxLTV: '80%', liqThresh: '90%', supplyAPY: '4.5%', borrowAPR: '5.1%', totalSupply: '$2.4B',  totalBorrow: '$1.1B' },
  { name: 'Dai',             symbol: 'DAI',  icon: '◈',  color: '#f97316', maxLTV: '75%', liqThresh: '85%', supplyAPY: '4.2%', borrowAPR: '4.8%', totalSupply: '$640M',  totalBorrow: '$220M' },
  { name: 'Chainlink',       symbol: 'LINK', icon: '⬡',  color: '#06b6d4', maxLTV: '50%', liqThresh: '70%', supplyAPY: '1.4%', borrowAPR: '2.2%', totalSupply: '$180M',  totalBorrow: '$42M'  },
];

function AssetRow({ asset, prices }) {
  const price = prices?.[asset.symbol]?.price;
  const change = prices?.[asset.symbol]?.change24h;
  const up = change >= 0;
  return (
    <tr>
      <td>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: `${asset.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, color: asset.color, fontWeight: 800 }}>
            {asset.icon}
          </div>
          <div>
            <p style={{ fontWeight: 700, color: '#f8fafc', marginBottom: 2 }}>{asset.name}</p>
            <p style={{ fontSize: 12, color: '#475569' }}>{asset.symbol}</p>
          </div>
        </div>
      </td>
      <td>
        <p style={{ fontWeight: 700, color: '#f8fafc' }}>{price ? `$${price.toLocaleString()}` : '—'}</p>
        {change != null && (
          <p style={{ fontSize: 12, color: up ? '#10b981' : '#ef4444', marginTop: 2 }}>
            {up ? '▲' : '▼'} {Math.abs(change).toFixed(2)}%
          </p>
        )}
      </td>
      <td><span style={{ color: '#10b981', fontWeight: 700 }}>{asset.supplyAPY}</span></td>
      <td><span style={{ color: '#f59e0b', fontWeight: 700 }}>{asset.borrowAPR}</span></td>
      <td><span style={{ color: '#94a3b8' }}>{asset.maxLTV}</span></td>
      <td><span style={{ color: '#f59e0b' }}>{asset.liqThresh}</span></td>
      <td style={{ color: '#64748b' }}>{asset.totalSupply}</td>
      <td style={{ color: '#64748b' }}>{asset.totalBorrow}</td>
    </tr>
  );
}

function StatPill({ label, value, color }) {
  return (
    <div style={{ flex: 1, padding: '20px 24px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, textAlign: 'center' }}>
      <p style={{ fontSize: 24, fontWeight: 800, color: color || '#f8fafc', marginBottom: 6 }}>{value}</p>
      <p style={{ fontSize: 12, color: '#475569', fontWeight: 500 }}>{label}</p>
    </div>
  );
}

export default function MarketsPage({ prices }) {
  const eth = prices?.ETH;
  const btc = prices?.BTC;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div>
        <h2 style={{ fontSize: 26, fontWeight: 800, color: '#f8fafc', marginBottom: 6 }}>Markets</h2>
        <p style={{ fontSize: 14, color: '#475569' }}>Live asset prices, supply APY, and borrow rates across all supported collateral.</p>
      </div>

      {/* Protocol Stats */}
      <div style={{ display: 'flex', gap: 16 }}>
        <StatPill label="Total Value Locked" value="$4.3B" color="#818cf8" />
        <StatPill label="Total Borrowed" value="$2.1B" color="#f59e0b" />
        <StatPill label="Active Users" value="14,281" color="#10b981" />
        <StatPill label="Supported Assets" value="5" color="#06b6d4" />
      </div>

      {/* Live Prices Banner */}
      {(eth || btc) && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {eth && (
            <div style={{ padding: 24, background: 'rgba(129,108,248,0.06)', border: '1px solid rgba(129,108,248,0.2)', borderRadius: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(129,108,248,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, color: '#818cf8', fontWeight: 800 }}>Ξ</div>
                  <div>
                    <p style={{ fontWeight: 700, color: '#f8fafc', fontSize: 15 }}>Ethereum</p>
                    <p style={{ fontSize: 12, color: '#475569' }}>ETH / USD</p>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: 28, fontWeight: 800, color: '#f8fafc' }}>${eth.price.toLocaleString()}</p>
                  <p style={{ fontSize: 13, fontWeight: 600, color: eth.change24h >= 0 ? '#10b981' : '#ef4444' }}>
                    {eth.change24h >= 0 ? '▲' : '▼'} {Math.abs(eth.change24h).toFixed(2)}% 24h
                  </p>
                </div>
              </div>
            </div>
          )}
          {btc && (
            <div style={{ padding: 24, background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(245,158,11,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, color: '#f59e0b', fontWeight: 800 }}>₿</div>
                  <div>
                    <p style={{ fontWeight: 700, color: '#f8fafc', fontSize: 15 }}>Bitcoin</p>
                    <p style={{ fontSize: 12, color: '#475569' }}>BTC / USD</p>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: 28, fontWeight: 800, color: '#f8fafc' }}>${btc.price.toLocaleString()}</p>
                  <p style={{ fontSize: 13, fontWeight: 600, color: btc.change24h >= 0 ? '#10b981' : '#ef4444' }}>
                    {btc.change24h >= 0 ? '▲' : '▼'} {Math.abs(btc.change24h).toFixed(2)}% 24h
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Asset Table */}
      <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 16, overflow: 'hidden' }}>
        <div style={{ padding: '18px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <p style={{ fontSize: 15, fontWeight: 700, color: '#f8fafc' }}>All Markets</p>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="defi-table">
            <thead>
              <tr>
                <th>Asset</th>
                <th>Price</th>
                <th>Supply APY</th>
                <th>Borrow APR</th>
                <th>Max LTV</th>
                <th>Liq. Threshold</th>
                <th>Total Supply</th>
                <th>Total Borrow</th>
              </tr>
            </thead>
            <tbody>
              {ASSETS.map(a => <AssetRow key={a.symbol} asset={a} prices={prices} />)}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
