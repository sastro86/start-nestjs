import {
    CallHandler,
    ExecutionContext,
    Injectable,
    NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request, Response } from 'express';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { SKIP_TRANSFORM_KEY } from '../decorators/skip-transform.decorator.js';
import { getRequestId } from '../utils/get-request-id.js';

export interface ApiSuccessResponse<T> {
    success: true;
    requestId: string;
    statusCode: number;
    path: string;
    timestamp: string;
    data: T;
}

@Injectable()
export class TransformInterceptor<T>
    implements NestInterceptor<T, ApiSuccessResponse<T>>
{
    constructor(private readonly reflector: Reflector) {}

    intercept(
        context: ExecutionContext,
        next: CallHandler<T>,
    ): Observable<ApiSuccessResponse<T>> {
        const skip = this.reflector.getAllAndOverride<boolean>(
            SKIP_TRANSFORM_KEY,
            [context.getHandler(), context.getClass()],
        );
        if (skip) {
            return next.handle() as unknown as Observable<ApiSuccessResponse<T>>;
        }

        const http = context.switchToHttp();
        const req = http.getRequest<Request>();
        const res = http.getResponse<Response>();
        const requestId = getRequestId(req, res);

        return next.handle().pipe(
            map((data) => ({
                success: true,
                requestId,
                statusCode: res.statusCode,
                path: req.originalUrl || req.url,
                timestamp: new Date().toISOString(),
                data,
            })),
        );
    }
}