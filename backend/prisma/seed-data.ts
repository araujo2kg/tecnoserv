export const attendantEmail = 'atendente@tecnoserv.example';

export const fixtures = {
	users: [
		{
			name: 'Conta Administradora',
			email: 'admin@tecnoserv.example',
			role: 'ADMIN',
		},
		{
			name: 'Conta Atendente',
			email: attendantEmail,
			role: 'ATTENDANT',
		},
	],
	customer: {
		id: 'afb74f80-5445-457b-84b4-c167fe31c731',
		name: 'Marina Exemplo',
		phone: '(00) 00000-0000',
	},
	device: {
		id: '1fe53453-2432-4246-89be-b6ab54790f49',
		name: 'Notebook de demonstração',
	},
	orders: [
		{
			id: 'ef07f506-6ed4-4b44-92e2-46402710e0c0',
			issue: 'Não liga após conectar à tomada.',
			progression: ['OPEN'],
		},
		{
			id: '6998e142-aeb6-4dde-8674-3d99e10098dd',
			issue: 'O notebook trava alguns minutos depois de ligar.',
			progression: ['OPEN', 'IN_PROGRESS'],
		},
		{
			id: '1714d733-15d4-44bf-9086-274c6b6bc471',
			issue: 'Esqueci a senha de acesso ao notebook.',
			progression: ['OPEN', 'IN_PROGRESS', 'READY_FOR_PICKUP'],
		},
	],
} as const;
