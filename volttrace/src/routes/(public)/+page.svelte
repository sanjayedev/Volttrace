<script lang="ts">
	import { resolve } from '$app/paths';
	import {
		PlugZap,
		CreditCard,
		ListChecks,
		CircleCheck,
		ClipboardList,
		Wrench
	} from '@lucide/svelte';
	import Hero from '#lib/components/layout/Hero.svelte';
	import ServiceCard from '#lib/components/layout/ServiceCard.svelte';
</script>

<svelte:head>
	<title>VoltTrace — EV charging support</title>
	<meta
		name="description"
		content="Share feedback, report EV charging and payment issues, and track your complaint with VoltTrace."
	/>
</svelte:head>

<Hero />

<section class="border-y border-border">
	<div class="mx-auto max-w-7xl px-5 py-11 sm:px-8 sm:py-14">
		<h2 class="text-2xl font-semibold tracking-tight">How can we help?</h2>
		<div class="mt-6 grid gap-3 sm:grid-cols-3">
			<ServiceCard
				title="Charging issues"
				description="Report unavailable chargers, interrupted sessions or equipment problems."
				href={resolve('/(public)/complaints/new')}
			>
				{#snippet icon()}<PlugZap size={21} aria-hidden="true" />{/snippet}
			</ServiceCard>
			<ServiceCard
				title="Payment concerns"
				description="Get help with failed transactions, duplicate charges or incorrect bills."
				href={`${resolve('/(public)/complaints/new')}?category=payment`}
			>
				{#snippet icon()}<CreditCard size={21} aria-hidden="true" />{/snippet}
			</ServiceCard>
			<ServiceCard
				title="Track a complaint"
				description="Check progress using your ticket reference and private tracking code."
				href={resolve('/(public)/track')}
			>
				{#snippet icon()}<ListChecks size={21} aria-hidden="true" />{/snippet}
			</ServiceCard>
		</div>
	</div>
</section>

<section class="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
	<div class="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
		<div>
			<h2 class="text-2xl font-semibold tracking-tight">From report to resolution.</h2>
			<p class="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
				Know what happens after you raise a concern.
			</p>
		</div>
		<ol class="grid gap-6 sm:grid-cols-3">
			<li class="border-l border-primary/50 pl-4">
				<ClipboardList size={22} class="text-primary" aria-hidden="true" />
				<h3 class="mt-3 font-medium">Submit</h3>
				<p class="mt-1.5 text-sm text-muted-foreground">Describe what happened.</p>
			</li>
			<li class="border-l border-border pl-4">
				<Wrench size={22} class="text-primary" aria-hidden="true" />
				<h3 class="mt-3 font-medium">Review &amp; resolve</h3>
				<p class="mt-1.5 text-sm text-muted-foreground">Our support team investigates.</p>
			</li>
			<li class="border-l border-border pl-4">
				<CircleCheck size={22} class="text-primary" aria-hidden="true" />
				<h3 class="mt-3 font-medium">Confirm</h3>
				<p class="mt-1.5 text-sm text-muted-foreground">Review the resolution.</p>
			</li>
		</ol>
	</div>
</section>
