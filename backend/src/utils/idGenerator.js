const crypto = require('crypto');

/**
 * Generate a readable and unique ticket ID for civic complaints.
 * Format: CIVIC-YYYYMMDD-XXXX (e.g. CIVIC-20260817-A4F2)
 */
function generateTicketId() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase(); // 6 hex chars

  return `CIVIC-${year}${month}${day}-${randomSuffix}`;
}

module.exports = {
  generateTicketId
};
