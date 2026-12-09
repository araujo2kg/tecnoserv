import { hash } from 'argon2';
import { config } from 'dotenv';
import { createDatabaseAdapter } from '../src/database/database.adapter';
import { PrismaClient } from '../src/generated/prisma/client';
import { attendantEmail, fixtures } from './seed-data';

config({ path: '../.env', quiet: true });

async function seed() {
	const password = process.env.DEMO_PASSWORD;

	if (!password || password.length < 12) {
		throw new Error(
			'Set DEMO_PASSWORD to at least 12 characters in the local .env',
		);
	}

	const passwordHash = await hash(password);
	const database = new PrismaClient({
		adapter: createDatabaseAdapter(process.env.DATABASE_URL),
	});

	try {
		await database.$transaction(async (transaction) => {
			await transaction.user.createMany({
				data: fixtures.users.map((user) => ({ ...user, passwordHash })),
				skipDuplicates: true,
			});

			const legacyNames = ['Conta Administradora', 'Conta Atendente'];

			for (const [index, user] of fixtures.users.entries()) {
				await transaction.user.updateMany({
					where: { email: user.email, name: legacyNames[index] },
					data: { name: user.name },
				});
			}

			const attendant = await transaction.user.findUniqueOrThrow({
				where: { email: attendantEmail },
				select: { id: true },
			});

			await transaction.customer.upsert({
				where: { id: fixtures.customer.id },
				create: fixtures.customer,
				update: {},
			});

			const device = {
				...fixtures.device,
				customerId: fixtures.customer.id,
			};
			await transaction.device.upsert({
				where: { id: device.id },
				create: device,
				update: {},
			});

			for (const order of fixtures.orders) {
				const version = order.progression.length - 1;
				// Seed keys use a separate namespace from browser request hashes.
				const seedKey = 'seed:' + order.id;

				await transaction.serviceOrder.upsert({
					where: { id: order.id },
					update: {},
					create: {
						id: order.id,
						status: order.progression[version],
						version,
						issue: order.issue,
						deviceId: device.id,
						creatorId: attendant.id,
						idempotencyKey: seedKey,
						requestDigest: seedKey,
						history: {
							create: order.progression.map((to, index) => ({
								to,
								from: order.progression[index - 1] ?? null,
								version: index,
								actorId: attendant.id,
							})),
						},
					},
				});
			}
		});

		console.log('TecnoServ demo data is ready.');
	} finally {
		await database.$disconnect();
	}
}

void seed().catch((error: unknown) => {
	console.error(error instanceof Error ? error.message : 'Seed failed');
	process.exitCode = 1;
});
