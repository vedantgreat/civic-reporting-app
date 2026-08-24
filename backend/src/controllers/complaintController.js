const complaintStore = require('../db/complaintStore');
const { generateTicketId } = require('../utils/idGenerator');
const { getFileType } = require('../config/multer');

/**
 * Helper to safely parse JSON strings or return original value
 */
function parseJsonField(field) {
  if (!field) return field;
  if (typeof field === 'object') return field;
  try {
    return JSON.parse(field);
  } catch (e) {
    return field;
  }
}

/**
 * POST /api/complaints
 * Register a new civic/traffic complaint with optional evidence media (photos, videos, audio)
 */
exports.createComplaint = (req, res) => {
  try {
    const {
      category,
      title,
      description,
      location,
      urgency,
      contactName,
      contactPhone,
      contactEmail
    } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        error: 'Title and description are required fields.'
      });
    }

    // Process uploaded evidence media files
    const evidence = [];
    if (req.files && Array.isArray(req.files)) {
      req.files.forEach(file => {
        evidence.push({
          filename: file.filename,
          originalName: file.originalname,
          fileType: getFileType(file.mimetype),
          mimetype: file.mimetype,
          size: file.size,
          url: `/uploads/${file.filename}`
        });
      });
    }

    // Process parsed location (support address string or JSON object)
    let parsedLocation = parseJsonField(location);
    if (typeof parsedLocation === 'string') {
      parsedLocation = { address: parsedLocation };
    } else if (!parsedLocation || typeof parsedLocation !== 'object') {
      parsedLocation = { address: 'Unspecified location' };
    }

    // Process contact info
    let contactInfo = parseJsonField(req.body.contactInfo);
    if (!contactInfo && (contactName || contactPhone || contactEmail)) {
      contactInfo = {
        name: contactName || 'Anonymous Citizen',
        phone: contactPhone || null,
        email: contactEmail || null
      };
    }

    const ticketId = generateTicketId();

    const complaintData = {
      ticketId,
      category: category || 'General Civic Issue',
      title: title.trim(),
      description: description.trim(),
      location: parsedLocation,
      urgency: urgency || 'Medium',
      evidence,
      status: 'Pending',
      authorityFeedback: {
        remarks: null,
        authorityName: null,
        actionTaken: null,
        updatedAt: null
      },
      contactInfo: contactInfo || null
    };

    const createdComplaint = complaintStore.create(complaintData);

    return res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      ticketId: createdComplaint.ticketId,
      complaint: createdComplaint
    });
  } catch (error) {
    console.error('Error creating complaint:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to submit complaint. ' + error.message
    });
  }
};

/**
 * GET /api/complaints
 * List all complaints with filtering, searching, and sorting support for authority dashboard
 */
exports.getAllComplaints = (req, res) => {
  try {
    const { status, category, urgency, search, sortBy, sortOrder } = req.query;

    const complaints = complaintStore.getAll({
      status,
      category,
      urgency,
      search,
      sortBy,
      sortOrder
    });

    const stats = complaintStore.getStats();

    return res.status(200).json({
      success: true,
      count: complaints.length,
      stats,
      complaints
    });
  } catch (error) {
    console.error('Error fetching complaints:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to retrieve complaints.'
    });
  }
};

/**
 * GET /api/complaints/:ticketId
 * Look up a single complaint by ticket ID for citizen tracking
 */
exports.getComplaintByTicketId = (req, res) => {
  try {
    const { ticketId } = req.params;

    if (!ticketId) {
      return res.status(400).json({
        success: false,
        error: 'Ticket ID is required.'
      });
    }

    const complaint = complaintStore.getByTicketId(ticketId);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        error: `Complaint with ticket ID "${ticketId}" not found.`
      });
    }

    return res.status(200).json({
      success: true,
      complaint
    });
  } catch (error) {
    console.error('Error finding complaint:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to retrieve complaint.'
    });
  }
};

/**
 * PATCH /api/complaints/:ticketId/status
 * Allow civic authorities to update complaint status and remarks
 */
exports.updateComplaintStatus = (req, res) => {
  try {
    const { ticketId } = req.params;
    const { status, remarks, authorityName, actionTaken } = req.body;

    if (!status && !remarks && !actionTaken) {
      return res.status(400).json({
        success: false,
        error: 'Please provide at least status, remarks, or actionTaken to update.'
      });
    }

    // Validate status value if provided
    const validStatuses = ['Pending', 'In Progress', 'Resolved', 'Rejected', 'Under Review'];
    if (status && !validStatuses.map(s => s.toLowerCase()).includes(status.toLowerCase())) {
      return res.status(400).json({
        success: false,
        error: `Invalid status "${status}". Allowed values: ${validStatuses.join(', ')}`
      });
    }

    // Normalize status casing if matched
    let normalizedStatus = status;
    if (status) {
      const match = validStatuses.find(s => s.toLowerCase() === status.toLowerCase());
      if (match) normalizedStatus = match;
    }

    const updatedComplaint = complaintStore.updateStatus(ticketId, {
      status: normalizedStatus,
      remarks,
      authorityName,
      actionTaken
    });

    if (!updatedComplaint) {
      return res.status(404).json({
        success: false,
        error: `Complaint with ticket ID "${ticketId}" not found.`
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Complaint status and remarks updated successfully',
      complaint: updatedComplaint
    });
  } catch (error) {
    console.error('Error updating complaint status:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to update complaint status.'
    });
  }
};

/**
 * GET /api/complaints/meta/stats
 * Get statistical overview for dashboard widgets
 */
exports.getStats = (req, res) => {
  try {
    const stats = complaintStore.getStats();
    return res.status(200).json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Error fetching statistics:', error);
    return res.status(500).json({
      success: false,
      error: 'Failed to retrieve statistics.'
    });
  }
};
