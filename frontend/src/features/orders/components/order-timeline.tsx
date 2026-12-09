import type { OrderDetail } from '../order.types';
import { date, statuses } from '../order-display';

export function OrderTimeline({
	history,
}: {
	history: OrderDetail['history'];
}) {
	return (
		<section className="panel">
			<h2>Histórico de status</h2>
			<ol className="timeline">
				{history.map((item, index) => (
					<li key={index}>
						<strong>{statuses[item.to]}</strong>
						<div className="muted">
							<time dateTime={item.createdAt}>
								{date(item.createdAt)}
							</time>{' '}
							· {item.actor.name}
						</div>
						{item.reason && <p>{item.reason}</p>}
					</li>
				))}
			</ol>
		</section>
	);
}
