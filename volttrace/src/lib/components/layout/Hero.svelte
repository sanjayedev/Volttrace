<script lang="ts">
	import { resolve } from '$app/paths';
	import { ArrowRight, ArrowUpRight, MapPin, MessageSquare } from '@lucide/svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import RatingInput from '#lib/features/feedback/RatingInput.svelte';

	let rating = $state(0);
</script>

<section
	class="mx-auto grid max-w-7xl items-center gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.2fr_0.8fr] lg:gap-20 lg:py-24"
>
	<div>
		<p class="flex items-center gap-2 text-sm font-medium text-primary">
			<MapPin size={16} aria-hidden="true" /> Coimbatore · EV charging support
		</p>
		<h1
			class="mt-5 max-w-2xl text-5xl leading-[1.06] font-semibold tracking-[-0.065em] sm:text-6xl lg:text-7xl"
		>
			Every charge <span class="block text-primary">matters.</span>
		</h1>
		<p class="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
			Tell us how your charging session went. We're here to help with station issues, payment
			concerns and the road to resolution.
		</p>
		<div class="mt-8 flex flex-wrap gap-3">
			<Button href={resolve('/(public)/feedback')} size="lg" class="h-12 px-5">
				Give feedback <ArrowUpRight data-icon="inline-end" />
			</Button>
			<Button
				href={resolve('/(public)/complaints/new')}
				variant="outline"
				size="lg"
				class="h-12 px-5"
			>
				Report an issue
			</Button>
		</div>
		<p class="mt-5 text-sm text-muted-foreground">No account needed.</p>
	</div>

	<div class="rounded-2xl border border-border bg-card p-6 shadow-xl shadow-black/10 sm:p-9">
		<div class="mb-9 flex items-center gap-3 border-b border-border pb-5">
			<div class="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
				<MessageSquare size={21} aria-hidden="true" />
			</div>
			<p class="font-medium">Your charging experience</p>
		</div>
		<h2 class="text-2xl font-semibold tracking-tight sm:text-[1.7rem]">
			How was your last charge?
		</h2>
		<p class="mt-3 mb-6 text-sm leading-relaxed text-muted-foreground">
			A quick rating helps us improve your experience at our charging stations.
		</p>
		<RatingInput bind:value={rating} name="hero-rating" />
		<Button
			href={rating
				? `${resolve('/(public)/feedback')}?rating=${rating}`
				: resolve('/(public)/feedback')}
			size="lg"
			class="mt-7 h-12 w-full justify-between px-4"
		>
			Continue to feedback <ArrowRight data-icon="inline-end" />
		</Button>
		<a
			href={resolve('/(public)/track')}
			class="mt-4 flex justify-center text-sm text-muted-foreground hover:text-primary"
		>
			Already reported an issue? Track it here
		</a>
	</div>
</section>
