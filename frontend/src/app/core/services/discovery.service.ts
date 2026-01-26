import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, extractData } from '../utils/response.util';

export interface Match {
    id: string;
    companyId: string;
    matchedCompanyId: string;
    score: number;
    status: string;
    company?: {
        id: string;
        name: string;
        sector: string;
        location: string;
    };
    matchedCompany?: {
        id: string;
        name: string;
        sector: string;
        location: string;
    };
    partner?: {
        id: string;
        name: string;
        sector: string;
        location: string;
    };
}

@Injectable({
    providedIn: 'root'
})
export class DiscoveryService {
    private apiUrl = 'http://localhost:3000/matching';

    constructor(private http: HttpClient) { }

    getMatches(companyId: string): Observable<Match[]> {
        return this.http.get<ApiResponse<Match[]>>(`${this.apiUrl}/matches/${companyId}`).pipe(
            extractData()
        );
    }

    triggerMatchmaking(companyId: string): Observable<Match[]> {
        return this.http.post<ApiResponse<Match[]>>(`${this.apiUrl}/generate/${companyId}`, {}).pipe(
            extractData()
        );
    }
}
