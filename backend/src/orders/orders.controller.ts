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
import { SessionGuard } from '../auth/session.guard';
import { requireActor, type ApiRequest } from '../shared/http/request-context';
import { idempotencyHeader, orderErrors } from './orders.constants';
import {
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
			requireActor(request).user,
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
}
