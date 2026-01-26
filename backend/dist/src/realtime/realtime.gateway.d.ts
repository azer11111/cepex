import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
export declare class RealtimeGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private jwtService;
    private prisma;
    server: Server;
    private logger;
    constructor(jwtService: JwtService, prisma: PrismaService);
    handleConnection(client: Socket): Promise<void>;
    handleDisconnect(client: Socket): void;
    handleJoinDeal(client: Socket, dealId: string): Promise<void>;
    handleMessage(client: Socket, data: {
        dealId: string;
        text: string;
    }): Promise<void>;
    handleWebRTCSignal(client: Socket, signal: any): Promise<void>;
    sendNotification(userId: string, notification: any): void;
    broadcastDealUpdate(dealId: string, update: any): void;
}
