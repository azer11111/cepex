import { User } from './user.model';

export enum DealStatus {
    OPEN = 'OPEN',
    NEGOTIATING = 'NEGOTIATING',
    MEETING_SCHEDULED = 'MEETING_SCHEDULED',
    COMPLETED = 'COMPLETED',
    CANCELLED = 'CANCELLED'
}

export interface DealParticipant {
    id: string;
    userId: string;
    dealId: string;
    user: User;
}

export interface RoomEvent {
    id: string;
    roomId: string;
    type: string;
    data: any;
    createdAt: string;
}

export interface Room {
    id: string;
    dealId: string;
    events: RoomEvent[];
    createdAt: string;
}

export interface Deal {
    id: string;
    title: string;
    description?: string;
    status: DealStatus;
    companyId: string;
    participants: DealParticipant[];
    rooms: Room[];
    createdAt: string;
    updatedAt: string;
}

export interface ApiResponse<T> {
    data: T;
    timestamp: string;
}
