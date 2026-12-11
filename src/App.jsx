import { useState } from 'react';
import { HashRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import HowItWorksSection from './components/HowItWorksSection';
import FeedbackSection from './components/FeedbackSection';
import Footer from './components/Footer';
import { AuthModal, DemoModal, LegalModal } from './components/Modals';
import { WorkspaceProvider } from './dashboard/context/WorkspaceContext';
import DashboardLayout from './dashboard/components/DashboardLayout';
import NewAuditPage from './dashboard/pages/NewAuditPage';
import ActiveAuditPage from './dashboard/pages/ActiveAuditPage';
import LivingBriefPage from './dashboard/pages/LivingBriefPage';
import QuestionQueuePage from './dashboard/pages/QuestionQueuePage';
import ScopeDiffPage from './dashboard/pages/ScopeDiffPage';
import MlRecommendationsPage from './dashboard/pages/MlRecommendationsPage';
import DependencyRadarPage from './dashboard/pages/DependencyRadarPage';
import AuditHistoryPage from './dashboard/pages/AuditHistoryPage';
import IntegrationsPage from './dashboard/pages/IntegrationsPage';
import AnalyticsPage from './dashboard/pages/AnalyticsPage';
import SettingsPage from './dashboard/pages/SettingsPage';
import ClientReviewPage from './pages/ClientReviewPage';

function LandingPage() {
  const navigate = useNavigate();
  const [authModal, setAuthModal] = useState({ open: false, mode: 'signup' });
  const [demoOpen, setDemoOpen] = useState(false);
  const [legalModal, setLegalModal] = useState({ open: false, type: 'privacy' });

  return (
    <div className="min-h-screen bg-[#F6F8FC] text-[#0F172A] dark:bg-[#060B10] dark:text-slate-100 flex flex-col transition-colors duration-200">
      <Navbar onOpenAuth={(mode) => setAuthModal({ open: true, mode })} />

      <main className="flex-1">
        <HeroSection
          onStartAudit={() => navigate('/dashboard/new-audit')}
          onWatchDemo={() => setDemoOpen(true)}
        />
        <HowItWorksSection />
        <FeedbackSection />
      </main>

      <Footer onOpenLegal={(type) => setLegalModal({ open: true, type })} />

      <AuthModal
        open={authModal.open}
        mode={authModal.mode}
        onClose={() => setAuthModal((prev) => ({ ...prev, open: false }))}
        onEnterDashboard={() => navigate('/dashboard/active-audit')}
      />
      <DemoModal
        open={demoOpen}
        onClose={() => setDemoOpen(false)}
        onLaunchAudit={() => navigate('/dashboard/new-audit')}
      />
      <LegalModal
        open={legalModal.open}
        type={legalModal.type}
        onClose={() => setLegalModal((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <WorkspaceProvider>
        <HashRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/client-review/:token" element={<ClientReviewPage />} />
            <Route path="/dashboard" element={<DashboardLayout />}>
              <Route index element={<Navigate to="/dashboard/active-audit" replace />} />
              <Route path="new-audit" element={<NewAuditPage />} />
              <Route path="active-audit" element={<ActiveAuditPage />} />
              <Route path="living-brief" element={<LivingBriefPage />} />
              <Route path="question-queue" element={<QuestionQueuePage />} />
              <Route path="scope-diff" element={<ScopeDiffPage />} />
              <Route path="ml-recommendations" element={<MlRecommendationsPage />} />
              <Route path="dependency-radar" element={<DependencyRadarPage />} />
              <Route path="history" element={<AuditHistoryPage />} />
              <Route path="integrations" element={<IntegrationsPage />} />
              <Route path="analytics" element={<AnalyticsPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </HashRouter>
      </WorkspaceProvider>
    </ThemeProvider>
  );
}
