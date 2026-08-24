process.env.NODE_ENV = 'test';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { app } = require('../src/server');

const PORT = 5001; // Use separate port for test run
let server;

async function runTests() {
  server = app.listen(PORT, async () => {
    console.log(`\n--- Running API Verification Tests on port ${PORT} ---\n`);

    try {
      const baseUrl = `http://localhost:${PORT}`;

      // 1. Test Health Check
      console.log('1. Testing GET /api/health...');
      const healthRes = await fetch(`${baseUrl}/api/health`);
      const healthData = await healthRes.json();
      console.log('   Status:', healthRes.status, '| Output:', healthData.status);
      if (healthRes.status !== 200 || healthData.status !== 'online') throw new Error('Health check failed');

      // 2. Test GET /api/complaints
      console.log('\n2. Testing GET /api/complaints...');
      const listRes = await fetch(`${baseUrl}/api/complaints`);
      const listData = await listRes.json();
      console.log('   Status:', listRes.status, '| Count:', listData.count, '| Total in Stats:', listData.stats.total);
      if (listRes.status !== 200 || !Array.isArray(listData.complaints)) throw new Error('GET /api/complaints failed');

      // 3. Test POST /api/complaints (JSON payload)
      console.log('\n3. Testing POST /api/complaints (JSON)...');
      const newComplaintPayload = {
        category: 'Streetlight Outage',
        title: 'Streetlight non-functional on 5th Avenue',
        description: 'The pole #SL-102 has been dark for 3 consecutive nights.',
        location: {
          address: '5th Avenue & Elm St corner',
          landmark: 'Opposite Community Library'
        },
        urgency: 'Medium',
        contactName: 'Jane Doe',
        contactPhone: '+91-9898989898'
      };

      const createRes = await fetch(`${baseUrl}/api/complaints`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newComplaintPayload)
      });
      const createData = await createRes.json();
      console.log('   Status:', createRes.status, '| Created Ticket ID:', createData.ticketId);
      if (createRes.status !== 201 || !createData.ticketId) throw new Error('POST /api/complaints failed');

      const createdTicketId = createData.ticketId;

      // 4. Test POST /api/complaints with media attachment (multipart/form-data)
      console.log('\n4. Testing POST /api/complaints with multipart evidence attachment...');
      const formData = new FormData();
      formData.append('title', 'Water logging and traffic block');
      formData.append('category', 'Water Logging / Drainage');
      formData.append('description', 'Severe rainwater accumulation blocking the intersection');
      formData.append('urgency', 'High');
      formData.append('location', JSON.stringify({ address: 'Ring Road underpass', landmark: 'Underpass junction' }));

      // Create a mock image blob and audio blob
      const mockPhotoBlob = new Blob(['mock-photo-binary-content'], { type: 'image/jpeg' });
      formData.append('evidence', mockPhotoBlob, 'traffic_jam_photo.jpg');

      const mockAudioBlob = new Blob(['mock-audio-recording-content'], { type: 'audio/mpeg' });
      formData.append('evidence', mockAudioBlob, 'citizen_voice_note.mp3');

      const multipartRes = await fetch(`${baseUrl}/api/complaints`, {
        method: 'POST',
        body: formData
      });
      const multipartData = await multipartRes.json();
      console.log('   Status:', multipartRes.status, '| Ticket ID:', multipartData.ticketId);
      console.log('   Evidence count:', multipartData.complaint.evidence.length);
      console.log('   Evidence items:', multipartData.complaint.evidence.map(e => `${e.fileType}: ${e.url}`));
      if (multipartRes.status !== 201 || multipartData.complaint.evidence.length !== 2) {
        throw new Error('POST multipart evidence failed');
      }

      // 5. Test GET /api/complaints/:ticketId
      console.log(`\n5. Testing GET /api/complaints/${createdTicketId}...`);
      const getRes = await fetch(`${baseUrl}/api/complaints/${createdTicketId}`);
      const getData = await getRes.json();
      console.log('   Status:', getRes.status, '| Found Title:', getData.complaint?.title);
      if (getRes.status !== 200 || getData.complaint.ticketId !== createdTicketId) {
        throw new Error('GET /api/complaints/:ticketId failed');
      }

      // 6. Test PATCH /api/complaints/:ticketId/status
      console.log(`\n6. Testing PATCH /api/complaints/${createdTicketId}/status...`);
      const patchRes = await fetch(`${baseUrl}/api/complaints/${createdTicketId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'Resolved',
          remarks: 'Electrician team replaced LED bulb and checked power supply lines.',
          authorityName: 'City Electricity Dept',
          actionTaken: 'Bulb replacement and circuit test'
        })
      });
      const patchData = await patchRes.json();
      console.log('   Status:', patchRes.status, '| Updated Status:', patchData.complaint?.status);
      console.log('   Authority remarks:', patchData.complaint?.authorityFeedback?.remarks);
      console.log('   History entries:', patchData.complaint?.history?.length);
      if (patchRes.status !== 200 || patchData.complaint.status !== 'Resolved') {
        throw new Error('PATCH status update failed');
      }

      // 7. Verify 404 for invalid ticket ID
      console.log('\n7. Testing GET /api/complaints/INVALID-ID (404 expected)...');
      const notFoundRes = await fetch(`${baseUrl}/api/complaints/INVALID-ID`);
      console.log('   Status:', notFoundRes.status);
      if (notFoundRes.status !== 404) throw new Error('Expected 404 for invalid ticket ID');

      console.log('\n======================================================');
      console.log(' ALL VERIFICATION TESTS PASSED SUCCESSFULLY! ');
      console.log('======================================================\n');
    } catch (err) {
      console.error('\n Test Failure:', err);
      process.exit(1);
    } finally {
      server.close();
      process.exit(0);
    }
  });
}

runTests();
