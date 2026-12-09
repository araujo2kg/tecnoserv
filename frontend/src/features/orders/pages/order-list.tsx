import { useEffect, useState } from 'react';
import { api, errorMessage } from '../../../shared/api/client';
import type { Page } from '../../../shared/api/page.types';
import type { Order } from '../order.types';
import { OrderListItem } from '../components/order-list-item';

export function OrderList({
	onSelect,
	onCreate,
}: {
	onSelect: (id: string) => void;
	onCreate: () => void;
}) {
	const [data, setData] = useState<Page<Order>>();
	const [page, setPage] = useState(1);
	const [error, setError] = useState('');
	const [loading, setLoading] = useState(true);
	const [refresh, setRefresh] = useState(0);

	useEffect(() => {
		const controller = new AbortController();
		void api<Page<Order>>(`/orders?page=${page}`, {
			signal: controller.signal,
		})
			.then((result) => {
				setData(result);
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
	}, [page, refresh]);

	function goTo(value: number) {
		setLoading(true);
		setError('');
		setPage(value);
	}

	const totalPages = data
		? Math.max(1, Math.ceil(data.total / data.pageSize))
		: 1;
	return (
		<>
			<div className="page-heading">
				<div>
					<h1>Ordens de serviço</h1>
					<p className="muted">
						Acompanhe os atendimentos e o andamento dos reparos.
					</p>
				</div>
				<button type="button" onClick={onCreate}>
					Nova ordem
				</button>
			</div>
			{loading ? (
				<p className="panel" role="status">
					Carregando ordens…
				</p>
			) : error ? (
				<div className="error" role="alert">
					{error}{' '}
					<button
						className="text-button"
						type="button"
						onClick={() => {
							setLoading(true);
							setError('');
							setRefresh((value) => value + 1);
						}}
					>
						Tentar novamente
					</button>
				</div>
			) : data?.items.length ? (
				<>
					<ul className="orders panel" aria-label="Ordens de serviço">
						{data.items.map((order) => (
							<OrderListItem
								key={order.id}
								order={order}
								onSelect={onSelect}
							/>
						))}
					</ul>
					{totalPages > 1 && (
						<nav aria-label="Paginação" className="pagination">
							<button
								className="secondary"
								disabled={page <= 1}
								type="button"
								onClick={() => goTo(page - 1)}
							>
								Anterior
							</button>
							<span>
								Página {page} de {totalPages}
							</span>
							<button
								className="secondary"
								disabled={page >= totalPages}
								type="button"
								onClick={() => goTo(page + 1)}
							>
								Próxima
							</button>
						</nav>
					)}
				</>
			) : (
				<p className="panel">Nenhuma ordem cadastrada.</p>
			)}
		</>
	);
}
