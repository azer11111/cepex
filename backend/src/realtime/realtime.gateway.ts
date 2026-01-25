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

@WebSocketGateway({
    cors: {
        origin: '*',
    },
})
export class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer()
    server: Server;

    private logger: Logger = new Logger('RealtimeGateway');

    handleConnection(client: Socket) {
        this.logger.log(`Client connected: ${client.id}`);
    }

    handleDisconnect(client: Socket) {
        this.logger.log(`Client disconnected: ${client.id}`);
    }

    @SubscribeMessage('joinDeal')
    handleJoinDeal(@ConnectedSocket() client: Socket, @MessageBody() dealId: string) {
        client.join(`deal_${dealId}`);
        this.logger.log(`Client ${client.id} joined deal ${dealId}`);
    }

    @SubscribeMessage('sendMessage')
    handleMessage(@MessageBody() data: { dealId: string; senderId: string; text: string }) {
        this.server.to(`deal_${data.dealId}`).emit('newMessage', data);
    }

    // Helper to send system notifications
    sendNotification(userId: string, notification: any) {
        this.server.emit(`notification_${userId}`, notification);
    }

    broadcastDealUpdate(dealId: string, update: any) {
        this.server.to(`deal_${dealId}`).emit('dealUpdated', update);
    }
}
