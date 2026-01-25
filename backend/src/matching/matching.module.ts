import { Module, Global } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { MatchmakingService } from './matching.service';
import { MatchingController } from './matching.controller';

@Global()
@Module({
    imports: [HttpModule],
    providers: [MatchmakingService],
    controllers: [MatchingController],
    exports: [MatchmakingService],
})
export class MatchmakingModule { }
