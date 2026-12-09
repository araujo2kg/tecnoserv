import {
	Injectable,
	type CanActivate,
	type ExecutionContext,
} from '@nestjs/common';
import { requireActor, type ApiRequest } from '../shared/http/request-context';

@Injectable()
export class AdminGuard implements CanActivate {
	canActivate(context: ExecutionContext) {
		const request = context.switchToHttp().getRequest<ApiRequest>();

		return requireActor(request).user.role === 'ADMIN';
	}
}
