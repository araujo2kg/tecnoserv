import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminGuard } from '../auth/admin.guard';
import { sessionCookie } from '../auth/auth.constants';
import { SessionGuard } from '../auth/session.guard';
import { Database } from '../database/database.service';

@ApiTags('Audit')
@ApiCookieAuth(sessionCookie)
@UseGuards(SessionGuard, AdminGuard)
@Controller('audit-logs')
export class AuditController {
	constructor(private readonly database: Database) {}

	@Get()
	@ApiOperation({
		summary: 'List the 100 most recent audit events (administrators only)',
	})
	list() {
		return this.database.auditEvent.findMany({
			orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
			take: 100,
		});
	}
}
