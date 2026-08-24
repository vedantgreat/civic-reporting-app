const express = require('express');
const router = express.Router();
const complaintController = require('../controllers/complaintController');
const { upload } = require('../config/multer');

// Middleware to handle multer file upload errors gracefully
const handleUpload = (req, res, next) => {
  const multerUpload = upload.array('evidence', 10);
  multerUpload(req, res, function (err) {
    if (err) {
      return res.status(400).json({
        success: false,
        error: `File upload error: ${err.message}`
      });
    }
    next();
  });
};

// Statistical meta route (must come before /:ticketId)
router.get('/meta/stats', complaintController.getStats);

// 1. POST /api/complaints - Submit new complaint with media files
router.post('/', handleUpload, complaintController.createComplaint);

// 2. GET /api/complaints - List all complaints for authority dashboard
router.get('/', complaintController.getAllComplaints);

// 3. GET /api/complaints/:ticketId - Track a single complaint by ticket ID
router.get('/:ticketId', complaintController.getComplaintByTicketId);

// 4. PATCH /api/complaints/:ticketId/status - Update complaint status & authority remarks
router.patch('/:ticketId/status', complaintController.updateComplaintStatus);

module.exports = router;
