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
import { NzSpinModule } from 'ng-zorro-antd/spin';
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
        NzSpinModule,
        FormsModule
    ],
    templateUrl: './deal-room.component.html',
    styleUrls: ['./deal-room.component.css']
})
export class DealRoomComponent implements OnInit, OnDestroy {
    dealId = signal<string | null>(null);
    dealRoom = signal<any>(null);
    newMessage = signal<string>('');
    messages = signal<any[]>([]);
    isLoading = signal<boolean>(false);
    private messageSubscription?: Subscription;

    constructor(
        private route: ActivatedRoute,
        private dealsService: DealsService,
        private realtimeService: RealtimeService
    ) { }

    ngOnInit(): void {
        const id = this.route.snapshot.paramMap.get('id');
        this.dealId.set(id);
        if (id) {
            this.loadDealRoom();
            this.joinRoom();
            this.subscribeToMessages();
        }
    }

    ngOnDestroy(): void {
        this.messageSubscription?.unsubscribe();
    }

    loadDealRoom(): void {
        const id = this.dealId();
        if (id) {
            this.isLoading.set(true);
            this.dealsService.getDealRoom(id).subscribe({
                next: (data) => {
                    this.dealRoom.set(data);
                    // Load existing messages from room events
                    if (data?.events) {
                        this.messages.set(
                            data.events
                                .filter((e: any) => e.type === 'MESSAGE')
                                .map((e: any) => e.data)
                        );
                    }
                    this.isLoading.set(false);
                },
                error: () => {
                    this.isLoading.set(false);
                }
            });
        }
    }

    joinRoom(): void {
        const id = this.dealId();
        if (id) {
            this.realtimeService.joinDeal(id);
        }
    }

    subscribeToMessages(): void {
        const id = this.dealId();
        this.messageSubscription = this.realtimeService.listenToMessages().subscribe(
            (message) => {
                if (message.dealId === id) {
                    // Use signal update function for immutability
                    this.messages.update(msgs => [...msgs, message]);
                }
            }
        );
    }

    sendMessage(): void {
        const messageText = this.newMessage().trim();
        const id = this.dealId();
        if (messageText && id) {
            // Removed senderId - backend extracts it from JWT token
            this.realtimeService.sendMessage(id, messageText);
            this.newMessage.set('');
        }
    }
}
