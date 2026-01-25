import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DealsService } from '../../core/services/deals.service';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzListModule } from 'ng-zorro-antd/list';
import { NzTagModule } from 'ng-zorro-antd/tag';
import { NzButtonModule } from 'ng-zorro-antd/button';

@Component({
    selector: 'app-deals-list',
    standalone: true,
    imports: [CommonModule, RouterLink, NzCardModule, NzListModule, NzTagModule, NzButtonModule],
    templateUrl: './deals-list.component.html',
    styleUrls: ['./deals-list.component.css']
})
export class DealsListComponent implements OnInit {
    deals = signal<any[]>([]);
    isLoading = signal<boolean>(true);

    constructor(private dealsService: DealsService) { }

    ngOnInit(): void {
        this.loadDeals();
    }

    loadDeals(): void {
        this.dealsService.getMyDeals().subscribe({
            next: (data) => {
                this.deals.set(data);
                this.isLoading.set(false);
            },
            error: () => this.isLoading.set(false)
        });
    }

    getStatusColor(status: string): string {
        switch (status) {
            case 'NEGOTIATING': return 'blue';
            case 'COMPLETED': return 'success';
            case 'CANCELLED': return 'error';
            default: return 'default';
        }
    }
}
