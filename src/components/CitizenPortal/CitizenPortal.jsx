import React, { useState } from 'react';
import { PlusCircle, Search, Map, FolderKanban, ShieldAlert, Sparkles, CheckCircle2 } from 'lucide-react';
import ReportGrievanceForm from './ReportGrievanceForm';
import TrackComplaint from './TrackComplaint';
import LiveCityMap from './LiveCityMap';
import MyReports from './MyReports';
import TicketSuccessModal from './TicketSuccessModal';
import EmergencySOSModal from '../Common/EmergencySOSModal';

export default function CitizenPortal({ defaultTab = 'report', initialTrackId = '' }) {
  const [activeTab, setActiveTab] = useState(defaultTab); // 'report', 'track', 'map', 'my-reports'
  const [trackTicketId, setTrackTicketId] = useState(initialTrackId);
  const [submittedIncident, setSubmittedIncident] = useState(null);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showSOSModal, setShowSOSModal] = useState(false);

  const handleSuccessSubmit = (incident) => {
    setSubmittedIncident(incident);
    setShowSuccessModal(true);
  };

  const handleTrackTicket = (ticketId) => {
    setTrackTicketId(ticketId);
    setShowSuccessModal(false);
    setActiveTab('track');
  };

  const handleReportAccidentFromSOS = () => {
    setActiveTab('report');
  };

  return (
    <div className="w-full space-y-6">
      
      {/* Sub-Navigation Tabs */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 overflow-x-auto">
        <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-900/90 border border-slate-800/90 backdrop-blur-md">
          
          <button
            type="button"
            onClick={() => setActiveTab('report')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
              activeTab === 'report'
                ? 'bg-civic-600 text-white shadow-lg shadow-civic-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            <span>Report Grievance</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('track')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
              activeTab === 'track'
                ? 'bg-civic-600 text-white shadow-lg shadow-civic-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Search className="w-4 h-4" />
            <span>Track Complaint</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('map')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
              activeTab === 'map'
                ? 'bg-civic-600 text-white shadow-lg shadow-civic-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Map className="w-4 h-4" />
            <span>Live City Map</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('my-reports')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
              activeTab === 'my-reports'
                ? 'bg-civic-600 text-white shadow-lg shadow-civic-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <FolderKanban className="w-4 h-4" />
            <span>My Submissions</span>
          </button>
        </div>

        {/* Rapid SOS Trigger */}
        <button
          type="button"
          onClick={() => setShowSOSModal(true)}
          className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-600/20 hover:bg-rose-600/30 border border-rose-500/40 text-rose-300 hover:text-rose-200 text-xs font-bold transition flex-shrink-0"
        >
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
          <span>Emergency SOS (112)</span>
        </button>
      </div>

      {/* Main Tab Content */}
      <div className="w-full">
        {activeTab === 'report' && (
          <ReportGrievanceForm
            onSuccessSubmit={handleSuccessSubmit}
            onOpenSOS={() => setShowSOSModal(true)}
          />
        )}

        {activeTab === 'track' && (
          <TrackComplaint
            initialTicketId={trackTicketId}
            onReportNew={() => setActiveTab('report')}
          />
        )}

        {activeTab === 'map' && (
          <LiveCityMap
            onSelectIncidentToTrack={(id) => {
              setTrackTicketId(id);
              setActiveTab('track');
            }}
          />
        )}

        {activeTab === 'my-reports' && (
          <MyReports
            onTrackTicket={(id) => {
              setTrackTicketId(id);
              setActiveTab('track');
            }}
            onReportNew={() => setActiveTab('report')}
          />
        )}
      </div>

      {/* Success Modal */}
      <TicketSuccessModal
        incident={submittedIncident}
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        onTrackTicket={handleTrackTicket}
      />

      {/* Emergency SOS Modal */}
      <EmergencySOSModal
        isOpen={showSOSModal}
        onClose={() => setShowSOSModal(false)}
        onQuickReportAccident={handleReportAccidentFromSOS}
      />
    </div>
  );
}
