import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import PageHeader from '@/components/PageHeader';
import { monthlyRevenueData, leadSourceData } from '@/data/mockData';

const conversionData = [
  { month: 'Sep', rate: 28 },
  { month: 'Oct', rate: 34 },
  { month: 'Nov', rate: 31 },
  { month: 'Dec', rate: 33 },
  { month: 'Jan', rate: 32 },
  { month: 'Feb', rate: 35 },
  { month: 'Mar', rate: 42 },
];

// Updated colors to match new palette
const updatedLeadSourceData = [
  { name: 'Website', value: 35, color: 'hsl(250, 84%, 54%)' },
  { name: 'LinkedIn', value: 25, color: 'hsl(280, 60%, 55%)' },
  { name: 'Referral', value: 20, color: 'hsl(162, 73%, 46%)' },
  { name: 'Conference', value: 12, color: 'hsl(25, 95%, 53%)' },
  { name: 'Cold Email', value: 8, color: 'hsl(340, 72%, 56%)' },
];

const tooltipStyle = {
  background: 'hsl(var(--card))',
  border: '1px solid hsl(var(--border))',
  borderRadius: '8px',
  color: 'hsl(var(--foreground))',
};

const Analytics = () => {
  return (
    <div>
      <PageHeader title="Analytics" subtitle="Deep insights into your sales performance" />

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Avg Deal Size', value: '$47,200', change: '+12%', gradient: 'gradient-primary' },
          { label: 'Win Rate', value: '42%', change: '+5%', gradient: 'gradient-accent' },
          { label: 'Sales Cycle', value: '23 days', change: '-3 days', gradient: 'gradient-warm' },
          { label: 'Pipeline Value', value: '$1.2M', change: '+18%', gradient: 'gradient-sunset' },
        ].map((kpi, i) => (
          <motion.div key={kpi.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass-card p-5 text-center relative overflow-hidden">
            <div className={`absolute inset-0 ${kpi.gradient} opacity-[0.04]`} />
            <p className="text-sm text-muted-foreground relative">{kpi.label}</p>
            <p className="text-2xl font-display font-bold text-foreground mt-1 relative">{kpi.value}</p>
            <p className="text-sm text-accent font-medium mt-1 relative">{kpi.change}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6">
          <h3 className="text-lg font-display font-semibold text-foreground mb-4">Sales Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={monthlyRevenueData}>
              <defs>
                <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(250, 84%, 54%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(250, 84%, 54%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(v) => `$${v / 1000}k`} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="revenue" stroke="hsl(250, 84%, 54%)" fill="url(#salesGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-6">
          <h3 className="text-lg font-display font-semibold text-foreground mb-4">Lead Sources</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={updatedLeadSourceData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value" label={({ name, value }) => `${name}: ${value}%`}>
                {updatedLeadSourceData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass-card p-6">
          <h3 className="text-lg font-display font-semibold text-foreground mb-4">Conversion Rate Trend</h3>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={conversionData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(v) => `${v}%`} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="rate" stroke="hsl(162, 73%, 46%)" strokeWidth={2} dot={{ fill: 'hsl(162, 73%, 46%)' }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="glass-card p-6">
          <h3 className="text-lg font-display font-semibold text-foreground mb-4">Revenue by Month</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={monthlyRevenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(v) => `$${v / 1000}k`} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="revenue" fill="hsl(280, 60%, 55%)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </div>
  );
};

export default Analytics;
