import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login.component';
import { RegisterComponent } from './features/auth/register.component';
import { OnboardingComponent } from './features/auth/onboarding.component';
import { DiscoveryComponent } from './features/discovery/discovery.component';
import { DealRoomComponent } from './features/deals/deal-room.component';
import { CalendarComponent } from './features/meetings/calendar.component';
import { SocialFeedComponent } from './features/feed/social-feed.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { DealsListComponent } from './features/deals/deals-list.component';

import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    { path: 'login', component: LoginComponent },
    { path: 'register', component: RegisterComponent },
    { path: 'onboarding', component: OnboardingComponent, canActivate: [authGuard] },
    { path: 'dashboard', component: DashboardComponent, canActivate: [authGuard] },
    { path: 'discovery', component: DiscoveryComponent, canActivate: [authGuard] },
    { path: 'deals', component: DealsListComponent, canActivate: [authGuard] },
    { path: 'deal/:id', component: DealRoomComponent, canActivate: [authGuard] },
    { path: 'calendar', component: CalendarComponent, canActivate: [authGuard] },
    { path: 'feed', component: SocialFeedComponent, canActivate: [authGuard] },
    { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
];
