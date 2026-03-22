// Mock data for the CRM dashboard
export interface Lead {
  id: string;
  name: string;
  email: string;
  company: string;
  phone: string;
  status: 'new' | 'contacted' | 'qualified' | 'converted';
  source: string;
  score: number;
  value: number;
  createdAt: string;
  lastContact: string;
  notes: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  company: string;
  phone: string;
  totalDeals: number;
  totalRevenue: number;
  lastInteraction: string;
  status: 'active' | 'inactive';
  avatar: string;
}

export interface Deal {
  id: string;
  title: string;
  value: number;
  stage: 'new' | 'contacted' | 'negotiation' | 'closed';
  leadId: string;
  leadName: string;
  company: string;
  probability: number;
  expectedClose: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'lead' | 'follow-up' | 'system' | 'deal';
  read: boolean;
  createdAt: string;
}

export interface Activity {
  id: string;
  type: 'call' | 'email' | 'meeting' | 'note';
  title: string;
  description: string;
  createdAt: string;
  leadName: string;
}

export const mockLeads: Lead[] = [
  { id: '1', name: 'Sarah Chen', email: 'sarah@techcorp.com', company: 'TechCorp Inc', phone: '+1 555-0101', status: 'qualified', source: 'Website', score: 92, value: 45000, createdAt: '2026-03-01', lastContact: '2026-03-07', notes: 'Very interested in enterprise plan' },
  { id: '2', name: 'Marcus Johnson', email: 'marcus@innovate.io', company: 'Innovate.io', phone: '+1 555-0102', status: 'contacted', source: 'LinkedIn', score: 78, value: 32000, createdAt: '2026-02-28', lastContact: '2026-03-06', notes: 'Follow up next week' },
  { id: '3', name: 'Priya Patel', email: 'priya@globalsoft.com', company: 'GlobalSoft', phone: '+1 555-0103', status: 'new', source: 'Referral', score: 85, value: 67000, createdAt: '2026-03-05', lastContact: '2026-03-05', notes: 'Referred by existing customer' },
  { id: '4', name: 'James Wilson', email: 'james@startupx.co', company: 'StartupX', phone: '+1 555-0104', status: 'converted', source: 'Cold Email', score: 95, value: 28000, createdAt: '2026-02-15', lastContact: '2026-03-04', notes: 'Signed annual contract' },
  { id: '5', name: 'Elena Rodriguez', email: 'elena@megacorp.com', company: 'MegaCorp', phone: '+1 555-0105', status: 'qualified', source: 'Conference', score: 88, value: 120000, createdAt: '2026-02-20', lastContact: '2026-03-03', notes: 'Enterprise deal in progress' },
  { id: '6', name: 'David Kim', email: 'david@nexusai.com', company: 'NexusAI', phone: '+1 555-0106', status: 'new', source: 'Website', score: 72, value: 18000, createdAt: '2026-03-06', lastContact: '2026-03-06', notes: 'Downloaded whitepaper' },
  { id: '7', name: 'Lisa Thompson', email: 'lisa@cloudbase.io', company: 'CloudBase', phone: '+1 555-0107', status: 'contacted', source: 'Webinar', score: 81, value: 55000, createdAt: '2026-02-25', lastContact: '2026-03-05', notes: 'Attended demo session' },
  { id: '8', name: 'Ahmed Hassan', email: 'ahmed@fintech.co', company: 'FinTech Solutions', phone: '+1 555-0108', status: 'negotiation' as any, source: 'Partner', score: 90, value: 95000, createdAt: '2026-02-10', lastContact: '2026-03-07', notes: 'Negotiating terms' },
];

export const mockCustomers: Customer[] = [
  { id: '1', name: 'TechCorp Inc', email: 'contact@techcorp.com', company: 'TechCorp Inc', phone: '+1 555-1001', totalDeals: 3, totalRevenue: 135000, lastInteraction: '2026-03-07', status: 'active', avatar: 'TC' },
  { id: '2', name: 'StartupX', email: 'hello@startupx.co', company: 'StartupX', phone: '+1 555-1002', totalDeals: 1, totalRevenue: 28000, lastInteraction: '2026-03-04', status: 'active', avatar: 'SX' },
  { id: '3', name: 'DataFlow Systems', email: 'info@dataflow.com', company: 'DataFlow Systems', phone: '+1 555-1003', totalDeals: 5, totalRevenue: 250000, lastInteraction: '2026-03-01', status: 'active', avatar: 'DF' },
  { id: '4', name: 'CloudNine Corp', email: 'sales@cloudnine.io', company: 'CloudNine Corp', phone: '+1 555-1004', totalDeals: 2, totalRevenue: 89000, lastInteraction: '2026-02-28', status: 'inactive', avatar: 'CN' },
];

