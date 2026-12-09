import type { FormEvent } from 'react';

type Props = {
	canAddCustomer: boolean;
	customerId: string;
	pending: boolean;
	loadingCustomers: boolean;
	addCustomer: (event: FormEvent<HTMLFormElement>) => Promise<void>;
	addDevice: (event: FormEvent<HTMLFormElement>) => Promise<void>;
};

export function CustomerDeviceRegistration({
	canAddCustomer,
	customerId,
	pending,
	loadingCustomers,
	addCustomer,
	addDevice,
}: Props) {
	return (
		<aside className="panel fields" aria-label="Cadastros">
			{canAddCustomer && (
				<details>
					<summary>Novo cliente</summary>
					<form
						className="fields supplemental"
						onSubmit={(event) => void addCustomer(event)}
					>
						<label>
							Nome
							<input
								name="name"
								required
								minLength={2}
								maxLength={100}
								disabled={pending}
							/>
						</label>
						<label>
							Telefone
							<input
								name="phone"
								type="tel"
								required
								minLength={3}
								maxLength={30}
								disabled={pending}
							/>
						</label>
						<div>
							<button
								className="secondary"
								disabled={pending || loadingCustomers}
							>
								Salvar cliente
							</button>
						</div>
					</form>
				</details>
			)}
			<details>
				<summary>Novo equipamento</summary>
				<form
					className="fields supplemental"
					onSubmit={(event) => void addDevice(event)}
				>
					{!customerId && (
						<p className="muted">Selecione um cliente primeiro.</p>
					)}
					<label>
						Nome
						<input
							name="name"
							required
							minLength={2}
							maxLength={100}
							disabled={pending || !customerId}
						/>
					</label>
					<div>
						<button
							className="secondary"
							disabled={pending || !customerId}
						>
							Salvar equipamento
						</button>
					</div>
				</form>
			</details>
		</aside>
	);
}
