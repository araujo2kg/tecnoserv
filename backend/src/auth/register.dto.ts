import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, Length, MaxLength } from 'class-validator';
import { trim } from '../shared/validation/request-validation';

export class RegisterDto {
	@ApiProperty({ example: 'Marina Alves' })
	@trim()
	@IsString()
	@Length(2, 100)
	name!: string;

	@ApiProperty({ example: 'marina@tecnoserv.example' })
	@trim()
	@IsEmail()
	@MaxLength(254)
	email!: string;

	@ApiProperty({ example: '(11) 99999-0100' })
	@trim()
	@IsString()
	@Length(3, 30)
	phone!: string;

	@ApiProperty({ format: 'password', minLength: 12, maxLength: 128 })
	@IsString()
	@Length(12, 128)
	password!: string;
}
