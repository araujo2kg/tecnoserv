import { PrismaMariaDb } from '@prisma/adapter-mariadb';

export function createDatabaseAdapter(databaseUrl: string | undefined) {
	if (!databaseUrl) {
		throw new Error('DATABASE_URL is required');
	}

	const url = new URL(databaseUrl);

	return new PrismaMariaDb({
		host: url.hostname,
		port: Number(url.port || 3306),
		user: decodeURIComponent(url.username),
		password: decodeURIComponent(url.password),
		database: decodeURIComponent(url.pathname.slice(1)),
		connectionLimit: 5,
	});
}
