import { Component, OnInit, OnDestroy, signal, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { DealsService } from '../../core/services/deals.service';
import { RealtimeService } from '../../core/services/realtime.service';
import { WebRTCService } from '../../core/services/webrtc.service';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzListModule } from 'ng-zorro-antd/list';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzCommentModule } from 'ng-zorro-antd/comment';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzSpinModule } from 'ng-zorro-antd/spin';
import { NzIconModule } from 'ng-zorro-antd/icon';
import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzToolTipModule } from 'ng-zorro-antd/tooltip';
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
        NzIconModule,
        NzModalModule,
        NzSelectModule,
        NzToolTipModule,
        FormsModule
    ],
    templateUrl: './deal-room.component.html',
    styleUrls: ['./deal-room.component.css']
})
export class DealRoomComponent implements OnInit, OnDestroy, AfterViewInit {
    @ViewChild('localVideo') localVideoRef!: ElementRef<HTMLVideoElement>;
    @ViewChild('remoteVideo') remoteVideoRef!: ElementRef<HTMLVideoElement>;
    
    dealId = signal<string | null>(null);
    dealRoom = signal<any>(null);
    newMessage = signal<string>('');
    messages = signal<any[]>([]);
    isLoading = signal<boolean>(false);
    isVideoModalVisible = signal<boolean>(false);
    private messageSubscription?: Subscription;
    private streamSubscription?: Subscription;

    constructor(
        private route: ActivatedRoute,
        private dealsService: DealsService,
        private realtimeService: RealtimeService,
        private webRTCService: WebRTCService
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
        this.streamSubscription?.unsubscribe();
        this.webRTCService.stopStreams();
    }

    ngAfterViewInit(): void {
        // Subscribe to stream changes and bind to video elements
        this.streamSubscription = new Subscription();
        
        // Watch for local stream changes
        this.streamSubscription?.add(
            this.webRTCService.localStream$.subscribe((stream: MediaStream | null) => {
                if (this.localVideoRef?.nativeElement && stream) {
                    this.localVideoRef.nativeElement.srcObject = stream;
                }
            })
        );

        // Watch for remote stream changes
        this.streamSubscription?.add(
            this.webRTCService.remoteStream$.subscribe((stream: MediaStream | null) => {
                if (this.remoteVideoRef?.nativeElement && stream) {
                    this.remoteVideoRef.nativeElement.srcObject = stream;
                }
            })
        );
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

    openVideoCall(): void {
        this.isVideoModalVisible.set(true);
        this.initializeVideo();
    }

    closeVideoCall(): void {
        this.webRTCService.stopStreams();
        this.isVideoModalVisible.set(false);
    }

    async initializeVideo(): Promise<void> {
        try {
            await this.webRTCService.startLocalStream();
        } catch (error) {
            console.error('Error initializing video:', error);
            alert('Failed to access camera/microphone. Please check permissions.');
        }
    }

    async startCall(participantId: string): Promise<void> {
        try {
            await this.webRTCService.initiateCall(participantId);
        } catch (error) {
            console.error('Error starting call:', error);
            alert('Failed to start video call.');
        }
    }

    toggleAudio(): void {
        this.webRTCService.toggleAudio();
    }

    toggleVideo(): void {
        this.webRTCService.toggleVideo();
    }

    get localStream() {
        return this.webRTCService.localStream();
    }

    get remoteStream() {
        return this.webRTCService.remoteStream();
    }

    get isCallActive() {
        return this.webRTCService.isCallActive();
    }

    get isAudioEnabled() {
        return this.webRTCService.isAudioEnabled();
    }

    get isVideoEnabled() {
        return this.webRTCService.isVideoEnabled();
    }
}
