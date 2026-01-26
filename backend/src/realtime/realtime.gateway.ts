import {
    WebSocketGateway,
    WebSocketServer,
    SubscribeMessage,
    OnGatewayConnection,
    OnGatewayDisconnect,
    MessageBody,
    ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';

@WebSocketGateway({
    cors: {
        origin: process.env.FRONTEND_URL || 'http://localhost:4200',
        credentials: true,
    },
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    private logger: Logger = new Logger('RealtimeGateway');

    constructor(
        private jwtService: JwtService,
        private prisma: PrismaService,
    ) {}

    async handleConnection(client: Socket) {
        try {
            // Extract token from handshake
            const token = client.handshake.auth?.token || 
                         client.handshake.headers?.authorization?.replace('Bearer ', '');

            if (!token) {
                this.logger.warn(`Client ${client.id} connected without token`);
                client.disconnect();
                return;
            }

            // Verify token
            const payload = this.jwtService.verify(token, {
                secret: process.env.JWT_SECRET || 'super-secret-key-for-cepex-2026',
            });
            
            client.data.userId = payload.sub;
            client.data.userRole = payload.role;
            client.data.email = payload.email;

            this.logger.log(`Client ${client.id} connected as user ${payload.sub} (${payload.role})`);
        } catch (error) {
            this.logger.error(`Authentication failed for client ${client.id}: ${error.message}`);
            client.disconnect();
        }
    }

    handleDisconnect(client: Socket) {
        this.logger.log(`Client ${client.id} disconnected`);
    }

    @SubscribeMessage('joinDeal')
    async handleJoinDeal(@ConnectedSocket() client: Socket, @MessageBody() dealId: string) {
        const userId = client.data.userId;

        if (!userId) {
            client.emit('error', { message: 'Not authenticated' });
            return;
        }

        // Verify user is a deal participant or CEPEX agent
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

    @SubscribeMessage('sendMessage')
    async handleMessage(
        @ConnectedSocket() client: Socket,
        @MessageBody() data: { dealId: string; text: string }
    ) {
        const userId = client.data.userId;

        if (!userId) {
            client.emit('error', { message: 'Not authenticated' });
            return;
        }

        // Verify user is a deal participant or CEPEX agent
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

        // Use authenticated userId, not client-provided senderId
        const messageData = {
            dealId: data.dealId,
            senderId: userId,
            text: data.text,
            timestamp: new Date().toISOString()
        };

        // Save to database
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
        } catch (error) {
            this.logger.error(`Failed to save message to database: ${error.message}`);
            // Continue to broadcast even if DB save fails (eventual consistency)
        }

        // Broadcast to room
        this.server.to(`deal_${data.dealId}`).emit('newMessage', messageData);
    }

    @SubscribeMessage('webrtc-signal')
    async handleWebRTCSignal(@ConnectedSocket() client: Socket, @MessageBody() signal: any) {
        const userId = client.data.userId;

        if (!userId) {
            client.emit('error', { message: 'Not authenticated' });
            return;
        }

        // Forward the signal to the target user
        this.server.emit(`webrtc-signal-${signal.to}`, signal);
        this.logger.log(`WebRTC signal forwarded from ${userId} to ${signal.to}`);
    }

    // Helper to send system notifications
    sendNotification(userId: string, notification: any) {
        this.server.emit(`notification_${userId}`, notification);
    }

    broadcastDealUpdate(dealId: string, update: any) {
        this.server.to(`deal_${dealId}`).emit('dealUpdated', update);
    }
}
