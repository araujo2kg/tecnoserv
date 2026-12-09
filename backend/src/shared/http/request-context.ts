import { InternalServerErrorException } from '@nestjs/common';
import type { Request } from 'express';
import type { Role } from '../../generated/prisma/enums';

export type Account = { id: string; name: string; role: Role };
export type Actor = { user: Account; csrfToken: string; tokenHash: string };
export type AuditContext = { actorId: string; requestId: string };
export type ApiRequest = Request & {
	requestId: string;
	actor?: Actor;
	audit?: AuditContext;
};

export function requireActor(request: ApiRequest): Actor {
	if (!request.actor) {
		throw new InternalServerErrorException();
	}

	return request.actor;
}

export function requireAudit(request: ApiRequest): AuditContext {
	if (!request.audit) {
		throw new InternalServerErrorException();
	}

	return request.audit;
}
