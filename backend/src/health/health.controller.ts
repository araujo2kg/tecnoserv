import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { Database } from '../database/database.service';

@Controller('health')
export class HealthController {
	constructor(private readonly database: Database) {}

	@Get()
	async check() {
		try {
			await this.database.$queryRaw`SELECT 1`;

			return { status: 'ready' };
		} catch {
			throw new ServiceUnavailableException({
				code: 'DATABASE_UNAVAILABLE',
				message: 'Database unavailable',
			});
		}
	}
}
