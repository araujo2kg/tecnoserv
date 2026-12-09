import { ConflictException } from '@nestjs/common';
import type { Database } from '../database/database.service';
import { OrdersRepository } from './orders.repository';
import { OrdersService } from './orders.service';

function setup() {
	const updateMany = jest.fn().mockResolvedValue({ count: 1 });
	const addHistory = jest.fn().mockResolvedValue({});
	const addAudit = jest.fn().mockResolvedValue({});
	const order = {
		id: 'order-id',
		status: 'OPEN',
		version: 0,
		quote: null,
		quoteDecision: null,
	};
	const transaction = {
		serviceOrder: {
			findUnique: jest.fn().mockResolvedValue(order),
			updateMany,
		},
		orderStatusHistory: { create: addHistory },
		auditEvent: { create: addAudit },
	};
	const database = {
		$transaction: (work: (client: typeof transaction) => unknown) =>
			work(transaction),
		serviceOrder: { findUnique: jest.fn().mockResolvedValue(order) },
	} as unknown as Database;

	return {
		orders: new OrdersService(database, new OrdersRepository(database)),
		updateMany,
		addHistory,
		addAudit,
	};
}

describe('Service order workflow', () => {
	const actor = {
		id: 'actor-id',
		name: 'Demo staff',
		role: 'ATTENDANT',
	} as const;

	it('advances an open order and records the actor and new version', async () => {
		const { orders, updateMany, addHistory } = setup();

		await orders.advance(
			'order-id',
			{ version: 0, status: 'IN_PROGRESS' },
			actor,
		);

		expect(updateMany).toHaveBeenCalledWith({
			where: { id: 'order-id', version: 0 },
			data: { status: 'IN_PROGRESS', version: { increment: 1 } },
		});
		expect(addHistory).toHaveBeenCalledWith({
			data: expect.objectContaining({
				orderId: 'order-id',
				actorId: actor.id,
				from: 'OPEN',
				to: 'IN_PROGRESS',
				version: 1,
			}) as unknown,
		});
	});

	it('rejects a stale cancel request without writing history or audit', async () => {
		const { orders, updateMany, addHistory, addAudit } = setup();

		await expect(
			orders.cancel(
				'order-id',
				{ version: 1, reason: 'Customer request' },
				{
					actorId: actor.id,
					requestId: 'request-id',
				},
			),
		).rejects.toBeInstanceOf(ConflictException);

		expect(updateMany).not.toHaveBeenCalled();
		expect(addHistory).not.toHaveBeenCalled();
		expect(addAudit).not.toHaveBeenCalled();
	});
});
