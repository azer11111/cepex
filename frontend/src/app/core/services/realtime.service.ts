import { Injectable, signal } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
    providedIn: 'root'
})
export class RealtimeService {
    private socket: Socket | null = null;
    private url = 'http://localhost:3000';

    constructor(private authService: AuthService) {
        this.initializeSocket();
    }

    private initializeSocket(): void {
        const token = this.authService.getToken();
        
        if (!token) {
            console.warn('No token available for Socket.IO connection');
            return;
        }

        this.socket = io(this.url, {
            auth: {
                token: token
            },
            transports: ['websocket', 'polling']
        });

        this.socket.on('connect', () => {
            console.log('Socket.IO connected');
        });

        this.socket.on('disconnect', () => {
            console.log('Socket.IO disconnected');
        });

        this.socket.on('error', (error) => {
            console.error('Socket.IO error:', error);
        });

        this.socket.on('joined', (data) => {
            console.log('Joined deal room:', data);
        });
    }

    reconnect(): void {
        if (this.socket?.connected) {
            this.socket.disconnect();
        }
        this.initializeSocket();
    }

    joinDeal(dealId: string): void {
        if (!this.socket?.connected) {
            console.warn('Socket not connected, attempting to reconnect...');
            this.reconnect();
        }
        this.socket?.emit('joinDeal', dealId);
    }

    sendMessage(dealId: string, text: string): void {
        // Removed senderId - backend now extracts it from JWT token
        if (!this.socket?.connected) {
            console.warn('Socket not connected');
            return;
        }
        this.socket.emit('sendMessage', { dealId, text });
    }

    listenToMessages(): Observable<any> {
        return new Observable(observer => {
            if (!this.socket) {
                observer.error('Socket not initialized');
                return;
            }
            this.socket.on('newMessage', (data) => observer.next(data));
            
            return () => {
                this.socket?.off('newMessage');
            };
        });
    }

    listenToNotifications(userId: string): Observable<any> {
        return new Observable(observer => {
            if (!this.socket) {
                observer.error('Socket not initialized');
                return;
            }
            this.socket.on(`notification_${userId}`, (data) => observer.next(data));
            
            return () => {
                this.socket?.off(`notification_${userId}`);
            };
        });
    }

    disconnect(): void {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
    }
}
