import type { FormEvent } from 'react';
import type { OrderDetail } from '../order.types';
import { nextStatus, statuses } from '../order-display';

type Props = {
	order: OrderDetail;
	canEdit: boolean;
	pending: boolean;
	update: (endpoint: string, body: object, message: string) => Promise<void>;
};

export function OrderServicePanel({ order, canEdit, pending, update }: Props) {
	const next = canEdit ? nextStatus[order.status] : undefined;

	function save(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();

		if (pending) {
			return;
		}
		const fields = new FormData(event.currentTarget);
		const readText = (key: string) => {
			const value = fields.get(key);

			return typeof value === 'string' ? value : '';
		};
		const diagnosis = readText('diagnosis').trim();
		const quote = readText('quote').trim().replace(',', '.');
		const quoteDecision = readText('quoteDecision');
		void update(
			`/orders/${order.id}`,
			{
				version: order.version,
				diagnosis: diagnosis || null,
				quote: quote || null,
				quoteDecision: quoteDecision || null,
			},
			'Dados da ordem atualizados.',
		);
	}

	return (
		<div className="panel fields">
			<div>
				<h2>Atendimento</h2>
				<p className="description">{order.issue}</p>
			</div>
			{next ? (
				<form key={order.version} className="fields" onSubmit={save}>
					<label>
						Diagnóstico
						<textarea
							name="diagnosis"
							defaultValue={order.diagnosis ?? ''}
							maxLength={1000}
							rows={3}
							disabled={pending}
						/>
					</label>
					<label>
						Orçamento (R$)
						<input
							name="quote"
							inputMode="decimal"
							pattern="[0-9]{1,8}([,.][0-9]{1,2})?"
							defaultValue={order.quote ?? ''}
							disabled={pending}
						/>
					</label>
					<label>
						Decisão do cliente
						<select
							name="quoteDecision"
							defaultValue={order.quoteDecision ?? ''}
							disabled={pending}
						>
							<option value="">Pendente</option>
							<option value="APPROVED">Aprovado</option>
							<option value="DECLINED">Recusado</option>
						</select>
					</label>
					<div className="actions">
						<button className="secondary" disabled={pending}>
							Salvar dados
						</button>
						<button
							type="button"
							disabled={pending}
							onClick={() => {
								void update(
									`/orders/${order.id}/status`,
									{
										status: next,
										version: order.version,
									},
									'Status atualizado.',
								);
							}}
						>
							Marcar como {statuses[next].toLowerCase()}
						</button>
					</div>
				</form>
			) : (
				<dl className="facts">
					<dt>Diagnóstico</dt>
					<dd>{order.diagnosis || 'Não registrado'}</dd>
					<dt>Orçamento</dt>
					<dd>
						{order.quote
							? `R$ ${order.quote.replace('.', ',')}`
							: 'Não registrado'}
					</dd>
					<dt>Decisão do cliente</dt>
					<dd>
						{order.quoteDecision === 'APPROVED'
							? 'Aprovado'
							: order.quoteDecision === 'DECLINED'
								? 'Recusado'
								: 'Pendente'}
					</dd>
				</dl>
			)}
		</div>
	);
}
