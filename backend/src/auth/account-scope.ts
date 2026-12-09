import type { Prisma } from '../generated/prisma/client';
import type { Account } from '../shared/http/request-context';

export function customerScope(account?: Account): Prisma.CustomerWhereInput {
	return account?.role === 'CUSTOMER' ? { userId: account.id } : {};
}

export function orderScope(account?: Account): Prisma.ServiceOrderWhereInput {
	return account?.role === 'CUSTOMER'
		? { device: { customer: customerScope(account) } }
		: {};
}
