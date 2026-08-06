import React, { useState } from 'react';
import { AdminAuthProvider, useAdminAuth } from './context/AdminAuthContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { SupabaseConfigBanner } from './components/SupabaseConfigBanner';
import { SqlSetupModal } from './components/SqlSetupModal';
import { HomePage } from './pages/HomePage';
import { RoomsPage } from './pages/RoomsPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

function AppContent() {
  const { isAdminLoggedIn } = useAdminAuth();
  const [activeTab, setActiveTab] = useState<'home' | 'rooms' | 'search' | 'admin'>('home');
  const [isSqlModalOpen, setIsSqlModalOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-slate-800 selection:bg-amber-400 selection:text-slate-950">
      
      {/* Supabase status banner */}
      <SupabaseConfigBanner onOpenSqlModal={() => setIsSqlModalOpen(true)} />

      {/* Primary Navbar */}
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content View */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <HomePage onNavigateToRooms={() => setActiveTab('rooms')} />
        )}

        {activeTab === 'rooms' && (
          <RoomsPage />
        )}

        {activeTab === 'search' && (
          <HomePage onNavigateToRooms={() => setActiveTab('rooms')} />
        )}

        {activeTab === 'admin' && (
          isAdminLoggedIn ? (
            <AdminDashboardPage onLogout={() => setActiveTab('admin')} />
          ) : (
            <AdminLoginPage onSuccess={() => setActiveTab('admin')} />
          )
        )}
      </main>

      {/* Footer */}
      <Footer
        onOpenSqlModal={() => setIsSqlModalOpen(true)}
        onAdminClick={() => setActiveTab('admin')}
      />

      {/* SQL DDL Schema Setup Modal */}
      <SqlSetupModal
        isOpen={isSqlModalOpen}
        onClose={() => setIsSqlModalOpen(false)}
      />

    </div>
  );
}

export default function App() {
  return (
    <AdminAuthProvider>
      <AppContent />
    </AdminAuthProvider>
  );
}
