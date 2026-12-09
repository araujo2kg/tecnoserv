import { BadRequestException } from '@nestjs/common';
import { Transform } from 'class-transformer';
import { httpMessages } from '../http/api-errors';

export const trim = () =>
	Transform(({ value }: { value: unknown }) =>
		typeof value === 'string' ? value.trim() : value,
	);

export function validationError(messages: string[]) {
	return new BadRequestException({
		message: httpMessages.validationFailed,
		errors: messages,
	});
}
