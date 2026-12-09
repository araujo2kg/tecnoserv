import type { FormEvent } from 'react';
import type { Customer, Device } from '../order.types';

type Props = {
	customerId: string;
	deviceId: string;
	issue: string;
	customers: Customer[];
	devices: Device[];
	pending: boolean;
	loadingCustomers: boolean;
	loadingDevices: boolean;
	selectCustomer: (id: string) => void;
	setDeviceId: (id: string) => void;
	setIssue: (issue: string) => void;
	submit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
};

export function NewOrderForm({
	customerId,
	deviceId,
	issue,
	customers,
	devices,
	pending,
	loadingCustomers,
	loadingDevices,
	selectCustomer,
	setDeviceId,
	setIssue,
	submit,
}: Props) {
	return (
		<form className="panel fields" onSubmit={(event) => void submit(event)}>
			<label>
				Cliente
				<select
					required
					value={customerId}
					disabled={pending || loadingCustomers}
					onChange={(event) => selectCustomer(event.target.value)}
				>
					<option value="">
						{loadingCustomers
							? 'Carregando clientes…'
							: 'Selecione um cliente'}
					</option>
					{customers.map((customer) => (
						<option key={customer.id} value={customer.id}>
							{customer.name}
						</option>
					))}
				</select>
			</label>
			<label>
				Equipamento
				<select
					required
					value={deviceId}
					disabled={!customerId || loadingDevices || pending}
					onChange={(event) => setDeviceId(event.target.value)}
				>
					<option value="">
						{loadingDevices
							? 'Carregando equipamentos…'
							: 'Selecione um equipamento'}
					</option>
					{devices.map((device) => (
						<option key={device.id} value={device.id}>
							{device.name}
						</option>
					))}
				</select>
			</label>
			<label>
				Defeito informado
				<textarea
					required
					minLength={3}
					maxLength={1000}
					rows={5}
					disabled={pending}
					value={issue}
					onChange={(event) => setIssue(event.target.value)}
				/>
			</label>
			<div>
				<button disabled={pending || loadingDevices || !deviceId}>
					{pending ? 'Aguarde…' : 'Criar ordem'}
				</button>
			</div>
		</form>
	);
}
