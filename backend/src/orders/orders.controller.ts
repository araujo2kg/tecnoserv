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
import { ApiCookieAuth, ApiHeader, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { Audited } from '../audit/audit.decorator';
import { AdminGuard } from '../auth/admin.guard';
import { csrfHeader, sessionCookie } from '../auth/auth.constants';
import { StaffGuard } from '../auth/staff.guard';
import { SessionGuard } from '../auth/session.guard';
import {
	requireActor,
	requireAudit,
	type ApiRequest,
} from '../shared/http/request-context';
import { idempotencyHeader, orderErrors } from './orders.constants';
import {
	DocumentCancellation,
	DocumentCreation,
	DocumentOrderDetail,
	DocumentOrderList,
} from './orders.docs';
import {
	CancelOrderDto,
	CreateOrderDto,
	EditOrderDto,
	OrderQuery,
	UpdateStatusDto,
} from './orders.dto';
import { OrdersService } from './orders.service';

@ApiTags('Service orders')
@ApiCookieAuth(sessionCookie)
@UseGuards(SessionGuard)
@Controller('orders')
export class OrdersController {
	constructor(private readonly orders: OrdersService) {}

	@Get()
	@DocumentOrderList()
	list(@Query() query: OrderQuery, @Req() request: ApiRequest) {
		return this.orders.list(query, requireActor(request).user);
	}

	@Get(':id')
	@DocumentOrderDetail()
	detail(@Param('id', ParseUUIDPipe) id: string, @Req() request: ApiRequest) {
		return this.orders.detail(id, requireActor(request).user);
	}

	@Post()
	@Audited()
	@DocumentCreation()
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
			requireActor(request).user,
		);
		response.status(replay ? HttpStatus.OK : HttpStatus.CREATED);

		return order;
	}

	@Patch(':id')
	@UseGuards(StaffGuard)
	@DocumentOrderDetail()
	@ApiHeader({ name: csrfHeader, required: true })
	edit(@Param('id', ParseUUIDPipe) id: string, @Body() body: EditOrderDto) {
		return this.orders.edit(id, body);
	}

	@Patch(':id/status')
	@UseGuards(StaffGuard)
	@DocumentOrderDetail()
	@ApiHeader({ name: csrfHeader, required: true })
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
	@DocumentCancellation()
	cancel(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() body: CancelOrderDto,
		@Req() request: ApiRequest,
	) {
		return this.orders.cancel(id, body, requireAudit(request));
	}
}
