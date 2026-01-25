import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { DealsService } from '../../core/services/deals.service';
import { RealtimeService } from '../../core/services/realtime.service';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzListModule } from 'ng-zorro-antd/list';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCommentModule } from 'ng-zorro-antd/comment';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-deal-room',
    standalone: true,
    imports: [
        CommonModule,
        NzCardModule,
        NzListModule,
        NzInputModule,
        NzButtonModule,
        NzCommentModule,
        NzEmptyModule,
        FormsModule
    ],
    templateUrl: './deal-room.component.html',
    styleUrls: ['./deal-room.component.css']
})
export class DealRoomComponent implements OnInit, OnDestroy {
    dealId: string | null = null;
    dealRoom = signal<any>(null);
    newMessage = '';
    messages: any[] = [];
    private messageSubscription?: Subscription;

    constructor(
        private route: ActivatedRoute,
        private dealsService: DealsService,
        private realtimeService: RealtimeService
    ) { }

    ngOnInit(): void {
        this.dealId = this.route.snapshot.paramMap.get('id');
        if (this.dealId) {
            this.loadDealRoom();
            this.joinRoom();
            this.subscribeToMessages();
        }
    }

    ngOnDestroy(): void {
        this.messageSubscription?.unsubscribe();
    }

    loadDealRoom(): void {
        if (this.dealId) {
            this.dealsService.getDealRoom(this.dealId).subscribe(data => {
                this.dealRoom.set(data);
                // Load existing messages from room events
                if (data?.events) {
                    this.messages = data.events
                        .filter((e: any) => e.type === 'MESSAGE')
                        .map((e: any) => e.data);
                }
            });
        }
    }

    joinRoom(): void {
        if (this.dealId) {
            this.realtimeService.joinDeal(this.dealId);
        }
    }

    subscribeToMessages(): void {
        this.messageSubscription = this.realtimeService.listenToMessages().subscribe(
            (message) => {
                if (message.dealId === this.dealId) {
                    this.messages.push(message);
                }
            }
        );
    }

    sendMessage(): void {
        if (this.newMessage.trim() && this.dealId) {
            // Removed senderId - backend extracts it from JWT token
            this.realtimeService.sendMessage(this.dealId, this.newMessage.trim());
            this.newMessage = '';
        }
    }
}
