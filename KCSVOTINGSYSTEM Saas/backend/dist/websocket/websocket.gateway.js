"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var VotingGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.VotingGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
let VotingGateway = VotingGateway_1 = class VotingGateway {
    constructor(jwtService, configService) {
        this.jwtService = jwtService;
        this.configService = configService;
        this.logger = new common_1.Logger(VotingGateway_1.name);
        this.connectedClients = new Map();
    }
    afterInit(server) {
        this.logger.log('WebSocket Gateway initialized');
    }
    handleConnection(client) {
        this.logger.log(`Handshake auth token: ${client.handshake.auth?.token}`);
        this.logger.log(`Handshake authorization header: ${client.handshake.headers?.authorization}`);
        const rawAuth = client.handshake.auth?.token || client.handshake.headers?.authorization || '';
        let token = rawAuth;
        if (typeof token === 'string' && token.startsWith('Bearer ')) {
            token = token.replace('Bearer ', '');
        }
        if (process.env.NODE_ENV === 'development' && (process.env.DEV_ALLOW_WEBSOCKET_BYPASS === 'true' || token === 'dev')) {
            client.userId = 'dev-user-id';
            client.institutionId = 'dev-institution';
            this.connectedClients.set(client.id, client);
            this.logger.log(`✅ Dev client connected: ${client.id}, User: ${client.userId}`);
            client.emit('onConnect', { message: 'Welcome (dev)', userId: client.userId });
            return;
        }
        try {
            if (!token) {
                client.emit('auth_error', { message: 'Token missing' });
                client.disconnect();
                return;
            }
            const secret = this.configService.get('JWT_SECRET');
            const payload = this.jwtService.verify(token, { secret });
            client.userId = payload.sub;
            client.institutionId = payload.institutionId;
            this.connectedClients.set(client.id, client);
            this.logger.log(`✅ Client connected: ${client.id}, User: ${client.userId}`);
            client.emit('onConnect', { message: 'Welcome', userId: client.userId });
        }
        catch (err) {
            this.logger.error(`Connection error: ${err.message}`);
            client.emit('auth_error', { message: `Authentication failed: ${err.message}` });
            client.disconnect();
        }
    }
    handleDisconnect(client) {
        this.connectedClients.delete(client.id);
        this.logger.log(`Client disconnected: ${client.id}`);
    }
    handleJoinEvent(data, client) {
        if (!client.userId) {
            client.emit('error', { message: 'Authentication required' });
            return;
        }
        const room = `event_${data.eventId}`;
        client.join(room);
        this.logger.log(`User ${client.userId} joined event room: ${room}`);
        client.emit('joined_event', { eventId: data.eventId, room });
    }
    handleLeaveEvent(data, client) {
        const room = `event_${data.eventId}`;
        client.leave(room);
        this.logger.log(`User ${client.userId} left event room: ${room}`);
        client.emit('left_event', { eventId: data.eventId });
    }
    handleJoinInstitution(data, client) {
        if (!client.userId || client.institutionId !== data.institutionId) {
            client.emit('error', { message: 'Unauthorized' });
            return;
        }
        const room = `institution_${data.institutionId}`;
        client.join(room);
        this.logger.log(`User ${client.userId} joined institution room: ${room}`);
        client.emit('joined_institution', { institutionId: data.institutionId });
    }
    broadcastVoteUpdate(eventId, voteData) {
        const room = `event_${eventId}`;
        this.server.to(room).emit('vote_update', {
            eventId,
            ...voteData,
            timestamp: new Date().toISOString(),
        });
        this.logger.log(`Broadcasted vote update to room: ${room}`);
    }
    broadcastVoteCounts(eventId, voteCounts) {
        const room = `event_${eventId}`;
        this.server.to(room).emit('vote_counts_update', {
            eventId,
            voteCounts,
            timestamp: new Date().toISOString(),
        });
        this.logger.log(`Broadcasted vote counts to room: ${room}`);
    }
    broadcastEventStatus(eventId, status, data) {
        const room = `event_${eventId}`;
        this.server.to(room).emit('event_status_update', {
            eventId,
            status,
            data,
            timestamp: new Date().toISOString(),
        });
        this.logger.log(`Broadcasted event status to room: ${room}`);
    }
    broadcastToInstitution(institutionId, event, data) {
        const room = `institution_${institutionId}`;
        this.server.to(room).emit(event, {
            ...data,
            timestamp: new Date().toISOString(),
        });
        this.logger.log(`Broadcasted ${event} to institution room: ${room}`);
    }
    getEventClientsCount(eventId) {
        const room = `event_${eventId}`;
        const roomSockets = this.server.sockets.adapter.rooms.get(room);
        return roomSockets ? roomSockets.size : 0;
    }
    getInstitutionClientsCount(institutionId) {
        const room = `institution_${institutionId}`;
        const roomSockets = this.server.sockets.adapter.rooms.get(room);
        return roomSockets ? roomSockets.size : 0;
    }
    broadcastSystemNotification(message, type = 'info') {
        this.server.emit('system_notification', {
            message,
            type,
            timestamp: new Date().toISOString(),
        });
        this.logger.log(`Broadcasted system notification: ${message}`);
    }
    sendToUser(userId, event, data) {
        const client = Array.from(this.connectedClients.values()).find(c => c.userId === userId);
        if (client) {
            client.emit(event, {
                ...data,
                timestamp: new Date().toISOString(),
            });
            this.logger.log(`Sent ${event} to user: ${userId}`);
        }
    }
};
exports.VotingGateway = VotingGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], VotingGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('join_event'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], VotingGateway.prototype, "handleJoinEvent", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('leave_event'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], VotingGateway.prototype, "handleLeaveEvent", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('join_institution'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], VotingGateway.prototype, "handleJoinInstitution", null);
exports.VotingGateway = VotingGateway = VotingGateway_1 = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: '*',
            credentials: true,
        },
        namespace: '/voting',
    }),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        config_1.ConfigService])
], VotingGateway);
//# sourceMappingURL=websocket.gateway.js.map