export const mockDeals: Deal[] = [
  { id: '1', title: 'Enterprise License', value: 45000, stage: 'new', leadId: '1', leadName: 'Sarah Chen', company: 'TechCorp Inc', probability: 60, expectedClose: '2026-04-15' },
  { id: '2', title: 'Platform Migration', value: 32000, stage: 'contacted', leadId: '2', leadName: 'Marcus Johnson', company: 'Innovate.io', probability: 40, expectedClose: '2026-05-01' },
  { id: '3', title: 'Custom Integration', value: 67000, stage: 'new', leadId: '3', leadName: 'Priya Patel', company: 'GlobalSoft', probability: 70, expectedClose: '2026-04-30' },
  { id: '4', title: 'Annual Subscription', value: 28000, stage: 'closed', leadId: '4', leadName: 'James Wilson', company: 'StartupX', probability: 100, expectedClose: '2026-03-04' },
  { id: '5', title: 'Enterprise Suite', value: 120000, stage: 'negotiation', leadId: '5', leadName: 'Elena Rodriguez', company: 'MegaCorp', probability: 75, expectedClose: '2026-04-20' },
  { id: '6', title: 'Starter Package', value: 18000, stage: 'new', leadId: '6', leadName: 'David Kim', company: 'NexusAI', probability: 30, expectedClose: '2026-05-15' },
  { id: '7', title: 'Pro License', value: 55000, stage: 'contacted', leadId: '7', leadName: 'Lisa Thompson', company: 'CloudBase', probability: 55, expectedClose: '2026-04-25' },
  { id: '8', title: 'Full Platform Deal', value: 95000, stage: 'negotiation', leadId: '8', leadName: 'Ahmed Hassan', company: 'FinTech Solutions', probability: 80, expectedClose: '2026-03-30' },
];

export const mockNotifications: Notification[] = [
  { id: '1', title: 'New Lead', message: 'Priya Patel from GlobalSoft just signed up', type: 'lead', read: false, createdAt: '2026-03-08T09:00:00' },
  { id: '2', title: 'Follow-up Due', message: 'Follow up with Marcus Johnson today', type: 'follow-up', read: false, createdAt: '2026-03-08T08:30:00' },
  { id: '3', title: 'Deal Closed!', message: 'James Wilson signed the annual contract', type: 'deal', read: true, createdAt: '2026-03-07T16:00:00' },
  { id: '4', title: 'System Update', message: 'New AI features are now available', type: 'system', read: true, createdAt: '2026-03-07T10:00:00' },
  { id: '5', title: 'New Lead', message: 'David Kim downloaded your whitepaper', type: 'lead', read: false, createdAt: '2026-03-06T14:00:00' },
];

export const mockActivities: Activity[] = [
  { id: '1', type: 'call', title: 'Discovery Call', description: 'Discussed enterprise needs with Sarah Chen', createdAt: '2026-03-07T14:00:00', leadName: 'Sarah Chen' },
  { id: '2', type: 'email', title: 'Proposal Sent', description: 'Sent pricing proposal to Elena Rodriguez', createdAt: '2026-03-07T11:00:00', leadName: 'Elena Rodriguez' },
  { id: '3', type: 'meeting', title: 'Demo Session', description: 'Product demo with Lisa Thompson', createdAt: '2026-03-06T15:00:00', leadName: 'Lisa Thompson' },
  { id: '4', type: 'note', title: 'Negotiation Update', description: 'Ahmed ready to finalize terms this week', createdAt: '2026-03-06T10:00:00', leadName: 'Ahmed Hassan' },
  { id: '5', type: 'call', title: 'Follow-up Call', description: 'Checked in with Marcus on timeline', createdAt: '2026-03-05T16:00:00', leadName: 'Marcus Johnson' },
];

