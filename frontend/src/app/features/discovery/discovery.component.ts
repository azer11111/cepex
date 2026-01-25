import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DiscoveryService, Match } from '../../core/services/discovery.service';
import { AuthService } from '../../core/services/auth.service';
import { DealsService } from '../../core/services/deals.service';
import { Router } from '@angular/router';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzSkeletonModule } from 'ng-zorro-antd/skeleton';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzMessageService } from 'ng-zorro-antd/message';

@Component({
    selector: 'app-discovery',
    standalone: true,
    imports: [
        CommonModule,
        NzCardModule,
        NzGridModule,
        NzBadgeModule,
        NzButtonModule,
        NzSkeletonModule,
        NzEmptyModule
    ],
    templateUrl: './discovery.component.html',
    styleUrls: ['./discovery.component.css']
})
export class DiscoveryComponent implements OnInit {
    matches = signal<Match[]>([]);
    isLoading = signal<boolean>(true);

    constructor(
        private discoveryService: DiscoveryService,
        private dealsService: DealsService,
        private authService: AuthService,
        private router: Router,
        private message: NzMessageService
    ) { }

    ngOnInit(): void {
        this.loadMatches();
    }

    loadMatches(): void {
        const user = this.authService.currentUser();
        console.log('Discovery: Loading matches for user company:', user?.companyId);
        if (user && user.companyId) {
            this.isLoading.set(true);
            this.discoveryService.getMatches(user.companyId).subscribe({
                next: (data) => {
                    // Map data to ensure 'partner' is the other company
                    const normalized = data.map((m: any) => ({
                        ...m,
                        partner: m.companyId === user.companyId ? m.matchedCompany : m.company
                    }));
                    this.matches.set(normalized);
                    this.isLoading.set(false);
                },
                error: () => {
                    this.message.error('Failed to load matches');
                    this.isLoading.set(false);
                }
            });
        } else {
            this.isLoading.set(false);
        }
    }

    startDeal(partnerId: string): void {
        this.message.loading('Initiating negotiation room...', { nzDuration: 0 });
        this.dealsService.initiateDeal(partnerId, 'New Business Connection').subscribe({
            next: (deal) => {
                this.message.remove();
                this.message.success('Deal room created!');
                this.router.navigate(['/deal', deal.id]);
            },
            error: () => {
                this.message.remove();
                this.message.error('Failed to initiate deal');
            }
        });
    }

    triggerAI(): void {
        const user = this.authService.currentUser();
        if (user && user.companyId) {
            this.message.loading('AI is analyzing the market...', { nzDuration: 0 });
            this.discoveryService.triggerMatchmaking(user.companyId).subscribe({
                next: () => {
                    this.message.remove();
                    this.message.success('New matches found!');
                    this.loadMatches();
                },
                error: (err: any) => {
                    this.message.remove();
                    console.error('Matchmaking error:', err);
                    this.message.error('AI Service is currently busy. Please try again later.');
                }
            });
        }
    }

    partnerInitials(name: string): string {
        return name ? name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : '??';
    }

    getScoreColor(score: number): string {
        if (score > 0.8) return '#10b981';
        if (score > 0.5) return '#f59e0b';
        return '#ef4444';
    }
}
