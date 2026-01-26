import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MeetingProposal } from '../models/meeting.model';
import { ApiResponse, extractData } from '../utils/response.util';

@Injectable({
    providedIn: 'root'
})
export class MeetingsService {
    private apiUrl = 'http://localhost:3000/meetings';

    constructor(private http: HttpClient) { }

    getMyMeetings(): Observable<MeetingProposal[]> {
        return this.http.get<ApiResponse<MeetingProposal[]>>(`${this.apiUrl}/my-meetings`).pipe(
            extractData()
        );
    }

    proposeMeeting(dealId: string, startTime: Date, endTime: Date): Observable<MeetingProposal> {
        return this.http.post<ApiResponse<MeetingProposal>>(
            `${this.apiUrl}/propose/${dealId}`,
            { startTime: startTime.toISOString(), endTime: endTime.toISOString() }
        ).pipe(
            extractData()
        );
    }

    voteOnMeeting(proposalId: string, vote: boolean): Observable<{ success: boolean; allVoted: boolean; status: string }> {
        return this.http.post<ApiResponse<{ success: boolean; allVoted: boolean; status: string }>>(
            `${this.apiUrl}/vote/${proposalId}`,
            { vote }
        ).pipe(
            extractData()
        );
    }

    getDealProposals(dealId: string): Observable<MeetingProposal[]> {
        return this.http.get<ApiResponse<MeetingProposal[]>>(`${this.apiUrl}/deal/${dealId}`).pipe(
            extractData()
        );
    }
}
