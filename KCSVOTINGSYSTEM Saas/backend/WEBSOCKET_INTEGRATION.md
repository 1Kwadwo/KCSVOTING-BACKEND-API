# WebSocket Integration for Real-time Voting Updates

This document describes the WebSocket implementation for the KCS Voting System, providing real-time updates for voting activities.

## Overview

The WebSocket integration enables real-time communication between the server and clients, allowing for:

- Live vote count updates
- Real-time vote notifications
- Event status changes
- System-wide notifications
- Room-based communication for events and institutions

## Architecture

### Backend Components

1. **VotingGateway** (`src/websocket/websocket.gateway.ts`)
   - Main WebSocket gateway handling connections
   - Room management for events and institutions
   - Authentication via JWT tokens
   - Event broadcasting methods

2. **WebSocketModule** (`src/websocket/websocket.module.ts`)
   - Module configuration for WebSocket functionality
   - JWT integration for authentication

3. **Integration with Services**
   - VotesService: Broadcasts vote updates and count changes
   - PaymentsService: Broadcasts payment confirmations and vote recordings

### Frontend Components

1. **WebSocket Client Library** (`examples/websocket-client.js`)
   - JavaScript client for easy integration
   - React and Vue.js hooks/composables
   - Event handling and connection management

2. **Demo Page** (`examples/websocket-demo.html`)
   - Interactive demonstration of WebSocket functionality
   - Real-time vote count visualization
   - Event logging and debugging

## Installation

### Backend Dependencies

The following packages are required (already added to package.json):

```bash
npm install @nestjs/websockets @nestjs/platform-socket.io socket.io
```

### Frontend Dependencies

Include Socket.IO client library:

```html
<script src="https://cdn.socket.io/4.7.4/socket.io.min.js"></script>
```

Or install via npm:

```bash
npm install socket.io-client
```

## Configuration

### Environment Variables

Add the following to your `.env` file:

```env
# WebSocket Configuration
FRONTEND_URL=http://localhost:3000
JWT_SECRET=your-jwt-secret-key
JWT_EXPIRES_IN=1h
```

### CORS Configuration

The WebSocket gateway is configured to accept connections from the frontend URL specified in `FRONTEND_URL`.

## Usage

### Backend Integration

#### 1. Broadcasting Vote Updates

```typescript
// In your service
constructor(
  @Inject(forwardRef(() => VotingGateway))
  private readonly votingGateway: VotingGateway
) {}

// Broadcast vote update
this.votingGateway.broadcastVoteUpdate(eventId, {
  voteId: vote.id,
  candidateId: candidate.id,
  candidateName: candidate.name,
  votesCount: vote.votesCount,
  voterId: vote.voterId,
  status: vote.status
});

// Broadcast vote counts
const voteCounts = await this.getVoteCounts(eventId);
this.votingGateway.broadcastVoteCounts(eventId, voteCounts);
```

#### 2. Event Status Updates

```typescript
// Broadcast event status change
this.votingGateway.broadcastEventStatus(eventId, "started", {
  message: "Voting has begun!",
});
```

#### 3. System Notifications

```typescript
// Broadcast system-wide notification
this.votingGateway.broadcastSystemNotification(
  "System maintenance in 5 minutes",
  "warning"
);
```

### Frontend Integration

#### 1. Basic JavaScript Usage

```javascript
// Create client instance
const client = new KCSVotingWebSocketClient({
  serverUrl: "http://localhost:3000",
  token: "your-jwt-token",
});

// Set up event handlers
client.on("onConnect", () => {
  console.log("Connected to WebSocket server");
});

client.on("onVoteUpdate", (data) => {
  console.log("New vote:", data);
  // Update UI with new vote
});

client.on("onVoteCountsUpdate", (data) => {
  console.log("Updated vote counts:", data.voteCounts);
  // Update vote count display
});

// Connect and join event
client.connect();
client.joinEvent("event-id-123");
```

#### 2. React Integration

```jsx
import { useKCSVotingWebSocket } from "./websocket-client";

function VotingComponent({ eventId, token }) {
  const {
    isConnected,
    voteCounts,
    recentVotes,
    connect,
    joinEvent,
    leaveEvent,
  } = useKCSVotingWebSocket();

  useEffect(() => {
    connect(token);
    joinEvent(eventId);

    return () => leaveEvent();
  }, [eventId, token]);

  return (
    <div>
      <div>Status: {isConnected ? "Connected" : "Disconnected"}</div>
      <div>Vote Counts: {JSON.stringify(voteCounts)}</div>
      <div>Recent Votes: {JSON.stringify(recentVotes)}</div>
    </div>
  );
}
```

#### 3. Vue.js Integration

```vue
<template>
  <div>
    <div>Status: {{ isConnected ? "Connected" : "Disconnected" }}</div>
    <div>Vote Counts: {{ voteCounts }}</div>
    <div>Recent Votes: {{ recentVotes }}</div>
  </div>
</template>

<script>
import { useKCSVotingWebSocket } from "./websocket-client";

export default {
  props: ["eventId", "token"],
  setup(props) {
    const {
      isConnected,
      voteCounts,
      recentVotes,
      connect,
      joinEvent,
      leaveEvent,
    } = useKCSVotingWebSocket();

    onMounted(() => {
      connect(props.token);
      joinEvent(props.eventId);
    });

    onUnmounted(() => {
      leaveEvent();
    });

    return {
      isConnected,
      voteCounts,
      recentVotes,
    };
  },
};
</script>
```

