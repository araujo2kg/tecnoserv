import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '../generated/prisma/client';
import { createDatabaseAdapter } from './database.adapter';

@Injectable()
export class Database extends PrismaClient implements OnModuleDestroy {
	constructor() {
		super({ adapter: createDatabaseAdapter(process.env.DATABASE_URL) });
	}

	async onModuleDestroy() {
		await this.$disconnect();
	}
}
