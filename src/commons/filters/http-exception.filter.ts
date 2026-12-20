import {
    ArgumentsHost,
    Catch,
    ExceptionFilter,
    HttpException,
    HttpStatus,
    Logger,
} from '@nestjs/common';
import {HttpAdapterHost} from '@nestjs/core';
import {Request, Response} from 'express';
import {REQUEST_ID_HEADER} from '../middleware/request-id.middleware.js';
import {getRequestId} from '../utils/get-request-id.js';
import {mapMysqlError} from './mysql-error.mapper.js';

@Catch()
export class GlobalHttpExceptionFilter implements ExceptionFilter {
    private readonly logger = new Logger(GlobalHttpExceptionFilter.name);

    constructor(private readonly httpAdapterHost: HttpAdapterHost) {
    }

    catch(exception: unknown, host: ArgumentsHost) {
        const {httpAdapter} = this.httpAdapterHost;
        const ctx = host.switchToHttp();
        const req = ctx.getRequest<Request>();
        const res = ctx.getResponse<Response>();

        const requestId = getRequestId(req, res);
        res.setHeader(REQUEST_ID_HEADER, requestId);

        const isHttp = exception instanceof HttpException;
        const mappedDb = !isHttp ? mapMysqlError(exception) : null;

        const status = isHttp
            ? exception.getStatus()
            : mappedDb
                ? mappedDb.status
                : HttpStatus.INTERNAL_SERVER_ERROR;

        const rawResponse = isHttp ? exception.getResponse() : null;
        const message = isHttp
            ? typeof rawResponse === 'object' &&
            rawResponse !== null &&
            'message' in rawResponse
                ? (rawResponse as { message: string | string[] }).message
                : exception.message
            : mappedDb
                ? mappedDb.message
                : 'Terjadi kesalahan internal pada server.';

        const body = {
            success: false,
            requestId,
            statusCode: status,
            path: req.originalUrl || req.url,
            timestamp: new Date().toISOString(),
            message,
        };

        if (status >= 500) {
            this.logger.error(
                `[${requestId}] ${req.method} ${body.path} -> ${status}`,
                exception instanceof Error ? exception.stack : String(exception),
            );
        } else {
            this.logger.warn(`[${requestId}] ${req.method} ${body.path} -> ${status}`);
        }

        httpAdapter.reply(res, body, status);
    }
}