import React, { useState, useEffect } from 'react';
import { 
  MapPin, AlertTriangle, Car, Ban, Construction, Gauge, ShieldAlert,
  ThumbsUp, Eye, CheckCircle2, Filter, Layers, Navigation, Radio
} from 'lucide-react';
import { CATEGORIES } from '../../constants/initialData';
import { getStoredIncidents, getBroadcastAlerts } from '../../utils/storage';
import InteractiveMapPicker from '../Common/InteractiveMapPicker';

export default function LiveCityMap({ onSelectIncidentToTrack }) {
  const [incidents, setIncidents] = useState([]);
  const [broadcasts, setBroadcasts] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [upvotedIds, setUpvotedIds] = useState({});

  // FIX: Make loadData asynchronous to properly query the backend API
  const loadData = async () => {
    try {
      const all = await getStoredIncidents();
      
      // Normalize IDs so markers line up correctly
      const fixedIncidents = (all || []).map(inc => ({
        ...inc,
        id: inc.ticketId || inc.id
      }));

      setIncidents(fixedIncidents);

      const fetchedBroadcasts = await getBroadcastAlerts();
      setBroadcasts(fetchedBroadcasts || []);
    } catch (error) {
      console.error("Error loading live city map data:", error);
      setIncidents([]);
      setBroadcasts([]);
    }
  };

  useEffect(() => {
    loadData();
    window.addEventListener('civicpulse_data_changed', loadData);
    return () => window.removeEventListener('civicpulse_data_changed', loadData);
  }, []);

  const filteredIncidents = categoryFilter === 'All' 
    ? incidents 
    : incidents.filter(i => i.category === categoryFilter);

  const handleUpvote = (id, e) => {
    e.stopPropagation();
    setUpvotedIds(prev => ({
      ...prev,
      [id]: (prev[id] || 0) + 1
    }));
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in pb-12">
      
      {/* Header Banner */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 uppercase tracking-wider flex items-center gap-1.5">
              <Radio className="w-3 h-3 animate-pulse" /> Live Telemetry
            </span>
            <span className="text-slate-500 text-xs">• Real-time Dispatch Map</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display mt-1.5">
            City Incident Grid & Public Alerts
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Explore verified road incidents, traffic bottlenecks, active diversions, and community reports.
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setCategoryFilter('All')}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
              categoryFilter === 'All'
                ? 'bg-civic-600 text-white border-civic-500'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            All ({incidents.length})
          </button>
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                categoryFilter === cat.id
                  ? 'bg-civic-600 text-white border-civic-500'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Broadcasts Ticker */}
      {broadcasts.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {broadcasts.map(bc => (
            <div 
              key={bc.id} 
              className={`p-4 rounded-2xl border flex items-start gap-3.5 ${
                bc.level === 'warning' 
                  ? 'bg-amber-950/30 border-amber-500/40 text-amber-200' 
                  : 'bg-civic-950/30 border-civic-500/40 text-civic-200'
              }`}
            >
              <div className="p-2 rounded-xl bg-slate-900/80 flex-shrink-0">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">{bc.title}</h4>
                  <span className="text-[10px] font-mono opacity-60">Live Advisory</span>
                </div>
                <p className="text-xs leading-relaxed opacity-90">{bc.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Interactive Map View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Main Interactive SVG Map */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-2xl">
            <InteractiveMapPicker
              selectedLocation={selectedIncident ? selectedIncident.location : null}
              existingMarkers={filteredIncidents}
              onMarkerClick={(inc) => setSelectedIncident(inc)}
              isInteractive={false}
              heightClass="h-96"
              showPresets={false}
            />
          </div>
        </div>

        {/* Right Col: Selected Incident Card or Active Incident Feed */}
        <div className="space-y-4">
          {selectedIncident ? (
            <div className="bg-slate-900/90 border border-civic-500/50 rounded-3xl p-5 shadow-2xl space-y-4 animate-fade-in">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-civic-400">#{selectedIncident.id}</span>
                <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                  selectedIncident.urgency === 'Critical/Accident' 
                    ? 'bg-rose-500/20 text-rose-400 border-rose-500/30' 
                    : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                }`}>
                  {selectedIncident.urgency}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white leading-snug">{selectedIncident.title}</h3>
                <p className="text-xs text-slate-400 mt-1">{selectedIncident.description}</p>
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                <p className="text-slate-300"><strong>Location:</strong> {selectedIncident.location?.address}</p>
                <p className="text-civic-400"><strong>Status:</strong> {selectedIncident.status}</p>
                {selectedIncident.assignedUnit && (
                  <p className="text-slate-400"><strong>Unit:</strong> {selectedIncident.assignedUnit}</p>
                )}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={(e) => handleUpvote(selectedIncident.id, e)}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition"
                >
                  <ThumbsUp className="w-3.5 h-3.5 text-civic-400" />
                  <span>Confirm Issue ({ (upvotedIds[selectedIncident.id] || 4) })</span>
                </button>

                <button
                  type="button"
                  onClick={() => onSelectIncidentToTrack(selectedIncident.id)}
                  className="px-4 py-1.5 rounded-xl bg-civic-600 hover:bg-civic-500 text-white text-xs font-bold transition flex items-center gap-1"
                >
                  <span>Track Full Ticket</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-5 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                Active Verified Incidents ({filteredIncidents.length})
              </span>
              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {filteredIncidents.map(inc => (
                  <div
                    key={inc.id}
                    onClick={() => setSelectedIncident(inc)}
                    className="p-3 rounded-xl bg-slate-950 hover:bg-slate-800/80 border border-slate-800/80 cursor-pointer transition space-y-1.5 group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono font-bold text-civic-400 group-hover:underline">
                        #{inc.id}
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 text-slate-300">
                        {inc.category}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-200 line-clamp-1">{inc.title}</p>
                    <p className="text-[11px] text-slate-400 truncate">{inc.location?.address}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}