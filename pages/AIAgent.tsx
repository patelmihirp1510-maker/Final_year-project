import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bot, Zap, Target, Mail, Calendar, Brain, Loader2, CheckCircle, Clock } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { streamChat } from '@/lib/ai-stream';
import { toast } from 'sonner';

interface Lead {
  id: string;
  name: string;
  email: string | null;
  company: string | null;
  score: number | null;
  status: string;
  notes: string | null;
}

interface AgentAction {
  id: string;
  type: 'qualify' | 'followup' | 'suggestion' | 'schedule';
  lead: Lead;
  result: string;
  status: 'pending' | 'running' | 'done';
}

const AIAgent = () => {
  const { user } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [actions, setActions] = useState<AgentAction[]>([]);
  const [running, setRunning] = useState(false);
  const [activeAction, setActiveAction] = useState<string | null>(null);

  useEffect(() => {
    if (user) loadLeads();
  }, [user]);

  const loadLeads = async () => {
    const { data } = await supabase.from('leads').select('*').order('created_at', { ascending: false }).limit(20);
    if (data) setLeads(data);
  };

  const qualifyLeads = async () => {
    if (!user || leads.length === 0) return;
    setRunning(true);
    const unqualified = leads.filter((l) => l.status === 'new' || l.status === 'contacted');
    if (unqualified.length === 0) {
      toast.info('No leads to qualify');
      setRunning(false);
      return;
    }

    const newActions: AgentAction[] = unqualified.slice(0, 5).map((lead) => ({
      id: crypto.randomUUID(),
      type: 'qualify',
      lead,
      result: '',
      status: 'pending',
    }));
    setActions(newActions);

    for (const action of newActions) {
      setActiveAction(action.id);
      setActions((prev) => prev.map((a) => (a.id === action.id ? { ...a, status: 'running' } : a)));

      let result = '';
      try {
        await streamChat({
          toolName: 'Lead Qualifier',
          toolInput: `Analyze this lead and provide a qualification score (1-100) and recommendation (qualify/nurture/disqualify) with brief reasoning:\n\nName: ${action.lead.name}\nCompany: ${action.lead.company}\nCurrent Score: ${action.lead.score}\nStatus: ${action.lead.status}\nNotes: ${action.lead.notes || 'None'}`,
          onDelta: (chunk) => {
            result += chunk;
            setActions((prev) => prev.map((a) => (a.id === action.id ? { ...a, result } : a)));
          },
          onDone: () => {},
        });
      } catch {
        result = 'Failed to analyze lead';
      }

      setActions((prev) => prev.map((a) => (a.id === action.id ? { ...a, result, status: 'done' } : a)));

      // Log activity
      await supabase.from('activity_logs').insert({
        user_id: user.id,
        action: 'ai_qualify',
        entity_type: 'lead',
        entity_id: action.lead.id,
        details: { result: result.slice(0, 500) },
      } as any);
    }

    setActiveAction(null);
    setRunning(false);
    toast.success('Lead qualification complete');
  };

  const generateFollowUps = async () => {
    if (!user || leads.length === 0) return;
    setRunning(true);
    const contacted = leads.filter((l) => l.status === 'contacted' || l.status === 'qualified');

    const newActions: AgentAction[] = contacted.slice(0, 5).map((lead) => ({
      id: crypto.randomUUID(),
      type: 'followup',
      lead,
      result: '',
      status: 'pending',
    }));
    setActions(newActions);

    for (const action of newActions) {
      setActiveAction(action.id);
      setActions((prev) => prev.map((a) => (a.id === action.id ? { ...a, status: 'running' } : a)));

      let result = '';
      try {
        await streamChat({
          toolName: 'Follow-up Generator',
          toolInput: `Write a brief, professional follow-up message for this lead. Keep it under 100 words.\n\nName: ${action.lead.name}\nCompany: ${action.lead.company}\nStatus: ${action.lead.status}\nNotes: ${action.lead.notes || 'None'}`,
          onDelta: (chunk) => {
            result += chunk;
            setActions((prev) => prev.map((a) => (a.id === action.id ? { ...a, result } : a)));
          },
          onDone: () => {},
        });
      } catch {
        result = 'Failed to generate follow-up';
      }

      setActions((prev) => prev.map((a) => (a.id === action.id ? { ...a, result, status: 'done' } : a)));
    }

    setActiveAction(null);
    setRunning(false);
    toast.success('Follow-up messages generated');
  };

  const smartSuggestions = async () => {
    if (!user || leads.length === 0) return;
    setRunning(true);

    const action: AgentAction = {
      id: crypto.randomUUID(),
      type: 'suggestion',
      lead: leads[0],
      result: '',
      status: 'running',
    };
    setActions([action]);
    setActiveAction(action.id);

    const leadSummary = leads.slice(0, 10).map((l) => `${l.name} (${l.company}) - ${l.status} - Score: ${l.score}`).join('\n');
    let result = '';

    try {
      await streamChat({
        toolName: 'Smart Suggestions',
        toolInput: `Based on these leads, provide 5 actionable sales suggestions with priorities:\n\n${leadSummary}`,
        onDelta: (chunk) => {
          result += chunk;
          setActions((prev) => prev.map((a) => (a.id === action.id ? { ...a, result } : a)));
        },
        onDone: () => {},
      });
    } catch {
      result = 'Failed to generate suggestions';
    }

    setActions((prev) => prev.map((a) => (a.id === action.id ? { ...a, result, status: 'done' } : a)));
    setActiveAction(null);
    setRunning(false);
  };

  const iconForType = (type: string) => {
    switch (type) {
      case 'qualify': return Target;
      case 'followup': return Mail;
      case 'suggestion': return Brain;
      case 'schedule': return Calendar;
      default: return Zap;
    }
  };

  return (
    <div>
      <PageHeader title="AI Agent" subtitle="Automated lead qualification, follow-ups, and smart suggestions" />

      {/* Agent Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <motion.button
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          onClick={qualifyLeads} disabled={running}
          className="glass-card p-6 text-left hover:shadow-lg transition-all group"
        >
          <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Target className="w-6 h-6 text-primary-foreground" />
          </div>
          <h3 className="font-display font-semibold text-foreground">Auto-Qualify Leads</h3>
          <p className="text-sm text-muted-foreground mt-1">AI analyzes and scores your leads automatically</p>
        </motion.button>

        <motion.button
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          onClick={generateFollowUps} disabled={running}
          className="glass-card p-6 text-left hover:shadow-lg transition-all group"
        >
          <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Mail className="w-6 h-6 text-accent" />
          </div>
          <h3 className="font-display font-semibold text-foreground">Generate Follow-ups</h3>
          <p className="text-sm text-muted-foreground mt-1">Create personalized follow-up messages</p>
        </motion.button>

        <motion.button
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          onClick={smartSuggestions} disabled={running}
          className="glass-card p-6 text-left hover:shadow-lg transition-all group"
        >
          <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
            <Brain className="w-6 h-6 text-secondary-foreground" />
          </div>
          <h3 className="font-display font-semibold text-foreground">Smart Suggestions</h3>
          <p className="text-sm text-muted-foreground mt-1">Get AI-powered sales strategy tips</p>
        </motion.button>
      </div>

      {/* Running indicator */}
      {running && (
        <div className="flex items-center gap-3 mb-4 p-3 rounded-lg bg-primary/10">
          <Loader2 className="w-5 h-5 text-primary animate-spin" />
          <span className="text-sm text-primary font-medium">AI Agent is working...</span>
        </div>
      )}

      {/* Results */}
      <div className="space-y-4">
        {actions.map((action, i) => {
          const Icon = iconForType(action.type);
          return (
            <motion.div key={action.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass-card p-5">
              <div className="flex items-center gap-3 mb-3">
                <Icon className="w-5 h-5 text-primary" />
                <h4 className="font-medium text-foreground">{action.lead.name} — {action.lead.company}</h4>
                {action.status === 'running' && <Loader2 className="w-4 h-4 text-primary animate-spin ml-auto" />}
                {action.status === 'done' && <CheckCircle className="w-4 h-4 text-accent ml-auto" />}
                {action.status === 'pending' && <Clock className="w-4 h-4 text-muted-foreground ml-auto" />}
              </div>
              {action.result && (
                <div className="p-3 rounded-lg bg-muted text-sm text-foreground whitespace-pre-wrap max-h-48 overflow-y-auto">
                  {action.result}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default AIAgent;
