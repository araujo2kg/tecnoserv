import { Controller, Get, UseGuards } from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard';
import { SessionGuard } from '../auth/session.guard';
import { Database } from '../database/database.service';

@UseGuards(SessionGuard, AdminGuard)
@Controller('audit-logs')
export class AuditController {
	constructor(private readonly database: Database) {}

	@Get()
	list() {
		return this.database.auditEvent.findMany({
			orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
			take: 100,
		});
	}
}
