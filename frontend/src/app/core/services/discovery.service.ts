import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Match {
    id: string;
    companyId: string;
    matchedCompanyId: string;
    score: number;
    status: string;
    partner: {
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
        return this.http.get<Match[]>(`${this.apiUrl}/matches/${companyId}`);
    }

    triggerMatchmaking(companyId: string): Observable<any> {
        return this.http.post(`${this.apiUrl}/generate/${companyId}`, {});
    }
}
