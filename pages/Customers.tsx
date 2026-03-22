import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, Building2, DollarSign, Loader2, Plus } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface Customer {
  id: string;
  name: string;
  email: string | null;
  company: string | null;
  phone: string | null;
  total_deals: number | null;
  total_revenue: number | null;
  status: string;
  avatar: string | null;
}

const Customers = () => {
  const { user } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', company: '', phone: '' });

  const fetchCustomers = async () => {
    const { data, error } = await supabase.from('customers').select('*').order('created_at', { ascending: false });
    if (error) { toast.error('Failed to load customers'); return; }
    setCustomers(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchCustomers(); }, []);

  const handleAdd = async () => {
    if (!form.name) { toast.error('Name is required'); return; }
    const { error } = await supabase.from('customers').insert({
      user_id: user!.id,
      name: form.name,
      email: form.email || null,
      company: form.company || null,
      phone: form.phone || null,
      avatar: form.name[0].toUpperCase(),
    });
    if (error) { toast.error('Failed to add customer'); return; }
    setForm({ name: '', email: '', company: '', phone: '' });
    setIsAddOpen(false);
    toast.success('Customer added');
    fetchCustomers();
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div>
      <PageHeader title="Customers" subtitle="Manage your customer relationships"
        action={
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button className="gradient-primary border-0 text-primary-foreground hover:opacity-90"><Plus className="w-4 h-4 mr-2" /> Add Customer</Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader><DialogTitle className="font-display text-foreground">Add Customer</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-4">
                <div><Label className="text-foreground">Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 bg-background" /></div>
                <div><Label className="text-foreground">Email</Label><Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1 bg-background" /></div>
                <div><Label className="text-foreground">Company</Label><Input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="mt-1 bg-background" /></div>
                <div><Label className="text-foreground">Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1 bg-background" /></div>
                <Button onClick={handleAdd} className="w-full gradient-primary border-0 text-primary-foreground hover:opacity-90">Add Customer</Button>
              </div>
            </DialogContent>
          </Dialog>
        }
      />

      {customers.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <p className="text-muted-foreground">No customers yet. Add your first customer!</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {customers.map((customer, i) => (
            <motion.div key={customer.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass-card p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center text-primary-foreground font-bold text-lg">
                  {customer.avatar || customer.name[0]}
                </div>
                <div>
                  <h3 className="font-display font-semibold text-foreground">{customer.name}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${customer.status === 'active' ? 'bg-accent/10 text-accent' : 'bg-muted text-muted-foreground'}`}>
                    {customer.status}
                  </span>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                {customer.email && <div className="flex items-center gap-2 text-muted-foreground"><Mail className="w-4 h-4" /> {customer.email}</div>}
                {customer.phone && <div className="flex items-center gap-2 text-muted-foreground"><Phone className="w-4 h-4" /> {customer.phone}</div>}
                <div className="flex items-center gap-2 text-muted-foreground"><Building2 className="w-4 h-4" /> {customer.total_deals || 0} deals</div>
                <div className="flex items-center gap-2 text-foreground font-semibold"><DollarSign className="w-4 h-4 text-accent" /> ${(customer.total_revenue || 0).toLocaleString()} revenue</div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Customers;
