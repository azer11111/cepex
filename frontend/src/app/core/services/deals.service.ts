import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export enum DealStatus {
    OPEN = 'OPEN',
    NEGOTIATING = 'NEGOTIATING',
    MEETING_SCHEDULED = 'MEETING_SCHEDULED',
    COMPLETED = 'COMPLETED',
    CANCELLED = 'CANCELLED'
}

@Injectable({
    providedIn: 'root'
})
export class DealsService {
    private apiUrl = 'http://localhost:3000/deals';

    constructor(private http: HttpClient) { }

    getMyDeals(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/my-deals`);
    }

    getDealRoom(dealId: string): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/room/${dealId}`);
    }

    initiateDeal(partnerCompanyId: string, title: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/initiate`, { partnerCompanyId, title });
    }
}
