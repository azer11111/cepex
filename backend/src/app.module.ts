import { Module, NestModule, MiddlewareConsumer } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CompaniesModule } from './companies/companies.module';
import { DocumentsModule } from './documents/documents.module';
import { MatchmakingModule } from './matching/matching.module';
import { DealsModule } from './deals/deals.module';
import { MeetingsModule } from './meetings/meetings.module';
import { RealtimeModule } from './realtime/realtime.module';
import { FeedModule } from './feed/feed.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { HealthController } from './health/health.controller';
import { LoggerMiddleware } from './common/middleware/logger.middleware';

@Module({
    imports: [
        PrismaModule,
        AuthModule,
        UsersModule,
        CompaniesModule,
        DocumentsModule,
        MatchmakingModule,
        DealsModule,
        MeetingsModule,
        RealtimeModule,
        FeedModule,
        DashboardModule,
    ],
    controllers: [HealthController],
    providers: [],
})
export class AppModule implements NestModule {
    configure(consumer: MiddlewareConsumer) {
        consumer
            .apply(LoggerMiddleware)
            .forRoutes('*'); // Apply to all routes
    }
}
