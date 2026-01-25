import { Injectable, signal } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class WebRTCService {
    localStream = signal<MediaStream | null>(null);
    remoteStream = signal<MediaStream | null>(null);

    constructor() { }

    async startLocalStream(): Promise<MediaStream> {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        this.localStream.set(stream);
        return stream;
    }

    stopStreams(): void {
        this.localStream()?.getTracks().forEach(track => track.stop());
        this.remoteStream()?.getTracks().forEach(track => track.stop());
        this.localStream.set(null);
        this.remoteStream.set(null);
    }

    // Placeholder for PeerConnection logic
    initiateCall(partnerId: string): void {
        console.log(`Initiating WebRTC call to ${partnerId}`);
    }
}
