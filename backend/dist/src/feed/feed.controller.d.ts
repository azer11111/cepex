import { FeedService } from './feed.service';
export declare class FeedController {
    private readonly feedService;
    constructor(feedService: FeedService);
    getGlobalFeed(): Promise<({
        user: {
            firstName: string;
            lastName: string;
        };
        deal: {
            title: string;
        };
    } & {
        id: string;
        dealId: string;
        userId: string | null;
        content: string;
        type: string;
        createdAt: Date;
    })[]>;
    getDealFeed(dealId: string): Promise<({
        user: {
            firstName: string;
            lastName: string;
        };
    } & {
        id: string;
        dealId: string;
        userId: string | null;
        content: string;
        type: string;
        createdAt: Date;
    })[]>;
}
