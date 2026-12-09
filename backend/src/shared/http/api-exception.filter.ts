import {
	Catch,
	HttpException,
	HttpStatus,
	type ArgumentsHost,
	type ExceptionFilter,
} from '@nestjs/common';
import type { Response } from 'express';
import { errorCodes, httpErrorCodes, httpMessages } from './api-errors';
import type { ApiRequest } from './request-context';

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
	catch(exception: unknown, host: ArgumentsHost) {
		const http = host.switchToHttp();
		const request = http.getRequest<ApiRequest>();
		const response = http.getResponse<Response>();
		const status =
			exception instanceof HttpException
				? exception.getStatus()
				: HttpStatus.INTERNAL_SERVER_ERROR;
		const raw =
			exception instanceof HttpException
				? exception.getResponse()
				: undefined;
		const detail =
			typeof raw === 'object'
				? (raw as {
						code?: string;
						message?: string;
						errors?: string[];
					})
				: {};
		const failure = status >= Number(HttpStatus.INTERNAL_SERVER_ERROR);

		if (failure) {
			console.error(
				JSON.stringify({
					requestId: request.requestId,
					status,
					errorType:
						exception instanceof Error
							? exception.name
							: 'UnknownError',
				}),
			);
		}

		response.status(status).json({
			code:
				detail.code ??
				httpErrorCodes[status] ??
				(failure
					? errorCodes.INTERNAL_ERROR
					: errorCodes.REQUEST_FAILED),
			message: failure
				? httpMessages.internalError
				: typeof raw === 'string'
					? raw
					: detail.message,
			requestId: request.requestId,
			...(detail.errors ? { errors: detail.errors } : {}),
		});
	}
}
