import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { History, CheckCircle, AlertCircle, Clock, ChevronDown, ChevronUp } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface ImportRecord {
  id: string;
  file_name: string;
  entity_type: string;
  total_rows: number | null;
  imported_rows: number | null;
  failed_rows: number | null;
  status: string;
  errors: any;
  created_at: string;
}

const ImportHistory = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState<ImportRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setLoading(true);
      const { data } = await supabase
        .from('data_imports')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(20);
      setHistory((data as ImportRecord[]) || []);
      setLoading(false);
    };
    load();
  }, [user]);

  const statusIcon = (status: string) => {
    if (status === 'completed') return <CheckCircle className="w-4 h-4 text-accent" />;
    if (status === 'partial') return <AlertCircle className="w-4 h-4 text-destructive" />;
    return <Clock className="w-4 h-4 text-muted-foreground" />;
  };

  const statusVariant = (status: string): "default" | "secondary" | "destructive" => {
    if (status === 'completed') return 'default';
    if (status === 'partial') return 'destructive';
    return 'secondary';
  };

  if (loading) {
    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
        <h3 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2">
          <History className="w-5 h-5" /> Import History
        </h3>
        <p className="text-sm text-muted-foreground text-center py-6">Loading...</p>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6">
      <h3 className="font-display font-semibold text-foreground mb-4 flex items-center gap-2">
        <History className="w-5 h-5" /> Import History
      </h3>

      {history.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-6">No imports yet</p>
      ) : (
        <div className="space-y-2">
          {history.map((rec) => {
            const expanded = expandedId === rec.id;
            const errors = Array.isArray(rec.errors) ? rec.errors : [];
            return (
              <div key={rec.id} className="border border-border rounded-lg overflow-hidden">
                <button
                  onClick={() => setExpandedId(expanded ? null : rec.id)}
                  className="w-full flex items-center gap-3 p-3 text-left hover:bg-muted/50 transition-colors"
                >
                  {statusIcon(rec.status)}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{rec.file_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(rec.created_at).toLocaleDateString()} · {new Date(rec.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <Badge variant={statusVariant(rec.status)} className="capitalize text-xs">
                    {rec.entity_type}
                  </Badge>
                  <Badge variant={statusVariant(rec.status)} className="capitalize text-xs">
                    {rec.status}
                  </Badge>
                  {expanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                </button>

                {expanded && (
                  <div className="px-3 pb-3 border-t border-border pt-3 space-y-2">
                    <div className="flex gap-4 text-xs">
                      <span className="text-muted-foreground">Total: <span className="text-foreground font-medium">{rec.total_rows ?? 0}</span></span>
                      <span className="text-muted-foreground">Imported: <span className="text-accent font-medium">{rec.imported_rows ?? 0}</span></span>
                      <span className="text-muted-foreground">Failed: <span className="text-destructive font-medium">{rec.failed_rows ?? 0}</span></span>
                    </div>
                    {errors.length > 0 && (
                      <div className="p-2 rounded bg-destructive/10 text-destructive text-xs space-y-1 max-h-32 overflow-y-auto">
                        {errors.map((e: string, i: number) => <p key={i}>{e}</p>)}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

export default ImportHistory;
