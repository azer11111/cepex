import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Deal, DealStatus } from '../models/deal.model';
import { ApiResponse, extractData } from '../utils/response.util';

@Injectable({
    providedIn: 'root'
})
export class DealsService {
    private apiUrl = 'http://localhost:3000/deals';

    constructor(private http: HttpClient) { }

    getMyDeals(): Observable<Deal[]> {
        return this.http.get<ApiResponse<Deal[]>>(`${this.apiUrl}/my-deals`).pipe(
            extractData()
        );
    }

    getDealRoom(dealId: string): Observable<any> {
        return this.http.get<ApiResponse<any>>(`${this.apiUrl}/room/${dealId}`).pipe(
            extractData()
        );
    }

    initiateDeal(partnerCompanyId: string, title: string): Observable<Deal> {
        return this.http.post<ApiResponse<Deal>>(`${this.apiUrl}/initiate`, { partnerCompanyId, title }).pipe(
            extractData()
        );
    }
}
