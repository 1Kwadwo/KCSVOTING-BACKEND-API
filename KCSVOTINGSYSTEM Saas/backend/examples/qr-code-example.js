/**
 * QR Code Voting Example
 * 
 * This example demonstrates how to use the QR code voting feature
 * in the KCS Voting System.
 */

const axios = require('axios');

// Configuration
const API_BASE_URL = 'http://localhost:3000/api';
const EVENT_ID = 'your-event-id-here';
const INSTITUTION_SLUG = 'your-institution-slug';
const EVENT_SLUG = 'your-event-slug';

// Example 1: Generate QR code for an event
async function generateEventQRCode() {
  try {
    console.log('🔍 Generating QR code for event...');
    
    const response = await axios.get(`${API_BASE_URL}/events/${EVENT_ID}/qr-code`, {
      params: {
        format: 'dataurl',
        width: 400,
        color: '#0066CC'
      }
    });

    console.log('✅ QR Code generated successfully!');
    console.log('📊 Event Info:', response.data.data.event);
    console.log('🔗 Voting URL:', response.data.data.votingUrl);
    console.log('📱 QR Code (Data URL):', response.data.data.qrCode.substring(0, 50) + '...');
    
    return response.data.data;
  } catch (error) {
    console.error('❌ Error generating QR code:', error.response?.data || error.message);
  }
}

// Example 2: Generate QR code for a specific category
async function generateCategoryQRCode(categoryId) {
  try {
    console.log('🔍 Generating QR code for category...');
    
    const response = await axios.get(`${API_BASE_URL}/events/${EVENT_ID}/categories/${categoryId}/qr-code`, {
      params: {
        format: 'svg',
        width: 300
      }
    });

    console.log('✅ Category QR Code generated successfully!');
    console.log('📊 Event Info:', response.data.data.event);
    console.log('🏷️ Category ID:', response.data.data.categoryId);
    console.log('📱 QR Code (SVG):', response.data.data.qrCode.substring(0, 100) + '...');
    
    return response.data.data;
  } catch (error) {
    console.error('❌ Error generating category QR code:', error.response?.data || error.message);
  }
}

// Example 3: Validate QR code data
async function validateQRCode(qrData) {
  try {
    console.log('🔍 Validating QR code...');
    
    const response = await axios.post(`${API_BASE_URL}/qr-code/validate`, {
      qrData: qrData
    });

    if (response.data.success) {
      console.log('✅ QR Code is valid!');
      console.log('📊 Event Info:', response.data.data.event);
      console.log('🔗 Voting URL:', response.data.data.votingUrl);
    } else {
      console.log('❌ QR Code is invalid:', response.data.message);
    }
    
    return response.data;
  } catch (error) {
    console.error('❌ Error validating QR code:', error.response?.data || error.message);
  }
}

// Example 4: Get public QR code (no authentication required)
async function getPublicQRCode() {
  try {
    console.log('🔍 Getting public QR code...');
    
    const response = await axios.get(`${API_BASE_URL}/qr-code/public/${INSTITUTION_SLUG}/${EVENT_SLUG}`, {
      params: {
        format: 'dataurl',
        width: 500,
        color: '#FF6B35'
      }
    });

    console.log('✅ Public QR Code retrieved successfully!');
    console.log('📊 Event Info:', response.data.data.event);
    console.log('🔗 Voting URL:', response.data.data.votingUrl);
    
    return response.data.data;
  } catch (error) {
    console.error('❌ Error getting public QR code:', error.response?.data || error.message);
  }
}

// Example 5: Generate QR code with custom options
async function generateCustomQRCode() {
  try {
    console.log('🔍 Generating custom QR code...');
    
    const response = await axios.get(`${API_BASE_URL}/events/${EVENT_ID}/qr-code`, {
      params: {
        format: 'buffer',
        width: 600,
        margin: 4,
        color: '#2E8B57'
      }
    });

    console.log('✅ Custom QR Code generated successfully!');
    console.log('📊 Event Info:', response.data.data.event);
    console.log('🔗 Voting URL:', response.data.data.votingUrl);
    console.log('📱 QR Code (Base64):', response.data.data.qrCode.substring(0, 50) + '...');
    
    return response.data.data;
  } catch (error) {
    console.error('❌ Error generating custom QR code:', error.response?.data || error.message);
  }
}

// Example QR code data for testing validation
const sampleQRData = JSON.stringify({
  eventId: '123e4567-e89b-12d3-a456-426614174000',
  institutionId: '789e0123-e89b-12d3-a456-426614174002',
  eventSlug: 'student-council-2024',
  institutionSlug: 'university-ghana',
  timestamp: Date.now(),
  signature: 'sample-signature'
});

// Main execution function
async function runExamples() {
  console.log('🚀 KCS Voting System - QR Code Examples');
  console.log('=====================================\n');

  // Note: Update the EVENT_ID, INSTITUTION_SLUG, and EVENT_SLUG variables
  // with actual values from your system before running these examples.

  console.log('⚠️  Note: Update the configuration variables with actual values before running.');
  console.log('   - EVENT_ID: Your actual event ID');
  console.log('   - INSTITUTION_SLUG: Your actual institution slug');
  console.log('   - EVENT_SLUG: Your actual event slug\n');

  // Uncomment the examples you want to run:

  // await generateEventQRCode();
  // await generateCategoryQRCode('your-category-id');
  // await validateQRCode(sampleQRData);
  // await getPublicQRCode();
  // await generateCustomQRCode();

  console.log('✨ Examples completed!');
}

// Export functions for use in other modules
module.exports = {
  generateEventQRCode,
  generateCategoryQRCode,
  validateQRCode,
  getPublicQRCode,
  generateCustomQRCode,
  runExamples
};

// Run examples if this file is executed directly
if (require.main === module) {
  runExamples().catch(console.error);
}

