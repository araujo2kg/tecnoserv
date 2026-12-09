import {
	Injectable,
	type CanActivate,
	type ExecutionContext,
} from '@nestjs/common';
import { requireActor, type ApiRequest } from '../shared/http/request-context';

@Injectable()
export class StaffGuard implements CanActivate {
	canActivate(context: ExecutionContext) {
		const request = context.switchToHttp().getRequest<ApiRequest>();
		const { role } = requireActor(request).user;

		return role === 'ATTENDANT' || role === 'ADMIN';
	}
}
