import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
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
	@ApiPropertyOptional({ enum: OrderStatus })
	@IsOptional()
	@IsEnum(OrderStatus)
	status?: OrderStatus;

	@ApiPropertyOptional({ default: 1, minimum: 1, maximum: 100000 })
	@Type(() => Number)
	@IsInt()
	@Min(1)
	@Max(100000)
	page = 1;

	@ApiPropertyOptional({ default: 20, minimum: 1, maximum: 50 })
	@Type(() => Number)
	@IsInt()
	@Min(1)
	@Max(50)
	pageSize = 20;
}

export class CreateOrderDto {
	@ApiProperty({ format: 'uuid' })
	@IsUUID()
	deviceId!: string;

	@ApiProperty({ example: 'Dispositivo não liga' })
	@trim()
	@IsString()
	@Length(3, 1000)
	issue!: string;
}

class OrderVersionDto {
	@ApiProperty({ example: 0 })
	@IsInt()
	@Min(0)
	version!: number;
}

export class EditOrderDto extends OrderVersionDto {
	@ApiPropertyOptional({ type: String, nullable: true, maxLength: 1000 })
	@IsOptional()
	@trim()
	@IsString()
	@Length(1, 1000)
	diagnosis?: string | null;

	@ApiPropertyOptional({ type: String, nullable: true, example: '125.00' })
	@IsOptional()
	@IsNumberString()
	@Matches(/^\d{1,8}(\.\d{1,2})?$/)
	quote?: string | null;

	@ApiPropertyOptional({ enum: QuoteDecision, nullable: true })
	@IsOptional()
	@IsEnum(QuoteDecision)
	quoteDecision?: QuoteDecision | null;
}

export class UpdateStatusDto extends OrderVersionDto {
	@ApiProperty({
		enum: [
			OrderStatus.IN_PROGRESS,
			OrderStatus.READY_FOR_PICKUP,
			OrderStatus.COMPLETED,
		],
	})
	@IsEnum(OrderStatus)
	status!: OrderStatus;
}

export class CancelOrderDto extends OrderVersionDto {
	@ApiProperty({
		example: 'Cliente solicitou o cancelamento',
		maxLength: 500,
	})
	@trim()
	@IsString()
	@Length(1, 500)
	reason!: string;
}
