import { Injectable, NotFoundException } from '@nestjs/common';
import { Database } from '../database/database.service';
import type { CustomerDto, DeviceDto } from './customers.dto';

@Injectable()
export class CustomersService {
	constructor(private readonly database: Database) {}

	list() {
		return this.database.customer.findMany({
			orderBy: [{ name: 'asc' }, { id: 'asc' }],
		});
	}

	create(body: CustomerDto) {
		return this.database.customer.create({ data: body });
	}

	async devices(customerId: string) {
		await this.requireCustomer(customerId);

		return this.database.device.findMany({
			where: { customerId },
			orderBy: [{ name: 'asc' }, { id: 'asc' }],
		});
	}

	async createDevice(customerId: string, { name }: DeviceDto) {
		await this.requireCustomer(customerId);

		return this.database.device.create({ data: { customerId, name } });
	}

	private async requireCustomer(id: string) {
		const customer = await this.database.customer.findUnique({
			where: { id },
			select: { id: true },
		});

		if (!customer) {
			throw new NotFoundException('Customer not found');
		}
	}
}
