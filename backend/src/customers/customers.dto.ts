import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length } from 'class-validator';
import { trim } from '../shared/validation/request-validation';

export class DeviceDto {
	@ApiProperty()
	@trim()
	@IsString()
	@Length(2, 100)
	name!: string;
}

export class CustomerDto extends DeviceDto {
	@ApiProperty()
	@trim()
	@IsString()
	@Length(3, 30)
	phone!: string;
}
