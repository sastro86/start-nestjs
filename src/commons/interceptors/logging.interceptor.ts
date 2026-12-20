import {
    CallHandler,
    ExecutionContext,
    Injectable,
    Logger,
    NestInterceptor,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Observable, catchError, tap, throwError } from 'rxjs';
import {getRequestId} from "../utils/get-request-id.js";

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
    private readonly logger = new Logger(LoggingInterceptor.name);

    intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
        const http = context.switchToHttp();
        const req = http.getRequest<Request>();
        const res = http.getResponse<Response>();

        const requestId = getRequestId(req, res);
        const { method } = req;
        const url = req.originalUrl || req.url;
        const startedAt = Date.now();

        return next.handle().pipe(
            tap(() => {
                const durationMs = Date.now() - startedAt;
                this.logger.log(
                    `[${requestId}] ${method} ${url} ${res.statusCode} +${durationMs}ms`,
                );
            }),
            catchError((err: unknown) => {
                const durationMs = Date.now() - startedAt;
                const status =
                    typeof err === 'object' &&
                    err !== null &&
                    'getStatus' in err &&
                    typeof (err as { getStatus: () => unknown }).getStatus === 'function'
                        ? (err as { getStatus: () => number }).getStatus()
                        : res.statusCode || 500;

                this.logger.warn(
                    `[${requestId}] ${method} ${url} ${status} +${durationMs}ms`,
                );
                return throwError(() => err);
            }),
        );
    }
}