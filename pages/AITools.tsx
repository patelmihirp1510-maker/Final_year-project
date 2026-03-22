import { useState } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  Megaphone, Mail, Target, UserCheck, FileText, FileEdit, Search, Reply,
  MessageCircle, Share2, Package, Shield, Calculator, Newspaper, BookOpen,
  FileCheck, DollarSign, ClipboardList, Phone, Heart, Sparkles, Loader2,
  TrendingUp, Percent, LineChart, Map, Presentation, Zap, RefreshCw,
  Droplets, Split, Mic, Database, BarChart, Filter, Smartphone, Video,
  ListOrdered, Calendar, FileSearch, Globe, Eraser, CheckCircle, Table,
  Copy, Trophy, Award, Activity
} from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { aiTools } from '@/data/mockData';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { streamChat } from '@/lib/ai-stream';
import { toast } from 'sonner';

const iconMap: Record<string, any> = {
  Megaphone, Mail, Target, UserCheck, FileText, FileEdit, Search, Reply,
  MessageCircle, Share2, Package, Shield, Calculator, Newspaper, BookOpen,
  FileCheck, DollarSign, ClipboardList, Phone, Heart, TrendingUp, Percent,
  LineChart, Map, Presentation, Zap, RefreshCw, Droplets, Split, Mic,
  Database, BarChart, Filter, Smartphone, Video, ListOrdered, Calendar,
  FileSearch, Globe, Eraser, CheckCircle, Table, Copy, Trophy, Award,
  Activity, FileBarChart: BarChart, FormInput: FileEdit,
};

const categories = ['All', 'Sales', 'Email', 'Marketing', 'Leads', 'Communication', 'Productivity', 'Research', 'Data Management', 'Gamification', 'Reporting'];

const AITools = () => {
  const { t } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedTool, setSelectedTool] = useState<typeof aiTools[0] | null>(null);
  const [toolInput, setToolInput] = useState('');
  const [toolOutput, setToolOutput] = useState('');
  const [loading, setLoading] = useState(false);

  const filtered = selectedCategory === 'All' ? aiTools : aiTools.filter((tool) => tool.category === selectedCategory);

  const runTool = async () => {
    if (!toolInput.trim() || !selectedTool) return;
    setLoading(true);
    setToolOutput('');

    let output = '';
    try {
      await streamChat({
        toolName: selectedTool.name,
        toolInput: `Tool: ${selectedTool.name}\nDescription: ${selectedTool.description}\n\nUser request: ${toolInput}`,
        onDelta: (chunk) => {
          output += chunk;
          setToolOutput(output);
        },
        onDone: () => setLoading(false),
      });
    } catch (err: any) {
      toast.error(err.message || 'AI request failed');
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader title={t('aiTools.title')} subtitle={t('aiTools.subtitle')} />

      <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
        {categories.map((cat) => (
          <button key={cat} onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
              selectedCategory === cat ? 'gradient-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'
            }`}>
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((tool, i) => {
          const Icon = iconMap[tool.icon] || Sparkles;
          return (
            <motion.button key={tool.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}
              onClick={() => { setSelectedTool(tool); setToolOutput(''); setToolInput(''); }}
              className="glass-card p-5 text-left hover:shadow-lg transition-all duration-300 group">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-medium text-foreground text-sm">{tool.name}</h3>
              <p className="text-xs text-muted-foreground mt-1">{tool.description}</p>
              <span className="inline-block mt-2 text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">{tool.category}</span>
            </motion.button>
          );
        })}
      </div>

      <Dialog open={!!selectedTool} onOpenChange={() => setSelectedTool(null)}>
        <DialogContent className="bg-card border-border max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display text-foreground flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />{selectedTool?.name}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <p className="text-sm text-muted-foreground">{selectedTool?.description}</p>
            <Input placeholder="Describe what you need..." value={toolInput} onChange={(e) => setToolInput(e.target.value)} className="bg-background"
              onKeyDown={(e) => { if (e.key === 'Enter' && !loading) runTool(); }} />
            <Button onClick={runTool} disabled={loading || !toolInput.trim()} className="w-full gradient-primary border-0 text-primary-foreground hover:opacity-90">
              {loading ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> {t('common.generating')}</> : t('common.generate')}
            </Button>
            {toolOutput && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-4 rounded-lg bg-muted text-sm text-foreground whitespace-pre-wrap max-h-64 overflow-y-auto">
                {toolOutput}
              </motion.div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AITools;
