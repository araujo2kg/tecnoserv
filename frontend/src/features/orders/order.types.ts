export type Status =
	'OPEN' | 'IN_PROGRESS' | 'READY_FOR_PICKUP' | 'COMPLETED' | 'CANCELLED';
export type QuoteDecision = 'APPROVED' | 'DECLINED';

export type Customer = { id: string; name: string; phone: string };
export type Device = { id: string; name: string; customerId: string };
export type Order = {
	id: string;
	number: number;
	status: Status;
	version: number;
	issue: string;
	createdAt: string;
	updatedAt: string;
	device: {
		id: string;
		name: string;
		customer: { id: string; name: string };
	};
};
export type OrderDetail = Order & {
	diagnosis: string | null;
	quote: string | null;
	quoteDecision: QuoteDecision | null;
	history: {
		from: Status | null;
		to: Status;
		reason: string | null;
		createdAt: string;
		actor: { name: string };
	}[];
};
