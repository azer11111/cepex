import { ErrorHandler, Injectable, inject } from '@angular/core';
import { NzMessageService } from 'ng-zorro-antd/message';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
    private message = inject(NzMessageService);

    handleError(error: Error | any): void {
        console.error('Global error handler:', error);

        // Extract user-friendly error message
        let errorMessage = 'An unexpected error occurred';

        if (error?.error?.message) {
            errorMessage = error.error.message;
        } else if (error?.message) {
            errorMessage = error.message;
        } else if (typeof error === 'string') {
            errorMessage = error;
        }

        // Show error toast
        this.message.error(errorMessage, {
            nzDuration: 5000,
        });

        // Log to console in development
        if (!error?.error?.statusCode || error.error.statusCode >= 500) {
            console.error('Error details:', error);
        }
    }
}
