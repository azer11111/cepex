import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
    providedIn: 'root'
})
export class OnboardingService {
    private apiUrl = 'http://localhost:3000/companies';

    constructor(private http: HttpClient, private authService: AuthService) { }

    onboardCompany(companyData: any): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/onboard`, companyData).pipe(
            tap(company => {
                // Update user in local storage to include companyId
                const user = this.authService.currentUser();
                if (user) {
                    const updatedUser = { ...user, companyId: company.id };
                    localStorage.setItem('cepex_user', JSON.stringify(updatedUser));
                    this.authService.currentUser.set(updatedUser);
                }
            })
        );
    }
}
