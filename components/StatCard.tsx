import { motion } from 'framer-motion';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon: LucideIcon;
  gradient?: 'primary' | 'accent' | 'warm' | 'sunset';
  delay?: number;
}

const StatCard = ({ title, value, change, changeType = 'neutral', icon: Icon, gradient = 'primary', delay = 0 }: StatCardProps) => {
  const gradientClass = gradient === 'primary' ? 'gradient-primary' : gradient === 'accent' ? 'gradient-accent' : gradient === 'sunset' ? 'gradient-sunset' : 'gradient-warm';
  const changeColor = changeType === 'positive' ? 'text-accent' : changeType === 'negative' ? 'text-destructive' : 'text-muted-foreground';
  const ChangeIcon = changeType === 'positive' ? TrendingUp : changeType === 'negative' ? TrendingDown : TrendingUp;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: delay * 0.1 }}
      className="glass-card p-6 hover:shadow-lg transition-shadow duration-300"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground font-medium">{title}</p>
          <p className="text-3xl font-display font-bold text-foreground mt-2">{value}</p>
          {change && (
            <p className={`text-sm mt-2 font-medium flex items-center gap-1 ${changeColor}`}>
              <ChangeIcon className="w-3.5 h-3.5" />
              {change}
            </p>
          )}
        </div>
        <div className={`w-12 h-12 rounded-xl ${gradientClass} flex items-center justify-center`}>
          <Icon className="w-6 h-6 text-primary-foreground" />
        </div>
      </div>
    </motion.div>
  );
};

export default StatCard;
