import {
	Body,
	Controller,
	Get,
	Param,
	ParseUUIDPipe,
	Post,
	UseGuards,
} from '@nestjs/common';
import { SessionGuard } from '../auth/session.guard';
import { CustomerDto, DeviceDto } from './customers.dto';
import { CustomersService } from './customers.service';

@UseGuards(SessionGuard)
@Controller('customers')
export class CustomersController {
	constructor(private readonly customers: CustomersService) {}

	@Get()
	list() {
		return this.customers.list();
	}

	@Post()
	create(@Body() body: CustomerDto) {
		return this.customers.create(body);
	}

	@Get(':id/devices')
	devices(@Param('id', ParseUUIDPipe) customerId: string) {
		return this.customers.devices(customerId);
	}

	@Post(':id/devices')
	createDevice(
		@Param('id', ParseUUIDPipe) customerId: string,
		@Body() body: DeviceDto,
	) {
		return this.customers.createDevice(customerId, body);
	}
}
