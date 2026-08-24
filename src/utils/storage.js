import { INITIAL_INCIDENTS } from '../constants/initialData';

const API_BASE_URL = 'http://localhost:5001/api';
const USER_TICKETS_KEY = 'civicpulse_my_tickets_v1';
const BROADCASTS_KEY = 'civicpulse_broadcasts_v1';

const DEFAULT_BROADCASTS = [
  {
    id: 'BC-101',
    title: 'Waterlogging Advisory: Cyber Underpass Diverted',
    message: 'Due to severe waterlogging at Cyber Underpass, traffic is diverted via MG Road. Municipal de-watering pumps operational.',
    level: 'warning',
    timestamp: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
    active: true
  },
  {
    id: 'BC-102',
    title: 'Emergency Green Corridor Active on NH-48',
    message: 'Priority green corridor established from Central Hospital to Airport for critical organ transport. Commuters advised to yield left.',
    level: 'info',
    timestamp: new Date(Date.now() - 120 * 60 * 1000).toISOString(),
    active: true
  }
];

// Helper to notify listeners across the application
export const notifyChange = () => {
  window.dispatchEvent(new Event('civicpulse_data_changed'));
};

// Fetch all incidents/complaints from the backend server
export const getStoredIncidents = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/complaints`);
    if (!response.ok) throw new Error('Failed to fetch complaints');
    const data = await response.json();
    return data.complaints || data;
  } catch (err) {
    console.error('Error fetching incidents from backend:', err);
    return INITIAL_INCIDENTS;
  }
};

// Save a new incident by posting to the backend
export const saveNewIncident = async (incidentData) => {
  try {
    const formData = new FormData();
    formData.append('category', incidentData.category || 'General');
    formData.append('title', incidentData.title || 'Civic Issue');
    formData.append('description', incidentData.description || '');
    formData.append('urgency', incidentData.urgency || 'Medium');
    formData.append('location', JSON.stringify(incidentData.location || {}));
    
    if (incidentData.evidenceFile) {
      formData.append('evidence', incidentData.evidenceFile);
    }

    const response = await fetch(`${API_BASE_URL}/complaints`, {
      method: 'POST',
      body: formData
    });

    if (!response.ok) throw new Error('Failed to submit complaint');
    const result = await response.json();
    const newIncident = result.complaint || result;
    
    // Save to user's personal ticket history locally
    saveUserTicketId(newIncident.id || newIncident.ticketId);
    
    notifyChange();
    return newIncident;
  } catch (err) {
    console.error('Error saving new incident to backend:', err);
    throw err;
  }
};

// Update an incident status/remarks via backend PATCH request
export const updateIncident = async (ticketId, updates, auditNote = null, actor = 'Traffic Control') => {
  try {
    const response = await fetch(`${API_BASE_URL}/complaints/${ticketId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...updates, auditNote, actor })
    });

    if (!response.ok) throw new Error('Failed to update incident');
    const result = await response.json();
    
    notifyChange();
    return result.complaint || result;
  } catch (err) {
    console.error('Error updating incident on backend:', err);
    throw err;
  }
};

export const addCitizenFeedback = async (ticketId, noteText, authorName = 'Citizen') => {
  try {
    const response = await fetch(`${API_BASE_URL}/complaints/${ticketId}/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: noteText, author: authorName })
    });

    if (!response.ok) throw new Error('Failed to add feedback');
    const result = await response.json();
    
    notifyChange();
    return result.complaint || result;
  } catch (err) {
    console.error('Error adding citizen feedback:', err);
    throw err;
  }
};

export const getUserTicketIds = () => {
  try {
    const raw = localStorage.getItem(USER_TICKETS_KEY);
    if (!raw) return ['TRF-98214', 'TRF-98217'];
    return JSON.parse(raw);
  } catch (e) {
    return ['TRF-98214'];
  }
};

export const saveUserTicketId = (ticketId) => {
  try {
    const existing = getUserTicketIds();
    if (!existing.includes(ticketId)) {
      const updated = [ticketId, ...existing];
      localStorage.setItem(USER_TICKETS_KEY, JSON.stringify(updated));
    }
  } catch (e) {
    console.error('Error saving user ticket ID:', e);
  }
};

export const getBroadcastAlerts = () => {
  try {
    const raw = localStorage.getItem(BROADCASTS_KEY);
    if (!raw) {
      localStorage.setItem(BROADCASTS_KEY, JSON.stringify(DEFAULT_BROADCASTS));
      return DEFAULT_BROADCASTS;
    }
    return JSON.parse(raw);
  } catch (e) {
    return DEFAULT_BROADCASTS;
  }
};

export const addBroadcastAlert = (alert) => {
  try {
    const current = getBroadcastAlerts();
    const newAlert = {
      ...alert,
      id: `BC-${Math.floor(100 + Math.random() * 900)}`,
      timestamp: new Date().toISOString(),
      active: true
    };
    const updated = [newAlert, ...current];
    localStorage.setItem(BROADCASTS_KEY, JSON.stringify(updated));
    notifyChange();
    return newAlert;
  } catch (e) {
    console.error('Error adding broadcast alert:', e);
  }
};

export const resetToDefaultData = () => {
  localStorage.setItem(BROADCASTS_KEY, JSON.stringify(DEFAULT_BROADCASTS));
  localStorage.setItem(USER_TICKETS_KEY, JSON.stringify(['TRF-98214', 'TRF-98215', 'TRF-98218']));
  notifyChange();
};

export const generateTicketId = () => {
  const randomNum = Math.floor(10000 + Math.random() * 90000);
  return `TRF-${randomNum}`;
};