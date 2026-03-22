import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Users, UserCheck, HandshakeIcon, DollarSign, Brain, Phone, Mail, Calendar,
  UserPlus, FormInput, Bot, MessageSquare, CalendarDays, TrendingUp, Upload,
  BellRing, MessageCircle, Trophy, Eraser, Heart, ShieldCheck, HelpCircle,
  BarChart3, Sparkles, Target
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import StatCard from '@/components/StatCard';
import PageHeader from '@/components/PageHeader';
import { mockActivities, monthlyRevenueData } from '@/data/mockData';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

const quickActions = [
  { label: 'Add Lead', desc: 'Manually add a new lead', icon: UserPlus, path: '/leads', gradient: 'from-violet-500 to-purple-600' },
  { label: 'Lead Form', desc: 'Create embeddable lead capture form', icon: FormInput, path: '/lead-capture', gradient: 'from-purple-500 to-fuchsia-500' },
  { label: 'Email Campaign', desc: 'Send personalized email campaigns', icon: Mail, path: '/email-campaign', gradient: 'from-fuchsia-500 to-pink-500' },
  { label: 'Deploy Agent', desc: 'Activate AI agent for tasks', icon: Bot, path: '/ai-agent', gradient: 'from-blue-500 to-cyan-500' },
  { label: 'Sales Inquiry Bot', desc: 'AI Personal Sales Assistant', icon: Sparkles, path: '/ai-hub', gradient: 'from-pink-500 to-rose-500' },
  { label: 'Schedule Meeting', desc: 'Book appointment with lead', icon: CalendarDays, path: '/schedule-meeting', gradient: 'from-purple-600 to-violet-500' },
  { label: 'Social Ads', desc: 'Manage Facebook/Google ads', icon: Target, path: '/analytics', gradient: 'from-emerald-500 to-teal-500' },
  { label: 'Generate Report', desc: 'AI-powered analytics report', icon: BarChart3, path: '/analytics', gradient: 'from-orange-500 to-red-500' },
  { label: 'Import Data', desc: 'Bulk import leads/contacts', icon: Upload, path: '/data-import', gradient: 'from-cyan-500 to-blue-500' },
  { label: 'Smart Reminders', desc: 'Behavior based calendar alerts', icon: BellRing, path: '/smart-reminders', gradient: 'from-amber-500 to-orange-500' },
  { label: 'WhatsApp Integration', desc: 'Smart WhatsApp & Social sync', icon: MessageCircle, path: '/whatsapp', gradient: 'from-teal-500 to-emerald-500' },
  { label: 'Sales Gamification', desc: 'Leaderboards & Team rewards', icon: Trophy, path: '/gamification', gradient: 'from-orange-500 to-amber-500' },
  { label: 'Data Cleaning', desc: 'AI duplicate & junk removal', icon: Eraser, path: '/data-cleaning', gradient: 'from-violet-600 to-indigo-500' },
  { label: 'Feedback Tracker', desc: 'Customer ratings & sentiment', icon: Heart, path: '/feedback', gradient: 'from-rose-500 to-pink-500' },
  { label: 'File Security', desc: 'Scan files for threats', icon: ShieldCheck, path: '/file-security', gradient: 'from-indigo-500 to-blue-600' },
  { label: 'Built-in Calling', desc: 'Call leads from CRM', icon: Phone, path: '/calling', gradient: 'from-green-500 to-emerald-500' },
];

