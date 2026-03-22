import { useState } from 'react';
import { motion } from 'framer-motion';
import { Eraser, Search, Loader2, CheckCircle, AlertTriangle, Sparkles, Trash2, Copy } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { streamChat } from '@/lib/ai-stream';
import { toast } from 'sonner';

type EntityType = 'leads' | 'customers' | 'deals';

interface DuplicateGroup {
  field: string;
  value: string;
  count: number;
  ids: string[];
}

const DataCleaning = () => {
  const { user } = useAuth();
  const [entityType, setEntityType] = useState<EntityType>('leads');
  const [scanning, setScanning] = useState(false);
  const [duplicates, setDuplicates] = useState<DuplicateGroup[]>([]);
  const [aiInsights, setAiInsights] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [stats, setStats] = useState<{ total: number; duplicates: number; invalid: number } | null>(null);

  const scanDuplicates = async () => {
    if (!user) return;
    setScanning(true);
    setDuplicates([]);
    setStats(null);

    try {
      const { data, error } = await supabase.from(entityType).select('*').eq('user_id', user.id);
      if (error) throw error;

      const records = data || [];
      const emailMap = new Map<string, string[]>();
      const nameMap = new Map<string, string[]>();

      records.forEach((r: any) => {
        if (r.email) {
          const e = r.email.toLowerCase().trim();
          emailMap.set(e, [...(emailMap.get(e) || []), r.id]);
        }
        const n = (r.name || r.title || '').toLowerCase().trim();
        if (n) nameMap.set(n, [...(nameMap.get(n) || []), r.id]);
      });

      const dupes: DuplicateGroup[] = [];
      emailMap.forEach((ids, val) => { if (ids.length > 1) dupes.push({ field: 'email', value: val, count: ids.length, ids }); });
      nameMap.forEach((ids, val) => { if (ids.length > 1) dupes.push({ field: 'name', value: val, count: ids.length, ids }); });

      const invalidEmails = records.filter((r: any) => r.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email)).length;

      setDuplicates(dupes);
      setStats({ total: records.length, duplicates: dupes.reduce((s, d) => s + d.count - 1, 0), invalid: invalidEmails });
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setScanning(false);
    }
  };

  const removeDuplicates = async (group: DuplicateGroup) => {
    const idsToRemove = group.ids.slice(1);
    const { error } = await supabase.from(entityType).delete().in('id', idsToRemove);
    if (error) { toast.error(error.message); return; }
    setDuplicates(prev => prev.filter(d => d.value !== group.value));
    toast.success(`Removed ${idsToRemove.length} duplicate(s)`);
  };

  const getAIInsights = async () => {
    if (!user) return;
    setAiLoading(true);
    setAiInsights('');
    let output = '';

    try {
      const { data } = await supabase.from(entityType).select('*').eq('user_id', user.id).limit(50);
      await streamChat({
        toolName: 'Data Quality Analyzer',
        toolInput: `Analyze this ${entityType} data for quality issues. Identify duplicates, missing fields, invalid formats, and suggest cleanup actions.\n\nData: ${JSON.stringify(data || [])}`,
        onDelta: (chunk) => { output += chunk; setAiInsights(output); },
        onDone: () => setAiLoading(false),
      });
    } catch {
      toast.error('AI analysis failed');
      setAiLoading(false);
    }
  };

  return (
    <div>
      <PageHeader title="Data Cleaning" subtitle="AI-powered duplicate detection, validation, and data hygiene" />

      <div className="max-w-4xl space-y-6">
        {/* Controls */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <label className="text-sm text-muted-foreground mb-1 block">Data Type</label>
              <Select value={entityType} onValueChange={(v: EntityType) => { setEntityType(v); setDuplicates([]); setStats(null); }}>
                <SelectTrigger className="w-40 bg-background"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="leads">Leads</SelectItem>
                  <SelectItem value="customers">Customers</SelectItem>
                  <SelectItem value="deals">Deals</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 mt-5">
              <Button onClick={scanDuplicates} disabled={scanning} className="gradient-primary border-0 text-primary-foreground hover:opacity-90">
                {scanning ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Search className="w-4 h-4 mr-2" />}
                Scan for Issues
              </Button>
              <Button variant="outline" onClick={getAIInsights} disabled={aiLoading}>
                {aiLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
                AI Analysis
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Total Records', value: stats.total, icon: CheckCircle, color: 'text-accent' },
              { label: 'Duplicates Found', value: stats.duplicates, icon: Copy, color: 'text-primary' },
              { label: 'Invalid Entries', value: stats.invalid, icon: AlertTriangle, color: 'text-destructive' },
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

        {/* Duplicates */}
        {duplicates.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6">
            <h3 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2">
              <Eraser className="w-5 h-5 text-primary" /> Duplicates ({duplicates.length} groups)
            </h3>
            <div className="space-y-3">
              {duplicates.map((d, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                  <div>
                    <p className="text-sm font-medium text-foreground">{d.value}</p>
                    <p className="text-xs text-muted-foreground">{d.count} entries by {d.field}</p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => removeDuplicates(d)} className="text-destructive hover:text-destructive gap-1">
                    <Trash2 className="w-3.5 h-3.5" /> Remove {d.count - 1}
                  </Button>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* AI Insights */}
        {aiInsights && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6">
            <h3 className="font-display font-semibold text-foreground mb-3 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" /> AI Data Quality Report
            </h3>
            <div className="text-sm text-foreground whitespace-pre-wrap">{aiInsights}</div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default DataCleaning;
