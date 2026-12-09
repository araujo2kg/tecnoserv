import {
	Injectable,
	type CanActivate,
	type ExecutionContext,
} from '@nestjs/common';
import type { ApiRequest } from '../shared/http/request-context';
import { AuthService } from './auth.service';

@Injectable()
export class SessionGuard implements CanActivate {
	constructor(private readonly auth: AuthService) {}

	async canActivate(context: ExecutionContext) {
		const request = context.switchToHttp().getRequest<ApiRequest>();
		request.actor = await this.auth.getActor(request);

		return true;
	}
}
