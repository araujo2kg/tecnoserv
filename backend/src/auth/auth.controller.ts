import {
	Body,
	Controller,
	Get,
	HttpCode,
	HttpStatus,
	Post,
	Req,
	Res,
	UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { requireActor, type ApiRequest } from '../shared/http/request-context';
import { sessionCookie, sessionDuration } from './auth.constants';
import { AuthService } from './auth.service';
import { cookieOptions } from './auth.session';
import { LoginDto } from './login.dto';
import { SessionGuard } from './session.guard';

@Controller('auth')
export class AuthController {
	constructor(private readonly auth: AuthService) {}

	@Post('login')
	@HttpCode(HttpStatus.OK)
	async login(
		@Body() body: LoginDto,
		@Req() request: ApiRequest,
		@Res({ passthrough: true }) response: Response,
	) {
		const { token, user, csrfToken } = await this.auth.login(body, request);

		response.cookie(sessionCookie, token, {
			...cookieOptions(),
			maxAge: sessionDuration,
		});

		response.setHeader('Cache-Control', 'no-store');

		return { user, csrfToken };
	}

	@Get('session')
	@UseGuards(SessionGuard)
	session(
		@Req() request: ApiRequest,
		@Res({ passthrough: true }) response: Response,
	) {
		const { user, csrfToken } = requireActor(request);

		response.setHeader('Cache-Control', 'no-store');

		return { user, csrfToken };
	}

	@Post('logout')
	@HttpCode(HttpStatus.NO_CONTENT)
	@UseGuards(SessionGuard)
	async logout(
		@Req() request: ApiRequest,
		@Res({ passthrough: true }) response: Response,
	) {
		await this.auth.logout(requireActor(request).tokenHash);

		response.clearCookie(sessionCookie, cookieOptions());
	}
}
