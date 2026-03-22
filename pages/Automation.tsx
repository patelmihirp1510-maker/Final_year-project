import { useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, Clock, Mail, CalendarCheck, Plus, ToggleRight } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';

const automations = [
  { id: '1', name: 'Welcome Email Sequence', description: 'Send 3-part email sequence to new leads', trigger: 'New lead created', active: true, icon: Mail },
  { id: '2', name: 'Follow-up Reminder', description: 'Remind sales reps to follow up after 3 days', trigger: 'No contact in 3 days', active: true, icon: Clock },
  { id: '3', name: 'Deal Stage Notification', description: 'Notify manager when deal enters negotiation', trigger: 'Deal moves to Negotiation', active: false, icon: CalendarCheck },
  { id: '4', name: 'Lead Nurturing', description: 'Weekly educational content to qualified leads', trigger: 'Lead status = Qualified', active: true, icon: Zap },
  { id: '5', name: 'Win/Loss Follow-up', description: 'Send survey when deal is closed (won or lost)', trigger: 'Deal closed', active: false, icon: Mail },
];

const Automation = () => {
  const [items, setItems] = useState(automations);

  const toggle = (id: string) => {
    setItems(items.map((a) => a.id === id ? { ...a, active: !a.active } : a));
  };

  return (
    <div>
      <PageHeader
        title="Automation Center"
        subtitle="Automate your sales workflows"
        action={
          <Button className="gradient-primary border-0 text-primary-foreground hover:opacity-90">
            <Plus className="w-4 h-4 mr-2" /> Create Automation
          </Button>
        }
      />

      <div className="space-y-4">
        {items.map((auto, i) => (
          <motion.div
            key={auto.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass-card p-6 flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${auto.active ? 'gradient-primary' : 'bg-muted'}`}>
                <auto.icon className={`w-5 h-5 ${auto.active ? 'text-primary-foreground' : 'text-muted-foreground'}`} />
              </div>
              <div>
                <h3 className="font-medium text-foreground">{auto.name}</h3>
                <p className="text-sm text-muted-foreground">{auto.description}</p>
                <span className="text-xs text-primary mt-1 inline-block">Trigger: {auto.trigger}</span>
              </div>
            </div>
            <Switch checked={auto.active} onCheckedChange={() => toggle(auto.id)} />
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Automation;
