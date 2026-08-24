import React from 'react';
import { ShieldCheck, PhoneCall, Heart, MapPin, Radio, Shield, RefreshCw } from 'lucide-react';
import { resetToDefaultData } from '../utils/storage';

export default function Footer({ onOpenSOS }) {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950 text-slate-400 text-xs py-10 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Col 1: Brand */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-civic-600 flex items-center justify-center text-white font-bold">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <span className="text-base font-bold text-white font-display">CivicPulse Grid</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Unified digital infrastructure connecting citizens, traffic police, municipal authorities, and rapid emergency services.
            </p>
          </div>

          {/* Col 2: Emergency Numbers */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Emergency Hotlines
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li>• National Helpline: <strong className="text-rose-400 font-mono">112</strong></li>
              <li>• Traffic Police Control: <strong className="text-civic-400 font-mono">103 / 100</strong></li>
              <li>• Ambulance Trauma Care: <strong className="text-emerald-400 font-mono">108</strong></li>
              <li>• Fire & Rescue Squad: <strong className="text-amber-400 font-mono">101</strong></li>
            </ul>
          </div>

          {/* Col 3: Resolution Standards */}
          <div className="space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Response SLAs
            </h4>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li>• Critical Collisions: <strong>5 - 15 Mins</strong></li>
              <li>• Traffic Obstructions: <strong>Within 1 Hour</strong></li>
              <li>• Road Hazards & Potholes: <strong>24 - 48 Hours</strong></li>
              <li>• Streetlights & Signals: <strong>Same Day Repair</strong></li>
            </ul>
          </div>

          {/* Col 4: Quick Actions */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              System Controls
            </h4>
            <button
              type="button"
              onClick={onOpenSOS}
              className="w-full py-2 px-3 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/40 text-rose-300 font-bold text-xs flex items-center justify-center gap-1.5 transition"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Launch Emergency SOS</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Reset all demo tickets and state to initial default?')) {
                  resetToDefaultData();
                }
              }}
              className="w-full py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs flex items-center justify-center gap-1.5 transition"
            >
              <RefreshCw className="w-3.5 h-3.5 text-civic-400" />
              <span>Reset Demo Incidents</span>
            </button>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500">
          <div>
            © 2026 CivicPulse & TrafficAssist Platform. All rights reserved.
          </div>
          <div className="flex items-center gap-4">
            <span>256-bit Encrypted Telemetry</span>
            <span>•</span>
            <span>Real-time GPS Dispatch</span>
            <span>•</span>
            <span>Public Civic Grid</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
