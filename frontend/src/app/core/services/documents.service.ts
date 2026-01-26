import { Injectable } from '@angular/core';
import { HttpClient, HttpEvent } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse } from '../utils/response.util';

@Injectable({
    providedIn: 'root'
})
export class DocumentsService {
    private apiUrl = 'http://localhost:3000/documents';

    constructor(private http: HttpClient) { }

    startOcrJob(file: File, companyId: string): Observable<HttpEvent<ApiResponse<{ jobId: string; token: string }>>> {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('companyId', companyId);

        return this.http.post<ApiResponse<{ jobId: string; token: string }>>(`${this.apiUrl}/ocr-jobs`, formData, {
            reportProgress: true,
            observe: 'events',
        });
    }

    uploadKyc(file: File, companyId: string): Observable<HttpEvent<ApiResponse<any>>> {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('companyId', companyId);

        return this.http.post<ApiResponse<any>>(`${this.apiUrl}/upload-kyc`, formData, {
            reportProgress: true,
            observe: 'events',
        });
    }
}
