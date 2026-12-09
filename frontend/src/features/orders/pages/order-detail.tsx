import { useEffect, useState } from 'react';
import { api, errorMessage } from '../../../shared/api/client';
import type { Session } from '../../auth/session.types';
import { OrderServicePanel } from '../components/order-service-panel';
import { OrderTimeline } from '../components/order-timeline';
import { StatusBadge } from '../components/status-badge';
import { orderLabel } from '../order-display';
import type { OrderDetail as OrderDetails } from '../order.types';

export function OrderDetail({ id, session }: { id: string; session: Session }) {
	const [order, setOrder] = useState<OrderDetails>();
	const [error, setError] = useState('');
	const [notice, setNotice] = useState('');
	const [pending, setPending] = useState(false);
	const [loading, setLoading] = useState(true);
	const [refresh, setRefresh] = useState(0);

	useEffect(() => {
		const controller = new AbortController();
		void api<OrderDetails>(`/orders/${id}`, { signal: controller.signal })
			.then((data) => {
				setOrder(data);
			})
			.catch((failure: unknown) => {
				if (!controller.signal.aborted) {
					setError(errorMessage(failure));
				}
			})
			.finally(() => {
				if (!controller.signal.aborted) {
					setLoading(false);
				}
			});
		return () => controller.abort();
	}, [id, refresh]);

	if (loading || !order) {
		return (
			<section className="panel">
				<p role={error ? 'alert' : 'status'}>
					{error || 'Carregando a ordem…'}
				</p>
			</section>
		);
	}

	async function update(endpoint: string, body: object, message: string) {
		setPending(true);
		setError('');
		setNotice('');

		try {
			const changed = await api<OrderDetails>(endpoint, {
				method: 'PATCH',
				body,
				csrf: session.csrfToken,
			});
			setOrder(changed);
			setNotice(message);
		} catch (failure) {
			setError(errorMessage(failure));
		} finally {
			setPending(false);
		}
	}

	return (
		<>
			<div className="page-heading">
				<div>
					<h1>{orderLabel(order)}</h1>
					<p className="muted">
						{order.device.name} · {order.device.customer.name}
					</p>
				</div>
				<StatusBadge status={order.status} />
			</div>
			{error && (
				<div className="error" role="alert">
					{error}{' '}
					<button
						className="text-button"
						type="button"
						disabled={pending}
						onClick={() => {
							setError('');
							setLoading(true);
							setRefresh((value) => value + 1);
						}}
					>
						Atualizar ordem
					</button>
				</div>
			)}
			{notice && (
				<p className="success" role="status">
					{notice}
				</p>
			)}
			<div className="detail-grid">
				<OrderServicePanel
					canEdit={session.user.role !== 'CUSTOMER'}
					order={order}
					pending={pending}
					update={update}
				/>
				<OrderTimeline history={order.history} />
			</div>
		</>
	);
}
