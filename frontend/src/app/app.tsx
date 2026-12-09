import { useEffect, useState } from 'react';
import { SignIn } from '../features/auth/sign-in';
import type { Session } from '../features/auth/session.types';
import { api, ApiError, errorMessage } from '../shared/api/client';
import { sessionExpiredEvent } from '../shared/api/api.constants';
import { SiteHeader } from '../shared/components/site-header';

export function App() {
	const [session, setSession] = useState<Session | null>(null);
	const [loading, setLoading] = useState(true);
	const [message, setMessage] = useState('');
	const [loggingOut, setLoggingOut] = useState(false);

	useEffect(() => {
		const controller = new AbortController();
		const expired = () => {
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
			) : !session ? (
				<SignIn
					onLogin={(data) => {
						setMessage('');
						setSession(data);
					}}
				/>
			) : (
				<main className="container workspace">
					<h1>Ordens de servi?o</h1>
				</main>
			)}
		</>
	);
}
