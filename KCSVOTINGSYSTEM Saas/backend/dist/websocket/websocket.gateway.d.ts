import { OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
export interface AuthenticatedSocket extends Socket {
    userId?: string;
    institutionId?: string;
}
export declare class VotingGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
    private readonly jwtService;
    private readonly configService;
    server: Server;
    private readonly logger;
    private connectedClients;
    constructor(jwtService: JwtService, configService: ConfigService);
    afterInit(server: Server): void;
    handleConnection(client: AuthenticatedSocket): void;
    handleDisconnect(client: AuthenticatedSocket): void;
    handleJoinEvent(data: {
        eventId: string;
    }, client: AuthenticatedSocket): void;
    handleLeaveEvent(data: {
        eventId: string;
    }, client: AuthenticatedSocket): void;
    handleJoinInstitution(data: {
        institutionId: string;
    }, client: AuthenticatedSocket): void;
    broadcastVoteUpdate(eventId: string, voteData: any): void;
    broadcastVoteCounts(eventId: string, voteCounts: any): void;
    broadcastEventStatus(eventId: string, status: string, data?: any): void;
    broadcastToInstitution(institutionId: string, event: string, data: any): void;
    getEventClientsCount(eventId: string): number;
    getInstitutionClientsCount(institutionId: string): number;
    broadcastSystemNotification(message: string, type?: 'info' | 'warning' | 'error'): void;
    sendToUser(userId: string, event: string, data: any): void;
}
