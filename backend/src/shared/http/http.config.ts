import type { INestApplication } from '@nestjs/common';
import { ApiExceptionFilter } from './api-exception.filter';
import { requestLogger } from './request-logger.middleware';

export function allowedOrigins(): string[] {
	return Array.from(
		new Set(
			[
				process.env.APP_ORIGIN ?? 'http://localhost:3000',
				process.env.FRONTEND_ORIGIN,
			].filter((origin): origin is string => Boolean(origin)),
		),
	);
}

export function configureHttp(app: INestApplication) {
	app.use(requestLogger);
	app.enableCors({ origin: allowedOrigins(), credentials: true });
	app.useGlobalFilters(new ApiExceptionFilter());
}
