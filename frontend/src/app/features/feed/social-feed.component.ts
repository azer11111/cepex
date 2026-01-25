import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { NzTimelineModule } from 'ng-zorro-antd/timeline';
import { NzCardModule } from 'ng-zorro-antd/card';
import { NzAvatarModule } from 'ng-zorro-antd/avatar';
import { NzTagModule } from 'ng-zorro-antd/tag';

@Component({
    selector: 'app-social-feed',
    standalone: true,
    imports: [
        CommonModule,
        NzTimelineModule,
        NzCardModule,
        NzAvatarModule,
        NzTagModule
    ],
    templateUrl: './social-feed.component.html',
    styleUrls: ['./social-feed.component.css']
})
export class SocialFeedComponent implements OnInit {
    feedItems = signal<any[]>([]);

    constructor(private http: HttpClient) { }

    ngOnInit(): void {
        this.loadFeed();
    }

    loadFeed(): void {
        this.http.get<any[]>('http://localhost:3000/feed/global').subscribe(data => {
            this.feedItems.set(data);
        });
    }

    getTagColor(type: string): string {
        switch (type) {
            case 'JUSTIFICATION': return 'orange';
            case 'SYSTEM': return 'blue';
            default: return 'green';
        }
    }
}
