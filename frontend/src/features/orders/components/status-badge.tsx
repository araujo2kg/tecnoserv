import type { Status } from '../order.types';
import { statuses } from '../order-display';

export function StatusBadge({ status }: { status: Status }) {
	return (
		<span className={`status status--${status.toLowerCase()}`}>
			{statuses[status]}
		</span>
	);
}
