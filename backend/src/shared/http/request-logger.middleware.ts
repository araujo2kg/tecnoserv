import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { ApiRequest } from './request-context';

export const requestLogger: RequestHandler = (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	const request = req as ApiRequest;
	request.requestId = randomUUID();
	res.setHeader('X-Request-Id', request.requestId);
	const started = performance.now();

	res.once('finish', () => {
		console.log(
			JSON.stringify({
				requestId: request.requestId,
				method: request.method,
				path: request.path,
				status: res.statusCode,
				durationMs: Math.round(performance.now() - started),
			}),
		);
	});

	next();
};
