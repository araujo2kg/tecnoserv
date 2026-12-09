import { useEffect, useRef, useState, type FormEvent } from 'react';
import { api, errorMessage } from '../../../shared/api/client';
import type { Session } from '../../auth/session.types';
import { CustomerDeviceRegistration } from '../components/customer-device-registration';
import { NewOrderForm } from '../components/new-order-form';
import type { Customer, Device, Order } from '../order.types';

export function OrderCreate({
	session,
	onCreated,
}: {
	session: Session;
	onCreated: (order: Order) => void;
}) {
	const isCustomer = session.user.role === 'CUSTOMER';
	const [customers, setCustomers] = useState<Customer[]>([]);
	const [devices, setDevices] = useState<Device[]>([]);
	const [customerId, setCustomerId] = useState('');
	const [deviceId, setDeviceId] = useState('');
	const [issue, setIssue] = useState('');
	const [pending, setPending] = useState(false);
	const [error, setError] = useState('');
	const [loadingCustomers, setLoadingCustomers] = useState(true);
	const [loadingDevices, setLoadingDevices] = useState(false);
	const [deviceRefresh, setDeviceRefresh] = useState(0);
	const submitKey = useRef<{ payload: string; key: string } | null>(null);
	const pendingRef = useRef(false);

	useEffect(() => {
		const controller = new AbortController();
		void api<Customer[]>('/customers', { signal: controller.signal })
			.then((data) => {
				setCustomers(data);

				if (isCustomer && data.length === 1) {
					setLoadingDevices(true);
					setCustomerId(data[0].id);
				}
			})
			.catch((failure: unknown) => {
				if (!controller.signal.aborted) {
					setError(errorMessage(failure));
				}
			})
			.finally(() => {
				if (!controller.signal.aborted) {
					setLoadingCustomers(false);
				}
			});
		return () => controller.abort();
	}, [isCustomer]);

	useEffect(() => {
		if (!customerId) {
			return;
		}
		const controller = new AbortController();
		void api<Device[]>(`/customers/${customerId}/devices`, {
			signal: controller.signal,
		})
			.then((data) => {
				setDevices(data);
			})
			.catch((failure: unknown) => {
				if (!controller.signal.aborted) {
					setError(errorMessage(failure));
				}
			})
			.finally(() => {
				if (!controller.signal.aborted) {
					setLoadingDevices(false);
				}
			});
		return () => controller.abort();
	}, [customerId, deviceRefresh]);

	const selectCustomer = (id: string) => {
		setDevices([]);
		setDeviceId('');
		setLoadingDevices(Boolean(id));
		setCustomerId(id);
	};

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();

		if (pendingRef.current) {
			return;
		}
		const body = { deviceId, issue: issue.trim() };
		const payload = JSON.stringify(body);

		// A retry of the same payload must reuse the original key.
		if (submitKey.current?.payload !== payload) {
			submitKey.current = { payload, key: crypto.randomUUID() };
		}
		pendingRef.current = true;
		setPending(true);
		setError('');

		try {
			const order = await api<Order>('/orders', {
				method: 'POST',
				body,
				key: submitKey.current.key,
				csrf: session.csrfToken,
			});
			onCreated(order);
		} catch (failure) {
			setError(errorMessage(failure));
		} finally {
			setPending(false);
			pendingRef.current = false;
		}
	}

	async function addCustomer(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();

		if (pendingRef.current) {
			return;
		}
		const form = event.currentTarget;
		const values = new FormData(form);
		pendingRef.current = true;
		setPending(true);
		setError('');

		try {
			const customer = await api<Customer>('/customers', {
				method: 'POST',
				csrf: session.csrfToken,
				body: { name: values.get('name'), phone: values.get('phone') },
			});
			setCustomers((items) =>
				[...items, customer].sort((a, b) =>
					a.name.localeCompare(b.name),
				),
			);
			selectCustomer(customer.id);
			form.reset();
		} catch (failure) {
			setError(errorMessage(failure));
		} finally {
			setPending(false);
			pendingRef.current = false;
		}
	}

	async function addDevice(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();

		if (pendingRef.current) {
			return;
		}
		const form = event.currentTarget;
		const values = new FormData(form);
		pendingRef.current = true;
		setPending(true);
		setError('');

		try {
			const device = await api<Device>(
				`/customers/${customerId}/devices`,
				{
					method: 'POST',
					csrf: session.csrfToken,
					body: { name: values.get('name') },
				},
			);
			setDeviceId(device.id);
			setLoadingDevices(true);
			setDeviceRefresh((value) => value + 1);
			form.reset();
		} catch (failure) {
			setError(errorMessage(failure));
		} finally {
			setPending(false);
			pendingRef.current = false;
		}
	}

	return (
		<>
			<h1>Nova ordem de serviço</h1>
			{error && (
				<p className="error" role="alert">
					{error}
				</p>
			)}
			<div className="detail-grid">
				<NewOrderForm
					customerId={customerId}
					deviceId={deviceId}
					issue={issue}
					customers={customers}
					devices={devices}
					pending={pending}
					loadingCustomers={loadingCustomers}
					loadingDevices={loadingDevices}
					selectCustomer={selectCustomer}
					setDeviceId={setDeviceId}
					setIssue={setIssue}
					submit={submit}
				/>
				<CustomerDeviceRegistration
					canAddCustomer={!isCustomer}
					customerId={customerId}
					pending={pending}
					loadingCustomers={loadingCustomers}
					addCustomer={addCustomer}
					addDevice={addDevice}
				/>
			</div>
		</>
	);
}
