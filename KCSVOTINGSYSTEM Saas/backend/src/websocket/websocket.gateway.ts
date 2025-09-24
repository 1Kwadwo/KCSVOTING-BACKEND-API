import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

export interface AuthenticatedSocket extends Socket {
  userId?: string;
  institutionId?: string;
}

@WebSocketGateway({
  cors: {
    origin: '*', // Allow all origins for testing
    credentials: true,
  },
  namespace: '/voting',
})
export class VotingGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(VotingGateway.name);
  private connectedClients = new Map<string, AuthenticatedSocket>();

  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  afterInit(server: Server) {
    this.logger.log('WebSocket Gateway initialized');
  }

  handleConnection(client: AuthenticatedSocket) {
    try {
      // Extract token from handshake
      const token = client.handshake.auth?.token || client.handshake.headers?.authorization?.replace('Bearer ', '');
      
      if (token) {
        const secret = this.configService.get<string>('JWT_SECRET', 'your-secret-key');
        const payload = this.jwtService.verify(token, { secret });
        client.userId = payload.sub;
        client.institutionId = payload.institutionId;
        
        this.connectedClients.set(client.id, client);
        this.logger.log(`✅ Client connected: ${client.id}, User: ${client.userId}`);
        
        // Send acknowledgment to the specific client that just connected
        client.emit('onConnect', { message: 'Welcome to KCS Voting System!', userId: client.userId });
      } else {
        this.logger.warn(`Client connected without token: ${client.id}`);
        client.emit('error', { message: 'Authentication token missing' });
        client.disconnect();
      }
    } catch (error) {
      this.logger.error(`❌ Connection error: ${error.message}`);
      client.emit('error', { message: `Authentication failed: ${error.message}` });
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    this.connectedClients.delete(client.id);
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join_event')
  handleJoinEvent(
    @MessageBody() data: { eventId: string },
    @ConnectedSocket() client: AuthenticatedSocket,
  ): void {
    if (!client.userId) {
      client.emit('error', { message: 'Authentication required' });
      return;
    }

    const room = `event_${data.eventId}`;
    client.join(room);
    this.logger.log(`User ${client.userId} joined event room: ${room}`);
    
    client.emit('joined_event', { eventId: data.eventId, room });
  }

  @SubscribeMessage('leave_event')
  handleLeaveEvent(
    @MessageBody() data: { eventId: string },
    @ConnectedSocket() client: AuthenticatedSocket,
  ): void {
    const room = `event_${data.eventId}`;
    client.leave(room);
    this.logger.log(`User ${client.userId} left event room: ${room}`);
    
    client.emit('left_event', { eventId: data.eventId });
  }

  @SubscribeMessage('join_institution')
  handleJoinInstitution(
    @MessageBody() data: { institutionId: string },
    @ConnectedSocket() client: AuthenticatedSocket,
  ): void {
    if (!client.userId || client.institutionId !== data.institutionId) {
      client.emit('error', { message: 'Unauthorized' });
      return;
    }

    const room = `institution_${data.institutionId}`;
    client.join(room);
    this.logger.log(`User ${client.userId} joined institution room: ${room}`);
    
    client.emit('joined_institution', { institutionId: data.institutionId });
  }

  // Method to broadcast vote updates to event room
  broadcastVoteUpdate(eventId: string, voteData: any) {
    const room = `event_${eventId}`;
    this.server.to(room).emit('vote_update', {
      eventId,
      ...voteData,
      timestamp: new Date().toISOString(),
    });
    this.logger.log(`Broadcasted vote update to room: ${room}`);
  }

  // Method to broadcast vote counts to event room
  broadcastVoteCounts(eventId: string, voteCounts: any) {
    const room = `event_${eventId}`;
    this.server.to(room).emit('vote_counts_update', {
      eventId,
      voteCounts,
      timestamp: new Date().toISOString(),
    });
    this.logger.log(`Broadcasted vote counts to room: ${room}`);
  }

  // Method to broadcast event status changes
  broadcastEventStatus(eventId: string, status: string, data?: any) {
    const room = `event_${eventId}`;
    this.server.to(room).emit('event_status_update', {
      eventId,
      status,
      data,
      timestamp: new Date().toISOString(),
    });
    this.logger.log(`Broadcasted event status to room: ${room}`);
  }

  // Method to broadcast to institution room
  broadcastToInstitution(institutionId: string, event: string, data: any) {
    const room = `institution_${institutionId}`;
    this.server.to(room).emit(event, {
      ...data,
      timestamp: new Date().toISOString(),
    });
    this.logger.log(`Broadcasted ${event} to institution room: ${room}`);
  }

  // Method to get connected clients count for an event
  getEventClientsCount(eventId: string): number {
    const room = `event_${eventId}`;
    const roomSockets = this.server.sockets.adapter.rooms.get(room);
    return roomSockets ? roomSockets.size : 0;
  }

  // Method to get connected clients count for an institution
  getInstitutionClientsCount(institutionId: string): number {
    const room = `institution_${institutionId}`;
    const roomSockets = this.server.sockets.adapter.rooms.get(room);
    return roomSockets ? roomSockets.size : 0;
  }

  // Method to broadcast system-wide notifications
  broadcastSystemNotification(message: string, type: 'info' | 'warning' | 'error' = 'info') {
    this.server.emit('system_notification', {
      message,
      type,
      timestamp: new Date().toISOString(),
    });
    this.logger.log(`Broadcasted system notification: ${message}`);
  }

  // Method to send notification to specific user
  sendToUser(userId: string, event: string, data: any) {
    const client = Array.from(this.connectedClients.values()).find(
      c => c.userId === userId
    );
    
    if (client) {
      client.emit(event, {
        ...data,
        timestamp: new Date().toISOString(),
      });
      this.logger.log(`Sent ${event} to user: ${userId}`);
    }
  }
}
