import { Injectable, NotFoundException } from '@nestjs/common';
import { customerScope } from '../auth/account-scope';
import type { Account } from '../shared/http/request-context';
import { Database } from '../database/database.service';
import type { CustomerDto, DeviceDto } from './customers.dto';

@Injectable()
export class CustomersService {
	constructor(private readonly database: Database) {}

	list(account: Account) {
		return this.database.customer.findMany({
			where: customerScope(account),
			orderBy: [{ name: 'asc' }, { id: 'asc' }],
		});
	}

	create(body: CustomerDto) {
		return this.database.customer.create({ data: body });
	}

	async devices(customerId: string, account: Account) {
		await this.requireCustomer(customerId, account);

		return this.database.device.findMany({
			where: { customerId },
			orderBy: [{ name: 'asc' }, { id: 'asc' }],
		});
	}

	async createDevice(
		customerId: string,
		{ name }: DeviceDto,
		account: Account,
	) {
		await this.requireCustomer(customerId, account);

		return this.database.device.create({ data: { customerId, name } });
	}

	private async requireCustomer(id: string, account: Account) {
		const customer = await this.database.customer.findUnique({
			where: { id, AND: [customerScope(account)] },
			select: { id: true },
		});

		if (!customer) {
			throw new NotFoundException('Customer not found');
		}
	}
}
