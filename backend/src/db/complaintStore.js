const fs = require('fs');
const path = require('path');

const dataFilePath = path.resolve(process.env.DATA_FILE || 'data/complaints.json');
const dataDir = path.dirname(dataFilePath);

// Sample initial data if database file is freshly created
const sampleComplaints = [
  {
    ticketId: "CIVIC-20260817-A100",
    category: "Pothole & Road Hazard",
    title: "Deep pothole causing vehicle tire damage near Metro Station",
    description: "A 2-foot wide deep pothole has opened up on the westbound lane right outside Metro Exit 3. Multiple two-wheelers have skidded in the rain.",
    location: {
      address: "MG Road, Opposite Metro Station Exit 3, Central Ward",
      latitude: 12.9716,
      longitude: 77.5946,
      landmark: "Metro Station Exit 3"
    },
    urgency: "High",
    evidence: [
      {
        filename: "sample_pothole_1.jpg",
        originalName: "pothole_damage.jpg",
        fileType: "photo",
        mimetype: "image/jpeg",
        size: 1048576,
        url: "/uploads/sample_pothole_1.jpg"
      }
    ],
    status: "In Progress",
    authorityFeedback: {
      remarks: "Field inspection completed. Road repair crew scheduled for asphalt filling tonight between 11 PM and 3 AM.",
      authorityName: "Municipal Road Works Division",
      actionTaken: "Inspection dispatched & work order issued #RW-8821",
      updatedAt: "2026-08-17T11:30:00.000Z"
    },
    history: [
      {
        status: "Pending",
        remarks: "Complaint submitted by citizen",
        updatedBy: "Citizen",
        timestamp: "2026-08-17T09:15:00.000Z"
      },
      {
        status: "In Progress",
        remarks: "Field inspection completed. Road repair crew scheduled for asphalt filling tonight between 11 PM and 3 AM.",
        updatedBy: "Municipal Road Works Division",
        timestamp: "2026-08-17T11:30:00.000Z"
      }
    ],
    contactInfo: {
      name: "Rohit Sharma",
      phone: "+91-9876543210",
      email: "rohit.s@example.com"
    },
    createdAt: "2026-08-17T09:15:00.000Z",
    updatedAt: "2026-08-17T11:30:00.000Z"
  },
  {
    ticketId: "CIVIC-20260817-B200",
    category: "Traffic Signal Failure",
    title: "Traffic lights malfunctioning at 4-way crossroad",
    description: "All signal lights are stuck in flashing yellow mode causing severe traffic congestion and near-collisions during peak hours.",
    location: {
      address: "4th Main & 12th Cross Junction, Indiranagar",
      latitude: 12.9783,
      longitude: 77.6408,
      landmark: "Near City Bank ATM"
    },
    urgency: "Emergency",
    evidence: [],
    status: "Pending",
    authorityFeedback: {
      remarks: null,
      authorityName: null,
      actionTaken: null,
      updatedAt: null
    },
    history: [
      {
        status: "Pending",
        remarks: "Complaint submitted by citizen",
        updatedBy: "Citizen",
        timestamp: "2026-08-17T13:45:00.000Z"
      }
    ],
    contactInfo: {
      name: "Ananya Iyer",
      phone: "+91-9123456780",
      email: "ananya.i@example.com"
    },
    createdAt: "2026-08-17T13:45:00.000Z",
    updatedAt: "2026-08-17T13:45:00.000Z"
  }
];

class ComplaintStore {
  constructor() {
    this.init();
  }

  init() {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    if (!fs.existsSync(dataFilePath)) {
      this.writeComplaints(sampleComplaints);
    }
  }

  readComplaints() {
    try {
      if (!fs.existsSync(dataFilePath)) {
        return [];
      }
      const data = fs.readFileSync(dataFilePath, 'utf-8');
      return JSON.parse(data || '[]');
    } catch (error) {
      console.error('Error reading complaints file:', error);
      return [];
    }
  }

  writeComplaints(complaints) {
    try {
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      // Write with atomic-like safety
      fs.writeFileSync(dataFilePath, JSON.stringify(complaints, null, 2), 'utf-8');
      return true;
    } catch (error) {
      console.error('Error writing complaints file:', error);
      throw new Error('Failed to persist complaint data');
    }
  }

