import {
	Injectable,
	type CallHandler,
	type ExecutionContext,
	type NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { requireActor, type ApiRequest } from '../shared/http/request-context';
import { auditRoute } from './audit.decorator';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
	constructor(private readonly reflector: Reflector) {}

	intercept(context: ExecutionContext, next: CallHandler) {
		if (this.reflector.get<boolean>(auditRoute, context.getHandler())) {
			const request = context.switchToHttp().getRequest<ApiRequest>();

			// The service uses this context when it commits the audit event with the order.
			request.audit = {
				actorId: requireActor(request).user.id,
				requestId: request.requestId,
			};
		}

		return next.handle();
	}
}
