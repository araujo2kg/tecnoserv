import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { DatabaseModule } from '../database/database.module';
import { AuditController } from './audit.controller';

@Module({
	imports: [AuthModule, DatabaseModule],
	controllers: [AuditController],
})
export class AuditModule {}
