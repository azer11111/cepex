import { Injectable, signal } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class RealtimeService {
    private socket: Socket;
    private url = 'http://localhost:3000';

    constructor() {
        this.socket = io(this.url);
    }

    joinDeal(dealId: string) {
        this.socket.emit('joinDeal', dealId);
    }

    sendMessage(dealId: string, senderId: string, text: string) {
        this.socket.emit('sendMessage', { dealId, senderId, text });
    }

    listenToMessages(): Observable<any> {
        return new Observable(observer => {
            this.socket.on('newMessage', (data) => observer.next(data));
        });
    }

    listenToNotifications(userId: string): Observable<any> {
        return new Observable(observer => {
            this.socket.on(`notification_${userId}`, (data) => observer.next(data));
        });
    }
}
