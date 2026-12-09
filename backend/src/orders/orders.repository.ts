import { Injectable } from '@nestjs/common';
import { orderScope } from '../auth/account-scope';
import type { Account } from '../shared/http/request-context';
import { Database } from '../database/database.service';
import type { Prisma } from '../generated/prisma/client';
import type { OrderQuery } from './orders.dto';

export const orderSelect = {
	id: true,
	number: true,
	status: true,
	version: true,
	issue: true,
	createdAt: true,
	updatedAt: true,
	device: {
		select: {
			id: true,
			name: true,
			customer: { select: { id: true, name: true } },
		},
	},
} satisfies Prisma.ServiceOrderSelect;

const detailedOrderSelect = {
	...orderSelect,
	diagnosis: true,
	quote: true,
	quoteDecision: true,
	history: {
		orderBy: { version: 'asc' },
		select: {
			from: true,
			to: true,
			reason: true,
			createdAt: true,
			actor: { select: { name: true } },
		},
	},
} satisfies Prisma.ServiceOrderSelect;

@Injectable()
export class OrdersRepository {
	constructor(private readonly database: Database) {}

	async list(query: OrderQuery, account: Account) {
		const { status, page, pageSize } = query;
		const where = { status, ...orderScope(account) };
		const [items, total] = await this.database.$transaction([
			this.database.serviceOrder.findMany({
				where,
				orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
				select: orderSelect,
				skip: (page - 1) * pageSize,
				take: pageSize,
			}),
			this.database.serviceOrder.count({ where }),
		]);

		return { items, total, page, pageSize };
	}

	findDetails(id: string, account?: Account) {
		return this.database.serviceOrder.findUnique({
			where: { id, AND: [orderScope(account)] },
			select: detailedOrderSelect,
		});
	}

	findReplay(scope: { creatorId: string; idempotencyKey: string }) {
		return this.database.serviceOrder.findUnique({
			where: { creatorId_idempotencyKey: scope },
			select: { ...orderSelect, requestDigest: true },
		});
	}
}
