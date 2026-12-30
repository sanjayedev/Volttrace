<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';
	import { ArrowLeft, Download, Zap } from '@lucide/svelte';
	import { statusLabels, type TicketStatus } from '#lib/features/support/contracts.js';
	import { Button } from '#lib/components/ui/button/index.js';
	let { data, form }: PageProps = $props();
	const technician = $derived(data.staff.role === 'technician');
	const transitions: Record<string, string[]> = {
		submitted: ['under_review'],
		under_review: ['assigned'],
		assigned: ['in_progress'],
		in_progress: ['resolved'],
		resolved: ['closed', 'under_review'],
		closed: []
	};
	const label = (value: string) => statusLabels[value as TicketStatus] ?? value;
	const formatDate = (value: string) =>
		new Date(value).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
	const allowed = $derived([
		data.complaint.status,
		...(transitions[data.complaint.status] ?? []).filter(
			(status) => !technician || ['in_progress', 'resolved'].includes(status)
		)
	]);
</script>

<svelte:head><title>Complaint details — VoltTrace</title></svelte:head>
<div class="min-h-screen bg-background">
	<header class="border-b border-border bg-card">
		<div class="mx-auto flex max-w-6xl items-center justify-between p-4 sm:px-8">
			<a href={resolve('/admin')} class="flex items-center gap-2 font-semibold text-primary">
				<Zap size={20} /> VoltTrace operations
			</a><span class="text-sm text-muted-foreground">{data.staff.displayName}</span>
		</div>
	</header>
	<main class="mx-auto max-w-6xl p-4 sm:p-8">
		<a
			href={resolve('/admin')}
			class="mb-5 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
		>
			<ArrowLeft size={16} /> Complaint queue
		</a>
		<div class="mb-6 flex flex-wrap justify-between gap-3">
			<div>
				<p class="font-mono text-xs text-primary">
					{data.complaint.reference ?? 'Legacy training complaint'}
				</p>
				<h1 class="mt-2 text-2xl font-semibold sm:text-3xl">{data.complaint.subject}</h1>
				<p class="mt-2 text-sm text-muted-foreground">
					{data.complaint.charging_stations?.name} · {data.complaint.charging_stations?.locality}
				</p>
			</div>
			<span class="self-start rounded-md border border-primary/30 px-3 py-1.5 text-sm text-primary">
				{label(data.complaint.status)}
			</span>
		</div>
		{#if form?.error}<p
				role="alert"
				class="mb-4 border border-destructive/40 p-3 text-sm text-destructive"
			>
				{form.error}
			</p>{/if}
		{#if form?.success}<p
				role="status"
				class="mb-4 border border-primary/30 p-3 text-sm text-primary"
			>
				{form.success}
			</p>{/if}
		<div class="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
			<div class="grid gap-5 self-start">
				<section class="border border-border bg-card p-5">
					<h2 class="font-semibold">Reported issue</h2>
					<p class="mt-3 text-sm whitespace-pre-wrap">{data.complaint.description}</p>
					<dl class="mt-5 grid grid-cols-2 gap-4 border-t border-border pt-4 text-sm">
						<div>
							<dt class="text-xs text-muted-foreground">Category</dt>
							<dd>{data.complaint.complaint_categories?.name ?? 'Unclassified'}</dd>
						</div>
						<div>
							<dt class="text-xs text-muted-foreground">Received</dt>
							<dd>{formatDate(data.complaint.created_at)}</dd>
						</div>
						<div>
							<dt class="text-xs text-muted-foreground">SLA due</dt>
							<dd>{formatDate(data.complaint.sla_due_at)}</dd>
						</div>
						{#if !technician}<div>
								<dt class="text-xs text-muted-foreground">Contact email</dt>
								<dd class="break-all">{data.complaint.contact_email ?? 'Not provided'}</dd>
							</div>{/if}
					</dl>
					{#if data.evidence.length}
						<h3 class="mt-6 text-sm font-semibold">Evidence</h3>
						{#each data.evidence as item, index (item.id)}<a
								class="mt-2 flex items-center gap-2 border border-border p-3 text-sm hover:text-primary"
								href={resolve('/admin/evidence/[id]', { id: item.id })}
							>
								<Download size={16} /> Evidence {index + 1} · {(item.byte_size / 1024).toFixed(0)} KB
							</a>{/each}
					{/if}
				</section>
				{#if data.payment}
					<section class="border border-border bg-card p-5">
						<h2 class="font-semibold">Payment grievance</h2>
						<p class="mt-2 text-sm text-muted-foreground capitalize">
							{data.payment.reason.replaceAll('_', ' ')} · {data.payment.status.replaceAll(
								'_',
								' '
							)}
						</p>
						{#if data.payment.transaction_reference}<p class="mt-2 text-sm break-all">
								Reference: {data.payment.transaction_reference}
							</p>{/if}
						<p class="mt-3 text-xs text-muted-foreground">
							Demonstration only. Refund actions do not transfer money.
						</p>
						{#if data.payment.status === 'pending'}<form
								method="POST"
								action="?/payment"
								class="mt-4"
							>
								<input type="hidden" name="paymentStatus" value="under_review" /><Button
									type="submit"
									variant="outline"
								>
									Review payment
								</Button>
							</form>
						{:else if data.payment.status === 'under_review'}<form
								method="POST"
								action="?/payment"
								class="mt-4 flex flex-wrap gap-2"
							>
								<Button type="submit" name="paymentStatus" value="refund_simulated">
									Simulate refund
								</Button><Button
									type="submit"
									name="paymentStatus"
									value="rejected"
									variant="outline"
								>
									Reject refund
								</Button>
							</form>{/if}
					</section>
				{/if}
				<section class="border border-border bg-card p-5">
					<h2 class="font-semibold">Audit history</h2>
					{#each data.audit as entry (entry.id)}<div
							class="mt-3 border-b border-border pb-3 text-sm"
						>
							<p class="capitalize">
								{entry.event_type.replaceAll('_', ' ')} · {entry.staff_members?.display_name ??
									'Customer'}
							</p>
							<p class="text-xs text-muted-foreground">{formatDate(entry.created_at)}</p>
						</div>{:else}<p class="mt-3 text-sm text-muted-foreground">
							No audited changes yet.
						</p>{/each}
				</section>
			</div>
			<div class="grid gap-5 self-start">
				<section class="border border-border bg-card p-5">
					<h2 class="font-semibold">Update complaint</h2>
					{#if data.complaint.status === 'closed'}<p class="mt-3 text-sm text-muted-foreground">
							This complaint is closed.
						</p>{:else}
						<form method="POST" action="?/update" class="mt-4 grid gap-3">
							<input type="hidden" name="expected" value={data.complaint.updated_at} />
							<label class="grid gap-1 text-sm">
								Status<select name="status" class="form-control" value={data.complaint.status}>
									{#each allowed as status (status)}<option value={status}>
											{label(status)}
										</option>{/each}
								</select>
							</label>
							{#if technician}
								<input type="hidden" name="priority" value={data.complaint.priority} />
								<input type="hidden" name="assignedTo" value={data.complaint.assigned_to ?? ''} />
								<input type="hidden" name="incidentId" value={data.complaint.incident_id ?? ''} />
								<p class="text-sm text-muted-foreground">
									Priority: <span class="capitalize">{data.complaint.priority}</span>
								</p>
							{:else}
								<label class="grid gap-1 text-sm">
									Priority<select
										name="priority"
										class="form-control"
										value={data.complaint.priority}
									>
										{#each ['low', 'medium', 'high', 'critical'] as priority (priority)}<option
												value={priority}
											>
												{priority}
											</option>{/each}
									</select>
								</label>
								<label class="grid gap-1 text-sm">
									Technician<select
										name="assignedTo"
										class="form-control"
										value={data.complaint.assigned_to ?? ''}
									>
										<option value="">
											Unassigned
										</option>{#each data.technicians as person (person.id)}<option
												value={person.id}
											>
												{person.display_name}
											</option>{/each}
									</select>
								</label>
								<label class="grid gap-1 text-sm">
									Incident<select
										name="incidentId"
										class="form-control"
										value={data.complaint.incident_id ?? ''}
									>
										<option value="">
											No incident
										</option>{#each data.incidents as incident (incident.id)}<option
												value={incident.id}
												disabled={!incident.is_open && incident.id !== data.complaint.incident_id}
											>
												{incident.title}
											</option>{/each}
									</select>
								</label>
							{/if}
							<label class="grid gap-1 text-sm">
								Customer-visible progress update<textarea
									name="message"
									class="form-control"
									required
									maxlength="1000"
									rows="4"
									placeholder="Explain what has changed. Do not include internal or sensitive details."
								></textarea>
							</label>
							<Button type="submit">Publish update</Button>
						</form>
					{/if}
				</section>
				<section class="border border-border bg-card p-5">
					<h2 class="font-semibold">Customer timeline</h2>
					{#each data.timeline as item (item.id)}<div class="mt-4 border-l border-primary/50 pl-3">
							<p class="text-sm font-medium">{label(item.status)}</p>
							<p class="mt-1 text-sm whitespace-pre-wrap text-muted-foreground">{item.message}</p>
							<p class="mt-2 text-xs text-muted-foreground">{formatDate(item.created_at)}</p>
						</div>{:else}<p class="mt-3 text-sm text-muted-foreground">
							No updates published yet.
						</p>{/each}
				</section>
			</div>
		</div>
	</main>
</div>
