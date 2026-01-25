import { Module } from '@nestjs/common';
import { MeetingsService } from './meetings.service';
import { MeetingsController } from './meetings.controller';
import { RealtimeModule } from '../realtime/realtime.module';

@Module({
    imports: [RealtimeModule],
    providers: [MeetingsService],
    controllers: [MeetingsController],
    exports: [MeetingsService],
})
export class MeetingsModule { }
