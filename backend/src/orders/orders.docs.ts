import { applyDecorators } from '@nestjs/common';
import {
	ApiHeader,
	ApiOperation,
	ApiProperty,
	ApiPropertyOptional,
	ApiResponse,
} from '@nestjs/swagger';
import { csrfHeader } from '../auth/auth.constants';
import { idempotencyHeader } from './orders.constants';
import { OrderStatus, QuoteDecision } from '../generated/prisma/enums';

class NamedRecord {
	@ApiProperty({ format: 'uuid' }) id!: string;
	@ApiProperty() name!: string;
}

class OrderDevice extends NamedRecord {
	@ApiProperty({ type: NamedRecord }) customer!: NamedRecord;
}

class OrderSummary {
	@ApiProperty({ format: 'uuid' }) id!: string;
	@ApiProperty({ example: 1 }) number!: number;
	@ApiProperty({ enum: OrderStatus }) status!: OrderStatus;
	@ApiProperty({ example: 0 }) version!: number;
	@ApiProperty({ example: 'Dispositivo não liga' }) issue!: string;
	@ApiProperty({ type: String, format: 'date-time' }) createdAt!: string;
	@ApiProperty({ type: String, format: 'date-time' }) updatedAt!: string;
	@ApiProperty({ type: OrderDevice }) device!: OrderDevice;
}

class HistoryActor {
	@ApiProperty() name!: string;
}

class HistoryEntry {
	@ApiProperty({ enum: OrderStatus, nullable: true })
	from!: OrderStatus | null;
	@ApiProperty({ enum: OrderStatus }) to!: OrderStatus;
	@ApiProperty({ type: String, nullable: true }) reason!: string | null;
	@ApiProperty({ type: String, format: 'date-time' }) createdAt!: string;
	@ApiProperty({ type: HistoryActor }) actor!: HistoryActor;
}

class OrderDetails extends OrderSummary {
	@ApiProperty({ type: String, nullable: true }) diagnosis!: string | null;
	@ApiProperty({ type: String, nullable: true, example: '125.5' }) quote!:
		string | null;
	@ApiProperty({ enum: QuoteDecision, nullable: true })
	quoteDecision!: QuoteDecision | null;
	@ApiProperty({ type: [HistoryEntry] }) history!: HistoryEntry[];
}

class OrderPage {
	@ApiProperty({ type: [OrderSummary] }) items!: OrderSummary[];
	@ApiProperty({ example: 20 }) pageSize!: number;
	@ApiProperty({ example: 1 }) page!: number;
	@ApiProperty({ example: 3 }) total!: number;
}

class OrderError {
	@ApiProperty({ example: 'CONFLICT' }) code!: string;
	@ApiProperty() message!: string;
	@ApiProperty({ format: 'uuid' }) requestId!: string;
	@ApiPropertyOptional({ type: [String] }) errors?: string[];
}

export const DocumentOrderList = () =>
	applyDecorators(
		ApiOperation({
			summary:
				'List service orders with optional status and bounded pagination',
		}),
		ApiResponse({
			status: 200,
			description: 'Page of service orders',
			type: OrderPage,
		}),
		ApiResponse({
			status: 400,
			description: 'Invalid query parameter',
			type: OrderError,
		}),
	);

export const DocumentOrderDetail = () =>
	ApiResponse({
		status: 200,
		description: 'Order and its status history',
		type: OrderDetails,
	});

export const DocumentCreation = () =>
	applyDecorators(
		ApiOperation({
			summary: 'Create a service order or replay an identical submission',
		}),
		ApiHeader({
			name: idempotencyHeader,
			required: true,
			description: 'Reuse the key only with the same payload',
		}),
		ApiHeader({ name: csrfHeader, required: true }),
		ApiResponse({
			status: 201,
			description: 'Service order created',
			type: OrderSummary,
		}),
		ApiResponse({
			status: 200,
			description: 'Existing service order returned for a matching retry',
			type: OrderSummary,
		}),
		ApiResponse({
			status: 409,
			description: 'The same key was used with different input',
			type: OrderError,
		}),
	);

export const DocumentCancellation = () =>
	applyDecorators(
		ApiOperation({
			summary: 'Cancel an active service order and record an audit event',
		}),
		ApiHeader({ name: csrfHeader, required: true }),
		ApiResponse({
			status: 200,
			description: 'Cancelled order and its history',
			type: OrderDetails,
		}),
		ApiResponse({
			status: 403,
			description: 'Administrator access required',
			type: OrderError,
		}),
		ApiResponse({
			status: 409,
			description: 'Order closed or version is stale',
			type: OrderError,
		}),
	);
