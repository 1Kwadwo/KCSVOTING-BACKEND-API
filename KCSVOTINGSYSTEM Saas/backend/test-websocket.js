const { io } = require('socket.io-client');

// Test JWT token (you can replace this with a real token)
const testToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI5OTZjNjllMy0yYTZlLTRmNWQtODI2Ni0xNGRiMDFmZWM1ODQiLCJlbWFpbCI6Imt3YWR3b2NvZGU3QGdtYWlsLmNvbSIsInJvbGUiOiJ2b3RlciIsImluc3RpdHV0aW9uSWQiOm51bGwsImlhdCI6MTc1ODcyMDgxMywiZXhwIjoxNzU4NzI4MDEzfQ.E8kOM_iP4qKlNFNwpOMH3GwiOB6Xp1pgRoMtyevItOM';

console.log('🔄 Testing WebSocket connection...');

// Connect to the voting namespace
const socket = io('http://localhost:3000/voting', {
  auth: {
    token: testToken
  },
  transports: ['websocket', 'polling']
});

socket.on('connect', () => {
  console.log('✅ Connected to WebSocket server');
  console.log('📡 Socket ID:', socket.id);
  
  // Test joining an event
  const testEventId = '123e4567-e89b-12d3-a456-426614174000';
  console.log(`🔄 Joining event: ${testEventId}`);
  socket.emit('join_event', { eventId: testEventId });
});

socket.on('onConnect', (data) => {
  console.log('✅ Server acknowledged connection:', data);
});

socket.on('joined_event', (data) => {
  console.log('✅ Successfully joined event:', data);
  
  // Test leaving the event after 2 seconds
  setTimeout(() => {
    console.log('🔄 Leaving event...');
    socket.emit('leave_event', { eventId: data.eventId });
  }, 2000);
});

socket.on('left_event', (data) => {
  console.log('✅ Successfully left event:', data);
  
  // Disconnect after successful test
  setTimeout(() => {
    console.log('🔄 Disconnecting...');
    socket.disconnect();
  }, 1000);
});

socket.on('error', (error) => {
  console.error('❌ WebSocket Error:', error);
});

socket.on('connect_error', (error) => {
  console.error('❌ Connection Error:', error);
});

socket.on('disconnect', () => {
  console.log('✅ Disconnected from WebSocket server');
  console.log('🎉 WebSocket test completed successfully!');
  process.exit(0);
});

// Timeout after 10 seconds
setTimeout(() => {
  console.error('❌ Test timed out');
  process.exit(1);
}, 10000);

