import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import DashboardLayout from "@/components/DashboardLayout";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import DashboardHome from "./pages/DashboardHome";
import LeadManagement from "./pages/LeadManagement";
import Customers from "./pages/Customers";
import Pipeline from "./pages/Pipeline";
import AIHub from "./pages/AIHub";
import AITools from "./pages/AITools";
import Automation from "./pages/Automation";
import Analytics from "./pages/Analytics";
import Notifications from "./pages/Notifications";
import SettingsPage from "./pages/SettingsPage";
import NotFound from "./pages/NotFound";
import DataImport from "./pages/DataImport";
import AdminPanel from "./pages/AdminPanel";
import AIAgent from "./pages/AIAgent";
import LeadCapture from "./pages/LeadCapture";
import EmailCampaign from "./pages/EmailCampaign";
import ScheduleMeeting from "./pages/ScheduleMeeting";
import SmartReminders from "./pages/SmartReminders";
import WhatsAppIntegration from "./pages/WhatsAppIntegration";
import SalesGamification from "./pages/SalesGamification";
import DataCleaning from "./pages/DataCleaning";
import FeedbackTracker from "./pages/FeedbackTracker";
import FileSecurity from "./pages/FileSecurity";
import ContactVerification from "./pages/ContactVerification";
import HelpGuides from "./pages/HelpGuides";
import BuiltInCalling from "./pages/BuiltInCalling";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const AppRoutes = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Landing />} />
      <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login />} />
      <Route path="/signup" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Signup />} />
      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardHome />} />
        <Route path="/leads" element={<LeadManagement />} />
        <Route path="/customers" element={<Customers />} />
        <Route path="/pipeline" element={<Pipeline />} />
        <Route path="/ai-hub" element={<AIHub />} />
        <Route path="/ai-tools" element={<AITools />} />
        <Route path="/automation" element={<Automation />} />
        <Route path="/data-import" element={<DataImport />} />
        <Route path="/ai-agent" element={<AIAgent />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/admin" element={<AdminPanel />} />
        <Route path="/lead-capture" element={<LeadCapture />} />
        <Route path="/email-campaign" element={<EmailCampaign />} />
        <Route path="/schedule-meeting" element={<ScheduleMeeting />} />
        <Route path="/smart-reminders" element={<SmartReminders />} />
        <Route path="/whatsapp" element={<WhatsAppIntegration />} />
        <Route path="/gamification" element={<SalesGamification />} />
        <Route path="/data-cleaning" element={<DataCleaning />} />
        <Route path="/feedback" element={<FeedbackTracker />} />
        <Route path="/file-security" element={<FileSecurity />} />
        <Route path="/contact-verification" element={<ContactVerification />} />
        <Route path="/help" element={<HelpGuides />} />
        <Route path="/calling" element={<BuiltInCalling />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
