import React, { useState, useEffect } from 'react';
import { CheckCircle2, Copy, Check, ExternalLink, ArrowRight, ShieldCheck, Clock, MapPin, BellRing, Share2 } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function TicketSuccessModal({ incident, isOpen, onClose, onTrackTicket }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen) {
      // Trigger festive confetti
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {
        // ignore if canvas not supported
      }
    }
  }, [isOpen]);

  if (!isOpen || !incident) return null;

  const handleCopyTicket = () => {
    navigator.clipboard.writeText(incident.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isCritical = incident.urgency === 'Critical/Accident';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="relative max-w-lg w-full bg-slate-900 border border-emerald-500/40 rounded-2xl shadow-2xl overflow-hidden animate-slide-up">
        {/* Top Success Banner */}
        <div className="bg-gradient-to-r from-emerald-900/70 via-slate-900 to-slate-900 p-6 text-center border-b border-emerald-500/20">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 mx-auto flex items-center justify-center text-emerald-400 mb-3.5 shadow-inner">
            <CheckCircle2 className="w-9 h-9" />
          </div>
          <h2 className="text-2xl font-bold text-white font-display">Grievance Submitted!</h2>
          <p className="text-xs text-emerald-300/90 mt-1">
            Logged into Central Traffic & Municipal Command Grid
          </p>
        </div>

        {/* Ticket ID Box */}
        <div className="p-6 space-y-4">
          <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex flex-col items-center justify-center gap-2 text-center">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Your Unique Ticket Tracking ID
            </span>
            <div className="flex items-center gap-3">
              <span className="text-3xl font-extrabold font-mono text-civic-400 tracking-wider">
                {incident.id}
              </span>
              <button
                type="button"
                onClick={handleCopyTicket}
                className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white transition flex items-center gap-1.5 text-xs font-semibold"
                title="Copy Ticket ID"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <span className="text-[11px] text-slate-500">
              Save this ID to track live updates and authority remarks.
            </span>
          </div>

          {/* Details Summary Card */}
          <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-700/60 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Category:</span>
              <span className="font-semibold text-slate-200">{incident.category}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Location:</span>
              <span className="font-medium text-slate-300 truncate max-w-[240px]" title={incident.location?.address}>
                {incident.location?.address || 'City Coordinates'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Priority Level:</span>
              <span className={`px-2 py-0.5 rounded font-semibold text-[11px] ${
                isCritical 
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' 
                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
              }`}>
                {incident.urgency}
              </span>
            </div>
            <div className="flex items-center justify-between pt-1 border-t border-slate-700/60">
              <span className="text-slate-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-civic-400" /> Est. Response Time:
              </span>
              <span className="font-bold text-civic-300">
                {isCritical ? 'Within 5-15 mins (Emergency Unit)' : 'Within 1-3 Hours'}
              </span>
            </div>
          </div>

          {/* SMS & Dispatch Notice */}
          <div className="p-3 rounded-lg bg-civic-950/40 border border-civic-500/30 text-[11px] text-civic-200 flex items-start gap-2">
            <BellRing className="w-4 h-4 text-civic-400 flex-shrink-0 mt-0.5" />
            <div>
              <strong>Instant Control Room Dispatch:</strong> Traffic Police Command has received your location telemetry. You will receive updates as the field unit verifies and resolves the issue.
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition"
            >
              Close & New Report
            </button>
            <button
              type="button"
              onClick={() => onTrackTicket(incident.id)}
              className="py-2.5 px-4 rounded-xl bg-civic-600 hover:bg-civic-500 text-white font-semibold text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-civic-600/20"
            >
              <span>Track this Ticket</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
