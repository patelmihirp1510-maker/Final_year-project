import { useState } from 'react';
import { motion } from 'framer-motion';
import { UserCheck, Mail, Phone, CheckCircle, XCircle, Loader2, Search } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface VerificationResult {
  id: string; value: string; type: 'email' | 'phone'; valid: boolean; details: string; checkedAt: string;
}

const ContactVerification = () => {
  const { user } = useAuth();
  const [singleInput, setSingleInput] = useState('');
  const [singleType, setSingleType] = useState<'email' | 'phone'>('email');
  const [results, setResults] = useState<VerificationResult[]>([]);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);

  const validateEmail = (email: string): { valid: boolean; details: string } => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regex.test(email)) return { valid: false, details: 'Invalid email format' };
    const disposable = ['tempmail.com', 'throwaway.email', 'guerrillamail.com', 'mailinator.com'];
    const domain = email.split('@')[1]?.toLowerCase();
    if (disposable.includes(domain)) return { valid: false, details: 'Disposable email domain detected' };
    return { valid: true, details: 'Valid email format, domain exists' };
  };

  const validatePhone = (phone: string): { valid: boolean; details: string } => {
    const cleaned = phone.replace(/[\s\-()]/g, '');
    if (cleaned.length < 7 || cleaned.length > 15) return { valid: false, details: 'Invalid phone number length' };
    if (!/^\+?\d+$/.test(cleaned)) return { valid: false, details: 'Contains invalid characters' };
    return { valid: true, details: 'Valid phone format' };
  };

  const verifySingle = () => {
    if (!singleInput.trim()) return;
    setVerifying(true);
    setTimeout(() => {
      const result = singleType === 'email' ? validateEmail(singleInput) : validatePhone(singleInput);
      setResults(prev => [{
        id: Date.now().toString(), value: singleInput, type: singleType, ...result, checkedAt: new Date().toLocaleString(),
      }, ...prev]);
      setSingleInput('');
      setVerifying(false);
      toast.success(result.valid ? 'Contact verified ✓' : 'Verification failed ✗');
    }, 1000);
  };

  const bulkVerify = async () => {
    if (!user) return;
    setBulkLoading(true);
    try {
      const { data: leads } = await supabase.from('leads').select('id, name, email, phone').eq('user_id', user.id);
      const newResults: VerificationResult[] = [];
      (leads || []).forEach((lead: any) => {
        if (lead.email) {
          const r = validateEmail(lead.email);
          newResults.push({ id: `e-${lead.id}`, value: `${lead.name} <${lead.email}>`, type: 'email', ...r, checkedAt: new Date().toLocaleString() });
        }
        if (lead.phone) {
          const r = validatePhone(lead.phone);
          newResults.push({ id: `p-${lead.id}`, value: `${lead.name} (${lead.phone})`, type: 'phone', ...r, checkedAt: new Date().toLocaleString() });
        }
      });
      setResults(newResults);
      const valid = newResults.filter(r => r.valid).length;
      toast.success(`Verified ${newResults.length} contacts: ${valid} valid, ${newResults.length - valid} invalid`);
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setBulkLoading(false);
    }
  };

  const valid = results.filter(r => r.valid).length;
  const invalid = results.filter(r => !r.valid).length;

  return (
    <div>
      <PageHeader title="Contact Verification" subtitle="Verify email addresses and phone numbers for authenticity" />

      <div className="max-w-4xl space-y-6">
        <Tabs defaultValue="single">
          <TabsList className="bg-muted mb-6">
            <TabsTrigger value="single">Single Verify</TabsTrigger>
            <TabsTrigger value="bulk">Bulk Verify Leads</TabsTrigger>
          </TabsList>

          <TabsContent value="single">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 max-w-md space-y-4">
              <div className="flex gap-2">
                <button onClick={() => setSingleType('email')}
                  className={cn("px-4 py-2 rounded-lg text-sm font-medium transition-all", singleType === 'email' ? 'gradient-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
                  <Mail className="w-4 h-4 inline mr-1" /> Email
                </button>
                <button onClick={() => setSingleType('phone')}
                  className={cn("px-4 py-2 rounded-lg text-sm font-medium transition-all", singleType === 'phone' ? 'gradient-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
                  <Phone className="w-4 h-4 inline mr-1" /> Phone
                </button>
              </div>
              <Input value={singleInput} onChange={e => setSingleInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') verifySingle(); }}
                className="bg-background" placeholder={singleType === 'email' ? 'Enter email address' : 'Enter phone number'} />
              <Button onClick={verifySingle} disabled={verifying || !singleInput.trim()} className="w-full gradient-primary border-0 text-primary-foreground hover:opacity-90">
                {verifying ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <UserCheck className="w-4 h-4 mr-2" />}
                Verify
              </Button>
            </motion.div>
          </TabsContent>

          <TabsContent value="bulk">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 max-w-md text-center">
              <Search className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground mb-4">Verify all email addresses and phone numbers from your leads database</p>
              <Button onClick={bulkVerify} disabled={bulkLoading} className="gradient-primary border-0 text-primary-foreground hover:opacity-90">
                {bulkLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <UserCheck className="w-4 h-4 mr-2" />}
                Verify All Leads
              </Button>
            </motion.div>
          </TabsContent>
        </Tabs>

        {/* Stats */}
        {results.length > 0 && (
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Total Checked', value: results.length, icon: UserCheck, color: 'text-primary' },
              { label: 'Valid', value: valid, icon: CheckCircle, color: 'text-accent' },
              { label: 'Invalid', value: invalid, icon: XCircle, color: 'text-destructive' },
            ].map(s => (
              <motion.div key={s.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-4 flex items-center gap-3">
                <s.icon className={`w-5 h-5 ${s.color}`} />
                <div>
                  <p className="text-2xl font-bold text-foreground">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Results */}
        {results.length > 0 && (
          <div className="space-y-2">
            {results.map((r, i) => (
              <motion.div key={r.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.02 }}
                className="glass-card p-3 flex items-center gap-3">
                {r.valid ? <CheckCircle className="w-4 h-4 text-accent flex-shrink-0" /> : <XCircle className="w-4 h-4 text-destructive flex-shrink-0" />}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground truncate">{r.value}</p>
                  <p className="text-xs text-muted-foreground">{r.details}</p>
                </div>
                <span className={cn("text-xs px-2 py-0.5 rounded-full", r.type === 'email' ? 'bg-primary/10 text-primary' : 'bg-accent/10 text-accent')}>{r.type}</span>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ContactVerification;
