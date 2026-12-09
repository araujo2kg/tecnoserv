import { fallback, messages } from './api-messages';
import { sessionExpiredEvent } from './api.constants';

export class ApiError extends Error {
	constructor(
		public readonly status: number,
		code: string,
	) {
		super(messages[code] ?? fallback);
	}
}

export function errorMessage(error: unknown) {
	return error instanceof ApiError ? error.message : fallback;
}

type Options = {
	method?: 'GET' | 'POST' | 'PATCH';
	body?: unknown;
	csrf?: string;
	key?: string;
	signal?: AbortSignal;
};

export async function api<T>(path: string, options: Options = {}): Promise<T> {
	const headers = new Headers();

	if (options.body !== undefined) {
		headers.set('Content-Type', 'application/json');
	}

	if (options.csrf) {
		headers.set('X-CSRF-Token', options.csrf);
	}

	if (options.key) {
		headers.set('Idempotency-Key', options.key);
	}
	const response = await fetch(path, {
		method: options.method ?? 'GET',
		credentials: 'same-origin',
		headers,
		body:
			options.body === undefined
				? undefined
				: JSON.stringify(options.body),
		signal: options.signal,
	});

	if (!response.ok) {
		const payload: unknown = await response.json().catch(() => null);
		const code =
			typeof payload === 'object' &&
			payload !== null &&
			'code' in payload &&
			typeof payload.code === 'string'
				? payload.code
				: '';
		if (response.status === 401 && path !== '/auth/login') {
			window.dispatchEvent(new Event(sessionExpiredEvent));
		}
		throw new ApiError(response.status, code);
	}

	if (response.status === 204) {
		return undefined as T;
	}

	return (await response.json()) as T;
}
