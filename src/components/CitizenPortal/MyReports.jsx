import React, { useState, useEffect } from 'react';
import { 
  FileText, Clock, MapPin, ArrowRight, ShieldCheck, CheckCircle2, 
  Truck, AlertCircle, PlusCircle, ExternalLink, RefreshCw 
} from 'lucide-react';
import { getStoredIncidents, getUserTicketIds } from '../../utils/storage';

export default function MyReports({ onTrackTicket, onReportNew }) {
  const [userIncidents, setUserIncidents] = useState([]);

  // FIX: Make loadUserReports asynchronous to wait for the backend database
  const loadUserReports = async () => {
    try {
      const all = await getStoredIncidents();
      const userIds = await getUserTicketIds();
      
      const validUserIds = userIds || [];

      // Filter for only this user's tickets and normalize the ID name
      const filtered = all
        .filter(inc => validUserIds.includes(inc.ticketId) || validUserIds.includes(inc.id))
        .map(inc => ({
          ...inc,
          id: inc.ticketId || inc.id
        }));

      setUserIncidents(filtered);
    } catch (error) {
      console.error("Error loading user reports from server:", error);
      setUserIncidents([]);
    }
  };

  useEffect(() => {
    loadUserReports();
    window.addEventListener('civicpulse_data_changed', loadUserReports);
    return () => window.removeEventListener('civicpulse_data_changed', loadUserReports);
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-12">
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-500/20 text-purple-400 border border-purple-500/30 uppercase tracking-wider">
              Citizen Activity Hub
            </span>
            <span className="text-slate-500 text-xs">• Saved Submissions</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display mt-1.5">
            My Submitted Grievances
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Review status updates, assigned authorities, and dispatch timeline for reports submitted from your device.
          </p>
        </div>

        <button
          type="button"
          onClick={onReportNew}
          className="px-4 py-2.5 rounded-2xl bg-civic-600 hover:bg-civic-500 text-white text-xs font-bold flex items-center gap-2 transition shadow-lg shadow-civic-600/20 self-start sm:self-auto flex-shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>File New Report</span>
        </button>
      </div>

      {userIncidents.length === 0 ? (
        <div className="p-12 rounded-3xl bg-slate-900 border border-slate-800 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-800 text-slate-400 mx-auto flex items-center justify-center">
            <FileText className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-white">No Reports Filed Yet</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            You haven't filed any traffic or civic grievances in this session yet. Submit a grievance to track it here.
          </p>
          <button
            type="button"
            onClick={onReportNew}
            className="px-5 py-2.5 rounded-xl bg-civic-600 hover:bg-civic-500 text-white text-xs font-bold inline-flex items-center gap-2"
          >
            <span>Report First Issue</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="space-y-3.5">
          {userIncidents.map((inc) => {
            const isCritical = inc.urgency === 'Critical/Accident';
            const isResolved = inc.status === 'Resolved';
            return (
              <div
                key={inc.id}
                className="p-5 rounded-2xl bg-slate-900/80 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 transition flex flex-col md:flex-row md:items-center justify-between gap-4 group"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-mono font-bold text-civic-400">
                      #{inc.id}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                      isResolved
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                        : (inc.status === 'In Progress' || inc.status === 'Action In Progress')
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        : 'bg-civic-500/20 text-civic-300 border-civic-500/40'
                    }`}>
                      {inc.status}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">
                      {inc.category}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white group-hover:text-civic-300 transition">
                    {inc.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1 truncate max-w-[280px]">
                      <MapPin className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
                      {inc.location?.address}
                    </span>
                    <span className="flex items-center gap-1 font-mono text-[11px]">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      {new Date(inc.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onTrackTicket(inc.id)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-civic-600 text-slate-200 hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition self-start md:self-auto flex-shrink-0"
                >
                  <span>Track Status</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}