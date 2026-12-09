import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { DatabaseModule } from '../database/database.module';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { OrdersRepository } from './orders.repository';

@Module({
	imports: [AuthModule, DatabaseModule],
	providers: [OrdersRepository, OrdersService],
	controllers: [OrdersController],
})
export class OrdersModule {}
