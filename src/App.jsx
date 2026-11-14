import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import MetricsOverview from './components/MetricsOverview';
import CriticalAlertBanner from './components/CriticalAlertBanner';
import RecentDocumentsTable from './components/RecentDocumentsTable';
import DetectionBreakdown from './components/DetectionBreakdown';
import QuickUpload from './components/QuickUpload';
import ForensicViewerModal from './components/ForensicViewerModal';
import AnalyzeModal from './components/AnalyzeModal';
import AnalyzeDocumentView from './components/AnalyzeDocumentView';
import ForensicDetailView from './components/ForensicDetailView';
import MyDocumentsView from './components/MyDocumentsView';
import SettingsView from './components/SettingsView';
import AuthView from './components/AuthView';
import LandingPage from './components/LandingPage';
import { API_BASE_URL } from './config';

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('docguard_token'));
  const [username, setUsername] = useState(() => localStorage.getItem('docguard_user') || 'Researcher');
  
  // When unauthenticated: null = show LandingPage, 'login' | 'register' | 'forgot' | 'reset' = show AuthView
  const [authViewMode, setAuthViewMode] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('reset_token')) return 'reset';
    return null;
  });

  const [activeTab, setActiveTab] = useState('dashboard');
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('docguard_theme') === 'dark');
  const [selectedDocForForensic, setSelectedDocForForensic] = useState(null);
  const [isAnalyzeModalOpen, setIsAnalyzeModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoadingDocs, setIsLoadingDocs] = useState(false);
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [dashboardError, setDashboardError] = useState(null);

  // Documents and dynamically calculated statistics from backend
  const [documents, setDocuments] = useState([]);
  const [stats, setStats] = useState({
    totalAnalyzed: 0,
    likelyAuthentic: 0,
    suspicious: 0,
    potentiallyTampered: 0,
    unclassified: 0,
    percentages: {
      likelyAuthentic: 0,
      suspicious: 0,
      potentiallyTampered: 0
    }
  });
  const [criticalAlert, setCriticalAlert] = useState(null);

  // Sync dark mode class on <html> element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('docguard_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('docguard_theme', 'light');
    }
  }, [isDarkMode]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('docguard_token');
    localStorage.removeItem('docguard_user');
    setToken(null);
    setUsername('');
    setAuthViewMode(null); // Return to public landing page on logout
    setSelectedDocForForensic(null);
    setDocuments([]);
    setStats({
      totalAnalyzed: 0,
      likelyAuthentic: 0,
      suspicious: 0,
      potentiallyTampered: 0,
      unclassified: 0,
      percentages: {
        likelyAuthentic: 0,
        suspicious: 0,
        potentiallyTampered: 0
      }
    });
    setCriticalAlert(null);
  }, []);

  // Fetch Documents and Statistics dynamically from backend
  const fetchDashboardData = useCallback(async () => {
    if (!token) return;
    setIsLoadingDocs(true);
    setIsLoadingStats(true);
    setDashboardError(null);

    try {
      const [docsRes, statsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/dashboard/documents`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`${API_BASE_URL}/dashboard/stats`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      // If token is expired or unauthorized, automatically log out
      if (docsRes.status === 401 || statsRes.status === 401) {
        handleLogout();
        return;
      }

      if (docsRes.ok) {
        const docsData = await docsRes.json();
        if (docsData.message === 'success' && Array.isArray(docsData.documents)) {
          const formattedDocs = docsData.documents.map((doc, idx) => {
            const analysis = doc.analysis || {};
            const rawResult = doc.result || analysis.result || 'pending';
            const rawRisk = doc.riskScore ?? analysis.riskScore ?? null;
            const rawConf = doc.confidence ?? analysis.confidence ?? null;
            return {
              id: doc._id || idx + 1,
              name: doc.filename || doc.fileName || `Document_${idx + 1}.pdf`,
              type: doc.fileType || 'Document',
              date: new Date(doc.dateOfUpload || Date.now()).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
              result: rawResult,
              riskPercent: rawRisk,
              confidence: rawConf,
              fileUrl: doc.fileUrl || null,
              suspiciousRegions: doc.suspiciousRegions || analysis.suspiciousRegions || [],
              manipulationTypes: doc.manipulationTypes || analysis.manipulationTypes || [],
              ocr: doc.ocr || analysis.ocr || [],
              metadata: doc.metadata || analysis.metadata || {},
              explanation: doc.explanation || analysis.explanation || '',
              recommendation: doc.recommendation || analysis.recommendation || '',
              raw: doc
            };
          });
          setDocuments(formattedDocs);
        }
      } else {
        const errJson = await docsRes.json().catch(() => null);
        setDashboardError(errJson?.message || 'Error fetching documents');
      }

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        if (statsData.message === 'success' && statsData.stats) {
          setStats(statsData.stats);
          setCriticalAlert(statsData.criticalAlert || null);
        }
      } else {
        const errJson = await statsRes.json().catch(() => null);
        setDashboardError(errJson?.message || 'Error fetching dashboard statistics');
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setDashboardError('Failed to communicate with the DocuGuard backend server.');
    } finally {
      setIsLoadingDocs(false);
      setIsLoadingStats(false);
    }
  }, [token, handleLogout]);

  // Trigger initial fetch when token is present, and refresh when dashboard tab is active
  useEffect(() => {
    if (token) {
      fetchDashboardData();
    }
  }, [token, activeTab, fetchDashboardData]);

  const handleLoginSuccess = (newToken, newUsername) => {
    setToken(newToken);
    setUsername(newUsername);
    setAuthViewMode(null);
    setActiveTab('dashboard');
  };

  const handleUploadComplete = (newDoc) => {
    setDocuments((prev) => [newDoc, ...prev]);
    setSelectedDocForForensic(newDoc);
    fetchDashboardData();
  };

  const handleOpenForensicInspection = async (doc) => {
    if (!doc) return;
    setSelectedDocForForensic(doc);
    setActiveTab('documents');

    const docId = doc.raw?._id || doc._id || (typeof doc.id === 'string' ? doc.id : null);
    if (docId) {
      try {
        const res = await fetch(`${API_BASE_URL}/dashboard/analysis/${docId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.status === 401) {
          handleLogout();
          return;
        }
        const data = await res.json();
        if (res.ok && data.message === 'success' && data.document) {
          const detailedDoc = data.document;
          const analysis = detailedDoc.analysis || {};
          setSelectedDocForForensic({
            id: detailedDoc._id,
            name: detailedDoc.filename || detailedDoc.fileName || doc.name,
            type: detailedDoc.fileType || doc.type,
            date: new Date(detailedDoc.dateOfUpload || Date.now()).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
            result: detailedDoc.result || analysis.result || 'pending',
            riskPercent: detailedDoc.riskScore ?? analysis.riskScore ?? null,
            confidence: detailedDoc.confidence ?? analysis.confidence ?? null,
            fileUrl: detailedDoc.fileUrl || null,
            suspiciousRegions: detailedDoc.suspiciousRegions || analysis.suspiciousRegions || [],
            manipulationTypes: detailedDoc.manipulationTypes || analysis.manipulationTypes || [],
            ocr: detailedDoc.ocr || analysis.ocr || [],
            metadata: detailedDoc.metadata || analysis.metadata || {},
            explanation: detailedDoc.explanation || analysis.explanation || '',
            recommendation: detailedDoc.recommendation || analysis.recommendation || '',
            raw: detailedDoc
          });
        }
      } catch (err) {
        console.error('Error fetching detailed analysis:', err);
      }
    }
  };

  const handleDeleteDocument = async (doc) => {
    const docId = doc.id || doc.raw?._id;
    if (!docId) return;

    const res = await fetch(`${API_BASE_URL}/dashboard/document/${docId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (res.status === 401) {
      handleLogout();
      return;
    }

    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      throw new Error(errJson?.message || `Failed to delete document (HTTP ${res.status})`);
    }

    setDocuments((prev) => prev.filter((d) => (d.id || d.raw?._id) !== docId));
    if (selectedDocForForensic && (selectedDocForForensic.id || selectedDocForForensic.raw?._id) === docId) {
      setSelectedDocForForensic(null);
    }
    fetchDashboardData();
  };

  // Public Landing Page vs Auth Portal vs Authenticated App
  if (!token) {
    if (authViewMode === null) {
      return (
        <LandingPage
          onNavigateSignIn={() => setAuthViewMode('login')}
          onNavigateSignUp={() => setAuthViewMode('register')}
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
        />
      );
    }
    return (
      <AuthView
        onLoginSuccess={handleLoginSuccess}
        initialMode={authViewMode}
        onBackToLanding={() => setAuthViewMode(null)}
      />
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F4F2ED] dark:bg-[#121817] text-[#202B2A] dark:text-[#F4F2ED] font-sans transition-colors duration-200">
      
      {/* Sidebar (Desktop + Mobile Drawer) */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab === 'documents') {
            // When user explicitly clicks "My Documents" in sidebar, show documents overview list
            setSelectedDocForForensic(null);
          }
          setActiveTab(tab);
        }}
        documentCount={documents.length}
        isMobileMenuOpen={isMobileMenuOpen}
        setIsMobileMenuOpen={setIsMobileMenuOpen}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Header */}
        <Header
          activeTab={activeTab}
          isDarkMode={isDarkMode}
          setIsDarkMode={setIsDarkMode}
          setIsMobileMenuOpen={setIsMobileMenuOpen}
          username={username}
          onLogout={handleLogout}
        />

        {/* Dynamic Main View */}
        <main className="flex-1 p-3 sm:p-6 lg:p-8 space-y-6 max-w-[1400px] w-full mx-auto">
          
          {activeTab === 'dashboard' && (
            <>
              {dashboardError && (
                <div className="p-3.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-200 rounded-2xl text-xs flex items-center justify-between">
                  <span>⚠️ {dashboardError}</span>
                  <button onClick={fetchDashboardData} className="font-bold underline cursor-pointer ml-3">
                    Retry
                  </button>
                </div>
              )}

              {/* Section 1: Hero Banner & Metrics Cards */}
              <MetricsOverview
                onOpenUpload={() => setActiveTab('analyze')}
                stats={stats}
                username={username}
                isLoading={isLoadingStats}
              />

              {/* Section 2: Flagged Tampering Alert Banner */}
              <CriticalAlertBanner
                alertData={criticalAlert}
                onOpenForensic={(targetDoc) => handleOpenForensicInspection(targetDoc || documents[0])}
              />

              {/* Section 3: Two Column Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Left 8 Columns (Recent Documents Table) */}
                <div className="lg:col-span-8">
                  <RecentDocumentsTable
                    documents={documents}
                    onSelectDocument={(doc) => handleOpenForensicInspection(doc)}
                  />
                </div>

                {/* Right 4 Columns (Detection Breakdown & Quick Upload) */}
                <div className="lg:col-span-4 space-y-6">
                  <DetectionBreakdown stats={stats} />
                  <QuickUpload onUploadComplete={handleUploadComplete} />
                </div>

              </div>
            </>
          )}

          {activeTab === 'analyze' && (
            <AnalyzeDocumentView
              onStartAnalysis={(newDoc) => {
                handleUploadComplete(newDoc);
                setActiveTab('documents');
              }}
            />
          )}

          {activeTab === 'documents' && (
            selectedDocForForensic ? (
              <ForensicDetailView
                documentData={selectedDocForForensic}
                onBack={() => setSelectedDocForForensic(null)}
                onDeleteDocument={handleDeleteDocument}
              />
            ) : (
              <MyDocumentsView
                documents={documents}
                onSelectDocument={(doc) => handleOpenForensicInspection(doc)}
                onDeleteDocument={handleDeleteDocument}
                onNavigateToUpload={() => setActiveTab('analyze')}
              />
            )
          )}

          {activeTab === 'settings' && (
            <SettingsView
              isDarkMode={isDarkMode}
              setIsDarkMode={setIsDarkMode}
              username={username}
              onLogout={handleLogout}
            />
          )}

        </main>
      </div>

      {/* Quick Analyze Modal */}
      <AnalyzeModal
        isOpen={isAnalyzeModalOpen}
        onClose={() => setIsAnalyzeModalOpen(false)}
        onUploadComplete={handleUploadComplete}
      />

    </div>
  );
}
