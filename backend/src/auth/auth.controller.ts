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
import { ApiCookieAuth, ApiHeader, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { requireActor, type ApiRequest } from '../shared/http/request-context';
import { csrfHeader, sessionCookie, sessionDuration } from './auth.constants';
import { AuthService } from './auth.service';
import { cookieOptions } from './auth.session';
import { RegisterDto } from './register.dto';
import { LoginDto } from './login.dto';
import { SessionGuard } from './session.guard';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
	constructor(private readonly auth: AuthService) {}

	@Post('register')
	register(@Body() body: RegisterDto, @Req() request: ApiRequest) {
		return this.auth.register(body, request);
	}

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
	@ApiCookieAuth(sessionCookie)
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
	@ApiCookieAuth(sessionCookie)
	@ApiHeader({ name: csrfHeader, required: true })
	@UseGuards(SessionGuard)
	async logout(
		@Req() request: ApiRequest,
		@Res({ passthrough: true }) response: Response,
	) {
		await this.auth.logout(requireActor(request).tokenHash);

		response.clearCookie(sessionCookie, cookieOptions());
	}
}
