import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoadingService } from '../services/loading.service';
import { NzSpinModule } from 'ng-zorro-antd/spin';

@Component({
    selector: 'app-loading-spinner',
    standalone: true,
    imports: [CommonModule, NzSpinModule],
    template: `
        <div *ngIf="loadingService.isLoading()" class="loading-overlay">
            <nz-spin nzSize="large" nzTip="Loading..."></nz-spin>
        </div>
    `,
    styles: [`
        .loading-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.3);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 9999;
        }
    `]
})
export class LoadingSpinnerComponent {
    constructor(public loadingService: LoadingService) { }
}
