import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, Clock, CheckCircle2, Search,
  LayoutGrid, Table, Map, Eye, Megaphone, RefreshCw,
  Truck, ShieldCheck, ChevronRight, MapPin, Download
} from 'lucide-react';
import { CATEGORIES, URGENCY_LEVELS } from '../../constants/initialData';
import { getStoredIncidents, updateIncident, resetToDefaultData } from '../../utils/storage';
import IncidentDetailModal from './IncidentDetailModal';
import DepartmentBroadcastModal from './DepartmentBroadcastModal';
import InteractiveMapPicker from '../Common/InteractiveMapPicker';

// --- LOOPHOLE FIX: AUTO-ESCALATION CHECKER ---
const checkEscalation = (rawTime, status) => {
  if (status !== 'Pending') return null;
  if (!rawTime) return null;

  const ticketDate = new Date(rawTime);
  if (isNaN(ticketDate.getTime())) return null;

  const now = new Date();
  const hoursElapsed = (now.getTime() - ticketDate.getTime()) / (1000 * 60 * 60);

  if (hoursElapsed > 24) {
    return { 
      label: '⚠️ Auto-Escalated', 
      color: 'text-rose-400 font-extrabold animate-pulse bg-rose-500/20 px-2 py-0.5 rounded border border-rose-500/40 text-[10px] uppercase tracking-wider block mb-1 text-center' 
    };
  }
  return null;
};

