import React from 'react';

const motion = {
  div: ({ children, className, ...props }) => <div className={className} {...props}>{children}</div>,
};

const TrendingUp = () => <span>📈</span>;
const Percent = () => <span>%</span>;
const Shield = () => <span>🛡️</span>;
const Zap = () => <span>⚡</span>;

const StatCard = ({ title, value, subValue, icon: Icon, color }) => (
  <motion.div 
    whileHover={{ y: -5 }}
    className="glass-card p-6 flex flex-col gap-4 flex-1 min-w-[280px]"
  >
    <div className="flex justify-between items-start">
      <div className={`p-3 rounded-2xl bg-${color}-500/20 text-${color}-400`}>
        <Icon className="w-6 h-6" />
      </div>
      <div className="flex flex-col items-end">
        <span className="text-gray-400 text-sm font-medium">{title}</span>
        <h3 className="text-3xl font-bold mt-1">{value}</h3>
      </div>
    </div>
    <div className="pt-4 border-t border-white/5">
      <span className="text-gray-500 text-sm">{subValue}</span>
    </div>
  </motion.div>
);

const Dashboard = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-7xl">
      <StatCard 
        title="Total Collateral" 
        value="$124,500" 
        subValue="≈ 52.4 ETH" 
        icon={Shield} 
        color="indigo" 
      />
      <StatCard 
        title="Borrow Limit" 
        value="$74,700" 
        subValue="60.00% LTV" 
        icon={Zap} 
        color="purple" 
      />
      <StatCard 
        title="Health Factor" 
        value="1.85" 
        subValue="Safe threshold > 1.0" 
        icon={TrendingUp} 
        color="emerald" 
      />
      <StatCard 
        title="Net APY" 
        value="4.2%" 
        subValue="+2.1% Rewards" 
        icon={Percent} 
        color="amber" 
      />
    </div>
  );
};

export default Dashboard;
