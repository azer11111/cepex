import { Injectable, signal } from '@angular/core';
import { RealtimeService } from './realtime.service';
import { Observable, BehaviorSubject } from 'rxjs';

export interface CallSignal {
    type: 'offer' | 'answer' | 'ice-candidate';
    from: string;
    to: string;
    data: any;
}

@Injectable({
    providedIn: 'root'
})
export class WebRTCService {
    private _localStream = new BehaviorSubject<MediaStream | null>(null);
    private _remoteStream = new BehaviorSubject<MediaStream | null>(null);
    
    localStream = signal<MediaStream | null>(null);
    remoteStream = signal<MediaStream | null>(null);
    isCallActive = signal<boolean>(false);
    isCallInitiator = signal<boolean>(false);
    currentCallPartner = signal<string | null>(null);

    // Observable streams for subscription
    localStream$ = this._localStream.asObservable();
    remoteStream$ = this._remoteStream.asObservable();

    private peerConnection: RTCPeerConnection | null = null;
    private readonly STUN_SERVERS = {
        iceServers: [
            { urls: 'stun:stun.l.google.com:19302' },
            { urls: 'stun:stun1.l.google.com:19302' }
        ]
    };

    constructor(private realtimeService: RealtimeService) {
        this.setupSignalListeners();
    }

    async startLocalStream(): Promise<MediaStream> {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { 
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }, 
                audio: true 
            });
            this.localStream.set(stream);
            this._localStream.next(stream);
            return stream;
        } catch (error) {
            console.error('Error accessing media devices:', error);
            throw error;
        }
    }

    stopStreams(): void {
        this.localStream()?.getTracks().forEach(track => track.stop());
        this.remoteStream()?.getTracks().forEach(track => track.stop());
        this.localStream.set(null);
        this.remoteStream.set(null);
        this._localStream.next(null);
        this._remoteStream.next(null);
        
        if (this.peerConnection) {
            this.peerConnection.close();
            this.peerConnection = null;
        }
        
        this.isCallActive.set(false);
        this.isCallInitiator.set(false);
        this.currentCallPartner.set(null);
    }

    async initiateCall(partnerId: string): Promise<void> {
        try {
            console.log(`Initiating WebRTC call to ${partnerId}`);
            
            // Ensure we have local stream
            if (!this.localStream()) {
                await this.startLocalStream();
            }

            // Create peer connection
            this.createPeerConnection();
            
            // Add local stream to peer connection
            this.localStream()!.getTracks().forEach(track => {
                this.peerConnection!.addTrack(track, this.localStream()!);
            });

            // Create offer
            const offer = await this.peerConnection!.createOffer();
            await this.peerConnection!.setLocalDescription(offer);

            // Send offer through signaling server
            this.sendSignal(partnerId, 'offer', offer);

            // Update state
            this.isCallActive.set(true);
            this.isCallInitiator.set(true);
            this.currentCallPartner.set(partnerId);

        } catch (error) {
            console.error('Error initiating call:', error);
            throw error;
        }
    }

    async handleOffer(offer: RTCSessionDescriptionInit, fromUserId: string): Promise<void> {
        try {
            console.log('Handling offer from:', fromUserId);

            // Ensure we have local stream
            if (!this.localStream()) {
                await this.startLocalStream();
            }

            // Create peer connection
            this.createPeerConnection();
            
            // Add local stream to peer connection
            this.localStream()!.getTracks().forEach(track => {
                this.peerConnection!.addTrack(track, this.localStream()!);
            });

            // Set remote description
            await this.peerConnection!.setRemoteDescription(offer);

            // Create answer
            const answer = await this.peerConnection!.createAnswer();
            await this.peerConnection!.setLocalDescription(answer);

            // Send answer back
            this.sendSignal(fromUserId, 'answer', answer);

            // Update state
            this.isCallActive.set(true);
            this.isCallInitiator.set(false);
            this.currentCallPartner.set(fromUserId);

        } catch (error) {
            console.error('Error handling offer:', error);
        }
    }

    async handleAnswer(answer: RTCSessionDescriptionInit): Promise<void> {
        try {
            console.log('Handling answer');
            await this.peerConnection!.setRemoteDescription(answer);
        } catch (error) {
            console.error('Error handling answer:', error);
        }
    }

    async handleIceCandidate(candidate: RTCIceCandidateInit): Promise<void> {
        try {
            await this.peerConnection!.addIceCandidate(candidate);
        } catch (error) {
            console.error('Error adding ICE candidate:', error);
        }
    }

    private createPeerConnection(): void {
        this.peerConnection = new RTCPeerConnection(this.STUN_SERVERS);

        // Handle ICE candidates
        this.peerConnection.onicecandidate = (event) => {
            if (event.candidate && this.currentCallPartner()) {
                this.sendSignal(this.currentCallPartner()!, 'ice-candidate', event.candidate);
            }
        };

        // Handle remote stream
        this.peerConnection.ontrack = (event) => {
            console.log('Received remote stream');
            const stream = event.streams[0];
            this.remoteStream.set(stream);
            this._remoteStream.next(stream);
        };

        // Handle connection state changes
        this.peerConnection.onconnectionstatechange = () => {
            console.log('Connection state:', this.peerConnection!.connectionState);
            if (this.peerConnection!.connectionState === 'disconnected' || 
                this.peerConnection!.connectionState === 'failed') {
                this.stopStreams();
            }
        };
    }

    private setupSignalListeners(): void {
        // Listen for WebRTC signals through Socket.IO
        this.realtimeService.listenToWebRTCSignals().subscribe(signal => {
            this.handleIncomingSignal(signal);
        });
    }

    private handleIncomingSignal(signal: CallSignal): void {
        switch (signal.type) {
            case 'offer':
                this.handleOffer(signal.data, signal.from);
                break;
            case 'answer':
                this.handleAnswer(signal.data);
                break;
            case 'ice-candidate':
                this.handleIceCandidate(signal.data);
                break;
        }
    }

    private sendSignal(toUserId: string, type: 'offer' | 'answer' | 'ice-candidate', data: any): void {
        const signal: CallSignal = {
            type,
            from: 'current-user', // This should be the current user's ID
            to: toUserId,
            data
        };
        
        // Send through Socket.IO
        this.realtimeService.sendWebRTCSignal(signal);
    }

    toggleAudio(): void {
        const audioTrack = this.localStream()?.getAudioTracks()[0];
        if (audioTrack) {
            audioTrack.enabled = !audioTrack.enabled;
        }
    }

    toggleVideo(): void {
        const videoTrack = this.localStream()?.getVideoTracks()[0];
        if (videoTrack) {
            videoTrack.enabled = !videoTrack.enabled;
        }
    }

    isAudioEnabled(): boolean {
        const audioTrack = this.localStream()?.getAudioTracks()[0];
        return audioTrack?.enabled ?? false;
    }

    isVideoEnabled(): boolean {
        const videoTrack = this.localStream()?.getVideoTracks()[0];
        return videoTrack?.enabled ?? false;
    }
}