export default function AuthorityDashboard() {
  const [incidents, setIncidents] = useState([]);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [urgencyFilter, setUrgencyFilter] = useState('All');
  const [sortBy, setSortBy] = useState('newest'); 
  const [viewMode, setViewMode] = useState('table'); 
  const [quickFilterCard, setQuickFilterCard] = useState(null); 

  const loadIncidents = async () => {
    try {
      const data = await getStoredIncidents();
      const fixedData = data.map(incident => ({
        ...incident,
        id: incident.ticketId || incident.id
      }));
      setIncidents(fixedData || []);
    } catch (error) {
      console.error("Error fetching incidents from backend:", error);
      setIncidents([]);
    }
  };

  useEffect(() => {
    loadIncidents();
    window.addEventListener('civicpulse_data_changed', loadIncidents);
    return () => window.removeEventListener('civicpulse_data_changed', loadIncidents);
  }, []);

  const handleInlineStatusChange = async (id, newStatus, e) => {
    e.stopPropagation();
    try {
      await updateIncident(
        id, 
        { status: newStatus }, 
        `Quick status change by Authority Control to "${newStatus}".`, 
        'Control Room Officer'
      );
      loadIncidents(); 
    } catch (error) {
      console.error("Error updating incident status:", error);
    }
  };

  // Metrics Calculations
  const totalCount = incidents.length;
  const criticalCount = incidents.filter(i => i.urgency === 'Critical/Accident' && i.status !== 'Resolved').length;
  const pendingCount = incidents.filter(i => i.status === 'Pending' || i.status === 'Under Review').length;
  const inProgressCount = incidents.filter(i => i.status === 'In Progress').length;
  const resolvedCount = incidents.filter(i => i.status === 'Resolved').length;
  const resolutionRate = totalCount > 0 ? Math.round((resolvedCount / totalCount) * 100) : 0;

  // Filtered and Sorted Incidents
  const filteredIncidents = incidents.filter(inc => {
    if (quickFilterCard === 'critical' && (inc.urgency !== 'Critical/Accident' || inc.status !== 'Resolved')) return false;
    if (quickFilterCard === 'pending' && inc.status !== 'Pending' && inc.status !== 'Under Review') return false;
    if (quickFilterCard === 'resolved' && inc.status !== 'Resolved') return false;
    if (categoryFilter !== 'All' && inc.category !== categoryFilter) return false;
    if (statusFilter !== 'All' && inc.status !== statusFilter) return false;
    if (urgencyFilter !== 'All' && inc.urgency !== urgencyFilter) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchId = (inc.id || '').toLowerCase().includes(q);
      const matchTitle = (inc.title || '').toLowerCase().includes(q);
      const matchDesc = (inc.description || '').toLowerCase().includes(q);
      const matchLoc = (inc.location?.address || '').toLowerCase().includes(q);
      const matchReporter = (inc.citizen?.name || '').toLowerCase().includes(q);
      const matchPlate = (inc.vehicleDetails?.plateNumber || '').toLowerCase().includes(q);
      return matchId || matchTitle || matchDesc || matchLoc || matchReporter || matchPlate;
    }

    return true;
  }).sort((a, b) => {
    const timeA = new Date(a.createdAt || a.timestamp || 0).getTime();
    const timeB = new Date(b.createdAt || b.timestamp || 0).getTime();
    if (sortBy === 'newest') return timeB - timeA;
    if (sortBy === 'oldest') return timeA - timeB;
    if (sortBy === 'urgency') {
      const rank = { 'Critical/Accident': 3, 'Medium': 2, 'Low': 1 };
      return (rank[b.urgency] || 0) - (rank[a.urgency] || 0);
    }
    return 0;
  });

  const handleOpenIncident = (inc) => {
    setSelectedIncident(inc);
    setShowDetailModal(true);
  };

  const handleExportCSV = () => {
    const headers = ['Ticket ID', 'Title', 'Category', 'Urgency', 'Status', 'Location', 'Reporter', 'Created At'];
    const rows = filteredIncidents.map(i => [
      i.id,
      `"${(i.title || '').replace(/"/g, '""')}"`,
      i.category,
      i.urgency,
      i.status,
      `"${(i.location?.address || '').replace(/"/g, '""')}"`,
      i.citizen?.isAnonymous ? 'Anonymous' : i.citizen?.name || 'Citizen',
      new Date(i.createdAt || i.timestamp || Date.now()).toISOString()
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `civicpulse_incidents_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-fade-in pb-16">
      
      {/* Top Authority Header & Action Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/20 text-blue-400 border border-blue-500/30 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /> Police & Municipal Dispatch HQ
            </span>
            <span className="text-slate-500 text-xs">• Live Grid Command</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display mt-1.5">
            Traffic & Grievance Command Center
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time incident dispatch, field patrol unit assignment, telemetry review, and citizen updates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setShowBroadcastModal(true)}
            className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold flex items-center gap-1.5 transition shadow-lg shadow-amber-600/20"
          >
            <Megaphone className="w-3.5 h-3.5" />
            <span>Broadcast Advisory</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition border border-slate-700"
            title="Export to CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              if (window.confirm('Reset all incidents to default demo dataset?')) {
                await resetToDefaultData();
                loadIncidents();
              }
            }}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition border border-slate-700"
            title="Reset to Demo Data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* METRIC CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div 
          onClick={() => setQuickFilterCard(quickFilterCard === null ? null : null)}
          className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 cursor-pointer transition flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Total Grid Cases</span>
            <div className="p-1.5 rounded-lg bg-slate-800 text-civic-400">
              <LayoutGrid className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono">{totalCount}</div>
            <div className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
              <span>+4 new this hour</span>
            </div>
          </div>
        </div>

        <div 
          onClick={() => setQuickFilterCard(quickFilterCard === 'critical' ? null : 'critical')}
          className={`p-4 rounded-2xl border cursor-pointer transition flex flex-col justify-between ${
            quickFilterCard === 'critical'
              ? 'bg-rose-950/60 border-rose-500 ring-2 ring-rose-500/30'
              : 'bg-slate-900/80 border-slate-800 hover:border-rose-500/40'
          }`}
        >
          <div className="flex items-center justify-between text-rose-400">
            <span className="text-xs font-bold uppercase tracking-wider">Critical / SOS</span>
            <div className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 animate-pulse">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-extrabold text-rose-400 font-mono">{criticalCount}</div>
            <div className="text-[11px] text-rose-300 mt-1">
              Immediate dispatch active
            </div>
          </div>
        </div>

        <div 
          onClick={() => setQuickFilterCard(quickFilterCard === 'pending' ? null : 'pending')}
          className={`p-4 rounded-2xl border cursor-pointer transition flex flex-col justify-between ${
            quickFilterCard === 'pending'
              ? 'bg-amber-950/60 border-amber-500 ring-2 ring-amber-500/30'
              : 'bg-slate-900/80 border-slate-800 hover:border-amber-500/40'
          }`}
        >
          <div className="flex items-center justify-between text-amber-400">
            <span className="text-xs font-bold uppercase tracking-wider">Pending Action</span>
            <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-400 font-mono">{pendingCount}</div>
            <div className="text-[11px] text-amber-300/80 mt-1">
              Awaiting unit assignment
            </div>
          </div>
        </div>

        <div 
          onClick={() => setQuickFilterCard(quickFilterCard === 'resolved' ? null : 'resolved')}
          className={`p-4 rounded-2xl border cursor-pointer transition flex flex-col justify-between ${
            quickFilterCard === 'resolved'
              ? 'bg-emerald-950/60 border-emerald-500 ring-2 ring-emerald-500/30'
              : 'bg-slate-900/80 border-slate-800 hover:border-emerald-500/40'
          }`}
        >
          <div className="flex items-center justify-between text-emerald-400">
            <span className="text-xs font-bold uppercase tracking-wider">Resolved Today</span>
            <div className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-mono">{resolvedCount}</div>
            <div className="text-[11px] text-emerald-300 mt-1">
              {resolutionRate}% clearance rate
            </div>
          </div>
        </div>

        <div className="col-span-2 sm:col-span-2 lg:col-span-1 p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex flex-col justify-between">
          <div className="flex items-center justify-between text-civic-400">
            <span className="text-xs font-bold uppercase tracking-wider">Avg Dispatch ETA</span>
            <div className="p-1.5 rounded-lg bg-civic-500/20 text-civic-400">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl sm:text-3xl font-extrabold text-civic-300 font-mono">8.4 min</div>
            <div className="text-[11px] text-slate-400 mt-1">
              Across 48 active patrol cars
            </div>
          </div>
        </div>
      </div>

      {/* FILTER & SEARCH CONTROL SUITE */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative flex-1 w-full">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Ticket ID, Citizen Name, Landmark, Plate, or Keyword..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-civic-500 transition"
            />
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
          </div>

          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-950 border border-slate-800 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${
                viewMode === 'table' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Table View"
            >
              <Table className="w-4 h-4" />
              <span className="hidden sm:inline">Table</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${
                viewMode === 'grid' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Card Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="hidden sm:inline">Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition ${
                viewMode === 'map' ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-white'
              }`}
              title="Interactive Dispatch Map"
            >
              <Map className="w-4 h-4" />
              <span className="hidden sm:inline">Map</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-slate-800/80 text-xs">
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Category</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-civic-500"
            >
              <option value="All">All Categories</option>
              {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-civic-500"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Under Review">Under Review</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Priority</label>
            <select
              value={urgencyFilter}
              onChange={(e) => setUrgencyFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-civic-500"
            >
              <option value="All">All Priorities</option>
              {URGENCY_LEVELS.map(u => <option key={u.id} value={u.id}>{u.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Sort Ordering</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:border-civic-500"
            >
              <option value="newest">Newest First</option>
              <option value="urgency">Highest Urgency First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>

        {(categoryFilter !== 'All' || statusFilter !== 'All' || urgencyFilter !== 'All' || searchQuery || quickFilterCard) && (
          <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
            <span className="text-[11px] text-slate-400 font-semibold">Active Filters:</span>
            {quickFilterCard && (
              <span className="px-2 py-0.5 rounded-full bg-slate-800 text-civic-300 flex items-center gap-1 border border-slate-700">
                Card: {quickFilterCard}
                <button onClick={() => setQuickFilterCard(null)} className="hover:text-white font-bold ml-1">×</button>
              </span>
            )}
            {categoryFilter !== 'All' && (
              <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-200 flex items-center gap-1 border border-slate-700">
                Category: {categoryFilter}
                <button onClick={() => setCategoryFilter('All')} className="hover:text-white font-bold ml-1">×</button>
              </span>
            )}
            {statusFilter !== 'All' && (
              <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-200 flex items-center gap-1 border border-slate-700">
                Status: {statusFilter}
                <button onClick={() => setStatusFilter('All')} className="hover:text-white font-bold ml-1">×</button>
              </span>
            )}
            {urgencyFilter !== 'All' && (
              <span className="px-2 py-0.5 rounded-full bg-slate-800 text-slate-200 flex items-center gap-1 border border-slate-700">
                Urgency: {urgencyFilter}
                <button onClick={() => setUrgencyFilter('All')} className="hover:text-white font-bold ml-1">×</button>
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setCategoryFilter('All');
                setStatusFilter('All');
                setUrgencyFilter('All');
                setSearchQuery('');
                setQuickFilterCard(null);
              }}
              className="text-[11px] text-civic-400 hover:underline ml-2"
            >
              Reset All
            </button>
          </div>
        )}
      </div>

      {/* VIEW MODE 1: TABLE VIEW */}
      {viewMode === 'table' && (
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950/80 border-b border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-4 px-4 sm:px-6">Ticket ID</th>
                  <th className="py-4 px-4">Priority / Category</th>
                  <th className="py-4 px-4">Incident Title & Location</th>
                  <th className="py-4 px-4">Timestamp</th>
                  <th className="py-4 px-4">Quick Status</th>
                  <th className="py-4 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs">
                {filteredIncidents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      No incidents match your current search or filter criteria.
                    </td>
                  </tr>
                ) : (
                  filteredIncidents.map((inc) => {
                    const isCritical = inc.urgency === 'Critical/Accident';
                    const isResolved = inc.status === 'Resolved';
                    const rawTime = inc.createdAt || inc.timestamp;
                    return (
                      <tr 
                        key={inc.id}
                        onClick={() => handleOpenIncident(inc)}
                        className="hover:bg-slate-800/50 cursor-pointer transition group"
                      >
                        <td className="py-4 px-4 sm:px-6 font-mono font-bold text-civic-400">
                          #{inc.id}
                        </td>
                        <td className="py-4 px-4 space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              isCritical 
                                ? 'bg-rose-500/20 text-rose-400 border-rose-500/40 animate-pulse' 
                                : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                            }`}>
                              {inc.urgency}
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-300 font-medium block">
                            {inc.category}
                          </span>
                        </td>
                        <td className="py-4 px-4 max-w-xs">
                          <p className="font-semibold text-slate-100 group-hover:text-civic-300 transition truncate">
                            {inc.title}
                          </p>
                          <div className="flex items-center gap-1 text-[11px] text-slate-400 truncate mt-0.5">
                            <MapPin className="w-3 h-3 text-rose-400 flex-shrink-0" />
                            <span>{inc.location?.address}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-slate-400 font-mono text-[11px]">
                          {rawTime ? new Date(rawTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                          <span className="block text-[10px] text-slate-500">
                            {rawTime ? new Date(rawTime).toLocaleDateString() : ''}
                          </span>
                        </td>
                        <td className="py-4 px-4 space-y-1.5" onClick={(e) => e.stopPropagation()}>
                          
                          {/* Loophole Fix: Auto-Escalation Warning Badge */}
                          {(() => {
                            const escalation = checkEscalation(rawTime, inc.status);
                            if (escalation) {
                              return (
                                <div className={escalation.color}>
                                  {escalation.label}
                                </div>
                              );
                            }
                            return null;
                          })()}
                          
                          {/* Status Dropdown */}
                          <select
                            value={inc.status}
                            onChange={(e) => handleInlineStatusChange(inc.id, e.target.value, e)}
                            className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border focus:outline-none cursor-pointer transition w-full ${
                              isResolved
                                ? 'bg-emerald-950/60 text-emerald-300 border-emerald-500/40'
                                : inc.status === 'In Progress'
                                ? 'bg-amber-950/60 text-amber-300 border-amber-500/40'
                                : 'bg-slate-950 text-civic-300 border-slate-700'
                            }`}
                          >
                            <option value="Pending">Pending</option>
                            <option value="Under Review">Under Review</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleOpenIncident(inc);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-civic-600 text-slate-300 hover:text-white font-semibold text-xs transition inline-flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Dispatch</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW MODE 2: CARD GRID VIEW */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredIncidents.map((inc) => {
            const isCritical = inc.urgency === 'Critical/Accident';
            const rawTime = inc.createdAt || inc.timestamp;
            return (
              <div
                key={inc.id}
                onClick={() => handleOpenIncident(inc)}
                className="p-5 rounded-3xl bg-slate-900/90 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 transition cursor-pointer flex flex-col justify-between gap-4 group shadow-xl"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-mono font-bold text-civic-400">
                      #{inc.id}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                      isCritical
                        ? 'bg-rose-500/20 text-rose-400 border-rose-500/40 animate-pulse'
                        : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    }`}>
                      {inc.urgency}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 font-semibold">{inc.category}</span>
                    <h3 className="text-sm font-bold text-white group-hover:text-civic-300 transition line-clamp-1 mt-0.5">
                      {inc.title}
                    </h3>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                    {inc.description}
                  </p>
                  <div className="flex items-center gap-1 text-xs text-slate-400 truncate">
                    <MapPin className="w-3.5 h-3.5 text-rose-400 flex-shrink-0" />
                    <span className="truncate">{inc.location?.address}</span>
                  </div>
                </div>
                <div className="pt-3 border-t border-slate-800 flex flex-col gap-2 text-xs" onClick={(e) => e.stopPropagation()}>
                  
                  {/* Loophole Fix: Card View Badge */}
                  {(() => {
                    const escalation = checkEscalation(rawTime, inc.status);
                    if (escalation) {
                      return (
                        <div className={escalation.color}>
                          {escalation.label}
                        </div>
                      );
                    }
                    return null;
                  })()}

                  <div className="flex items-center justify-between">
                    <select
                      value={inc.status}
                      onChange={(e) => handleInlineStatusChange(inc.id, e.target.value, e)}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-950 border border-slate-700 text-slate-200"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Under Review">Under Review</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                      <option value="Rejected">Rejected</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleOpenIncident(inc)}
                      className="text-xs font-semibold text-civic-400 group-hover:text-civic-300 flex items-center gap-1"
                    >
                      <span>Manage</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* VIEW MODE 3: MAP VIEW */}
      {viewMode === 'map' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-2xl">
            <InteractiveMapPicker
              selectedLocation={selectedIncident ? selectedIncident.location : null}
              existingMarkers={filteredIncidents}
              onMarkerClick={(inc) => setSelectedIncident(inc)}
              isInteractive={false}
              heightClass="h-[460px]"
              showPresets={false}
            />
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
              Click Pin to Dispatch
            </span>
            {selectedIncident ? (
              <div className="space-y-4 animate-fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-mono font-bold text-civic-400">#{selectedIncident.id}</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-800 text-slate-300">{selectedIncident.status}</span>
                </div>
                <h3 className="text-sm font-bold text-white">{selectedIncident.title}</h3>
                <p className="text-xs text-slate-400">{selectedIncident.description}</p>
                <div className="p-3 bg-slate-950 rounded-xl text-xs text-slate-300">
                  <p><strong>Location:</strong> {selectedIncident.location?.address}</p>
                  <p><strong>Assigned:</strong> {selectedIncident.assignedUnit || 'Unassigned'}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDetailModal(true)}
                  className="w-full py-2.5 rounded-xl bg-civic-600 hover:bg-civic-500 text-white text-xs font-bold transition flex items-center justify-center gap-2"
                >
                  <Eye className="w-4 h-4" />
                  <span>Open Full Dispatch Modal</span>
                </button>
              </div>
            ) : (
              <div className="text-center py-12 text-xs text-slate-400">
                Click any incident coordinate on the left map to preview details and dispatch units.
              </div>
            )}
          </div>
        </div>
      )}

      <IncidentDetailModal
        incident={selectedIncident}
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        onIncidentUpdated={(updated) => {
          setSelectedIncident(updated);
          loadIncidents();
        }}
      />

      <DepartmentBroadcastModal
        isOpen={showBroadcastModal}
        onClose={() => setShowBroadcastModal(false)}
      />
    </div>
  );
}