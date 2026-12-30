<script lang="ts">
	import { resolve } from '$app/paths';
	import type { PageProps } from './$types';
	import { Zap, ShieldCheck } from '@lucide/svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	let { form }: PageProps = $props();
</script>

<svelte:head><title>Staff sign-in — VoltTrace</title></svelte:head>
<main class="flex min-h-screen items-center justify-center bg-background p-6">
	<section class="w-full max-w-md rounded-2xl border border-border bg-card p-7 sm:p-10">
		<a
			href={resolve('/(public)')}
			class="mb-8 flex items-center gap-2 text-lg font-semibold text-primary"
		>
			<Zap size={21} />VoltTrace
		</a>
		<div class="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
			<ShieldCheck size={16} /> Staff access
		</div>
		<h1 class="text-2xl font-semibold">Sign in to operations</h1>
		<p class="mt-2 text-sm text-muted-foreground">Authorized VoltTrace employees only.</p>
		<form method="POST" class="mt-7 grid gap-4">
			<div class="grid gap-1.5">
				<label for="email" class="field-label">Work email</label>
				<input
					id="email"
					name="email"
					type="email"
					required
					autocomplete="username"
					class="form-control"
				/>
			</div>
			<div class="grid gap-1.5">
				<label for="password" class="field-label">Password</label>
				<input
					id="password"
					name="password"
					type="password"
					required
					autocomplete="current-password"
					class="form-control"
				/>
			</div>
			{#if form?.error}<p role="alert" class="text-sm text-destructive">{form.error}</p>{/if}
			<Button type="submit" class="mt-2 h-11">Sign in</Button>
		</form>
		<a
			href={resolve('/(public)')}
			class="mt-6 block text-sm text-muted-foreground hover:text-primary"
		>
			Return to customer support
		</a>
	</section>
</main>
