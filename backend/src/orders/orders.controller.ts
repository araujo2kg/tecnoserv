import {
	BadRequestException,
	Body,
	Controller,
	Get,
	Headers,
	HttpStatus,
	Param,
	ParseUUIDPipe,
	Patch,
	Post,
	Query,
	Req,
	Res,
	UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { Audited } from '../audit/audit.decorator';
import { AdminGuard } from '../auth/admin.guard';
import { SessionGuard } from '../auth/session.guard';
import {
	requireActor,
	requireAudit,
	type ApiRequest,
} from '../shared/http/request-context';
import { idempotencyHeader, orderErrors } from './orders.constants';
import {
	CancelOrderDto,
	CreateOrderDto,
	EditOrderDto,
	OrderQuery,
	UpdateStatusDto,
} from './orders.dto';
import { OrdersService } from './orders.service';

@UseGuards(SessionGuard)
@Controller('orders')
export class OrdersController {
	constructor(private readonly orders: OrdersService) {}

	@Get()
	list(@Query() query: OrderQuery) {
		return this.orders.list(query);
	}

	@Get(':id')
	detail(@Param('id', ParseUUIDPipe) id: string) {
		return this.orders.detail(id);
	}

	@Post()
	@Audited()
	async create(
		@Body() body: CreateOrderDto,
		@Headers(idempotencyHeader) key: string | undefined,
		@Req() request: ApiRequest,
		@Res({ passthrough: true }) response: Response,
	) {
		if (!key || !/^[A-Za-z0-9_.:-]{8,128}$/.test(key)) {
			throw new BadRequestException(orderErrors.invalidKey);
		}
		const { order, replay } = await this.orders.create(
			body,
			key,
			requireAudit(request),
		);
		response.status(replay ? HttpStatus.OK : HttpStatus.CREATED);

		return order;
	}

	@Patch(':id')
	edit(@Param('id', ParseUUIDPipe) id: string, @Body() body: EditOrderDto) {
		return this.orders.edit(id, body);
	}

	@Patch(':id/status')
	advance(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() body: UpdateStatusDto,
		@Req() request: ApiRequest,
	) {
		return this.orders.advance(id, body, requireActor(request).user);
	}

	@Patch(':id/cancel')
	@UseGuards(AdminGuard)
	@Audited()
	cancel(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() body: CancelOrderDto,
		@Req() request: ApiRequest,
	) {
		return this.orders.cancel(id, body, requireAudit(request));
	}
}
