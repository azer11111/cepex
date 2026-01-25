import { Module } from '@nestjs/common';
import { FeedService } from './feed.service';
import { FeedController } from './feed.controller';
import { RealtimeModule } from '../realtime/realtime.module';

@Module({
    imports: [RealtimeModule],
    providers: [FeedService],
    controllers: [FeedController],
    exports: [FeedService],
})
export class FeedModule { }
