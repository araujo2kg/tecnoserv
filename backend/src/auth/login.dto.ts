import { IsEmail, IsString, Length, MaxLength } from 'class-validator';
import { trim } from '../shared/validation/request-validation';

export class LoginDto {
	@trim()
	@IsEmail()
	@MaxLength(254)
	email!: string;

	@IsString()
	@Length(1, 128)
	password!: string;
}
