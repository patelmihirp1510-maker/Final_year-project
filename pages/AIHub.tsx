import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Brain, Send, User, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import PageHeader from '@/components/PageHeader';
import { streamChat, type Msg } from '@/lib/ai-stream';
import { toast } from 'sonner';

const quickActions = [
  'Generate a sales email for a SaaS product',
  'Write a follow-up message after a demo',
  'Create a WhatsApp message for lead nurturing',
  'Draft a marketing campaign pitch',
  'Suggest objection handling for pricing concerns',
];

const AIHub = () => {
  const [messages, setMessages] = useState<Msg[]>([
    { role: 'assistant', content: "👋 Hi! I'm your AI Sales Assistant powered by real AI. I can help you generate emails, create marketing copy, draft messages, and provide sales insights. How can I help you today?" },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;
    const userMsg: Msg = { role: 'user', content: text };
    const allMessages = [...messages, userMsg];
    setMessages(allMessages);
    setInput('');
    setLoading(true);

    let assistantSoFar = '';
    const upsertAssistant = (chunk: string) => {
      assistantSoFar += chunk;
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last?.role === 'assistant' && prev.length > allMessages.length) {
          return prev.map((m, i) => (i === prev.length - 1 ? { ...m, content: assistantSoFar } : m));
        }
        return [...prev.slice(0, allMessages.length), { role: 'assistant', content: assistantSoFar }];
      });
    };

    try {
      await streamChat({
        messages: allMessages,
        onDelta: upsertAssistant,
        onDone: () => setLoading(false),
      });
    } catch (err: any) {
      toast.error(err.message || 'AI request failed');
      setLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-48px)] flex flex-col">
      <PageHeader title="AI Communication Hub" subtitle="Generate sales content with real AI" />

      <div className="flex-1 glass-card flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg, idx) => (
            <motion.div key={idx} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center flex-shrink-0 mt-1">
                  <Brain className="w-4 h-4 text-primary-foreground" />
                </div>
              )}
              <div className={`max-w-[70%] p-4 rounded-xl text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user' ? 'gradient-primary text-primary-foreground' : 'bg-muted text-foreground'
              }`}>
                {msg.content}
              </div>
              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0 mt-1">
                  <User className="w-4 h-4 text-muted-foreground" />
                </div>
              )}
            </motion.div>
          ))}
          {loading && messages[messages.length - 1]?.role !== 'assistant' && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center flex-shrink-0">
                <Brain className="w-4 h-4 text-primary-foreground" />
              </div>
              <div className="bg-muted p-4 rounded-xl"><Loader2 className="w-4 h-4 animate-spin text-primary" /></div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="px-6 py-3 border-t border-border">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {quickActions.map((action) => (
              <button key={action} onClick={() => sendMessage(action)}
                className="flex-shrink-0 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium hover:bg-primary/20 transition-colors">
                <Sparkles className="w-3 h-3 inline mr-1" />{action}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 border-t border-border">
          <form onSubmit={(e) => { e.preventDefault(); sendMessage(input); }} className="flex gap-3">
            <Input placeholder="Ask AI to generate content..." value={input} onChange={(e) => setInput(e.target.value)} className="flex-1 bg-background" />
            <Button type="submit" disabled={loading || !input.trim()} className="gradient-primary border-0 text-primary-foreground hover:opacity-90">
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AIHub;
