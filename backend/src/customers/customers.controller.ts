import {
	Body,
	Controller,
	Get,
	Param,
	ParseUUIDPipe,
	Post,
	Req,
	UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiHeader, ApiTags } from '@nestjs/swagger';
import { sessionCookie, csrfHeader } from '../auth/auth.constants';
import { StaffGuard } from '../auth/staff.guard';
import { requireActor, type ApiRequest } from '../shared/http/request-context';
import { SessionGuard } from '../auth/session.guard';
import { CustomerDto, DeviceDto } from './customers.dto';
import { CustomersService } from './customers.service';

@ApiTags('Customers and devices')
@ApiCookieAuth(sessionCookie)
@UseGuards(SessionGuard)
@Controller('customers')
export class CustomersController {
	constructor(private readonly customers: CustomersService) {}

	@Get()
	list(@Req() request: ApiRequest) {
		return this.customers.list(requireActor(request).user);
	}

	@Post()
	@UseGuards(StaffGuard)
	@ApiHeader({ name: csrfHeader, required: true })
	create(@Body() body: CustomerDto) {
		return this.customers.create(body);
	}

	@Get(':id/devices')
	devices(
		@Param('id', ParseUUIDPipe) customerId: string,
		@Req() request: ApiRequest,
	) {
		return this.customers.devices(customerId, requireActor(request).user);
	}

	@Post(':id/devices')
	@ApiHeader({ name: csrfHeader, required: true })
	createDevice(
		@Param('id', ParseUUIDPipe) customerId: string,
		@Body() body: DeviceDto,
		@Req() request: ApiRequest,
	) {
		return this.customers.createDevice(
			customerId,
			body,
			requireActor(request).user,
		);
	}
}
