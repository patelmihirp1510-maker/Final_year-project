-- Enable realtime for leads and deals tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.leads;
ALTER PUBLICATION supabase_realtime ADD TABLE public.deals;

-- Create a notifications table
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'system' CHECK (type IN ('lead', 'follow-up', 'system', 'deal')),
  read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications" ON public.notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own notifications" ON public.notifications FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own notifications" ON public.notifications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own notifications" ON public.notifications FOR DELETE USING (auth.uid() = user_id);

ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- Update handle_new_user to seed demo data
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  -- Create profile
  INSERT INTO public.profiles (user_id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'role', 'executive')
  );

  -- Seed demo leads
  INSERT INTO public.leads (user_id, name, email, company, phone, status, source, score, value, notes) VALUES
    (NEW.id, 'Sarah Chen', 'sarah@techcorp.com', 'TechCorp Inc', '+1 555-0101', 'qualified', 'Website', 92, 45000, 'Very interested in enterprise plan'),
    (NEW.id, 'Marcus Johnson', 'marcus@innovate.io', 'Innovate.io', '+1 555-0102', 'contacted', 'LinkedIn', 78, 32000, 'Follow up next week'),
    (NEW.id, 'Priya Patel', 'priya@globalsoft.com', 'GlobalSoft', '+1 555-0103', 'new', 'Referral', 85, 67000, 'Referred by existing customer'),
    (NEW.id, 'James Wilson', 'james@startupx.co', 'StartupX', '+1 555-0104', 'converted', 'Cold Email', 95, 28000, 'Signed annual contract'),
    (NEW.id, 'Elena Rodriguez', 'elena@megacorp.com', 'MegaCorp', '+1 555-0105', 'qualified', 'Conference', 88, 120000, 'Enterprise deal in progress'),
    (NEW.id, 'David Kim', 'david@nexusai.com', 'NexusAI', '+1 555-0106', 'new', 'Website', 72, 18000, 'Downloaded whitepaper'),
    (NEW.id, 'Lisa Thompson', 'lisa@cloudbase.io', 'CloudBase', '+1 555-0107', 'contacted', 'Webinar', 81, 55000, 'Attended demo session'),
    (NEW.id, 'Ahmed Hassan', 'ahmed@fintech.co', 'FinTech Solutions', '+1 555-0108', 'qualified', 'Partner', 90, 95000, 'Negotiating terms');

  -- Seed demo customers
  INSERT INTO public.customers (user_id, name, email, company, phone, total_deals, total_revenue, status, avatar) VALUES
    (NEW.id, 'TechCorp Inc', 'contact@techcorp.com', 'TechCorp Inc', '+1 555-1001', 3, 135000, 'active', 'TC'),
    (NEW.id, 'StartupX', 'hello@startupx.co', 'StartupX', '+1 555-1002', 1, 28000, 'active', 'SX'),
    (NEW.id, 'DataFlow Systems', 'info@dataflow.com', 'DataFlow Systems', '+1 555-1003', 5, 250000, 'active', 'DF'),
    (NEW.id, 'CloudNine Corp', 'sales@cloudnine.io', 'CloudNine Corp', '+1 555-1004', 2, 89000, 'inactive', 'CN');

  -- Seed demo deals
  INSERT INTO public.deals (user_id, title, value, stage, lead_name, company, probability, expected_close) VALUES
    (NEW.id, 'Enterprise License', 45000, 'new', 'Sarah Chen', 'TechCorp Inc', 60, '2026-04-15'),
    (NEW.id, 'Platform Migration', 32000, 'contacted', 'Marcus Johnson', 'Innovate.io', 40, '2026-05-01'),
    (NEW.id, 'Custom Integration', 67000, 'new', 'Priya Patel', 'GlobalSoft', 70, '2026-04-30'),
    (NEW.id, 'Annual Subscription', 28000, 'closed', 'James Wilson', 'StartupX', 100, '2026-03-04'),
    (NEW.id, 'Enterprise Suite', 120000, 'negotiation', 'Elena Rodriguez', 'MegaCorp', 75, '2026-04-20'),
    (NEW.id, 'Starter Package', 18000, 'new', 'David Kim', 'NexusAI', 30, '2026-05-15'),
    (NEW.id, 'Pro License', 55000, 'contacted', 'Lisa Thompson', 'CloudBase', 55, '2026-04-25'),
    (NEW.id, 'Full Platform Deal', 95000, 'negotiation', 'Ahmed Hassan', 'FinTech Solutions', 80, '2026-03-30');

  -- Seed welcome notifications
  INSERT INTO public.notifications (user_id, title, message, type) VALUES
    (NEW.id, 'Welcome to SalesAI! 🎉', 'Your account is ready. Explore your dashboard with sample data.', 'system'),
    (NEW.id, 'New Lead', 'Priya Patel from GlobalSoft just signed up', 'lead'),
    (NEW.id, 'Follow-up Due', 'Follow up with Marcus Johnson today', 'follow-up'),
    (NEW.id, 'Deal Closed!', 'James Wilson signed the annual contract', 'deal'),
    (NEW.id, 'Hot Lead Alert', 'Elena Rodriguez has a 75% close probability', 'lead');

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;