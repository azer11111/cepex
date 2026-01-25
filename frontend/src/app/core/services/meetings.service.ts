import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class MeetingsService {
    private apiUrl = 'http://localhost:3000/meetings';

    constructor(private http: HttpClient) { }

    getMyMeetings(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/my-meetings`);
    }

    proposeMeeting(dealId: string, startTime: Date, endTime: Date): Observable<any> {
        return this.http.post(`${this.apiUrl}/propose/${dealId}`, { startTime, endTime });
    }

    voteOnMeeting(proposalId: string, vote: boolean): Observable<any> {
        return this.http.post(`${this.apiUrl}/vote/${proposalId}`, { vote });
    }

    getDealProposals(dealId: string): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/deal/${dealId}`);
    }
}
