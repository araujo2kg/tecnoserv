export const sessionCookie = 'tecnoserv_session';
export const sessionSelect = { id: true, name: true, role: true } as const;

export const csrfHeader = 'X-CSRF-Token';
export const csrfKey = csrfHeader.toLowerCase();
export const sessionDuration = 8 * 60 * 60 * 1000;
export const writeMethods = new Set(['POST', 'PATCH', 'PUT', 'DELETE']);
export const tokenPattern = /^[a-f0-9]{64}$/;

export const authErrors = {
	duplicateEmail: {
		code: 'EMAIL_TAKEN',
		message: 'This email is already registered',
	},
	originDenied: {
		code: 'ORIGIN_DENIED',
		message: 'Request origin is not allowed',
	},
	invalidCredentials: {
		code: 'INVALID_CREDENTIALS',
		message: 'Invalid email or password',
	},
	csrfDenied: { code: 'CSRF_DENIED', message: 'Invalid CSRF token' },
} as const;

export const loginAttemptMessage = 'Too many login attempts';
