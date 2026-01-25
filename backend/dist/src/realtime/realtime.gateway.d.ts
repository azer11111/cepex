import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
export declare class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
    server: Server;
    private logger;
    handleConnection(client: Socket): void;
    handleDisconnect(client: Socket): void;
    handleJoinDeal(client: Socket, dealId: string): void;
    handleMessage(data: {
        dealId: string;
        senderId: string;
        text: string;
    }): void;
    sendNotification(userId: string, notification: any): void;
    broadcastDealUpdate(dealId: string, update: any): void;
}
