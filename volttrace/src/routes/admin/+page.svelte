<script lang="ts">
	import { resolve } from '$app/paths';
	import {
		Zap,
		ArrowUpRight,
		CircleAlert,
		CheckCircle2,
		ClipboardList,
		Clock,
		Users,
		MapPin
	} from '@lucide/svelte';
	import type { PageProps } from './$types';
	import { statusLabels, statuses, type TicketStatus } from '#lib/features/support/contracts.js';
	import { Button } from '#lib/components/ui/button/index.js';
	async function downloadStationCode(id: string) {
		const { renderSVG } = await import('uqr');
		const target = new URL(resolve('/(public)/complaints/new'), location.origin);
		target.searchParams.set('station', id);
		const code = renderSVG(target.href, { border: 4, pixelSize: 12 });
		const link = document.createElement('a');
		link.download = 'volttrace-' + id + '.svg';
		link.href = URL.createObjectURL(new Blob([code], { type: 'image/svg+xml' }));
		link.click();
		setTimeout(() => URL.revokeObjectURL(link.href), 10000);
	}
	let { data, form }: PageProps = $props();
	let section = $state<'queue' | 'stations' | 'staff' | 'incidents'>('queue');
	const operator = $derived(data.staff.role !== 'technician');
	const admin = $derived(data.staff.role === 'admin');
	const metrics = $derived([
		{ label: 'Total complaints', value: data.metrics.all, icon: ClipboardList },
		{ label: 'Open queue', value: data.metrics.open, icon: Clock },
		{ label: 'SLA overdue', value: data.metrics.overdue, icon: CircleAlert },
		{ label: 'Resolved / closed', value: data.metrics.resolved, icon: CheckCircle2 }
	]);
	function label(status: string) {
		return statusLabels[status as TicketStatus] ?? status;
	}
	function priorityColor(priority: string) {
		return priority === 'critical'
			? 'text-red-300'
			: priority === 'high'
				? 'text-amber-300'
				: 'text-muted-foreground';
	}
</script>

