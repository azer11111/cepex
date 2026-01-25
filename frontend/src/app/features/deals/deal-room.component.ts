import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { DealsService } from '../../core/services/deals.service';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzListModule } from 'ng-zorro-antd/list';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCommentModule } from 'ng-zorro-antd/comment';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { FormsModule } from '@angular/forms';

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
export class DealRoomComponent implements OnInit {
    dealId: string | null = null;
    dealRoom = signal<any>(null);
    newMessage = '';

    constructor(
        private route: ActivatedRoute,
        private dealsService: DealsService
    ) { }

    ngOnInit(): void {
        this.dealId = this.route.snapshot.paramMap.get('id');
        if (this.dealId) {
            this.loadDealRoom();
        }
    }

    loadDealRoom(): void {
        if (this.dealId) {
            this.dealsService.getDealRoom(this.dealId).subscribe(data => {
                this.dealRoom.set(data);
            });
        }
    }

    sendMessage(): void {
        if (this.newMessage.trim()) {
            // Logic to send message to backend via socket or REST
            this.newMessage = '';
        }
    }
}
