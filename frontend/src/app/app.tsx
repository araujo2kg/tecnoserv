import { useEffect, useState } from 'react';
import { Register } from '../features/auth/register';
import { SignIn } from '../features/auth/sign-in';
import type { Session } from '../features/auth/session.types';
import { OrderList } from '../features/orders/pages/order-list';
import { OrderCreate } from '../features/orders/pages/order-create';
import { OrderDetail } from '../features/orders/pages/order-detail';
import { api, ApiError, errorMessage } from '../shared/api/client';
import { sessionExpiredEvent } from '../shared/api/api.constants';
import { SiteHeader } from '../shared/components/site-header';

type View =
	{ kind: 'list' } | { kind: 'create' } | { kind: 'detail'; id: string };

export function App() {
	const [session, setSession] = useState<Session | null>(null);
	const [loading, setLoading] = useState(true);
	const [view, setView] = useState<View>({ kind: 'list' });
	const [message, setMessage] = useState('');
	const [registration, setRegistration] = useState(false);
	const [registered, setRegistered] = useState(false);
	const [loggingOut, setLoggingOut] = useState(false);

	useEffect(() => {
		const controller = new AbortController();
		const expired = () => {
			setView({ kind: 'list' });
			setSession(null);
			setMessage('');
		};
		window.addEventListener(sessionExpiredEvent, expired);
		void api<Session>('/auth/session', { signal: controller.signal })
			.then((data) => {
				setSession(data);
			})
			.catch((failure: unknown) => {
				if (
					!controller.signal.aborted &&
					!(failure instanceof ApiError && failure.status === 401)
				) {
					setMessage(errorMessage(failure));
				}
			})
			.finally(() => {
				if (!controller.signal.aborted) {
					setLoading(false);
				}
			});
		return () => {
			controller.abort();
			window.removeEventListener(sessionExpiredEvent, expired);
		};
	}, []);

	async function logout() {
		if (!session || loggingOut) {
			return;
		}
		setLoggingOut(true);
		setMessage('');

		try {
			await api<void>('/auth/logout', {
				method: 'POST',
				csrf: session.csrfToken,
			});
			setSession(null);
			setView({ kind: 'list' });
		} catch (failure) {
			setMessage(errorMessage(failure));
		} finally {
			setLoggingOut(false);
		}
	}

	return (
		<>
			<SiteHeader
				name={session?.user.name}
				loggingOut={loggingOut}
				onLogout={() => void logout()}
			/>
			{message && (
				<p role="alert" className="container error">
					{message}
				</p>
			)}
			{loading ? (
				<main className="container">
					<p role="status">Verificando sessão…</p>
				</main>
			) : !session && registration ? (
				<Register
					onRegistered={() => {
						setRegistered(true);
						setRegistration(false);
					}}
					onBack={() => setRegistration(false)}
				/>
			) : !session ? (
				<SignIn
					registered={registered}
					onRegister={() => {
						setRegistered(false);
						setRegistration(true);
					}}
					onLogin={(data) => {
						setMessage('');
						setSession(data);
						setRegistered(false);
					}}
				/>
			) : (
				<main className="container workspace">
					{view.kind !== 'list' && (
						<button
							className="text-button back"
							type="button"
							onClick={() => setView({ kind: 'list' })}
						>
							← Ordens de serviço
						</button>
					)}
					{view.kind === 'list' && (
						<OrderList
							onCreate={() => setView({ kind: 'create' })}
							onSelect={(id) => setView({ kind: 'detail', id })}
						/>
					)}
					{view.kind === 'create' && (
						<OrderCreate
							session={session}
							onCreated={(order) =>
								setView({ kind: 'detail', id: order.id })
							}
						/>
					)}
					{view.kind === 'detail' && (
						<OrderDetail
							key={view.id}
							id={view.id}
							session={session}
						/>
					)}
				</main>
			)}
		</>
	);
}
