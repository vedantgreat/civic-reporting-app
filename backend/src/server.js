require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const complaintRoutes = require('./routes/complaintRoutes');
const { uploadDir } = require('./config/multer');

const app = express();
const PORT = process.env.PORT || 5000;

// Ensure upload directory exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// 1. Enable CORS for all origins (frontend client, mobile apps, authority dashboard)
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// 2. Body parsers
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Request logging in development
if (process.env.NODE_ENV !== 'test') {
  app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
  });
}

// 3. Serve uploaded evidence media files statically
app.use('/uploads', express.static(uploadDir));

// 4. Base health check & documentation endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    service: 'Civic & Traffic Issue Reporting Backend API',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Civic and Traffic Issue Reporting Backend API is running',
    endpoints: {
      health: 'GET /api/health',
      submitComplaint: 'POST /api/complaints',
      listComplaints: 'GET /api/complaints',
      complaintDetails: 'GET /api/complaints/:ticketId',
      updateStatus: 'PATCH /api/complaints/:ticketId/status',
      complaintStats: 'GET /api/complaints/meta/stats'
    }
  });
});

// 5. Mount API Routes
app.use('/api/complaints', complaintRoutes);

// 6. Handle 404 routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    error: `Route ${req.method} ${req.originalUrl} not found`
  });
});

// 7. Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled server error:', err);

  const statusCode = err.status || err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    error: err.message || 'Internal Server Error'
  });
});

// 8. Start server with port fallback handling
function startServer(portToUse) {
  const server = app.listen(portToUse, () => {
    console.log(`=======================================================`);
    console.log(` Civic & Traffic Issue Reporting Server Started`);
    console.log(` Port: ${portToUse}`);
    console.log(` URL: http://localhost:${portToUse}`);
    console.log(` Evidence Uploads: http://localhost:${portToUse}/uploads`);
    console.log(` Health Check: http://localhost:${portToUse}/api/health`);
    console.log(`=======================================================`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`[Warning] Port ${portToUse} is already in use (e.g. macOS AirPlay Receiver).`);
      const fallbackPort = Number(portToUse) + 1;
      console.log(`Attempting to start on fallback port: ${fallbackPort}...`);
      startServer(fallbackPort);
    } else {
      console.error('Server error:', err);
    }
  });

  // Handle graceful shutdown
  process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server');
    server.close(() => {
      console.log('HTTP server closed');
    });
  });

  return server;
}

if (process.env.NODE_ENV !== 'test') {
  startServer(PORT);
}

module.exports = { app, startServer };
