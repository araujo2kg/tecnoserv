import { Type } from 'class-transformer';
import {
	IsEnum,
	IsInt,
	IsNumberString,
	IsOptional,
	IsString,
	IsUUID,
	Length,
	Matches,
	Max,
	Min,
} from 'class-validator';
import { OrderStatus, QuoteDecision } from '../generated/prisma/enums';
import { trim } from '../shared/validation/request-validation';

export class OrderQuery {
	@IsOptional()
	@IsEnum(OrderStatus)
	status?: OrderStatus;

	@Type(() => Number)
	@IsInt()
	@Min(1)
	@Max(100000)
	page = 1;

	@Type(() => Number)
	@IsInt()
	@Min(1)
	@Max(50)
	pageSize = 20;
}

export class CreateOrderDto {
	@IsUUID()
	deviceId!: string;

	@trim()
	@IsString()
	@Length(3, 1000)
	issue!: string;
}

class OrderVersionDto {
	@IsInt()
	@Min(0)
	version!: number;
}

export class EditOrderDto extends OrderVersionDto {
	@IsOptional()
	@trim()
	@IsString()
	@Length(1, 1000)
	diagnosis?: string | null;

	@IsOptional()
	@IsNumberString()
	@Matches(/^\d{1,8}(\.\d{1,2})?$/)
	quote?: string | null;

	@IsOptional()
	@IsEnum(QuoteDecision)
	quoteDecision?: QuoteDecision | null;
}

export class UpdateStatusDto extends OrderVersionDto {
	@IsEnum(OrderStatus)
	status!: OrderStatus;
}

export class CancelOrderDto extends OrderVersionDto {
	@trim()
	@IsString()
	@Length(1, 500)
	reason!: string;
}
