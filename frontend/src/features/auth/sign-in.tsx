import { useState, type FormEvent } from 'react';
import { api, errorMessage } from '../../shared/api/client';
import type { Session } from './session.types';

export function SignIn({
	onLogin,
	onRegister,
	registered,
}: {
	onLogin: (session: Session) => void;
	onRegister: () => void;
	registered: boolean;
}) {
	const [error, setError] = useState('');
	const [pending, setPending] = useState(false);

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();

		if (pending) {
			return;
		}
		const fields = new FormData(event.currentTarget);
		setPending(true);
		setError('');

		try {
			const session = await api<Session>('/auth/login', {
				method: 'POST',
				body: {
					email: fields.get('email'),
					password: fields.get('password'),
				},
			});
			onLogin(session);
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
				<div>
					<h1>Acessar TecnoServ</h1>
					<p className="muted">
						Entre para gerenciar ordens de serviço.
					</p>
				</div>
				{registered && (
					<p className="success" role="status">
						Conta criada. Entre com seu e-mail e senha.
					</p>
				)}
				{error && (
					<p role="alert" className="error">
						{error}
					</p>
				)}
				<label>
					E-mail
					<input
						type="email"
						name="email"
						autoComplete="username"
						required
						maxLength={254}
						disabled={pending}
					/>
				</label>
				<label>
					Senha
					<input
						type="password"
						name="password"
						autoComplete="current-password"
						required
						maxLength={128}
						disabled={pending}
					/>
				</label>
				<button disabled={pending}>
					{pending ? 'Entrando…' : 'Entrar'}
				</button>
				<button
					type="button"
					className="text-button"
					disabled={pending}
					onClick={onRegister}
				>
					Criar conta
				</button>
			</form>
		</main>
	);
}
