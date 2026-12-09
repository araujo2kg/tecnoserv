import 'reflect-metadata';
import { resolve } from 'node:path';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { config } from 'dotenv';
import { static as serveStatic } from 'express';
import { AppModule } from './app.module';
import { sessionCookie } from './auth/auth.constants';
import { configureHttp } from './shared/http/http.config';
import { validationError } from './shared/validation/request-validation';

async function bootstrap() {
	config({ path: resolve(__dirname, '../../.env'), quiet: true });

	const app = await NestFactory.create(AppModule);
	configureHttp(app);
	app.useGlobalPipes(
		new ValidationPipe({
			transform: true,
			whitelist: true,
			forbidNonWhitelisted: true,
			forbidUnknownValues: true,
			validationError: { target: false, value: false },
			exceptionFactory: (errors) =>
				validationError(
					errors.flatMap((error) =>
						Object.values(error.constraints ?? {}),
					),
				),
		}),
	);
	app.enableShutdownHooks();

	const options = new DocumentBuilder()
		.setTitle('TecnoServ API')
		.setDescription(
			'Sign in with POST /auth/login. The browser keeps the session cookie. Copy csrfToken from login or GET /auth/session into X-CSRF-Token on protected writes.',
		)
		.setVersion('0.1.0')
		.addCookieAuth(sessionCookie, { type: 'apiKey' }, sessionCookie)
		.build();

	SwaggerModule.setup(
		'docs',
		app,
		SwaggerModule.createDocument(app, options),
		{
			swaggerOptions: {
				tagsSorter: 'alpha',
				persistAuthorization: false,
			},
		},
	);

	app.use(serveStatic(resolve(__dirname, '../../frontend/dist')));

	await app.listen(Number(process.env.PORT ?? 3000), '127.0.0.1');
}

void bootstrap();
