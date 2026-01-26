import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    {
        path: 'login',
        loadComponent: () => import('./features/auth/login.component').then(m => m.LoginComponent)
    },
    {
        path: 'register',
        loadComponent: () => import('./features/auth/register.component').then(m => m.RegisterComponent)
    },
    {
        path: 'onboarding',
        loadComponent: () => import('./features/auth/onboarding.component').then(m => m.OnboardingComponent),
        canActivate: [authGuard]
    },
    {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
        canActivate: [authGuard]
    },
    {
        path: 'discovery',
        loadComponent: () => import('./features/discovery/discovery.component').then(m => m.DiscoveryComponent),
        canActivate: [authGuard]
    },
    {
        path: 'deals',
        loadComponent: () => import('./features/deals/deals-list.component').then(m => m.DealsListComponent),
        canActivate: [authGuard]
    },
    {
        path: 'deal/:id',
        loadComponent: () => import('./features/deals/deal-room.component').then(m => m.DealRoomComponent),
        canActivate: [authGuard]
    },
    {
        path: 'calendar',
        loadComponent: () => import('./features/meetings/calendar.component').then(m => m.CalendarComponent),
        canActivate: [authGuard]
    },
    {
        path: 'feed',
        loadComponent: () => import('./features/feed/social-feed.component').then(m => m.SocialFeedComponent),
        canActivate: [authGuard]
    },
    { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
];
