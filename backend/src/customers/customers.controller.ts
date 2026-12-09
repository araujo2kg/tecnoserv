import {
	Body,
	Controller,
	Get,
	Param,
	ParseUUIDPipe,
	Post,
	UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiHeader, ApiTags } from '@nestjs/swagger';
import { sessionCookie, csrfHeader } from '../auth/auth.constants';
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
	list() {
		return this.customers.list();
	}

	@Post()
	@ApiHeader({ name: csrfHeader, required: true })
	create(@Body() body: CustomerDto) {
		return this.customers.create(body);
	}

	@Get(':id/devices')
	devices(@Param('id', ParseUUIDPipe) customerId: string) {
		return this.customers.devices(customerId);
	}

	@Post(':id/devices')
	@ApiHeader({ name: csrfHeader, required: true })
	createDevice(
		@Param('id', ParseUUIDPipe) customerId: string,
		@Body() body: DeviceDto,
	) {
		return this.customers.createDevice(customerId, body);
	}
}
