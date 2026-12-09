import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { CustomersModule } from './customers/customers.module';
import { DatabaseModule } from './database/database.module';
import { HealthController } from './health/health.controller';
import { OrdersModule } from './orders/orders.module';

@Module({
	imports: [DatabaseModule, AuthModule, CustomersModule, OrdersModule],
	controllers: [HealthController],
})
export class AppModule {}
