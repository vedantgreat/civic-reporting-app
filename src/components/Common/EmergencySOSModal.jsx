import React, { useState } from 'react';
import { PhoneCall, AlertOctagon, X, ShieldAlert, HeartPulse, Flame, Radio, CheckCircle2 } from 'lucide-react';

const EMERGENCY_SERVICES = [
  {
    name: 'National Emergency Helpline',
    number: '112',
    desc: 'All-in-one Police, Fire & Medical Unified Helpline',
    icon: PhoneCall,
    color: 'from-rose-600 to-red-700',
    borderColor: 'border-red-500/50'
  },
  {
    name: 'Traffic Police Rapid Control Room',
    number: '103 / 100',
    desc: 'For immediate accident clearance, gridlocks & towing',
    icon: ShieldAlert,
    color: 'from-blue-600 to-indigo-700',
    borderColor: 'border-blue-500/50'
  },
  {
    name: 'Ambulance & Medical Trauma Response',
    number: '108',
    desc: 'Emergency paramedics and trauma center dispatch',
    icon: HeartPulse,
    color: 'from-emerald-600 to-teal-700',
    borderColor: 'border-emerald-500/50'
  },
  {
    name: 'Fire & Highway Rescue Squad',
    number: '101',
    desc: 'Heavy vehicle extraction & hazardous chemical spills',
    icon: Flame,
    color: 'from-amber-600 to-orange-700',
    borderColor: 'border-amber-500/50'
  }
];

export default function EmergencySOSModal({ isOpen, onClose, onQuickReportAccident }) {
  const [copiedNumber, setCopiedNumber] = useState(null);

  if (!isOpen) return null;

  const handleCopy = (num) => {
    navigator.clipboard.writeText(num);
    setCopiedNumber(num);
    setTimeout(() => setCopiedNumber(null), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="relative max-w-xl w-full bg-slate-900 border border-rose-500/50 rounded-2xl shadow-2xl overflow-hidden animate-slide-up">
        {/* Urgent Header */}
        <div className="bg-gradient-to-r from-rose-900/90 to-red-950 px-6 py-4 border-b border-rose-500/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-600/30 border border-rose-400/40 flex items-center justify-center text-rose-400 animate-pulse">
              <AlertOctagon className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white font-display">Emergency Dispatch & SOS</h2>
              <p className="text-xs text-rose-200/80">Immediate Life Safety & Critical Police Lines</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-rose-300 hover:text-white hover:bg-rose-800/40 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-200 flex items-start gap-2.5">
            <Radio className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5 animate-pulse" />
            <div>
              <strong>For active accidents involving injuries or fire:</strong> Call the emergency helpline immediately. Control rooms dispatch the nearest patrolling PCR vans within 3-8 minutes.
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {EMERGENCY_SERVICES.map((srv, idx) => {
              const Icon = srv.icon;
              const isCopied = copiedNumber === srv.number;
              return (
                <div
                  key={idx}
                  className={`p-4 rounded-xl bg-slate-950/70 border ${srv.borderColor} flex flex-col justify-between gap-3 hover:bg-slate-950 transition group`}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-slate-800 text-white flex-shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-100 leading-snug">{srv.name}</h3>
                      <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">{srv.desc}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                    <span className="text-xl font-bold font-mono text-white tracking-wider">
                      {srv.number}
                    </span>
                    <a
                      href={`tel:${srv.number.replace(/\s+/g, '')}`}
                      onClick={() => handleCopy(srv.number)}
                      className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold flex items-center gap-1.5 transition shadow"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>{isCopied ? 'Calling...' : 'Call Now'}</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick Accident Grievance Pre-fill Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onQuickReportAccident) onQuickReportAccident();
              }}
              className="w-full py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-2 transition"
            >
              <AlertOctagon className="w-4 h-4 text-rose-400" />
              <span>Or File Instant Digital Accident Grievance (With GPS & Photos)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
