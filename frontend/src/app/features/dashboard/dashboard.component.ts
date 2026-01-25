import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzStatisticModule } from 'ng-zorro-antd/statistic';
import { NzTimelineModule } from 'ng-zorro-antd/timeline';
import { DashboardService } from '../../core/services/dashboard.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, NzGridModule, NzCardModule, NzStatisticModule, NzTimelineModule],
    templateUrl: './dashboard.component.html',
    styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
    stats = signal<any>(null);
    role = signal<string | null>(null);

    constructor(
        private dashboardService: DashboardService,
        private authService: AuthService
    ) { }

    ngOnInit(): void {
        const user = this.authService.currentUser();
        if (user) {
            this.role.set(user.role);
        }
        this.loadStats();
    }

    loadStats(): void {
        this.dashboardService.getStats().subscribe(data => {
            this.stats.set(data);
        });
    }
}
