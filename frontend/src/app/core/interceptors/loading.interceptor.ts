import { HttpInterceptorFn, HttpEvent } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { LoadingService } from '../services/loading.service';

export const loadingInterceptor: HttpInterceptorFn = (req, next): Observable<HttpEvent<unknown>> => {
    const loadingService = inject(LoadingService);
    
    // Skip loading indicator for health checks
    if (req.url.includes('/health')) {
        return next(req);
    }

    loadingService.setLoading(true);

    return next(req).pipe(
        finalize(() => {
            loadingService.setLoading(false);
        })
    );
};
