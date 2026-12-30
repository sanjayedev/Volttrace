<script lang="ts">
	import { resolve } from '$app/paths';
	import { Zap } from '@lucide/svelte';
</script>

<footer class="border-t border-border">
	<div
		class="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-8"
	>
		<div class="flex items-center gap-2 text-sm font-semibold">
			<Zap size={18} class="text-primary" aria-hidden="true" /> VoltTrace
			<span class="font-normal text-muted-foreground">· Customer support</span>
		</div>
		<nav
			aria-label="Footer navigation"
			class="flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground"
		>
			<a class="hover:text-primary" href={resolve('/(public)/feedback')}>Feedback</a>
			<a class="hover:text-primary" href={resolve('/(public)/complaints/new')}>Report an issue</a>
			<a class="hover:text-primary" href={resolve('/(public)/track')}>Track complaint</a>
			<a class="hover:text-primary" href={resolve('/admin/login')}>Staff portal</a>
		</nav>
	</div>
</footer>
