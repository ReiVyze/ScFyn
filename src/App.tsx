import React, { useState, useEffect, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { ThemeProvider, useTheme } from './context/ThemeContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Sidebar, TabType } from './components/Sidebar.tsx';
import { DashboardView } from './components/DashboardView.tsx';
import { JobsView } from './components/JobsView.tsx';
import { UploadView } from './components/UploadView.tsx';
import { CandidatesTable } from './components/CandidatesTable.tsx';
import { AnalyticsView } from './components/AnalyticsView.tsx';
import { SettingsView } from './components/SettingsView.tsx';
import { CandidateDetailModal } from './components/CandidateDetailModal.tsx';
import { LoginModal } from './components/LoginModal.tsx';
import { LoginPage } from './components/LoginPage.tsx';
import { ToastContainer, useToast } from './components/Toast.tsx';
import { Candidate, CandidateStatus, JobProfile, RecruiterStats } from './types/index.ts';
import { api } from './services/api.ts';
import { RefreshCw } from 'lucide-react';

function AppContent() {
  const { user, company, activeCompanyId, loading } = useAuth();
  const { theme } = useTheme();
  
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [jobs, setJobs] = useState<JobProfile[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [stats, setStats] = useState<RecruiterStats | null>(null);
  const [loadingData, setLoadingData] = useState<boolean>(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Modals
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [loginModalOpen, setLoginModalOpen] = useState<boolean>(false);

  // Toast notifications
  const { toasts, addToast, dismiss } = useToast();

  // Upload view target job preset
  const [preselectedJobForUpload, setPreselectedJobForUpload] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);
    try {
      // Strict multi-tenant query using active company
      const targetCompany = user.role === 'recruiter' ? user.companyId : activeCompanyId;
      const [jobsData, candidatesData, statsData] = await Promise.all([
        api.getJobs(targetCompany),
        api.getCandidates({ companyId: targetCompany }),
        api.getStats(targetCompany)
      ]);

      setJobs(jobsData);
      setCandidates(candidatesData);
      setStats(statsData);
    } catch (err) {
      console.error('Failed to load company workspace data:', err);
    } finally {
      setLoadingData(false);
    }
  }, [user, activeCompanyId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleUpdateCandidate = (updated: Candidate) => {
    setCandidates(prev => prev.map(c => (c.id === updated.id ? updated : c)));
    setSelectedCandidate(updated);
    fetchData(); // sync stats and job applicant counts
  };

  const handleDeleteCandidate = (id: string) => {
    setCandidates(prev => prev.filter(c => c.id !== id));
    setSelectedCandidate(null);
    fetchData(); // sync stats and job applicant counts
  };

  const handleSelectJobForUpload = (jobId: string) => {
    setPreselectedJobForUpload(jobId);
    setActiveTab('upload');
  };

  // If still loading initial auth session check
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center space-y-3 text-slate-100">
        <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin" />
        <p className="text-xs text-slate-400 font-medium">Checking authorization...</p>
      </div>
    );
  }

  // REQUIREMENT 1: Show Login FIRST if not authenticated
  if (!user) {
    return <LoginPage />;
  }

  // Live sidebar counters
  const counts = {
    total: candidates.length,
    shortlisted: candidates.filter(c => c.status === 'Shortlisted').length,
    review: candidates.filter(c => c.status === 'Under Review').length,
    rejected: candidates.filter(c => c.status === 'Rejected').length,
    jobsCount: jobs.length
  };

  return (
    <div className={`min-h-screen font-sans selection:bg-indigo-500 selection:text-white transition-colors duration-200 flex flex-col ${
      theme === 'light' ? 'bg-slate-50 text-slate-900' : 'bg-slate-950 text-slate-100'
    }`}>
      
      {/* Top Navigation */}
      <Navbar
        onOpenLogin={() => setLoginModalOpen(true)}
        onRefresh={fetchData}
        onToggleMobileMenu={() => setMobileMenuOpen(!mobileMenuOpen)}
      />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        
        {/* Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onTabChange={tab => setActiveTab(tab)}
          counts={counts}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        {/* Main Content Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto min-h-[calc(100vh-4rem)]">
          {loadingData ? (
            <div className="py-24 flex flex-col items-center justify-center space-y-3">
              <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin" />
              <p className="text-xs text-slate-400 font-medium">Loading company workspace data...</p>
            </div>
          ) : (
            <>
              {activeTab === 'dashboard' && (
                <DashboardView
                  stats={stats}
                  candidates={candidates}
                  jobs={jobs}
                  onNavigate={setActiveTab}
                  onViewCandidate={setSelectedCandidate}
                />
              )}

              {activeTab === 'jobs' && (
                <JobsView
                  jobs={jobs}
                  onRefreshJobs={fetchData}
                  onSelectJobForUpload={handleSelectJobForUpload}
                />
              )}

              {activeTab === 'upload' && (
                <UploadView
                  jobs={jobs}
                  onUploadComplete={fetchData}
                  onViewCandidate={setSelectedCandidate}
                  initialJobId={preselectedJobForUpload}
                  onToast={addToast}
                />
              )}

              {activeTab === 'candidates' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h1 className={`text-2xl font-bold tracking-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>Candidate Results & Rankings</h1>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Filterable evaluation table with match score breakdown and explainable criteria.
                      </p>
                    </div>
                  </div>
                  <CandidatesTable
                    candidates={candidates}
                    jobs={jobs}
                    initialStatusFilter="all"
                    onViewCandidate={setSelectedCandidate}
                  />
                </div>
              )}

              {activeTab === 'shortlisted' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h1 className="text-2xl font-bold text-emerald-400 tracking-tight">Shortlisted Candidates</h1>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Candidates satisfying &ge; 75% match score, mandatory core skills, and educational qualifications.
                      </p>
                    </div>
                  </div>
                  <CandidatesTable
                    candidates={candidates.filter(c => c.status === 'Shortlisted')}
                    jobs={jobs}
                    initialStatusFilter="shortlisted"
                    onViewCandidate={setSelectedCandidate}
                  />
                </div>
              )}

              {activeTab === 'review' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h1 className="text-2xl font-bold text-amber-400 tracking-tight">Candidates Under Review</h1>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Candidates with partial skill matches (50–74% match score) requiring manual recruiter discretion.
                      </p>
                    </div>
                  </div>
                  <CandidatesTable
                    candidates={candidates.filter(c => c.status === 'Under Review')}
                    jobs={jobs}
                    initialStatusFilter="under review"
                    onViewCandidate={setSelectedCandidate}
                  />
                </div>
              )}

              {activeTab === 'rejected' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h1 className="text-2xl font-bold text-rose-400 tracking-tight">Rejected Candidates</h1>
                      <p className="text-xs text-slate-400 mt-0.5">
                        Applicants missing core required technical skills, experience threshold, or degree qualification.
                      </p>
                    </div>
                  </div>
                  <CandidatesTable
                    candidates={candidates.filter(c => c.status === 'Rejected')}
                    jobs={jobs}
                    initialStatusFilter="rejected"
                    onViewCandidate={setSelectedCandidate}
                  />
                </div>
              )}

              {activeTab === 'analytics' && (
                <AnalyticsView
                  stats={stats}
                  candidates={candidates}
                  jobs={jobs}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsView
                  onRefreshData={fetchData}
                />
              )}
            </>
          )}
        </main>

      </div>

      {/* Candidate Detail Modal */}
      <CandidateDetailModal
        candidate={selectedCandidate}
        onClose={() => setSelectedCandidate(null)}
        onUpdateCandidate={handleUpdateCandidate}
        onDeleteCandidate={handleDeleteCandidate}
        onToast={addToast}
      />

      {/* Login Modal */}
      <LoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismiss} />

    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}
