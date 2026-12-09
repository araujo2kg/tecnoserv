import { HttpStatus } from '@nestjs/common';

export const errorCodes = {
	INVALID_INPUT: 'INVALID_INPUT',
	UNAUTHENTICATED: 'UNAUTHENTICATED',
	FORBIDDEN: 'FORBIDDEN',
	NOT_FOUND: 'NOT_FOUND',
	CONFLICT: 'CONFLICT',
	TOO_MANY_ATTEMPTS: 'TOO_MANY_ATTEMPTS',
	UNAVAILABLE: 'UNAVAILABLE',
	INTERNAL_ERROR: 'INTERNAL_ERROR',
	REQUEST_FAILED: 'REQUEST_FAILED',
} as const;

export const httpErrorCodes: Partial<Record<number, string>> = {
	[HttpStatus.BAD_REQUEST]: errorCodes.INVALID_INPUT,
	[HttpStatus.UNAUTHORIZED]: errorCodes.UNAUTHENTICATED,
	[HttpStatus.FORBIDDEN]: errorCodes.FORBIDDEN,
	[HttpStatus.NOT_FOUND]: errorCodes.NOT_FOUND,
	[HttpStatus.CONFLICT]: errorCodes.CONFLICT,
	[HttpStatus.TOO_MANY_REQUESTS]: errorCodes.TOO_MANY_ATTEMPTS,
	[HttpStatus.SERVICE_UNAVAILABLE]: errorCodes.UNAVAILABLE,
};

export const httpMessages = {
	internalError: 'Request could not be completed',
	validationFailed: 'Validation failed',
} as const;
