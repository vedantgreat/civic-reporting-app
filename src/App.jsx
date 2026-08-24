import React, { useState } from 'react';
import Header from './components/Header';
import CitizenPortal from './components/CitizenPortal/CitizenPortal';
import AuthorityDashboard from './components/AuthorityDashboard/AuthorityDashboard';
import Footer from './components/Footer';
import EmergencySOSModal from './components/Common/EmergencySOSModal';

export default function App() {
  const [currentRole, setCurrentRole] = useState('citizen'); // 'citizen' | 'authority'
  const [showSOSModal, setShowSOSModal] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-civic-500 selection:text-white font-sans antialiased relative">
      
      {/* Subtle Background Glows */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-civic-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main App Navigation */}
      <Header
        currentRole={currentRole}
        onRoleChange={(role) => setCurrentRole(role)}
        onOpenSOS={() => setShowSOSModal(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        {currentRole === 'citizen' ? (
          <CitizenPortal />
        ) : (
          <AuthorityDashboard />
        )}
      </main>

      {/* Global Footer */}
      <Footer onOpenSOS={() => setShowSOSModal(true)} />

      {/* Global Emergency SOS Modal */}
      <EmergencySOSModal
        isOpen={showSOSModal}
        onClose={() => setShowSOSModal(false)}
        onQuickReportAccident={() => {
          setCurrentRole('citizen');
          setShowSOSModal(false);
        }}
      />
    </div>
  );
}
