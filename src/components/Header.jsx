import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, User, ShieldCheck, Bell, PhoneCall, LogIn, LogOut 
} from 'lucide-react';
import { getStoredIncidents } from '../utils/storage';
import LoginModal from './Common/LoginModal';

export default function Header({ currentRole, onRoleChange, onOpenSOS }) {
  const [activeAlertsCount, setActiveAlertsCount] = useState(0);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [recentAlerts, setRecentAlerts] = useState([]);
  
  // Auth State
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  // Check login status on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('civicpulse_user');
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (e) {
        console.error("Error parsing stored user session");
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('civicpulse_user');
    setCurrentUser(null);
  };

  // Updated to an async function to handle backend fetching
  const updateAlerts = async () => {
    try {
      const all = await getStoredIncidents();
      const active = (all || []).filter(i => i.status !== 'Resolved');
      setActiveAlertsCount(active.length);
      setRecentAlerts((all || []).slice(0, 4));
    } catch (error) {
      console.error("Error updating alerts in header:", error);
    }
  };

  useEffect(() => {
    updateAlerts();
    window.addEventListener('civicpulse_data_changed', updateAlerts);
    return () => window.removeEventListener('civicpulse_data_changed', updateAlerts);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-xl border-b border-slate-800">
      
      {/* Live System Grid Status Ticker */}
      <div className="bg-slate-900 border-b border-slate-800/80 px-4 py-1 text-[11px] text-slate-400 flex items-center justify-between overflow-x-auto">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="font-semibold text-slate-300">City Command Grid:</span>
            <span className="text-emerald-400 font-mono">ONLINE (99.98% Uptime)</span>
          </div>
          <span className="hidden md:inline text-slate-600">|</span>
          <span className="hidden md:inline text-slate-400">
            Active Patrol Units: <strong className="text-slate-200">48 Cars</strong>
          </span>
          <span className="hidden lg:inline text-slate-600">|</span>
          <span className="hidden lg:inline text-slate-400">
            Avg Control Room Response: <strong className="text-civic-400">8.4 mins</strong>
          </span>
        </div>

        <div className="flex items-center gap-3 font-mono text-[11px]">
          <span className="text-slate-400">Active Grid Incidents: <strong className="text-amber-400">{activeAlertsCount}</strong></span>
        </div>
      </div>

      {/* Main Nav Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
        
        {/* Brand Logo */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => onRoleChange('citizen')}>
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-tr from-civic-700 via-civic-600 to-sky-400 p-0.5 shadow-lg shadow-civic-600/30 flex items-center justify-center">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-civic-400">
              <ShieldCheck className="w-6 h-6" />
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg sm:text-xl font-black text-white font-display tracking-tight">
                CivicPulse
              </span>
              <span className="text-slate-500 font-light">/</span>
              <span className="text-base sm:text-lg font-bold text-civic-400 font-display">
                TrafficAssist
              </span>
            </div>
            <p className="text-[10px] text-slate-400 tracking-wider uppercase font-semibold">
              Civic & Traffic Incident Grid
            </p>
          </div>
        </div>

        {/* Center/Right: Role Switcher & Emergency Tools */}
        <div className="flex items-center gap-3">
          
          {/* ROLE SWITCHER TOGGLE */}
          <div className="p-1 rounded-2xl bg-slate-900 border border-slate-800 flex items-center shadow-inner">
            <button
              type="button"
              onClick={() => onRoleChange('citizen')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                currentRole === 'citizen'
                  ? 'bg-civic-600 text-white shadow-md shadow-civic-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Citizen View</span>
            </button>

            <button
              type="button"
              onClick={() => onRoleChange('authority')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                currentRole === 'authority'
                  ? 'bg-gradient-to-r from-blue-700 to-indigo-600 text-white shadow-md shadow-blue-700/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5 text-amber-300" />
              <span>Authority Dashboard</span>
            </button>
          </div>

          {/* Emergency SOS Hotline Button */}
          <button
            type="button"
            onClick={onOpenSOS}
            className="p-2.5 sm:px-3.5 sm:py-2 rounded-2xl bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/40 text-rose-300 text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
            title="Emergency SOS Hotline (112)"
          >
            <PhoneCall className="w-4 h-4 text-rose-400 animate-pulse" />
            <span className="hidden md:inline">Emergency SOS (112)</span>
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className="w-10 h-10 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white flex items-center justify-center transition relative"
              title="Recent Dispatches"
            >
              <Bell className="w-4 h-4" />
              {activeAlertsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-slate-950">
                  {activeAlertsCount}
                </span>
              )}
            </button>

            {/* Notifications Popover */}
            {notificationsOpen && (
              <div className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-4 space-y-3 z-50 animate-slide-up">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    Recent Grid Alerts ({recentAlerts.length})
                  </span>
                  <span className="text-[10px] text-civic-400 font-mono">Live Dispatch</span>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {recentAlerts.map(inc => (
                    <div key={inc.id} className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-civic-400">#{inc.id}</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-300">
                          {inc.status}
                        </span>
                      </div>
                      <p className="text-slate-200 font-medium line-clamp-1">{inc.title}</p>
                      <p className="text-[10px] text-slate-400 truncate">{inc.location?.address}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* AUTHENTICATION: Sign In or User Profile */}
          {currentUser ? (
            <div className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-slate-900 border border-slate-800 text-xs">
              <div className="w-6 h-6 rounded-full bg-civic-500/20 text-civic-400 flex items-center justify-center font-bold">
                {currentUser.name ? currentUser.name[0].toUpperCase() : 'U'}
              </div>
              <span className="text-slate-200 font-medium hidden sm:inline">{currentUser.name}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="text-slate-400 hover:text-rose-400 p-1 transition ml-1"
                title="Sign Out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsLoginOpen(true)}
              className="px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 hover:text-white text-xs font-bold flex items-center gap-1.5 transition shadow-sm"
            >
              <LogIn className="w-4 h-4 text-civic-400" />
              <span className="hidden sm:inline">Sign In</span>
            </button>
          )}

        </div>
      </div>

      {/* Login Modal Popup */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onLoginSuccess={(user) => setCurrentUser(user)}
      />
    </header>
  );
}