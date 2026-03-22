import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, Users, Activity, Settings2, UserCog, Clock } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface UserWithRole {
  user_id: string;
  full_name: string | null;
  role: string;
  created_at: string;
}

interface ActivityLog {
  id: string;
  action: string;
  entity_type: string;
  entity_id: string | null;
  details: any;
  created_at: string;
}

const ROLES = ['admin', 'manager', 'executive', 'assistant', 'team_leader'];

const AdminPanel = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState<UserWithRole[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    // Load profiles (visible to current user based on role)
    const { data: profiles } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    if (profiles) {
      setUsers(profiles.map((p) => ({
        user_id: p.user_id,
        full_name: p.full_name,
        role: p.role,
        created_at: p.created_at,
      })));
    }

    // Load activity logs
    const { data: logsData } = await supabase
      .from('activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    if (logsData) setLogs(logsData as ActivityLog[]);
    setLoading(false);
  };

  const updateRole = async (userId: string, newRole: string) => {
    // Update profile role
    const { error } = await supabase.from('profiles').update({ role: newRole }).eq('user_id', userId);
    if (error) {
      toast.error('Failed to update role: ' + error.message);
      return;
    }
    setUsers((prev) => prev.map((u) => (u.user_id === userId ? { ...u, role: newRole } : u)));
    toast.success('Role updated');

    // Log activity
    if (user) {
      await supabase.from('activity_logs').insert({
        user_id: user.id,
        action: 'role_changed',
        entity_type: 'user',
        entity_id: userId,
        details: { new_role: newRole },
      } as any);
    }
  };

  const roleColors: Record<string, string> = {
    admin: 'bg-destructive/10 text-destructive',
    manager: 'bg-primary/10 text-primary',
    executive: 'bg-accent/10 text-accent',
    assistant: 'bg-muted text-muted-foreground',
    team_leader: 'bg-secondary text-secondary-foreground',
  };

  return (
    <div>
      <PageHeader title="Admin Panel" subtitle="Manage users, roles, and system settings" />

      <Tabs defaultValue="users" className="space-y-6">
        <TabsList className="bg-muted">
          <TabsTrigger value="users" className="gap-2"><Users className="w-4 h-4" /> Users & Roles</TabsTrigger>
          <TabsTrigger value="logs" className="gap-2"><Activity className="w-4 h-4" /> Activity Logs</TabsTrigger>
          <TabsTrigger value="config" className="gap-2"><Settings2 className="w-4 h-4" /> Configuration</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <div className="space-y-4">
            <div className="glass-card p-4">
              <div className="flex items-center gap-3 mb-4">
                <UserCog className="w-5 h-5 text-primary" />
                <h3 className="font-display font-semibold text-foreground">Role Permissions</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                {[
                  { role: 'Admin', perms: 'Full system control, manage users & roles' },
                  { role: 'Manager', perms: 'Team monitoring, reports, approvals' },
                  { role: 'Executive', perms: 'Lead handling, follow-ups, deals' },
                  { role: 'Team Leader', perms: 'Team performance, assignments' },
                  { role: 'Assistant', perms: 'Limited access, data entry' },
                ].map((r) => (
                  <div key={r.role} className="p-3 rounded-lg bg-muted/50">
                    <p className="font-medium text-foreground">{r.role}</p>
                    <p className="text-muted-foreground mt-1">{r.perms}</p>
                  </div>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="text-center py-8 text-muted-foreground">Loading users...</div>
            ) : (
              users.map((u, i) => (
                <motion.div key={u.user_id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className="glass-card p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-primary-foreground text-sm font-bold">
                      {(u.full_name || 'U')[0].toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{u.full_name || 'Unknown User'}</p>
                      <p className="text-xs text-muted-foreground">Joined {new Date(u.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium capitalize ${roleColors[u.role] || 'bg-muted text-muted-foreground'}`}>
                      {u.role}
                    </span>
                    {user?.role === 'admin' && u.user_id !== user?.id && (
                      <Select value={u.role} onValueChange={(v) => updateRole(u.user_id, v)}>
                        <SelectTrigger className="w-36 h-8 text-xs bg-background">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {ROLES.map((r) => (
                            <SelectItem key={r} value={r} className="capitalize">{r.replace('_', ' ')}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="logs">
          <div className="glass-card p-6">
            <div className="flex items-center gap-3 mb-4">
              <Clock className="w-5 h-5 text-primary" />
              <h3 className="font-display font-semibold text-foreground">Recent Activity</h3>
            </div>
            {logs.length === 0 ? (
              <p className="text-muted-foreground text-sm py-4 text-center">No activity logs yet</p>
            ) : (
              <div className="space-y-3">
                {logs.map((log) => (
                  <div key={log.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30">
                    <Activity className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground">
                        <span className="font-medium capitalize">{log.action.replace(/_/g, ' ')}</span>
                        {' on '}
                        <span className="text-primary">{log.entity_type}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">{new Date(log.created_at).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="config">
          <div className="space-y-4">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6">
              <div className="flex items-center gap-3 mb-4">
                <Settings2 className="w-5 h-5 text-primary" />
                <h3 className="font-display font-semibold text-foreground">System Configuration</h3>
              </div>
              <div className="space-y-4 text-sm">
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                  <div>
                    <p className="font-medium text-foreground">Auto-assign leads</p>
                    <p className="text-xs text-muted-foreground">Distribute new leads to team members automatically</p>
                  </div>
                  <Button variant="outline" size="sm">Configure</Button>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                  <div>
                    <p className="font-medium text-foreground">Follow-up reminders</p>
                    <p className="text-xs text-muted-foreground">Set default reminder intervals</p>
                  </div>
                  <Button variant="outline" size="sm">Configure</Button>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                  <div>
                    <p className="font-medium text-foreground">Email templates</p>
                    <p className="text-xs text-muted-foreground">Manage automated email templates</p>
                  </div>
                  <Button variant="outline" size="sm">Configure</Button>
                </div>
                <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                  <div>
                    <p className="font-medium text-foreground">Data retention</p>
                    <p className="text-xs text-muted-foreground">Configure how long data is kept</p>
                  </div>
                  <Button variant="outline" size="sm">Configure</Button>
                </div>
              </div>
            </motion.div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminPanel;
