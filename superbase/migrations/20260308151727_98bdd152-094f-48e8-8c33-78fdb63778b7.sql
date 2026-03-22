
-- 1. Create role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'manager', 'executive', 'assistant', 'team_leader');

-- 2. Create user_roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- 3. Security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- 4. Function to get user role
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.user_roles
  WHERE user_id = _user_id
  LIMIT 1
$$;

-- 5. RLS policies for user_roles
CREATE POLICY "Users can view own roles" ON public.user_roles
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all roles" ON public.user_roles
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage roles" ON public.user_roles
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- 6. Activity logs table
CREATE TABLE public.activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own logs" ON public.activity_logs
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all logs" ON public.activity_logs
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can insert own logs" ON public.activity_logs
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- 7. Data imports table
CREATE TABLE public.data_imports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  file_name TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  total_rows INTEGER DEFAULT 0,
  imported_rows INTEGER DEFAULT 0,
  failed_rows INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending',
  errors JSONB DEFAULT '[]',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.data_imports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own imports" ON public.data_imports
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 8. Update handle_new_user to also assign default role
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- Create profile
  INSERT INTO public.profiles (user_id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'role', 'executive')
  );

  -- Assign role in user_roles table
  INSERT INTO public.user_roles (user_id, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'role', 'executive')::app_role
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
$function$;

-- 9. Recreate the trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 10. Enable realtime for activity_logs
ALTER PUBLICATION supabase_realtime ADD TABLE public.activity_logs;
