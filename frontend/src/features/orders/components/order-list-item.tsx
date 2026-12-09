import type { Order } from '../order.types';
import { date, orderLabel } from '../order-display';
import { StatusBadge } from './status-badge';

export function OrderListItem({
	order,
	onSelect,
}: {
	order: Order;
	onSelect: (id: string) => void;
}) {
	return (
		<li>
			<button
				className="order-link"
				type="button"
				onClick={() => onSelect(order.id)}
			>
				<span className="order-main">
					<strong>
						{orderLabel(order)} · {order.device.name}
					</strong>
					<span className="muted">{order.device.customer.name}</span>
					<span className="order-issue">{order.issue}</span>
				</span>
				<StatusBadge status={order.status} />
				<time className="muted" dateTime={order.createdAt}>
					{date(order.createdAt)}
				</time>
			</button>
		</li>
	);
}
