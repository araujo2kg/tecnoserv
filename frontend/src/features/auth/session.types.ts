export type Role = 'CUSTOMER' | 'ATTENDANT' | 'ADMIN';

export type Session = {
	user: { id: string; name: string; role: Role };
	csrfToken: string;
};
