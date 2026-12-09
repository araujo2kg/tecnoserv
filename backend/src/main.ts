import 'reflect-metadata';
import { resolve } from 'node:path';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { config } from 'dotenv';
import { static as serveStatic } from 'express';
import { AppModule } from './app.module';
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

	app.use(serveStatic(resolve(__dirname, '../../frontend/dist')));

	await app.listen(Number(process.env.PORT ?? 3000), '127.0.0.1');
}

void bootstrap();
