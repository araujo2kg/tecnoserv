import { SiteHeader } from '../shared/components/site-header';

export function App() {
	return (
		<>
			<SiteHeader
				name={undefined}
				loggingOut={false}
				onLogout={() => undefined}
			/>
			<main className="container workspace">
				<h1>Ordens de serviço</h1>
			</main>
		</>
	);
}
