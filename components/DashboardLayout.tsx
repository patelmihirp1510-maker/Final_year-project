import { Outlet } from 'react-router-dom';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import DashboardSidebar from './DashboardSidebar';

const DashboardLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 h-14 flex items-center px-4 bg-card border-b border-border">
        <button onClick={() => setMobileOpen(true)} className="p-2 text-foreground">
          <Menu className="w-5 h-5" />
        </button>
        <span className="ml-3 font-display font-bold text-foreground text-lg">SalesAI</span>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 h-full w-[260px]">
            <DashboardSidebar onNavigate={() => setMobileOpen(false)} />
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute top-4 right-[-40px] p-2 text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden lg:block">
        <DashboardSidebar />
      </div>

      <main className="lg:ml-[260px] p-4 pt-18 lg:pt-6 lg:p-6 min-h-screen transition-all duration-200">
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;
