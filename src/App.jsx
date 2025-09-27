import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import Sidebar from './components/Sidebar.jsx';
import HomePage from './pages/HomePage.jsx';
import UploadPage from './pages/UploadPage.jsx';
import TrainPage from './pages/TrainPage.jsx';
import PredictPage from './pages/PredictPage.jsx';

// Component to handle scroll restoration
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    // Scroll to top when route changes
    scrollToTop();
    // Clear any cached scroll positions
    if (window.history.scrollRestoration) {
      window.history.scrollRestoration = 'manual';
    }
  }, [pathname]);

  // Function to scroll to top
  const scrollToTop = () => {
    // Scroll main content area to top
    const mainElement = document.querySelector('main');
    if (mainElement) {
      mainElement.scrollTo({ top: 0, behavior: 'smooth' });
    }
    // Also scroll window to top as backup
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Add click listener to navigation links only
  useEffect(() => {
    const handleClick = (event) => {
      const target = event.target.closest('a[href]');
      // Only trigger scroll-to-top for navigation links (not buttons or form elements)
      if (target && target.tagName === 'A' && target.getAttribute('href')) {
        // Small delay to allow navigation to complete
        setTimeout(scrollToTop, 100);
      }
    };

    document.addEventListener('click', handleClick);
    return () => document.removeEventListener('click', handleClick);
  }, []);

  return null;
}

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    // Disable scroll restoration to prevent cache issues
    if (window.history.scrollRestoration) {
      window.history.scrollRestoration = 'manual';
    }
    
    // Clear scroll cache on page load
    window.scrollTo(0, 0);
  }, []);

  return (
    <Router>
      <ScrollToTop />
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 relative overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-200/30 to-pink-200/30 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-blue-200/30 to-cyan-200/30 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-br from-pink-200/20 to-purple-200/20 rounded-full blur-3xl"></div>
        </div>
        
        <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        <div className="flex relative z-10" style={{ height: 'calc(100vh - 4rem)' }}>
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          <main className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-0 lg:ml-64' : 'ml-0'} overflow-y-auto scroll-smooth`} style={{ scrollBehavior: 'smooth', overscrollBehavior: 'contain' }}>
            <div className="p-6 lg:p-8">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/upload" element={<UploadPage />} />
                <Route path="/train" element={<TrainPage />} />
                <Route path="/predict" element={<PredictPage />} />
              </Routes>
            </div>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;