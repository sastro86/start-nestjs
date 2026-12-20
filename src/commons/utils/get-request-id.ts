import { randomUUID } from 'crypto';
import { Request, Response } from 'express';
import {REQUEST_ID_HEADER} from "../middleware/request-id.middleware.js";

export function getRequestId(req: Request, res?: Response): string {
    const fromReq = (req as Request & { requestId?: string }).requestId;
    if (fromReq) return fromReq;

    const fromHeader = res?.getHeader(REQUEST_ID_HEADER);
    if (typeof fromHeader === 'string' && fromHeader.length > 0) {
        return fromHeader;
    }

    return req.header(REQUEST_ID_HEADER) || randomUUID();
}