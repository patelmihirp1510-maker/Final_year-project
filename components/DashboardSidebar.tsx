import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard, Users, UserCheck, Brain, Kanban, Zap,
  BarChart3, Bell, Settings, LogOut, ChevronLeft, ChevronRight,
  Sun, Moon, Sparkles, Bot, Upload, Shield, FormInput, Mail,
  CalendarDays, BellRing, MessageCircle, Trophy, Eraser, Heart,
  ShieldCheck, UserCheck as UserVerify, HelpCircle, Phone
} from 'lucide-react';
import { useState } from 'react';

const navItems = [
  { path: '/dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
  { path: '/leads', labelKey: 'nav.leads', icon: Users },
  { path: '/customers', labelKey: 'nav.customers', icon: UserCheck },
  { path: '/pipeline', labelKey: 'nav.pipeline', icon: Kanban },
  { path: '/ai-hub', labelKey: 'nav.aiHub', icon: Brain },
  { path: '/ai-tools', labelKey: 'nav.aiTools', icon: Sparkles },
  { path: '/ai-agent', labelKey: 'nav.aiAgent', icon: Bot },
  { path: '/automation', labelKey: 'nav.automation', icon: Zap },
  { path: '/data-import', labelKey: 'nav.dataImport', icon: Upload },
  { path: '/lead-capture', labelKey: 'nav.leadCapture', icon: FormInput },
  { path: '/email-campaign', labelKey: 'nav.emailCampaign', icon: Mail },
  { path: '/schedule-meeting', labelKey: 'nav.scheduleMeeting', icon: CalendarDays },
  { path: '/smart-reminders', labelKey: 'nav.smartReminders', icon: BellRing },
  { path: '/whatsapp', labelKey: 'nav.whatsapp', icon: MessageCircle },
  { path: '/calling', labelKey: 'nav.calling', icon: Phone },
  { path: '/gamification', labelKey: 'nav.gamification', icon: Trophy },
  { path: '/data-cleaning', labelKey: 'nav.dataCleaning', icon: Eraser },
  { path: '/feedback', labelKey: 'nav.feedback', icon: Heart },
  { path: '/file-security', labelKey: 'nav.fileSecurity', icon: ShieldCheck },
  { path: '/contact-verification', labelKey: 'nav.contactVerification', icon: UserVerify },
  { path: '/analytics', labelKey: 'nav.analytics', icon: BarChart3 },
  { path: '/notifications', labelKey: 'nav.notifications', icon: Bell },
  { path: '/admin', labelKey: 'nav.admin', icon: Shield },
  { path: '/help', labelKey: 'nav.help', icon: HelpCircle },
  { path: '/settings', labelKey: 'nav.settings', icon: Settings },
];

interface DashboardSidebarProps {
  onNavigate?: () => void;
}

const DashboardSidebar = ({ onNavigate }: DashboardSidebarProps) => {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { t } = useTranslation();

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 260 }}
      transition={{ duration: 0.2 }}
      className="fixed left-0 top-0 h-screen z-40 flex flex-col gradient-sidebar border-r border-sidebar-border"
    >
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-sidebar-border">
        <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center flex-shrink-0">
          <Brain className="w-5 h-5 text-sidebar-foreground" />
        </div>
        {!collapsed && (
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-display font-bold text-sidebar-foreground text-lg">
            SalesAI
          </motion.span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group relative ${
                isActive
                  ? 'bg-white/20 text-sidebar-foreground shadow-md'
                  : 'text-sidebar-foreground/60 hover:bg-white/10 hover:text-sidebar-foreground'
              }`}
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {!collapsed && (
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm font-medium">
                  {t(item.labelKey)}
                </motion.span>
              )}
              {collapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-card text-card-foreground text-xs rounded-md shadow-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50">
                  {t(item.labelKey)}
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="p-3 border-t border-sidebar-border space-y-2">
        <button
          onClick={toggleTheme}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sidebar-foreground/60 hover:bg-white/10 hover:text-sidebar-foreground transition-all duration-300"
        >
          {isDark ? <Sun className="w-5 h-5 flex-shrink-0" /> : <Moon className="w-5 h-5 flex-shrink-0" />}
          {!collapsed && <span className="text-sm">{isDark ? t('common.lightMode') : t('common.darkMode')}</span>}
        </button>

        {!collapsed && user && (
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center text-sidebar-foreground text-sm font-bold flex-shrink-0">
              {user.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-sidebar-foreground truncate">{user.name}</p>
              <p className="text-xs text-sidebar-foreground/50 capitalize">{user.role}</p>
            </div>
          </div>
        )}

        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg text-red-300 hover:bg-red-500/10 transition-colors"
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span className="text-sm">{t('common.logout')}</span>}
        </button>

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex items-center justify-center w-full py-2 rounded-lg text-sidebar-foreground/40 hover:bg-white/10 transition-colors"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </motion.aside>
  );
};

export default DashboardSidebar;
