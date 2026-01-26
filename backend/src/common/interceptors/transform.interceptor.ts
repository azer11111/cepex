import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
} from '@nestjs/common';
import { Request } from 'express';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Response<T> {
    data: T;
    timestamp: string;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, Response<T>> {
    intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T>> {
        const ctx = context.switchToHttp();
        const request = ctx.getRequest<Request>();
        const url = (request as any)?.url as string | undefined;

        if (url && url.includes('/events')) {
            return next.handle() as any;
        }

        return next.handle().pipe(
            map((data) => ({
                data,
                timestamp: new Date().toISOString(),
            })),
        );
    }
}