export const monthlyRevenueData = [
  { month: 'Sep', revenue: 42000, leads: 28, conversions: 8 },
  { month: 'Oct', revenue: 58000, leads: 35, conversions: 12 },
  { month: 'Nov', revenue: 51000, leads: 32, conversions: 10 },
  { month: 'Dec', revenue: 73000, leads: 45, conversions: 15 },
  { month: 'Jan', revenue: 65000, leads: 40, conversions: 13 },
  { month: 'Feb', revenue: 89000, leads: 52, conversions: 18 },
  { month: 'Mar', revenue: 95000, leads: 48, conversions: 20 },
];

export const leadSourceData = [
  { name: 'Website', value: 35, color: 'hsl(243, 75%, 59%)' },
  { name: 'LinkedIn', value: 25, color: 'hsl(244, 63%, 67%)' },
  { name: 'Referral', value: 20, color: 'hsl(142, 71%, 45%)' },
  { name: 'Conference', value: 12, color: 'hsl(38, 92%, 50%)' },
  { name: 'Cold Email', value: 8, color: 'hsl(0, 84%, 60%)' },
];

export const aiTools = [
  // Sales (12)
  { id: '1', name: 'Generate Sales Pitch', description: 'Create a compelling sales pitch for any product', icon: 'Megaphone', category: 'Sales' },
  { id: '2', name: 'Proposal Generator', description: 'Create professional proposals automatically', icon: 'FileEdit', category: 'Sales' },
  { id: '3', name: 'Objection Handler', description: 'Prepare responses to common sales objections', icon: 'Shield', category: 'Sales' },
  { id: '4', name: 'ROI Calculator', description: 'Generate ROI analysis for client presentations', icon: 'Calculator', category: 'Sales' },
  { id: '5', name: 'Pricing Strategy', description: 'Analyze and suggest optimal pricing models', icon: 'DollarSign', category: 'Sales' },
  { id: '6', name: 'Sales Script', description: 'Create phone and video sales scripts', icon: 'Phone', category: 'Sales' },
  { id: '7', name: 'Deal Closer', description: 'Generate closing strategies for open deals', icon: 'Target', category: 'Sales' },
  { id: '8', name: 'Upsell Recommender', description: 'Suggest upsell opportunities for existing clients', icon: 'TrendingUp', category: 'Sales' },
  { id: '9', name: 'Discount Analyzer', description: 'Evaluate discount requests and counter-offers', icon: 'Percent', category: 'Sales' },
  { id: '10', name: 'Sales Forecast', description: 'AI-powered sales forecasting and predictions', icon: 'LineChart', category: 'Sales' },
  { id: '11', name: 'Territory Planner', description: 'Optimize sales territory assignments', icon: 'Map', category: 'Sales' },
  { id: '12', name: 'Presentation Builder', description: 'Generate sales presentation outlines', icon: 'Presentation', category: 'Sales' },

  // Email (8)
  { id: '13', name: 'Write Cold Email', description: 'Draft personalized cold outreach emails', icon: 'Mail', category: 'Email' },
  { id: '14', name: 'Follow-up Email', description: 'Generate follow-up email sequences', icon: 'Reply', category: 'Email' },
  { id: '15', name: 'Newsletter Draft', description: 'Create email newsletter content', icon: 'Newspaper', category: 'Email' },
  { id: '16', name: 'Email Subject Lines', description: 'Generate high-converting subject lines', icon: 'Zap', category: 'Email' },
  { id: '17', name: 'Re-engagement Email', description: 'Win back inactive leads with targeted emails', icon: 'RefreshCw', category: 'Email' },
  { id: '18', name: 'Thank You Email', description: 'Create post-meeting thank you emails', icon: 'Heart', category: 'Email' },
  { id: '19', name: 'Drip Campaign', description: 'Design automated email drip sequences', icon: 'Droplets', category: 'Email' },
  { id: '20', name: 'Email A/B Tester', description: 'Generate A/B test variants for emails', icon: 'Split', category: 'Email' },

  // Marketing (7)
  { id: '21', name: 'Marketing Campaign', description: 'Generate campaign copy and strategy', icon: 'Target', category: 'Marketing' },
  { id: '22', name: 'Social Post', description: 'Create LinkedIn and Twitter posts', icon: 'Share2', category: 'Marketing' },
  { id: '23', name: 'Product Description', description: 'Write compelling product copy', icon: 'Package', category: 'Marketing' },
  { id: '24', name: 'Case Study', description: 'Draft customer success case studies', icon: 'BookOpen', category: 'Marketing' },
  { id: '25', name: 'Ad Copy Generator', description: 'Create Google & Facebook ad copy', icon: 'Megaphone', category: 'Marketing' },
  { id: '26', name: 'Landing Page Copy', description: 'Write high-converting landing page text', icon: 'FileText', category: 'Marketing' },
  { id: '27', name: 'Brand Voice Guide', description: 'Define and maintain brand messaging', icon: 'Mic', category: 'Marketing' },

  // Leads (5)
  { id: '28', name: 'Lead Qualification', description: 'Analyze and score lead quality with AI', icon: 'UserCheck', category: 'Leads' },
  { id: '29', name: 'Lead Enrichment', description: 'Enrich lead data from public sources', icon: 'Database', category: 'Leads' },
  { id: '30', name: 'Lead Scoring Model', description: 'Build custom lead scoring criteria', icon: 'BarChart', category: 'Leads' },
  { id: '31', name: 'Lead Form Builder', description: 'Generate optimized lead capture forms', icon: 'FormInput', category: 'Leads' },
  { id: '32', name: 'Lead Segmentation', description: 'Auto-segment leads by behavior and fit', icon: 'Filter', category: 'Leads' },

  // Communication (4)
  { id: '33', name: 'WhatsApp Message', description: 'Craft WhatsApp business messages', icon: 'MessageCircle', category: 'Communication' },
  { id: '34', name: 'Thank You Note', description: 'Write personalized thank you notes', icon: 'Heart', category: 'Communication' },
  { id: '35', name: 'SMS Campaign', description: 'Create bulk SMS marketing messages', icon: 'Smartphone', category: 'Communication' },
  { id: '36', name: 'Video Script', description: 'Write scripts for sales video messages', icon: 'Video', category: 'Communication' },

  // Productivity (5)
  { id: '37', name: 'Meeting Summary', description: 'Summarize meeting notes with AI', icon: 'FileText', category: 'Productivity' },
  { id: '38', name: 'Contract Summary', description: 'Summarize contract key points', icon: 'FileCheck', category: 'Productivity' },
  { id: '39', name: 'Task Prioritizer', description: 'AI-powered task priority recommendations', icon: 'ListOrdered', category: 'Productivity' },
  { id: '40', name: 'Calendar Optimizer', description: 'Optimize your meeting schedule', icon: 'Calendar', category: 'Productivity' },
  { id: '41', name: 'Document Summarizer', description: 'Summarize long documents instantly', icon: 'FileSearch', category: 'Productivity' },

  // Research (4)
  { id: '42', name: 'Competitor Analysis', description: 'Analyze competitor strengths and weaknesses', icon: 'Search', category: 'Research' },
  { id: '43', name: 'Customer Survey', description: 'Generate smart survey questions', icon: 'ClipboardList', category: 'Research' },
  { id: '44', name: 'Market Research', description: 'Gather market insights and trends', icon: 'Globe', category: 'Research' },
  { id: '45', name: 'Industry Report', description: 'Generate industry analysis reports', icon: 'BookOpen', category: 'Research' },

  // Data Management (4)
  { id: '46', name: 'Data Cleaner', description: 'Clean and deduplicate CRM data', icon: 'Eraser', category: 'Data Management' },
  { id: '47', name: 'Contact Verifier', description: 'Verify email and phone validity', icon: 'CheckCircle', category: 'Data Management' },
  { id: '48', name: 'CSV Formatter', description: 'Format and standardize data imports', icon: 'Table', category: 'Data Management' },
  { id: '49', name: 'Duplicate Finder', description: 'Find and merge duplicate records', icon: 'Copy', category: 'Data Management' },

  // Gamification (3)
  { id: '50', name: 'Leaderboard Generator', description: 'Create sales team leaderboards', icon: 'Trophy', category: 'Gamification' },
  { id: '51', name: 'Team Challenge', description: 'Design sales competition challenges', icon: 'Award', category: 'Gamification' },
  { id: '52', name: 'Motivation Quote', description: 'Daily motivational content for the team', icon: 'Sparkles', category: 'Gamification' },

  // Reporting (3)
  { id: '53', name: 'Weekly Report', description: 'Auto-generate weekly sales reports', icon: 'FileBarChart', category: 'Reporting' },
  { id: '54', name: 'Pipeline Report', description: 'Detailed pipeline health analysis', icon: 'Activity', category: 'Reporting' },
  { id: '55', name: 'Revenue Forecast', description: 'AI revenue projection reports', icon: 'TrendingUp', category: 'Reporting' },
];