  getAll({ status, category, urgency, search, sortBy = 'createdAt', sortOrder = 'desc' } = {}) {
    let complaints = this.readComplaints();

    if (status) {
      complaints = complaints.filter(c => c.status.toLowerCase() === status.toLowerCase());
    }

    if (category) {
      complaints = complaints.filter(c => c.category.toLowerCase().includes(category.toLowerCase()));
    }

    if (urgency) {
      complaints = complaints.filter(c => c.urgency.toLowerCase() === urgency.toLowerCase());
    }

    if (search) {
      const q = search.toLowerCase();
      complaints = complaints.filter(c => {
        const titleMatch = (c.title || '').toLowerCase().includes(q);
        const descMatch = (c.description || '').toLowerCase().includes(q);
        const ticketMatch = (c.ticketId || '').toLowerCase().includes(q);
        const locMatch = typeof c.location === 'string' 
          ? c.location.toLowerCase().includes(q) 
          : JSON.stringify(c.location || '').toLowerCase().includes(q);
        return titleMatch || descMatch || ticketMatch || locMatch;
      });
    }

    // Sort
    complaints.sort((a, b) => {
      let valA = a[sortBy] || '';
      let valB = b[sortBy] || '';

      if (sortBy === 'createdAt' || sortBy === 'updatedAt') {
        valA = new Date(valA).getTime();
        valB = new Date(valB).getTime();
      }

      if (sortOrder === 'asc') {
        return valA > valB ? 1 : -1;
      }
      return valA < valB ? 1 : -1;
    });

    return complaints;
  }

  getByTicketId(ticketId) {
    if (!ticketId) return null;
    const complaints = this.readComplaints();
    const formattedId = ticketId.trim().toUpperCase();
    return complaints.find(c => c.ticketId.toUpperCase() === formattedId) || null;
  }

  create(complaintData) {
    const complaints = this.readComplaints();
    const now = new Date().toISOString();

    const newComplaint = {
      ticketId: complaintData.ticketId,
      category: complaintData.category || 'General Civic Issue',
      title: complaintData.title || 'Untitled Complaint',
      description: complaintData.description || '',
      location: complaintData.location || { address: 'Not specified' },
      urgency: complaintData.urgency || 'Medium',
      evidence: Array.isArray(complaintData.evidence) ? complaintData.evidence : [],
      status: complaintData.status || 'Pending',
      authorityFeedback: complaintData.authorityFeedback || {
        remarks: null,
        authorityName: null,
        actionTaken: null,
        updatedAt: null
      },
      contactInfo: complaintData.contactInfo || null,
      history: [
        {
          status: complaintData.status || 'Pending',
          remarks: 'Complaint registered by citizen',
          updatedBy: complaintData.contactInfo?.name || 'Citizen',
          timestamp: now
        }
      ],
      createdAt: now,
      updatedAt: now
    };

    complaints.unshift(newComplaint);
    this.writeComplaints(complaints);
    return newComplaint;
  }

  updateStatus(ticketId, { status, remarks, authorityName, actionTaken }) {
    const complaints = this.readComplaints();
    const formattedId = ticketId.trim().toUpperCase();
    const index = complaints.findIndex(c => c.ticketId.toUpperCase() === formattedId);

    if (index === -1) {
      return null;
    }

    const complaint = complaints[index];
    const now = new Date().toISOString();

    if (status) {
      complaint.status = status;
    }

    complaint.authorityFeedback = {
      remarks: remarks !== undefined ? remarks : (complaint.authorityFeedback?.remarks || null),
      authorityName: authorityName !== undefined ? authorityName : (complaint.authorityFeedback?.authorityName || 'Civic Authority'),
      actionTaken: actionTaken !== undefined ? actionTaken : (complaint.authorityFeedback?.actionTaken || null),
      updatedAt: now
    };

    if (!Array.isArray(complaint.history)) {
      complaint.history = [];
    }

    complaint.history.push({
      status: complaint.status,
      remarks: remarks || `Status updated to ${complaint.status}`,
      updatedBy: authorityName || 'Civic Authority',
      actionTaken: actionTaken || null,
      timestamp: now
    });

    complaint.updatedAt = now;
    complaints[index] = complaint;
    this.writeComplaints(complaints);

    return complaint;
  }

  getStats() {
    const complaints = this.readComplaints();
    const stats = {
      total: complaints.length,
      byStatus: {
        pending: complaints.filter(c => c.status.toLowerCase() === 'pending').length,
        inProgress: complaints.filter(c => c.status.toLowerCase() === 'in progress').length,
        resolved: complaints.filter(c => c.status.toLowerCase() === 'resolved').length,
        rejected: complaints.filter(c => c.status.toLowerCase() === 'rejected').length
      },
      byUrgency: {
        low: complaints.filter(c => (c.urgency || '').toLowerCase() === 'low').length,
        medium: complaints.filter(c => (c.urgency || '').toLowerCase() === 'medium').length,
        high: complaints.filter(c => (c.urgency || '').toLowerCase() === 'high').length,
        emergency: complaints.filter(c => (c.urgency || '').toLowerCase() === 'emergency').length
      }
    };
    return stats;
  }
}

module.exports = new ComplaintStore();
