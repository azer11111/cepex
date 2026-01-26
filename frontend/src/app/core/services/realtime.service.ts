import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable, Subject } from 'rxjs';
import { AuthService } from './auth.service';
import { CallSignal } from './webrtc.service';

@Injectable({
    providedIn: 'root'
})
export class RealtimeService {
    private socket: Socket | null = null;
    private url = 'http://localhost:3000';
    private messageSubject = new Subject<any>();
    private notificationSubject = new Subject<any>();
    private webrtcSignalSubject = new Subject<CallSignal>();

    isConnected = false;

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
            this.isConnected = true;
        });

        this.socket.on('disconnect', () => {
            console.log('Socket.IO disconnected');
            this.isConnected = false;
        });

        this.socket.on('error', (error) => {
            console.error('Socket.IO error:', error);
        });

        this.socket.on('joined', (data) => {
            console.log('Joined deal room:', data);
        });

        // Listen for new messages
        this.socket.on('newMessage', (message) => {
            this.messageSubject.next(message);
        });

        // Listen for notifications
        this.socket.on('notification', (notification) => {
            this.notificationSubject.next(notification);
        });

        // Listen for WebRTC signals
        this.socket.on('webrtc-signal', (signal: CallSignal) => {
            this.webrtcSignalSubject.next(signal);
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

    sendWebRTCSignal(signal: CallSignal): void {
        if (this.socket?.connected) {
            this.socket.emit('webrtc-signal', signal);
        }
    }

    listenToMessages(): Observable<any> {
        return this.messageSubject.asObservable();
    }

    listenToWebRTCSignals(): Observable<CallSignal> {
        return this.webrtcSignalSubject.asObservable();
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
