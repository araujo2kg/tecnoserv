import { randomBytes, timingSafeEqual } from 'node:crypto';
import {
	ConflictException,
	ForbiddenException,
	HttpException,
	HttpStatus,
	Injectable,
	UnauthorizedException,
	type OnModuleInit,
} from '@nestjs/common';
import { hash as argonHash, verify } from 'argon2';
import { Prisma } from '../generated/prisma/client';
import type { RegisterDto } from './register.dto';
import { Database } from '../database/database.service';
import { hash } from '../shared/crypto/hash';
import type { Actor, ApiRequest } from '../shared/http/request-context';
import {
	authErrors,
	csrfKey,
	loginAttemptMessage,
	sessionDuration,
	sessionSelect,
	tokenPattern,
	writeMethods,
} from './auth.constants';
import { readSessionCookie, verifyOrigin } from './auth.session';
import type { LoginDto } from './login.dto';

@Injectable()
export class AuthService implements OnModuleInit {
	private dummyHash!: string;
	private attempts = new Map<string, { until: number; count: number }>();

	constructor(private readonly database: Database) {}

	async onModuleInit() {
		this.dummyHash = await argonHash(randomBytes(32));
	}

	private limitAttempts(address: string) {
		const now = Date.now();

		const current = this.attempts.get(address);

		if (current && current.until > now) {
			if (current.count >= 20) {
				throw new HttpException(
					loginAttemptMessage,
					HttpStatus.TOO_MANY_REQUESTS,
				);
			}
			current.count++;

			return;
		}

		if (this.attempts.size >= 1024) {
			for (const [key, attempt] of this.attempts) {
				if (attempt.until <= now) {
					this.attempts.delete(key);
				}
			}

			if (this.attempts.size >= 1024) {
				throw new HttpException(
					loginAttemptMessage,
					HttpStatus.TOO_MANY_REQUESTS,
				);
			}
		}

		this.attempts.set(address, { count: 1, until: now + 15 * 60 * 1000 });
	}

	async register(body: RegisterDto, request: ApiRequest) {
		verifyOrigin(request);
		this.limitAttempts(request.ip ?? 'unknown');

		const email = body.email.toLowerCase();
		const passwordHash = await argonHash(body.password);

		try {
			// Prisma creates the account and its customer profile in one write.
			return await this.database.user.create({
				data: {
					email,
					passwordHash,
					name: body.name,
					role: 'CUSTOMER',
					customer: {
						create: { name: body.name, phone: body.phone },
					},
				},
				select: sessionSelect,
			});
		} catch (error) {
			if (
				error instanceof Prisma.PrismaClientKnownRequestError &&
				error.code === 'P2002'
			) {
				throw new ConflictException(authErrors.duplicateEmail);
			}

			throw error;
		}
	}

	async login(body: LoginDto, request: ApiRequest) {
		verifyOrigin(request);
		this.limitAttempts(request.ip ?? 'unknown');

		const user = await this.database.user.findUnique({
			where: { email: body.email.toLowerCase() },
			select: { ...sessionSelect, passwordHash: true },
		});

		// Compare against a dummy hash when the email is unknown.
		const valid = await verify(
			user?.passwordHash ?? this.dummyHash,
			body.password,
		);

		if (!user || !valid) {
			throw new UnauthorizedException(authErrors.invalidCredentials);
		}

		const token = randomBytes(32).toString('hex');
		const csrfToken = randomBytes(32).toString('hex');
		const current = readSessionCookie(request);

		await this.database.$transaction(async (transaction) => {
			// Rotate the session when the browser signs in again.

			if (current) {
				await transaction.session.deleteMany({
					where: { tokenHash: hash(current) },
				});
			}

			await transaction.session.create({
				data: {
					userId: user.id,
					tokenHash: hash(token),
					csrfToken,
					expiresAt: new Date(Date.now() + sessionDuration),
				},
			});
		});

		return {
			token,
			csrfToken,
			user: { id: user.id, name: user.name, role: user.role },
		};
	}

	async getActor(request: ApiRequest): Promise<Actor> {
		const token = readSessionCookie(request);
		const session =
			token &&
			(await this.database.session.findUnique({
				where: { tokenHash: hash(token) },
				select: {
					user: { select: sessionSelect },
					expiresAt: true,
					csrfToken: true,
					tokenHash: true,
				},
			}));

		if (!session || session.expiresAt.getTime() <= Date.now()) {
			throw new UnauthorizedException();
		}

		if (writeMethods.has(request.method)) {
			verifyOrigin(request);

			const supplied = request.get(csrfKey);

			if (
				!supplied ||
				!tokenPattern.test(supplied) ||
				!timingSafeEqual(
					Buffer.from(supplied),
					Buffer.from(session.csrfToken),
				)
			) {
				throw new ForbiddenException(authErrors.csrfDenied);
			}
		}

		return {
			user: session.user,
			csrfToken: session.csrfToken,
			tokenHash: session.tokenHash,
		};
	}

	async logout(tokenHash: string) {
		await this.database.session.deleteMany({ where: { tokenHash } });
	}
}
