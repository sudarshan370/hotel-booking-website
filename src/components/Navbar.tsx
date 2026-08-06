import React from 'react';
import { Hotel, ShieldCheck, UserCheck, Calendar, BedDouble } from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';

interface NavbarProps {
  activeTab: 'home' | 'rooms' | 'search' | 'admin';
  setActiveTab: (tab: 'home' | 'rooms' | 'search' | 'admin') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const { isAdminLoggedIn, logout } = useAdminAuth();

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md text-white border-b border-slate-800 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo / Brand */}
          <button
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-3 text-left group"
          >
            <div className="p-2 bg-gradient-to-tr from-amber-500 to-amber-400 text-slate-950 rounded-xl shadow-lg group-hover:scale-105 transition transform">
              <Hotel className="w-6 h-6" />
            </div>
            <div>
              <span className="font-serif text-xl font-bold tracking-tight text-white block leading-none">
                Grand Horizon
              </span>
              <span className="text-[10px] uppercase tracking-widest text-amber-400 font-semibold">
                Luxury Hotel & Suites
              </span>
            </div>
          </button>

          {/* Nav Links */}
          <nav className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setActiveTab('home')}
              className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition ${
                activeTab === 'home'
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              Home
            </button>

            <button
              onClick={() => setActiveTab('rooms')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition ${
                activeTab === 'rooms'
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <BedDouble className="w-4 h-4 hidden sm:inline" />
              <span>Rooms & Rates</span>
            </button>

            <button
              onClick={() => setActiveTab('search')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition ${
                activeTab === 'search'
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Calendar className="w-4 h-4 hidden sm:inline" />
              <span>Check Availability</span>
            </button>

            <div className="h-6 w-px bg-slate-800 mx-1 sm:mx-2" />

            {/* Admin Portal Button */}
            <button
              onClick={() => setActiveTab('admin')}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border transition ${
                activeTab === 'admin'
                  ? 'bg-blue-600 text-white border-blue-500 shadow-sm'
                  : 'bg-slate-800 text-slate-200 border-slate-700 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {isAdminLoggedIn ? (
                <>
                  <UserCheck className="w-4 h-4 text-emerald-400" />
                  <span>Admin Panel</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>Admin Login</span>
                </>
              )}
            </button>

            {isAdminLoggedIn && (
              <button
                onClick={logout}
                className="text-xs text-rose-400 hover:text-rose-300 underline ml-2 px-2 py-1"
                title="Logout from Admin"
              >
                Logout
              </button>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};
