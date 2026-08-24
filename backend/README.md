# Civic & Traffic Issue Reporting Platform — Backend Server

A robust, production-ready Node.js and Express backend API for submitting, tracking, managing, and resolving civic and traffic issue complaints with multimedia evidence support (photos, videos, audio notes).

---

## 🛠️ Tech Stack & Features

- **Runtime & Framework**: Node.js & Express.js
- **Database / Storage**: Local JSON store with atomic file writes (`data/complaints.json`)
- **Multimedia Handling**: `multer` with support for photos (JPEG, PNG, WEBP), videos (MP4, MOV, WEBM), and audio recordings (MP3, WAV, M4A, OGG)
- **CORS**: Enabled for cross-origin frontend & mobile client connectivity
- **Configuration**: `dotenv` support with customizable ports and upload directories

---

## 📁 Project Structure

```
backend/
├── data/
│   └── complaints.json        # Persistent JSON-based database
├── uploads/                   # Uploaded photo, video, and audio evidence files
├── src/
│   ├── config/
│   │   └── multer.js          # Multer storage & media validation config
│   ├── controllers/
│   │   └── complaintController.js # Request handlers for complaints & status updates
│   ├── db/
│   │   └── complaintStore.js  # JSON storage access layer with filtering & stats
│   ├── routes/
│   │   └── complaintRoutes.js # REST API route definitions
│   ├── utils/
│   │   └── idGenerator.js     # Readable Ticket ID generator (e.g. CIVIC-20260817-XXXX)
│   └── server.js              # Express app entry point
├── test/
│   └── api.test.js            # Automated API verification test suite
├── .env                       # Environment variables
├── .env.example               # Example environment variables
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create or verify `.env`:
```env
PORT=5000
NODE_ENV=development
DATA_FILE=data/complaints.json
UPLOAD_DIR=uploads
BASE_URL=http://localhost:5000
```

### 3. Start the Server
- **Production Mode**:
  ```bash
  npm start
  ```
- **Development Mode (with auto-reload)**:
  ```bash
  npm run dev
  ```
- **Run Verification Tests**:
  ```bash
  npm test
  ```

---

## 📡 API Endpoints

### Base URL: `http://localhost:5000`

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Health check & system status |
| `POST` | `/api/complaints` | Register a new complaint with media evidence uploads |
| `GET` | `/api/complaints` | List all complaints (supports filtering, search, sorting) |
| `GET` | `/api/complaints/:ticketId` | Look up a single complaint by Ticket ID for tracking |
| `PATCH` | `/api/complaints/:ticketId/status` | Update complaint status & authority remarks |
| `GET` | `/api/complaints/meta/stats` | Retrieve aggregate metrics for authority dashboard |
| `GET` | `/uploads/:filename` | Access uploaded photo/video/audio evidence statically |

---

## 📋 Endpoint Details & Examples

### 1. Submit New Complaint
**`POST /api/complaints`**  
Content-Type: `multipart/form-data` or `application/json`

#### Form Fields:
- `title` *(required, string)*: Short title of the issue
- `description` *(required, string)*: Detailed description
- `category` *(optional, string)*: e.g., "Pothole & Road Hazard", "Traffic Signal Failure", "Illegal Parking", "Water Logging", "Streetlight Outage"
- `urgency` *(optional, string)*: `Low`, `Medium`, `High`, `Emergency`
- `location` *(optional, string or JSON string)*: `{ "address": "...", "latitude": 12.97, "longitude": 77.59, "landmark": "..." }`
- `contactName` / `contactPhone` / `contactEmail` *(optional)*
- `evidence` *(optional, file attachments)*: Multiple photos, videos, or audio voice notes (up to 10 files, 50MB each)

#### cURL Example:
```bash
curl -X POST http://localhost:5000/api/complaints \
  -F "title=Deep pothole near Metro Station" \
  -F "category=Pothole & Road Hazard" \
  -F "description=Severe 2-foot pothole on westbound lane causing traffic slowdown." \
  -F "urgency=High" \
  -F 'location={"address":"MG Road, Metro Exit 3","landmark":"Opposite Metro Gate"}' \
  -F "contactName=Alex Mercer" \
  -F "contactPhone=+1-555-0199" \
  -F "evidence=@/path/to/pothole_photo.jpg"
```

---

### 2. List All Complaints (Authority Dashboard)
**`GET /api/complaints`**

#### Query Parameters (optional):
- `status`: `Pending`, `In Progress`, `Resolved`, `Rejected`
- `urgency`: `Low`, `Medium`, `High`, `Emergency`
- `category`: Filter by category name substring
- `search`: Keyword search in title, description, ticketId, location
- `sortBy`: Field to sort by (e.g. `createdAt`, `urgency`, `status`)
- `sortOrder`: `asc` or `desc` (default `desc`)

#### cURL Example:
```bash
curl "http://localhost:5000/api/complaints?status=Pending&urgency=High"
```

---

### 3. Track Complaint by Ticket ID
**`GET /api/complaints/:ticketId`**

#### cURL Example:
```bash
curl http://localhost:5000/api/complaints/CIVIC-20260817-18C6D0
```

---

### 4. Update Status & Authority Feedback
**`PATCH /api/complaints/:ticketId/status`**  
Content-Type: `application/json`

#### Request Body:
```json
{
  "status": "In Progress",
  "remarks": "Repair crew dispatched to location. Work expected to complete by 5 PM.",
  "authorityName": "Department of Public Works",
  "actionTaken": "Dispatched crew #14"
}
```

#### cURL Example:
```bash
curl -X PATCH http://localhost:5000/api/complaints/CIVIC-20260817-18C6D0/status \
  -H "Content-Type: application/json" \
  -d '{
    "status": "Resolved",
    "remarks": "Asphalt patch work completed successfully.",
    "authorityName": "Road Maintenance Dept",
    "actionTaken": "Pothole filled and road resurfaced"
  }'
```

---

## 🗄️ Complaint Data Model

```json
{
  "ticketId": "CIVIC-20260817-A100",
  "category": "Pothole & Road Hazard",
  "title": "Deep pothole causing vehicle tire damage near Metro Station",
  "description": "A 2-foot wide deep pothole on the westbound lane...",
  "location": {
    "address": "MG Road, Opposite Metro Station Exit 3",
    "latitude": 12.9716,
    "longitude": 77.5946,
    "landmark": "Metro Station Exit 3"
  },
  "urgency": "High",
  "evidence": [
    {
      "filename": "pothole-1786956347.jpg",
      "originalName": "damage.jpg",
      "fileType": "photo",
      "mimetype": "image/jpeg",
      "size": 1048576,
      "url": "/uploads/pothole-1786956347.jpg"
    }
  ],
  "status": "In Progress",
  "authorityFeedback": {
    "remarks": "Field inspection completed. Crew scheduled.",
    "authorityName": "Municipal Road Works Division",
    "actionTaken": "Work order issued #RW-8821",
    "updatedAt": "2026-08-17T11:30:00.000Z"
  },
  "history": [
    {
      "status": "Pending",
      "remarks": "Complaint registered by citizen",
      "updatedBy": "Citizen",
      "timestamp": "2026-08-17T09:15:00.000Z"
    }
  ],
  "contactInfo": {
    "name": "Rohit Sharma",
    "phone": "+91-9876543210",
    "email": "rohit.s@example.com"
  },
  "createdAt": "2026-08-17T09:15:00.000Z",
  "updatedAt": "2026-08-17T11:30:00.000Z"
}
```