## WebSocket Events

### Client to Server Events

| Event              | Description              | Payload                     |
| ------------------ | ------------------------ | --------------------------- |
| `join_event`       | Join an event room       | `{ eventId: string }`       |
| `leave_event`      | Leave an event room      | `{ eventId: string }`       |
| `join_institution` | Join an institution room | `{ institutionId: string }` |

### Server to Client Events

| Event                 | Description               | Payload                                                                          |
| --------------------- | ------------------------- | -------------------------------------------------------------------------------- |
| `vote_update`         | New vote recorded         | `{ voteId, candidateId, candidateName, votesCount, voterId, status, timestamp }` |
| `vote_counts_update`  | Updated vote counts       | `{ eventId, voteCounts, timestamp }`                                             |
| `event_status_update` | Event status changed      | `{ eventId, status, data, timestamp }`                                           |
| `system_notification` | System-wide notification  | `{ message, type, timestamp }`                                                   |
| `joined_event`        | Successfully joined event | `{ eventId, room }`                                                              |
| `left_event`          | Successfully left event   | `{ eventId }`                                                                    |
| `error`               | Error occurred            | `{ message }`                                                                    |

## Room Management

### Event Rooms

- Format: `event_{eventId}`
- All users viewing an event join this room
- Receive real-time updates for that specific event

### Institution Rooms

- Format: `institution_{institutionId}`
- Institution administrators join this room
- Receive updates for all events within the institution

## Authentication

WebSocket connections are authenticated using JWT tokens:

1. Client sends token in connection handshake
2. Server validates token and extracts user information
3. User ID and institution ID are attached to the socket
4. Authorization checks are performed for room access

## Error Handling

The WebSocket implementation includes comprehensive error handling:

- Connection failures
- Authentication errors
- Room access violations
- Network interruptions
- Graceful reconnection

## Performance Considerations

### Connection Limits

- Each client maintains a single WebSocket connection
- Rooms are managed efficiently using Socket.IO's built-in room system
- Automatic cleanup of disconnected clients

### Broadcasting Optimization

- Vote count updates are batched when possible
- Only relevant rooms receive updates
- Efficient serialization of data

### Memory Management

- Automatic cleanup of disconnected clients
- Room membership is automatically managed
- No memory leaks from abandoned connections

## Testing

### Demo Page

Use the provided demo page (`examples/websocket-demo.html`) to test WebSocket functionality:

1. Open the demo page in a browser
2. Enter a valid JWT token
3. Enter an event ID
4. Connect and join the event
5. Observe real-time updates

### Manual Testing

1. Start the backend server
2. Create a test event
3. Use the demo page to connect
4. Cast votes through the API
5. Verify real-time updates appear

## Troubleshooting

### Common Issues

1. **Connection Failed**
   - Check if backend server is running
   - Verify CORS configuration
   - Ensure JWT token is valid

2. **No Real-time Updates**
   - Verify client joined the correct event room
   - Check if votes are being recorded with correct event ID
   - Ensure WebSocket gateway is properly integrated

3. **Authentication Errors**
   - Verify JWT token is not expired
   - Check token format and secret key
   - Ensure user has proper permissions

### Debug Mode

Enable debug logging by setting the log level in your NestJS application:

```typescript
// In main.ts
app.useLogger(["log", "error", "warn", "debug", "verbose"]);
```

## Security Considerations

1. **JWT Authentication**: All connections require valid JWT tokens
2. **Room Authorization**: Users can only join authorized rooms
3. **Input Validation**: All WebSocket events are validated
4. **Rate Limiting**: Consider implementing rate limiting for WebSocket events
5. **CORS Configuration**: Properly configured CORS prevents unauthorized access

## Future Enhancements

1. **Presence System**: Show who's currently viewing an event
2. **Typing Indicators**: Show when users are actively voting
3. **File Sharing**: Share images or documents in real-time
4. **Voice/Video**: Add real-time communication features
5. **Mobile Push Notifications**: Extend to mobile applications

## API Reference

### VotingGateway Methods

```typescript
// Broadcast vote update to event room
broadcastVoteUpdate(eventId: string, voteData: any): void

// Broadcast vote counts to event room
broadcastVoteCounts(eventId: string, voteCounts: any): void

// Broadcast event status change
broadcastEventStatus(eventId: string, status: string, data?: any): void

// Broadcast to institution room
broadcastToInstitution(institutionId: string, event: string, data: any): void

// Send notification to specific user
sendToUser(userId: string, event: string, data: any): void

// Get connected clients count
getEventClientsCount(eventId: string): number
getInstitutionClientsCount(institutionId: string): number
```

### Client Methods

```typescript
// Connect to WebSocket server
connect(token?: string): void

// Disconnect from server
disconnect(): void

// Join event room
joinEvent(eventId: string): void

// Leave event room
leaveEvent(): void

// Join institution room
joinInstitution(institutionId: string): void

// Set event callback
on(event: string, callback: Function): void

// Get connection status
getConnectionStatus(): object
```

This WebSocket integration provides a robust foundation for real-time voting updates, enhancing the user experience with live data synchronization.

