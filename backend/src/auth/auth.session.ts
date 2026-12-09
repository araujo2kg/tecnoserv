import { ForbiddenException } from '@nestjs/common';
import type { CookieOptions } from 'express';
import { allowedOrigins } from '../shared/http/http.config';
import type { ApiRequest } from '../shared/http/request-context';
import { authErrors, sessionCookie, tokenPattern } from './auth.constants';

export const secureSession = () =>
	(process.env.APP_ORIGIN ?? '').startsWith('https:');

export const cookieOptions = (): CookieOptions => ({
	httpOnly: true,
	sameSite: 'lax',
	secure: secureSession(),
	path: '/',
});

export function verifyOrigin(request: ApiRequest) {
	const origin = request.get('origin');

	if (!origin || !allowedOrigins().includes(origin)) {
		throw new ForbiddenException(authErrors.originDenied);
	}
}

export function readSessionCookie(request: ApiRequest): string | undefined {
	const entry = request.headers.cookie
		?.split(';')
		.map((value) => value.trim())
		.find((value) => value.startsWith(sessionCookie + '='));

	const token = entry?.slice(sessionCookie.length + 1);

	return token && tokenPattern.test(token) ? token : undefined;
}
