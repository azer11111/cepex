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
Object.defineProperty(exports, "__esModule", { value: true });
exports.RealtimeGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const prisma_service_1 = require("../prisma/prisma.service");
let RealtimeGateway = class RealtimeGateway {
    constructor(jwtService, prisma) {
        this.jwtService = jwtService;
        this.prisma = prisma;
        this.logger = new common_1.Logger('RealtimeGateway');
    }
    async handleConnection(client) {
        try {
            const token = client.handshake.auth?.token ||
                client.handshake.headers?.authorization?.replace('Bearer ', '');
            if (!token) {
                this.logger.warn(`Client ${client.id} connected without token`);
                client.disconnect();
                return;
            }
            const payload = this.jwtService.verify(token, {
                secret: process.env.JWT_SECRET || 'super-secret-key-for-cepex-2026',
            });
            client.data.userId = payload.sub;
            client.data.userRole = payload.role;
            client.data.email = payload.email;
            this.logger.log(`Client ${client.id} connected as user ${payload.sub} (${payload.role})`);
        }
        catch (error) {
            this.logger.error(`Authentication failed for client ${client.id}: ${error.message}`);
            client.disconnect();
        }
    }
    handleDisconnect(client) {
        this.logger.log(`Client ${client.id} disconnected`);
    }
    async handleJoinDeal(client, dealId) {
        const userId = client.data.userId;
        if (!userId) {
            client.emit('error', { message: 'Not authenticated' });
            return;
        }
        const isParticipant = await this.prisma.dealParticipant.findFirst({
            where: {
                dealId,
                userId
            }
        });
        const isCepxAgent = client.data.userRole === 'CEPEX_AGENT';
        const isAdmin = client.data.userRole === 'ADMIN';
        if (!isParticipant && !isCepxAgent && !isAdmin) {
            this.logger.warn(`User ${userId} attempted to join deal ${dealId} without permission`);
            client.emit('error', { message: 'Not authorized to join this deal' });
            return;
        }
        client.join(`deal_${dealId}`);
        this.logger.log(`User ${userId} joined deal ${dealId}`);
        client.emit('joined', { dealId });
    }
    async handleMessage(client, data) {
        const userId = client.data.userId;
        if (!userId) {
            client.emit('error', { message: 'Not authenticated' });
            return;
        }
        const isParticipant = await this.prisma.dealParticipant.findFirst({
            where: {
                dealId: data.dealId,
                userId
            }
        });
        const isCepxAgent = client.data.userRole === 'CEPEX_AGENT';
        if (!isParticipant && !isCepxAgent) {
            client.emit('error', { message: 'Not authorized to send messages in this deal' });
            return;
        }
        const messageData = {
            dealId: data.dealId,
            senderId: userId,
            text: data.text,
            timestamp: new Date().toISOString()
        };
        try {
            const room = await this.prisma.room.findFirst({
                where: { dealId: data.dealId }
            });
            if (room) {
                await this.prisma.roomEvent.create({
                    data: {
                        roomId: room.id,
                        type: 'MESSAGE',
                        data: messageData
                    }
                });
            }
        }
        catch (error) {
            this.logger.error(`Failed to save message to database: ${error.message}`);
        }
        this.server.to(`deal_${data.dealId}`).emit('newMessage', messageData);
    }
    async handleWebRTCSignal(client, signal) {
        const userId = client.data.userId;
        if (!userId) {
            client.emit('error', { message: 'Not authenticated' });
            return;
        }
        this.server.emit(`webrtc-signal-${signal.to}`, signal);
        this.logger.log(`WebRTC signal forwarded from ${userId} to ${signal.to}`);
    }
    sendNotification(userId, notification) {
        this.server.emit(`notification_${userId}`, notification);
    }
    broadcastDealUpdate(dealId, update) {
        this.server.to(`deal_${dealId}`).emit('dealUpdated', update);
    }
};
exports.RealtimeGateway = RealtimeGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], RealtimeGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('joinDeal'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, String]),
    __metadata("design:returntype", Promise)
], RealtimeGateway.prototype, "handleJoinDeal", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('sendMessage'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], RealtimeGateway.prototype, "handleMessage", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('webrtc-signal'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __param(1, (0, websockets_1.MessageBody)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket, Object]),
    __metadata("design:returntype", Promise)
], RealtimeGateway.prototype, "handleWebRTCSignal", null);
exports.RealtimeGateway = RealtimeGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: process.env.FRONTEND_URL || 'http://localhost:4200',
            credentials: true,
        },
    }),
    __metadata("design:paramtypes", [jwt_1.JwtService,
        prisma_service_1.PrismaService])
], RealtimeGateway);
//# sourceMappingURL=realtime.gateway.js.map