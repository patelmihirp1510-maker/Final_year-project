import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Phone, PhoneCall, PhoneOff, Mic, MicOff, Volume2, VolumeX, Clock, User, Pause, Play } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface CallLog {
  id: string; contact: string; company: string; number: string; duration: string; date: string; type: 'outgoing' | 'incoming' | 'missed'; notes: string;
}

const mockCallLogs: CallLog[] = [
  { id: '1', contact: 'Sarah Chen', company: 'TechCorp', number: '+1 555-0101', duration: '12:34', date: '2026-03-08 2:30 PM', type: 'outgoing', notes: 'Discussed enterprise pricing' },
  { id: '2', contact: 'Marcus Johnson', company: 'Innovate.io', number: '+1 555-0102', duration: '5:22', date: '2026-03-08 1:00 PM', type: 'incoming', notes: 'Asked about demo' },
  { id: '3', contact: 'Elena Rodriguez', company: 'MegaCorp', number: '+1 555-0105', duration: '0:00', date: '2026-03-07 4:15 PM', type: 'missed', notes: '' },
  { id: '4', contact: 'Priya Patel', company: 'GlobalSoft', number: '+1 555-0103', duration: '18:45', date: '2026-03-07 11:00 AM', type: 'outgoing', notes: 'Contract negotiation call' },
  { id: '5', contact: 'Ahmed Hassan', company: 'FinTech', number: '+1 555-0108', duration: '8:12', date: '2026-03-06 3:30 PM', type: 'incoming', notes: 'Follow-up on proposal' },
];

const BuiltInCalling = () => {
  const [callLogs, setCallLogs] = useState<CallLog[]>(mockCallLogs);
  const [dialNumber, setDialNumber] = useState('');
  const [calling, setCalling] = useState(false);
  const [callTime, setCallTime] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(false);
  const [onHold, setOnHold] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval>>();

  useEffect(() => {
    if (calling) {
      timerRef.current = setInterval(() => setCallTime(t => t + 1), 1000);
    } else {
      clearInterval(timerRef.current);
      setCallTime(0);
    }
    return () => clearInterval(timerRef.current);
  }, [calling]);

  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  const dialPad = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];

  const startCall = () => {
    if (!dialNumber.trim()) { toast.error('Enter a number to call'); return; }
    setCalling(true);
    toast.success(`Calling ${dialNumber}...`);
  };

  const endCall = () => {
    const newLog: CallLog = {
      id: Date.now().toString(),
      contact: 'Unknown',
      company: '',
      number: dialNumber,
      duration: formatTime(callTime),
      date: new Date().toLocaleString(),
      type: 'outgoing',
      notes: '',
    };
    setCallLogs(prev => [newLog, ...prev]);
    setCalling(false);
    setMuted(false);
    setSpeakerOn(false);
    setOnHold(false);
    toast.success('Call ended');
  };

  const typeColor = (t: string) => {
    if (t === 'outgoing') return 'text-primary';
    if (t === 'incoming') return 'text-accent';
    return 'text-destructive';
  };

  return (
    <div>
      <PageHeader title="Built-in Calling" subtitle="Make and receive calls directly from your CRM" />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl">
        {/* Dialer */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
          {calling ? (
            <div className="text-center space-y-6">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
                <PhoneCall className="w-8 h-8 text-primary animate-pulse" />
              </div>
              <div>
                <p className="text-lg font-medium text-foreground">{dialNumber}</p>
                <p className="text-2xl font-bold text-primary mt-1">{formatTime(callTime)}</p>
                {onHold && <p className="text-xs text-muted-foreground mt-1">On Hold</p>}
              </div>
              <div className="flex justify-center gap-4">
                <Button variant="outline" size="icon" onClick={() => setMuted(!muted)}
                  className={cn("w-12 h-12 rounded-full", muted && "bg-destructive/10 text-destructive")}>
                  {muted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                </Button>
                <Button variant="outline" size="icon" onClick={() => setSpeakerOn(!speakerOn)}
                  className={cn("w-12 h-12 rounded-full", speakerOn && "bg-primary/10 text-primary")}>
                  {speakerOn ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                </Button>
                <Button variant="outline" size="icon" onClick={() => setOnHold(!onHold)}
                  className={cn("w-12 h-12 rounded-full", onHold && "bg-primary/10 text-primary")}>
                  {onHold ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
                </Button>
              </div>
              <Button onClick={endCall} className="bg-destructive text-destructive-foreground hover:bg-destructive/90 w-16 h-16 rounded-full mx-auto">
                <PhoneOff className="w-6 h-6" />
              </Button>
            </div>
          ) : (
            <>
              <Input value={dialNumber} onChange={e => setDialNumber(e.target.value)} className="text-center text-lg bg-background mb-4" placeholder="Enter number" />
              <div className="grid grid-cols-3 gap-2 mb-4">
                {dialPad.map(key => (
                  <button key={key} onClick={() => setDialNumber(p => p + key)}
                    className="h-12 rounded-xl bg-muted hover:bg-muted/70 text-foreground font-medium text-lg transition-colors">
                    {key}
                  </button>
                ))}
              </div>
              <Button onClick={startCall} className="w-full gradient-primary border-0 text-primary-foreground hover:opacity-90 h-12">
                <Phone className="w-5 h-5 mr-2" /> Call
              </Button>
            </>
          )}
        </motion.div>

        {/* Call Logs */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6">
          <h3 className="font-display font-semibold text-foreground mb-4">Recent Calls</h3>
          <div className="space-y-3 max-h-[500px] overflow-y-auto">
            {callLogs.map((log, i) => (
              <motion.div key={log.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                onClick={() => { setDialNumber(log.number); }}>
                <div className={cn("w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0",
                  log.type === 'missed' ? 'bg-destructive/10' : 'bg-primary/10')}>
                  {log.type === 'missed' ? <PhoneOff className="w-4 h-4 text-destructive" /> :
                    log.type === 'incoming' ? <Phone className="w-4 h-4 text-accent rotate-[135deg]" /> :
                    <Phone className="w-4 h-4 text-primary" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{log.contact}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className={typeColor(log.type)}>{log.type}</span>
                    <span>· {log.duration}</span>
                    <span>· {log.date}</span>
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="text-primary h-8 w-8"
                  onClick={e => { e.stopPropagation(); setDialNumber(log.number); startCall(); }}>
                  <Phone className="w-4 h-4" />
                </Button>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default BuiltInCalling;
