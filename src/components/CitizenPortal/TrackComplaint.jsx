import React, { useState, useEffect } from 'react';
import { 
  Search, ShieldCheck, CheckCircle2, Truck, FileText, Clock, AlertCircle, 
  MapPin, User, MessageSquare, Send, ArrowRight, ExternalLink, Calendar,
  Share2, RefreshCw, Car, Ban, AlertTriangle, Construction, Eye
} from 'lucide-react';
import { STATUS_STAGES } from '../../constants/initialData';
import { getStoredIncidents, addCitizenFeedback, getUserTicketIds } from '../../utils/storage';
import MediaLightbox from '../Common/MediaLightbox';

export default function TrackComplaint({ initialTicketId = '', onReportNew }) {
  const [searchId, setSearchId] = useState(initialTicketId || 'TRF-98214');
  const [activeIncident, setActiveIncident] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [isSendingComment, setIsSendingComment] = useState(false);
  const [previewMedia, setPreviewMedia] = useState(null);
  const [recentTickets, setRecentTickets] = useState([]);

  // FIX 1: Make loadTicket asynchronous to wait for the backend database
  const loadTicket = async (id) => {
    if (!id) return;
    const cleanId = id.trim().replace(/^#/, '').toUpperCase();
    
    try {
      const all = await getStoredIncidents();
      
      // We look for either ticketId (backend) or id (frontend)
      const found = all.find(inc => (inc.ticketId || inc.id).toUpperCase() === cleanId);
      
      if (found) {
        // Normalize the ID just like we did in AuthorityDashboard
        setActiveIncident({
          ...found,
          id: found.ticketId || found.id
        });
        setNotFound(false);
      } else {
        setActiveIncident(null);
        setNotFound(true);
      }
    } catch (error) {
      console.error("Error fetching ticket from server:", error);
      setActiveIncident(null);
      setNotFound(true);
    }
  };

  // FIX 2: Initialize asynchronously on component mount
  useEffect(() => {
    const initializeTracker = async () => {
      try {
        const myIds = await getUserTicketIds();
        setRecentTickets(myIds || []);

        const targetId = initialTicketId || (myIds && myIds.length > 0 ? myIds[0] : 'TRF-98214');
        setSearchId(targetId);
        await loadTicket(targetId);
      } catch (error) {
        console.error("Error initializing tracker:", error);
      }
    };

    initializeTracker();

    const handleDataChange = () => {
      if (searchId) loadTicket(searchId);
    };
    window.addEventListener('civicpulse_data_changed', handleDataChange);
    return () => window.removeEventListener('civicpulse_data_changed', handleDataChange);
  }, [initialTicketId]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadTicket(searchId);
  };

  // FIX 3: Make adding comments asynchronous so it saves permanently
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !activeIncident) return;
    
    setIsSendingComment(true);
    try {
      await addCitizenFeedback(activeIncident.id, newComment.trim(), activeIncident.citizen?.name || 'Citizen');
      await loadTicket(activeIncident.id); // Refresh to get the new comment from the server
      setNewComment('');
    } catch (error) {
      console.error("Error sending comment to server:", error);
    } finally {
      setIsSendingComment(false);
    }
  };

  const getStageIndex = (status) => {
    const map = { 'Reported': 0, 'Pending': 0, 'Under Review': 1, 'Verified': 1, 'In Progress': 2, 'Action In Progress': 2, 'Resolved': 3, 'Rejected': -1 };
    return map[status] !== undefined ? map[status] : 0;
  };

  const currentStageIdx = activeIncident ? getStageIndex(activeIncident.status) : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in pb-12">
      {/* Search Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 uppercase tracking-wider">
              Live Grievance Tracker
            </span>
            <span className="text-slate-500 text-xs">• Real-Time Grid Synchronization</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display mt-1.5">
            Track Grievance Status & Response
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Enter your unique Ticket ID to see real-time officer dispatch, timeline logs, and official resolution updates.
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <input
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="Enter Ticket ID (e.g. TRF-98214)"
              className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-slate-950 border border-slate-800 text-slate-100 font-mono text-sm uppercase placeholder-slate-500 focus:outline-none focus:border-civic-500 transition shadow-inner"
            />
            <Search className="w-5 h-5 text-slate-500 absolute left-3.5 top-3.5" />
          </div>
          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-civic-600 hover:bg-civic-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-civic-600/20 flex-shrink-0"
          >
            <Search className="w-4 h-4" />
            <span>Lookup Ticket</span>
          </button>
        </form>

        {/* Recent Quick Click Badges */}
        {recentTickets.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-800/80">
            <span className="text-[11px] font-semibold text-slate-400">Quick Test Tickets:</span>
            {recentTickets.slice(0, 5).map((tid) => (
              <button
                key={tid}
                type="button"
                onClick={() => {
                  setSearchId(tid);
                  loadTicket(tid);
                }}
                className={`text-xs px-3 py-1 rounded-full font-mono transition ${
                  searchId.toUpperCase() === tid.toUpperCase()
                    ? 'bg-civic-500/20 text-civic-300 border border-civic-500/50'
                    : 'bg-slate-950 hover:bg-slate-800 text-slate-400 border border-slate-800'
                }`}
              >
                #{tid}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* If Ticket Not Found */}
      {notFound && (
        <div className="p-8 rounded-3xl bg-slate-900 border border-rose-500/30 text-center space-y-3 animate-fade-in">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/20 text-rose-400 mx-auto flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white">Ticket Not Found</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            No incident matching ID <span className="font-mono text-rose-400 font-bold">"{searchId}"</span> was found in the central database. Please check the spelling or file a new report.
          </p>
          <button
            type="button"
            onClick={onReportNew}
            className="px-4 py-2 rounded-xl bg-civic-600 hover:bg-civic-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition mt-2"
          >
            <span>File New Grievance</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Active Incident View */}
      {activeIncident && (
        <div className="space-y-6">
          
          {/* Main Progress Timeline Card */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6">
            
            {/* Header info */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl font-black font-mono text-civic-400">
                    #{activeIncident.id}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                    activeIncident.status === 'Resolved'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : (activeIncident.status === 'In Progress' || activeIncident.status === 'Action In Progress')
                      ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      : 'bg-civic-500/20 text-civic-300 border-civic-500/40'
                  }`}>
                    {activeIncident.status}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                    activeIncident.urgency === 'Critical/Accident'
                      ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30 animate-pulse'
                      : 'bg-slate-800 text-slate-300 border border-slate-700'
                  }`}>
                    {activeIncident.urgency} Priority
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-white mt-2">
                  {activeIncident.title}
                </h2>
              </div>

              <div className="text-left md:text-right text-xs text-slate-400 space-y-1">
                <div>Logged: <span className="text-slate-200 font-medium">{new Date(activeIncident.createdAt).toLocaleString()}</span></div>
                <div>Last Grid Update: <span className="text-civic-400 font-mono">{new Date(activeIncident.updatedAt).toLocaleTimeString()}</span></div>
              </div>
            </div>

            {/* VISUAL 4-STAGE TIMELINE */}
            <div className="py-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-6">
                Resolution Workflow Pipeline
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 sm:gap-2 relative">
                {STATUS_STAGES.map((stage, idx) => {
                  const isCompleted = idx <= currentStageIdx;
                  const isCurrent = idx === currentStageIdx;
                  
                  return (
                    <div key={stage.id} className="flex flex-col relative group">
                      {/* Top Step Icon + Connecting Line */}
                      <div className="flex items-center mb-3">
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all ${
                          isCurrent
                            ? 'bg-civic-500 text-white shadow-lg shadow-civic-500/40 ring-4 ring-civic-500/20'
                            : isCompleted
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                            : 'bg-slate-950 text-slate-600 border border-slate-800'
                        }`}>
                          {stage.id === 'Reported' && <FileText className="w-5 h-5" />}
                          {stage.id === 'Verified' && <CheckCircle2 className="w-5 h-5" />}
                          {stage.id === 'Action In Progress' && <Truck className="w-5 h-5" />}
                          {stage.id === 'Resolved' && <ShieldCheck className="w-5 h-5" />}
                        </div>

                        {/* Progress track bar between nodes */}
                        {idx < STATUS_STAGES.length - 1 && (
                          <div className={`hidden sm:block flex-1 h-1 mx-2 rounded-full ${
                            idx < currentStageIdx ? 'bg-emerald-500/60' : 'bg-slate-800'
                          }`} />
                        )}
                      </div>

                      {/* Stage info */}
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className={`text-xs font-bold ${isCurrent ? 'text-civic-400' : isCompleted ? 'text-slate-200' : 'text-slate-500'}`}>
                            {stage.label}
                          </span>
                          {isCurrent && <span className="w-1.5 h-1.5 rounded-full bg-civic-400 animate-ping" />}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                          {stage.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Department Action Banner */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-civic-400" /> Assigned Control & Field Response
                </span>
                <span className="text-xs font-semibold text-civic-400">
                  {activeIncident.assignedUnit || 'Dispatching Unit...'}
                </span>
              </div>
              <p className="text-xs text-slate-300 italic bg-slate-900/90 p-3 rounded-xl border border-slate-800">
                "{activeIncident.authorityRemarks || 'Grievance under review at central dispatch desk.'}"
              </p>
            </div>

            {/* Incident Key Meta Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Location & Map Details
                </span>
                <div className="flex items-start gap-2 text-slate-200">
                  <MapPin className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">{activeIncident.location?.address}</p>
                    {activeIncident.location?.landmark && (
                      <p className="text-[11px] text-slate-400 mt-0.5">Landmark: {activeIncident.location.landmark}</p>
                    )}
                    <p className="text-[11px] text-civic-400 font-mono mt-1">
                      Coordinates: {activeIncident.location?.coordinates?.lat}° N, {activeIncident.location?.coordinates?.lng}° E
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 space-y-2.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                  Incident Category & Vehicle
                </span>
                <div className="space-y-1.5 text-slate-300">
                  <p><strong>Category:</strong> {activeIncident.category} ({activeIncident.subcategory || 'General'})</p>
                  {activeIncident.vehicleDetails?.plateNumber && (
                    <p>
                      <strong>Target Vehicle:</strong>{' '}
                      <span className="font-mono text-amber-300 bg-amber-950/40 px-1.5 py-0.5 rounded border border-amber-500/30">
                        {activeIncident.vehicleDetails.plateNumber}
                      </span>
                    </p>
                  )}
                  <p><strong>Reporting Mode:</strong> {activeIncident.citizen?.isAnonymous ? 'Anonymous Citizen' : `${activeIncident.citizen?.name || 'Citizen'} (${activeIncident.citizen?.phone || 'Verified'})`}</p>
                </div>
              </div>
            </div>

            {/* Media Evidence Gallery */}
            {activeIncident.media && activeIncident.media.length > 0 && (
              <div className="space-y-2.5 pt-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                  Citizen Attached Evidence & Notes ({activeIncident.media.length})
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {activeIncident.media.map((item, idx) => (
                    <div key={idx} className="group relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 aspect-video">
                      {item.type === 'image' ? (
                        <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 text-slate-400 p-2 text-center">
                          <span className="text-[10px] font-semibold text-slate-300">{item.name}</span>
                          <span className="text-[9px] text-slate-500">{item.duration || 'Audio statement'}</span>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => setPreviewMedia(item)}
                        className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-1.5 text-white text-xs font-semibold"
                      >
                        <Eye className="w-4 h-4" />
                        <span>Inspect</span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Audit Trail Activity Log */}
            <div className="space-y-3 pt-4 border-t border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                Official Incident Audit Log
              </span>
              <div className="space-y-2.5">
                {activeIncident.timeline?.map((log, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 flex items-start justify-between gap-3 text-xs">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-200">{log.actor}</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 font-mono">
                          {log.status}
                        </span>
                      </div>
                      <p className="text-slate-300">{log.note}</p>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono flex-shrink-0">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Citizen Remarks / Conversation Thread */}
            <div className="space-y-3 pt-4 border-t border-slate-800">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-civic-400" /> Send Citizen Follow-Up / Remarks to Authority
              </span>

              {activeIncident.citizenFeedbackNotes && activeIncident.citizenFeedbackNotes.length > 0 && (
                <div className="space-y-2">
                  {activeIncident.citizenFeedbackNotes.map((note, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-civic-950/40 border border-civic-500/20 text-xs space-y-1">
                      <div className="flex items-center justify-between text-civic-300 font-semibold">
                        <span>{note.author}</span>
                        <span className="text-[10px] font-mono text-slate-500">{new Date(note.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-slate-200">{note.text}</p>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleAddComment} className="flex gap-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add additional details or reply to the dispatch team..."
                  className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:border-civic-500"
                />
                <button
                  type="submit"
                  disabled={isSendingComment || !newComment.trim()}
                  className="px-4 py-2.5 rounded-xl bg-civic-600 hover:bg-civic-500 disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </div>

          </div>
        </div>
      )}

      {/* Lightbox */}
      {previewMedia && (
        <MediaLightbox mediaItem={previewMedia} onClose={() => setPreviewMedia(null)} />
      )}
    </div>
  );
}