<svelte:head><title>Operations — VoltTrace</title></svelte:head>
<div class="min-h-screen bg-background text-foreground">
	<header class="border-b border-border bg-card">
		<div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 p-4 sm:px-8">
			<a href={resolve('/admin')} class="flex items-center gap-2 font-semibold text-primary">
				<Zap size={21} /> VoltTrace
				<span class="ml-2 hidden text-xs font-medium text-muted-foreground sm:inline">
					Operations
				</span>
			</a>
			<div class="flex items-center gap-4">
				<div class="text-right text-sm">
					<p>{data.staff.displayName}</p>
					<p class="text-xs text-muted-foreground capitalize">{data.staff.role}</p>
				</div>
				<form method="POST" action="?/logout">
					<Button type="submit" variant="outline" size="sm">Sign out</Button>
				</form>
			</div>
		</div>
	</header>
	<main class="mx-auto max-w-7xl p-4 sm:p-8">
		<div class="mb-7">
			<p class="text-sm font-medium text-primary">Charging network · Coimbatore</p>
			<h1 class="mt-1 text-3xl font-semibold tracking-tight">Operations dashboard</h1>
		</div>
		<div class="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
			{#each metrics as metric (metric.label)}
				<div class="rounded-xl border border-border bg-card p-4">
					<div class="flex items-center justify-between gap-2 text-xs text-muted-foreground">
						<span>{metric.label}</span><metric.icon size={17} />
					</div>
					<p
						class={[
							'mt-3 text-3xl font-semibold tabular-nums',
							metric.label === 'SLA overdue' && Number(metric.value) > 0 && 'text-amber-300'
						]}
					>
						{metric.value}
					</p>
				</div>
			{/each}
		</div>
		{#if operator}
			<div class="mb-6 flex flex-wrap gap-x-8 gap-y-2 border-b border-border pb-4 text-sm">
				<span>
					<span class="text-muted-foreground">Feedback</span> · {data.metrics.feedbackCount}
				</span>
				<span>
					<span class="text-muted-foreground">Customer rating</span> · {data.metrics.average ===
					null
						? 'No ratings'
						: data.metrics.average.toFixed(1) + ' / 5'}
				</span>
				<span>
					<span class="text-muted-foreground">Open payment issues</span> · {data.metrics
						.pendingPayments}
				</span>
			</div>
		{/if}
		<nav class="mb-5 flex flex-wrap gap-2" aria-label="Operations sections">
			<Button
				variant={section === 'queue' ? 'default' : 'outline'}
				onclick={() => (section = 'queue')}
			>
				Complaint queue
			</Button>
			{#if operator}
				<Button
					variant={section === 'stations' ? 'default' : 'outline'}
					onclick={() => (section = 'stations')}
				>
					<MapPin size={16} /> Stations
				</Button>
				<Button
					variant={section === 'staff' ? 'default' : 'outline'}
					onclick={() => (section = 'staff')}
				>
					<Users size={16} /> Staff
				</Button>
				<Button
					variant={section === 'incidents' ? 'default' : 'outline'}
					onclick={() => (section = 'incidents')}
				>
					Incidents
				</Button>
			{/if}
		</nav>
		{#if form?.error}<p
				class="mb-4 border border-destructive/40 p-3 text-sm text-destructive"
				role="alert"
			>
				{form.error}
			</p>{/if}
		{#if form?.success}<p
				class="mb-4 border border-primary/30 p-3 text-sm text-primary"
				role="status"
			>
				{form.success}
			</p>{/if}
		{#if section === 'queue'}
			<div class="rounded-xl border border-border bg-card">
				<div class="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
					<div>
						<h2 class="font-semibold">Complaint queue</h2>
						<p class="text-xs text-muted-foreground">
							{data.total} results · {data.staff.role === 'technician'
								? 'Assigned to you'
								: 'All stations'}
						</p>
					</div>
					<form method="GET" class="flex items-center gap-2">
						<label for="status" class="sr-only">Filter status</label>
						<select
							id="status"
							name="status"
							class="form-control w-auto text-sm"
							value={data.filter}
						>
							<option value="">All statuses</option><option value="overdue">
								SLA overdue
							</option>{#each statuses as status (status)}<option value={status}>
									{statusLabels[status]}
								</option>{/each}
						</select>
						<Button type="submit" variant="outline" size="sm">Filter</Button>
					</form>
				</div>
				<div class="overflow-x-auto">
					<table class="w-full min-w-[760px] text-left text-sm">
						<thead class="border-b border-border text-xs text-muted-foreground">
							<tr>
								<th class="p-3 font-medium">Complaint</th><th class="p-3 font-medium">
									Station
								</th><th class="p-3 font-medium">Status</th><th class="p-3 font-medium">
									Priority
								</th><th class="p-3 font-medium">Assigned to</th><th class="p-3 font-medium">
									SLA
								</th><th class="p-3"><span class="sr-only">Open</span></th>
							</tr>
						</thead>
						<tbody>
							{#each data.complaints as complaint (complaint.id)}
								<tr class="hover:bg-muted/20 border-b border-border last:border-b-0">
									<td class="max-w-xs p-3">
										<a
											href={resolve('/admin/complaints/[id]', { id: complaint.id })}
											class="font-medium hover:text-primary"
										>
											{complaint.subject}
										</a>
										<p class="mt-1 font-mono text-[11px] text-muted-foreground">
											{complaint.reference ?? 'Training record'}
										</p>
									</td>
									<td class="p-3">{complaint.charging_stations?.name ?? '—'}</td>
									<td class="p-3">
										<span class="rounded-md border border-border px-2 py-1">
											{label(complaint.status)}
										</span>
									</td>
									<td class={'p-3 capitalize ' + priorityColor(complaint.priority)}>
										{complaint.priority}
									</td>
									<td class="p-3 text-muted-foreground">
										{complaint.staff_members?.display_name ?? 'Unassigned'}
									</td>
									<td class="p-3 text-xs">
										{#if !['resolved', 'closed'].includes(complaint.status) && Date.parse(complaint.sla_due_at) < Date.parse(data.now)}<span
												class="text-amber-300"
											>
												Overdue
											</span>{:else}<span class="text-muted-foreground">
												{new Date(complaint.sla_due_at).toLocaleDateString('en-IN', {
													timeZone: 'Asia/Kolkata'
												})}
											</span>{/if}
									</td>
									<td class="p-3">
										<a
											href={resolve('/admin/complaints/[id]', { id: complaint.id })}
											aria-label={'Open ' + complaint.subject}
											class="text-muted-foreground hover:text-primary"
										>
											<ArrowUpRight size={17} />
										</a>
									</td>
								</tr>
							{:else}<tr>
									<td colspan="7" class="p-8 text-center text-muted-foreground">
										No complaints match this filter.
									</td>
								</tr>{/each}
						</tbody>
					</table>
				</div>
			</div>
			{#if data.total > 25 || data.pageNumber > 1}
				<nav aria-label="Queue pages" class="mt-4 flex items-center justify-between gap-3 text-sm">
					<div>
						{#if data.pageNumber > 1}<Button
								variant="outline"
								href={resolve('/admin') +
									'?status=' +
									encodeURIComponent(data.filter) +
									'&page=' +
									(data.pageNumber - 1)}
							>
								Previous
							</Button>{/if}
					</div>
					<span>Page {data.pageNumber}</span>
					<div>
						{#if data.pageNumber * 25 < data.total}<Button
								variant="outline"
								href={resolve('/admin') +
									'?status=' +
									encodeURIComponent(data.filter) +
									'&page=' +
									(data.pageNumber + 1)}
							>
								Next
							</Button>{/if}
					</div>
				</nav>{/if}
		{:else if section === 'stations'}
			<div class="grid gap-3">
				{#each data.stations as station (station.id)}
					<form
						method="POST"
						action="?/station"
						class="grid items-end gap-3 border border-border bg-card p-4 sm:grid-cols-[1fr_1fr_auto_auto]"
					>
						<input type="hidden" name="id" value={station.id} />
						{#if station.is_active}<div
								class="flex items-center justify-between gap-4 sm:col-span-full"
							>
								<span class="text-xs text-muted-foreground">
									Report an issue · {station.locality}
								</span><Button
									type="button"
									variant="outline"
									size="sm"
									onclick={() => void downloadStationCode(station.id)}
								>
									Download station QR
								</Button>
							</div>{/if}
						<label class="grid gap-1 text-sm">
							Station name<input
								name="name"
								class="form-control"
								value={station.name}
								required
								disabled={!admin}
							/>
						</label>
						<label class="grid gap-1 text-sm">
							Locality<input
								name="locality"
								class="form-control"
								value={station.locality}
								required
								disabled={!admin}
							/>
						</label>
						<label class="flex items-center gap-2 py-3 text-sm">
							<input
								type="checkbox"
								name="is_active"
								checked={station.is_active}
								disabled={!admin}
							/> Active
						</label>
						{#if admin}<Button type="submit" variant="outline">Save</Button>{/if}
					</form>
				{/each}
				{#if admin}
					<form
						method="POST"
						action="?/station"
						class="grid items-end gap-3 border border-primary/30 bg-card p-4 sm:grid-cols-[1fr_1fr_auto_auto]"
					>
						<input name="id" type="hidden" value="" />
						<label class="grid gap-1 text-sm">
							New station name<input name="name" class="form-control" required />
						</label>
						<label class="grid gap-1 text-sm">
							Locality<input name="locality" class="form-control" required />
						</label>
						<label class="flex items-center gap-2 py-3 text-sm">
							<input type="checkbox" name="is_active" checked /> Active
						</label><Button type="submit">Add station</Button>
					</form>
				{/if}
			</div>
		{:else if section === 'staff'}
			<div class="rounded-xl border border-border bg-card">
				<h2 class="border-b border-border p-4 font-semibold">Staff directory</h2>
				{#each data.staffList as person (person.id)}
					<form
						method="POST"
						action="?/staff"
						class="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4 last:border-b-0"
					>
						<input type="hidden" name="id" value={person.id} />
						<div>
							<p class="font-medium">{person.display_name}</p>
							<p class="text-xs text-muted-foreground capitalize">{person.role}</p>
						</div>
						<div class="flex items-center gap-3">
							<label class="flex items-center gap-2 text-sm">
								<input
									type="checkbox"
									name="is_active"
									checked={person.is_active}
									disabled={!admin || person.id === data.staff.id}
								/> Active
							</label>{#if admin && person.id !== data.staff.id}<Button
									type="submit"
									variant="outline"
									size="sm"
								>
									Save
								</Button>{/if}
						</div>
					</form>
				{/each}
				<p class="p-4 text-xs text-muted-foreground">
					Staff identities are provisioned through Supabase Auth. Public registration is disabled.
				</p>
			</div>
		{:else}
			<form
				method="POST"
				action="?/incident"
				class="mb-4 grid items-end gap-3 border border-border bg-card p-4 sm:grid-cols-[1fr_1fr_auto]"
			>
				<label class="grid gap-1 text-sm">
					Incident title<input name="title" class="form-control" required minlength="5" />
				</label>
				<label class="grid gap-1 text-sm">
					Station<select name="stationId" class="form-control" required>
						{#each data.stations as station (station.id)}<option value={station.id}>
								{station.name}
							</option>{/each}
					</select>
				</label>
				<Button type="submit">Create incident</Button>
			</form>
			<div class="rounded-xl border border-border bg-card">
				{#each data.incidents as incident (incident.id)}<div
						class="flex items-center justify-between gap-3 border-b border-border p-4"
					>
						<div>
							<p>{incident.title}</p>
							<p class="text-xs text-muted-foreground">{incident.charging_stations?.name}</p>
						</div>
						<span class="text-xs text-primary">{incident.is_open ? 'Open' : 'Closed'}</span>
					</div>{:else}<p class="p-5 text-sm text-muted-foreground">No incidents yet.</p>{/each}
			</div>
		{/if}
	</main>
</div>