const DashboardHome = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const activityIcons: Record<string, any> = { call: Phone, email: Mail, meeting: Calendar, note: Brain };
  const [stats, setStats] = useState({ leads: 0, customers: 0, closedDeals: 0, revenue: 0, conversionRate: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const [leadsRes, customersRes, dealsRes] = await Promise.all([
        supabase.from('leads').select('id', { count: 'exact', head: true }),
        supabase.from('customers').select('id', { count: 'exact', head: true }),
        supabase.from('deals').select('*'),
      ]);

      const deals = dealsRes.data || [];
      const closedDeals = deals.filter((d) => d.stage === 'closed');
      const totalRevenue = closedDeals.reduce((sum, d) => sum + (Number(d.value) || 0), 0);
      const totalLeads = leadsRes.count || 0;
      const convRate = totalLeads > 0 ? ((closedDeals.length / totalLeads) * 100) : 0;

      setStats({
        leads: totalLeads,
        customers: customersRes.count || 0,
        closedDeals: closedDeals.length,
        revenue: totalRevenue,
        conversionRate: convRate,
      });
      setLoading(false);
    };

    fetchStats();

    const channel = supabase
      .channel('dashboard-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'leads' }, () => fetchStats())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'deals' }, () => fetchStats())
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const formatRevenue = (val: number) => {
    if (val >= 1000000) return `$${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `$${(val / 1000).toFixed(0)}K`;
    return `$${val}`;
  };

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${user?.name || 'User'}`}
        subtitle="Here's what's happening with your sales today."
        action={
          <span className="inline-flex items-center gap-2 text-sm text-accent bg-accent/10 px-3 py-1.5 rounded-full font-medium">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            All systems operational
          </span>
        }
      />

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="Active Leads" value={loading ? '...' : String(stats.leads)} change="+12.5% vs last month" changeType="positive" icon={Users} gradient="primary" delay={0} />
        <StatCard title="Total Revenue" value={loading ? '...' : formatRevenue(stats.revenue)} change="+8.2% vs last month" changeType="positive" icon={DollarSign} gradient="accent" delay={1} />
        <StatCard title="Conversion Rate" value={loading ? '...' : `${stats.conversionRate.toFixed(1)}%`} change="+3.1% vs last month" changeType="positive" icon={TrendingUp} gradient="warm" delay={2} />
        <StatCard title="Closed Deals" value={loading ? '...' : String(stats.closedDeals)} change="+5.4% vs last month" changeType="positive" icon={HandshakeIcon} gradient="sunset" delay={3} />
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h3 className="text-lg font-display font-semibold text-foreground mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((action, i) => (
            <motion.button
              key={action.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              onClick={() => navigate(action.path)}
              className={`relative overflow-hidden rounded-xl p-5 text-left bg-gradient-to-br ${action.gradient} hover:shadow-lg hover:scale-[1.02] transition-all duration-300 group`}
            >
              <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center mb-3">
                <action.icon className="w-5 h-5 text-white" />
              </div>
              <h4 className="font-display font-semibold text-white text-sm">{action.label}</h4>
              <p className="text-white/70 text-xs mt-0.5">{action.desc}</p>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-6">
          <h3 className="text-lg font-display font-semibold text-foreground mb-4">Revenue Trend</h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={monthlyRevenueData}>
              <defs>
                <linearGradient id="revGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(250, 84%, 54%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(250, 84%, 54%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(v) => `$${v / 1000}k`} />
              <Tooltip
                contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }}
                formatter={(value: number) => [`$${value.toLocaleString()}`, 'Revenue']}
              />
              <Area type="monotone" dataKey="revenue" stroke="hsl(250, 84%, 54%)" fill="url(#revGradient)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass-card p-6">
          <h3 className="text-lg font-display font-semibold text-foreground mb-4">Lead Conversions</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={monthlyRevenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }} />
              <Bar dataKey="leads" fill="hsl(280, 60%, 55%)" radius={[4, 4, 0, 0]} name="Leads" />
              <Bar dataKey="conversions" fill="hsl(162, 73%, 46%)" radius={[4, 4, 0, 0]} name="Conversions" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* AI Insights & Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="glass-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <Brain className="w-5 h-5 text-primary" />
            <h3 className="text-lg font-display font-semibold text-foreground">AI Insights</h3>
          </div>
          <div className="space-y-4">
            {[
              { title: 'Hot Lead Alert 🔥', desc: 'Elena Rodriguez from MegaCorp has a 75% close probability. Schedule a follow-up call today.', type: 'urgent' },
              { title: 'Pipeline Optimization', desc: 'Your average deal cycle is 23 days. Focus on leads in the "Contacted" stage to improve conversion.', type: 'tip' },
              { title: 'Revenue Forecast', desc: 'Projected Q1 revenue: $1.2M based on current pipeline. On track to exceed target by 15%.', type: 'positive' },
            ].map((insight, i) => (
              <div key={i} className={`p-4 rounded-lg border ${insight.type === 'urgent' ? 'border-destructive/30 bg-destructive/5' : insight.type === 'positive' ? 'border-accent/30 bg-accent/5' : 'border-primary/30 bg-primary/5'}`}>
                <p className="font-medium text-foreground text-sm">{insight.title}</p>
                <p className="text-muted-foreground text-sm mt-1">{insight.desc}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="glass-card p-6">
          <h3 className="text-lg font-display font-semibold text-foreground mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {mockActivities.map((activity) => {
              const Icon = activityIcons[activity.type] || Brain;
              return (
                <div key={activity.id} className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{activity.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{activity.description}</p>
                    <p className="text-xs text-muted-foreground mt-1">{activity.leadName}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default DashboardHome;
