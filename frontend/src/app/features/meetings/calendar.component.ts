import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NzCalendarModule } from 'ng-zorro-antd/calendar';
import { NzBadgeModule } from 'ng-zorro-antd/badge';
import { NzCardModule } from 'ng-zorro-antd/card';
import { MeetingsService } from '../../core/services/meetings.service';

@Component({
    selector: 'app-calendar',
    standalone: true,
    imports: [
        CommonModule,
        NzCalendarModule,
        NzBadgeModule,
        NzCardModule
    ],
    templateUrl: './calendar.component.html',
    styleUrls: ['./calendar.component.css']
})
export class CalendarComponent implements OnInit {
    meetings = signal<any[]>([]);

    constructor(private meetingsService: MeetingsService) { }

    ngOnInit(): void {
        this.loadMeetings();
    }

    loadMeetings(): void {
        this.meetingsService.getMyMeetings().subscribe({
            next: (data) => {
                this.meetings.set(data);
            }
        });
    }

    getMeetings(date: Date): any[] {
        return this.meetings().filter((m: any) => {
            const meetingDate = new Date(m.startTime);
            return meetingDate.getDate() === date.getDate() &&
                meetingDate.getMonth() === date.getMonth() &&
                meetingDate.getFullYear() === date.getFullYear();
        });
    }

    getStatusColor(status: string): string {
        switch (status) {
            case 'ACCEPTED': return 'success';
            case 'REJECTED': return 'error';
            default: return 'warning';
        }
    }
}
