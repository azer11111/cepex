import { FeedService } from './feed.service';
import { CreateFeedEntryDto, DealIdParamDto } from './dto/feed.dto';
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
    getDealFeed(params: DealIdParamDto): Promise<({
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
    createFeedEntry(dto: CreateFeedEntryDto, req: any): Promise<{
        id: string;
        dealId: string;
        userId: string | null;
        content: string;
        type: string;
        createdAt: Date;
    }>;
}
