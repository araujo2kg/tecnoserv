import { useState, type FormEvent } from 'react';
import { api, errorMessage } from '../../shared/api/client';

export function Register({
	onRegistered,
	onBack,
}: {
	onRegistered: () => void;
	onBack: () => void;
}) {
	const [pending, setPending] = useState(false);
	const [error, setError] = useState('');

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();

		if (pending) {
			return;
		}

		const fields = new FormData(event.currentTarget);
		setPending(true);
		setError('');

		try {
			await api('/auth/register', {
				method: 'POST',
				body: {
					name: fields.get('name'),
					email: fields.get('email'),
					phone: fields.get('phone'),
					password: fields.get('password'),
				},
			});
			onRegistered();
		} catch (failure) {
			setError(errorMessage(failure));
		} finally {
			setPending(false);
		}
	}

	return (
		<main className="sign-in">
			<form
				className="panel fields"
				onSubmit={(event) => void submit(event)}
			>
				<h1>Criar conta</h1>
				{error && (
					<p className="error" role="alert">
						{error}
					</p>
				)}
				<label>
					Nome
					<input
						name="name"
						autoComplete="name"
						required
						minLength={2}
						maxLength={100}
						disabled={pending}
					/>
				</label>
				<label>
					E-mail
					<input
						name="email"
						type="email"
						autoComplete="email"
						required
						maxLength={254}
						disabled={pending}
					/>
				</label>
				<label>
					Telefone
					<input
						name="phone"
						type="tel"
						autoComplete="tel"
						required
						minLength={3}
						maxLength={30}
						disabled={pending}
					/>
				</label>
				<label>
					Senha (mínimo de 12 caracteres)
					<input
						name="password"
						type="password"
						autoComplete="new-password"
						required
						minLength={12}
						maxLength={128}
						disabled={pending}
					/>
				</label>
				<button disabled={pending}>
					{pending ? 'Criando conta…' : 'Cadastrar'}
				</button>
				<button
					type="button"
					className="text-button"
					disabled={pending}
					onClick={onBack}
				>
					Voltar para o login
				</button>
			</form>
		</main>
	);
}
