export function SiteHeader({
	name,
	loggingOut,
	onLogout,
}: {
	name: string | undefined;
	loggingOut: boolean;
	onLogout: () => void;
}) {
	return (
		<header className="site-header">
			<div className="container header-content">
				<div className="brand">
					<strong>TecnoServ</strong>
				</div>
				{name && (
					<div className="header-user">
						<span>{name}</span>
						<button
							type="button"
							className="secondary"
							onClick={onLogout}
							disabled={loggingOut}
						>
							Sair
						</button>
					</div>
				)}
			</div>
		</header>
	);
}
