import React, { useState } from 'react';
import { 
  X, ShieldCheck, MapPin, User, Clock, AlertTriangle, CheckCircle2, 
  Truck, FileText, Send, Eye, Phone, Volume2, Sparkles, Navigation,
  Share2, ChevronRight, AlertOctagon, Car, Ban, Construction, Play, Pause
} from 'lucide-react';
import { STATUS_STAGES, DEPARTMENTS_AND_UNITS } from '../../constants/initialData';
import { updateIncident } from '../../utils/storage';
import InteractiveMapPicker from '../Common/InteractiveMapPicker';
import MediaLightbox from '../Common/MediaLightbox';

const QUICK_REMARK_PRESETS = [
  'Patrol Unit #04 dispatched to the location with emergency beacon.',
  'Traffic diversion created via alternate service lane. Towing underway.',
  'e-Challan penalty generated against the identified vehicle for violation.',
  'Municipal road repair crew scheduled with hot-mix asphalt for immediate patching.',
  'Signal junction manual traffic warden posted. Issue successfully cleared.'
];

export default function IncidentDetailModal({ incident, isOpen, onClose, onIncidentUpdated }) {
  if (!isOpen || !incident) return null;

  const [status, setStatus] = useState(incident.status);
  const [assignedUnit, setAssignedUnit] = useState(incident.assignedUnit || DEPARTMENTS_AND_UNITS[0]);
  const [remarks, setRemarks] = useState(incident.authorityRemarks || '');
  const [customNote, setCustomNote] = useState('');
  const [previewMedia, setPreviewMedia] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const isCritical = incident.urgency === 'Critical/Accident';

  const handleApplyQuickRemark = (preset) => {
    setRemarks(preset);
  };

  const handleSaveChanges = (e) => {
    e.preventDefault();
    setIsSaving(true);

    setTimeout(() => {
      const updates = {
        status: status,
        assignedUnit: assignedUnit,
        authorityRemarks: remarks.trim()
      };

      const auditNote = customNote.trim() || `Official update by Control Room. Status set to ${status}. Assigned to: ${assignedUnit}.`;
      const updated = updateIncident(incident.id, updates, auditNote, 'Traffic Command (HQ)');
      
      setIsSaving(false);
      if (onIncidentUpdated) onIncidentUpdated(updated);
      onClose();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="relative max-w-4xl w-full max-h-[92vh] bg-slate-900 border border-slate-700/80 rounded-3xl shadow-2xl overflow-hidden flex flex-col animate-slide-up">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl font-mono font-black text-civic-400">
              #{incident.id}
            </span>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
              isCritical
                ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
            }`}>
              {incident.urgency}
            </span>
            <span className="text-xs text-slate-400 font-medium hidden sm:inline">
              Category: <strong className="text-slate-200">{incident.category}</strong>
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* Main Title & Description */}
          <div>
            <h2 className="text-xl font-bold text-white leading-snug">{incident.title}</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed bg-slate-950 p-4 rounded-2xl border border-slate-800">
              {incident.description}
            </p>
          </div>

          {/* Vehicle Info & Citizen Meta */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                Reporter Telemetry
              </span>
              <div className="space-y-1 text-slate-300">
                <p><strong>Name:</strong> {incident.citizen?.name || 'Anonymous'}</p>
                {incident.citizen?.phone && (
                  <p><strong>Phone:</strong> <span className="font-mono text-civic-400">{incident.citizen.phone}</span></p>
                )}
                <p><strong>Logged Time:</strong> <span className="font-mono">{new Date(incident.createdAt).toLocaleString()}</span></p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                Target Vehicle / Location Key
              </span>
              <div className="space-y-1 text-slate-300">
                {incident.vehicleDetails?.plateNumber ? (
                  <p>
                    <strong>Plate:</strong>{' '}
                    <span className="font-mono text-amber-300 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-500/40">
                      {incident.vehicleDetails.plateNumber}
                    </span>
                  </p>
                ) : (
                  <p className="text-slate-500 italic">No specific vehicle license plate noted</p>
                )}
                <p><strong>Zone:</strong> {incident.location?.zone || 'North District'}</p>
                <p><strong>Landmark:</strong> {incident.location?.landmark || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Evidence Media & Audio Voice Note */}
          {incident.media && incident.media.length > 0 && (
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                Citizen Submitted Evidence Media ({incident.media.length})
              </span>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {incident.media.map((item, idx) => {
                  if (item.type === 'audio') {
                    return (
                      <div key={idx} className="col-span-2 p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col justify-between gap-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Volume2 className="w-4 h-4 text-civic-400" />
                            <span className="text-xs font-bold text-slate-200">Citizen Voice Statement ({item.duration || '0:24'})</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setIsPlayingAudio(!isPlayingAudio);
                              if (!isPlayingAudio) setTimeout(() => setIsPlayingAudio(false), 3000);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-civic-600 hover:bg-civic-500 text-white text-xs font-semibold flex items-center gap-1"
                          >
                            {isPlayingAudio ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 ml-0.5" />}
                            <span>{isPlayingAudio ? 'Playing' : 'Listen'}</span>
                          </button>
                        </div>
                        {item.transcript && (
                          <p className="text-[11px] text-slate-300 italic bg-slate-900 p-2 rounded-lg border border-slate-800">
                            "{item.transcript}"
                          </p>
                        )}
                      </div>
                    );
                  }

                  return (
                    <div key={idx} className="group relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 aspect-video">
                      <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setPreviewMedia(item)}
                        className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-1 text-white text-xs font-semibold"
                      >
                        <Eye className="w-4 h-4" />
                        <span>Inspect Full Photo</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Mapped Location Preview */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Incident Location & Patrol Distance
              </span>
              <span className="text-xs text-civic-400 font-mono">
                {incident.location?.coordinates?.lat}° N, {incident.location?.coordinates?.lng}° E
              </span>
            </div>
            <InteractiveMapPicker
              selectedLocation={incident.location}
              isInteractive={false}
              heightClass="h-52"
              showPresets={false}
            />
          </div>

          {/* AUTHORITY CONTROL PANEL */}
          <form onSubmit={handleSaveChanges} className="p-5 rounded-2xl bg-slate-950 border border-civic-500/40 space-y-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-civic-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Department Dispatch & Resolution Controls
              </h3>
            </div>

            {/* Status & Unit Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                  Update Status Stage
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 font-semibold text-xs focus:border-civic-500"
                >
                  <option value="Reported">Reported (Intake)</option>
                  <option value="Verified">Verified (Confirmed by Control)</option>
                  <option value="Action In Progress">Action In Progress (Field Deployed)</option>
                  <option value="Resolved">Resolved (Cleared)</option>
                  <option value="Rejected">Rejected / Duplicate</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                  Assign Patrol Unit / Department
                </label>
                <select
                  value={assignedUnit}
                  onChange={(e) => setAssignedUnit(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-xs focus:border-civic-500"
                >
                  {DEPARTMENTS_AND_UNITS.map((dept, idx) => (
                    <option key={idx} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Official Authority Remarks Input */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-400">
                  Authority Remarks / Message to Citizen
                </label>
                <span className="text-[11px] text-slate-500">Visible on citizen tracker</span>
              </div>
              <textarea
                rows={2}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Type official department update for the citizen..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-xs focus:border-civic-500 resize-y"
              />

              {/* Quick Remark Presets */}
              <div className="pt-2 flex flex-wrap gap-1.5">
                <span className="text-[10px] font-semibold text-slate-500 self-center">Quick Templates:</span>
                {QUICK_REMARK_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleApplyQuickRemark(preset)}
                    className="text-[10px] px-2 py-0.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 transition"
                  >
                    Template {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            {/* Internal Audit Note */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Internal Audit Note (Logged into timeline)
              </label>
              <input
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="Optional audit log note (e.g. Officer Deshmukh verified at site)"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-100 text-xs focus:border-civic-500"
              />
            </div>

            {/* Modal Buttons */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="px-6 py-2.5 rounded-xl bg-civic-600 hover:bg-civic-500 text-white text-xs font-bold flex items-center gap-2 transition shadow-lg shadow-civic-600/30 disabled:opacity-50"
              >
                {isSaving ? (
                  <span>Updating Grid...</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Save & Dispatch Update</span>
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Timeline History */}
          <div className="space-y-2.5 pt-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              Timeline Audit Log ({incident.timeline?.length || 0})
            </span>
            <div className="space-y-2">
              {incident.timeline?.map((item, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 text-xs flex items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-200">{item.actor}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-civic-400 font-mono">
                        {item.status}
                      </span>
                    </div>
                    <p className="text-slate-400">{item.note}</p>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">
                    {new Date(item.timestamp).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* Lightbox for full photo inspect */}
      {previewMedia && (
        <MediaLightbox mediaItem={previewMedia} onClose={() => setPreviewMedia(null)} />
      )}
    </div>
  );
}
