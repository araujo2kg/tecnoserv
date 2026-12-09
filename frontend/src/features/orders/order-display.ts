import type { Order, Status } from './order.types';

export const statuses: Record<Status, string> = {
	OPEN: 'Aberta',
	IN_PROGRESS: 'Em reparo',
	READY_FOR_PICKUP: 'Pronta para retirada',
	COMPLETED: 'Concluída',
	CANCELLED: 'Cancelada',
};

export const nextStatus: Partial<Record<Status, Status>> = {
	OPEN: 'IN_PROGRESS',
	IN_PROGRESS: 'READY_FOR_PICKUP',
	READY_FOR_PICKUP: 'COMPLETED',
};

const formatDate = new Intl.DateTimeFormat('pt-BR', {
	dateStyle: 'short',
	timeStyle: 'short',
});
export const date = (value: string) => formatDate.format(new Date(value));
export const orderLabel = (order: Order) =>
	`OS #` + String(order.number).padStart(4, '0');
