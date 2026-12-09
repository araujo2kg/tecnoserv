import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, Length, MaxLength } from 'class-validator';
import { trim } from '../shared/validation/request-validation';

export class LoginDto {
	@ApiProperty({ example: 'atendente@tecnoserv.example' })
	@trim()
	@IsEmail()
	@MaxLength(254)
	email!: string;

	@ApiProperty({ format: 'password' })
	@IsString()
	@Length(1, 128)
	password!: string;
}
