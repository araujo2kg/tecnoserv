import type { OrderStatus } from '../generated/prisma/enums';

export const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
	OPEN: 'IN_PROGRESS',
	IN_PROGRESS: 'READY_FOR_PICKUP',
	READY_FOR_PICKUP: 'COMPLETED',
};

export const idempotencyHeader = 'Idempotency-Key';

export const orderErrors = {
	invalidKey: {
		code: 'INVALID_IDEMPOTENCY_KEY',
		message: 'Supply a valid Idempotency-Key header',
	},
	idempotencyConflict: {
		code: 'IDEMPOTENCY_CONFLICT',
		message: 'The key belongs to a different request',
	},
	invalidTransition: {
		code: 'INVALID_TRANSITION',
		message: 'This status change is not allowed',
	},
	stale: {
		code: 'STALE_ORDER',
		message: 'The order was updated by another request',
	},
	closed: { code: 'ORDER_CLOSED', message: 'This order is closed' },
	notFound: 'Order not found',
	deviceNotFound: 'Device not found',
	missingDetails: 'Submit at least one order detail',
	missingQuote: 'A quote decision requires a quote amount',
} as const;
