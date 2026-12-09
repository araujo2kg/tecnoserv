import {
	BadRequestException,
	ConflictException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { customerScope } from '../auth/account-scope';
import { Database } from '../database/database.service';
import { Prisma } from '../generated/prisma/client';
import type { OrderStatus } from '../generated/prisma/enums';
import { hash } from '../shared/crypto/hash';
import type { AuditContext, Account } from '../shared/http/request-context';
import { nextStatus, orderErrors } from './orders.constants';
import type {
	CreateOrderDto,
	EditOrderDto,
	UpdateStatusDto,
	CancelOrderDto,
	OrderQuery,
} from './orders.dto';
import { orderSelect, OrdersRepository } from './orders.repository';

@Injectable()
export class OrdersService {
	constructor(
		private readonly database: Database,
		private readonly orders: OrdersRepository,
	) {}

	list(query: OrderQuery, account: Account) {
		return this.orders.list(query, account);
	}

	async detail(id: string, account?: Account) {
		const order = await this.orders.findDetails(id, account);

		if (!order) {
			throw new NotFoundException(orderErrors.notFound);
		}

		return order;
	}

	/** Reuses the existing order when a concurrent submission wins the unique key. */
	async create(
		body: CreateOrderDto,
		key: string,
		audit: AuditContext,
		account: Account,
	) {
		const idempotencyKey = hash(key);
		const requestDigest = hash(
			JSON.stringify([body.deviceId.toLowerCase(), body.issue]),
		);
		const scope = { creatorId: audit.actorId, idempotencyKey };

		try {
			const order = await this.database.$transaction(
				async (transaction) => {
					const device = await transaction.device.findUnique({
						where: {
							id: body.deviceId,
							customer: customerScope(account),
						},
						select: { id: true },
					});

					if (!device) {
						throw new NotFoundException(orderErrors.deviceNotFound);
					}
					const created = await transaction.serviceOrder.create({
						data: {
							deviceId: device.id,
							issue: body.issue,
							...scope,
							requestDigest,
						},
						select: orderSelect,
					});

					await transaction.orderStatusHistory.create({
						data: {
							orderId: created.id,
							actorId: audit.actorId,
							to: 'OPEN',
							version: 0,
						},
					});

					await transaction.auditEvent.create({
						data: {
							...audit,
							targetId: created.id,
							action: 'ORDER_CREATED',
						},
					});

					return created;
				},
			);

			return { order, replay: false };
		} catch (error) {
			if (
				!(error instanceof Prisma.PrismaClientKnownRequestError) ||
				error.code !== 'P2002'
			) {
				throw error;
			}

			const existing = await this.orders.findReplay(scope);
			if (!existing) {
				throw error;
			}
			const { requestDigest: storedDigest, ...order } = existing;

			if (storedDigest !== requestDigest) {
				throw new ConflictException(orderErrors.idempotencyConflict);
			}

			return { order, replay: true };
		}
	}

	async edit(id: string, body: EditOrderDto) {
		const { version, diagnosis, quote, quoteDecision } = body;

		if (
			diagnosis === undefined &&
			quote === undefined &&
			quoteDecision === undefined
		) {
			throw new BadRequestException(orderErrors.missingDetails);
		}

		await this.database.$transaction(async (transaction) => {
			const order = await this.requireActive(transaction, id, version);

			const resultingQuote = quote === undefined ? order.quote : quote;
			const resultingDecision =
				quoteDecision === undefined
					? order.quoteDecision
					: quoteDecision;
			if (resultingDecision && resultingQuote === null) {
				throw new BadRequestException(orderErrors.missingQuote);
			}

			await this.writeOrder(transaction, id, version, {
				diagnosis,
				quote,
				quoteDecision,
			});
		});

		return this.detail(id);
	}

	async advance(id: string, body: UpdateStatusDto, actor: Account) {
		await this.database.$transaction(async (transaction) => {
			const current = await this.requireActive(
				transaction,
				id,
				body.version,
			);

			if (nextStatus[current.status] !== body.status) {
				throw new ConflictException(orderErrors.invalidTransition);
			}

			await this.saveStatus(
				transaction,
				id,
				current.status,
				body.status,
				body.version,
				actor.id,
			);
		});

		return this.detail(id);
	}

	async cancel(id: string, body: CancelOrderDto, audit: AuditContext) {
		await this.database.$transaction(async (transaction) => {
			const current = await this.requireActive(
				transaction,
				id,
				body.version,
			);

			await this.saveStatus(
				transaction,
				id,
				current.status,
				'CANCELLED',
				body.version,
				audit.actorId,
				body.reason,
			);

			await transaction.auditEvent.create({
				data: { ...audit, targetId: id, action: 'ORDER_CANCELLED' },
			});
		});

		return this.detail(id);
	}

	private async requireActive(
		transaction: Prisma.TransactionClient,
		id: string,
		version: number,
	) {
		const order = await transaction.serviceOrder.findUnique({
			where: { id },
			select: {
				version: true,
				status: true,
				quote: true,
				quoteDecision: true,
			},
		});

		if (!order) {
			throw new NotFoundException(orderErrors.notFound);
		}

		if (order.version !== version) {
			throw new ConflictException(orderErrors.stale);
		}

		if (order.status === 'COMPLETED' || order.status === 'CANCELLED') {
			throw new ConflictException(orderErrors.closed);
		}

		return order;
	}

	// Match the last version the caller saw before changing any data.
	private async writeOrder(
		transaction: Prisma.TransactionClient,
		id: string,
		version: number,
		data: Prisma.ServiceOrderUpdateManyMutationInput,
	) {
		const { count } = await transaction.serviceOrder.updateMany({
			where: { id, version },
			data: { ...data, version: { increment: 1 } },
		});

		if (count !== 1) {
			throw new ConflictException(orderErrors.stale);
		}
	}

	private async saveStatus(
		transaction: Prisma.TransactionClient,
		id: string,
		from: OrderStatus,
		to: OrderStatus,
		version: number,
		actorId: string,
		reason?: string,
	) {
		await this.writeOrder(transaction, id, version, { status: to });

		await transaction.orderStatusHistory.create({
			data: {
				orderId: id,
				from,
				to,
				actorId,
				reason,
				version: version + 1,
			},
		});
	}
}
