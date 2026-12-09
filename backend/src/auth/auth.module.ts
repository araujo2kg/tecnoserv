import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { AdminGuard } from './admin.guard';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { SessionGuard } from './session.guard';

@Module({
	imports: [DatabaseModule],
	controllers: [AuthController],
	providers: [AuthService, SessionGuard, AdminGuard],
	exports: [AuthService, SessionGuard, AdminGuard],
})
export class AuthModule {}
