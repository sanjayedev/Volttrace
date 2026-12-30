<script lang="ts">
	import { resolve } from '$app/paths';
	import { ArrowRight, MapPin, Zap } from '@lucide/svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import RatingInput from '#lib/features/feedback/RatingInput.svelte';

	let rating = $state(0);
</script>

<section
	class="mx-auto grid max-w-7xl items-center gap-8 px-5 py-9 sm:px-8 sm:py-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20 lg:py-16"
>
	<div>
		<p class="flex items-center gap-2 font-mono text-xs tracking-widest text-primary uppercase">
			<MapPin size={16} aria-hidden="true" /> Coimbatore · EV charging support
		</p>
		<h1
			class="mt-5 max-w-2xl text-5xl leading-[1.06] font-semibold tracking-[-0.065em] sm:text-6xl lg:text-[clamp(4rem,6.5vw,5.75rem)]"
		>
			Every charge <span class="block text-primary">matters.</span>
		</h1>
		<p class="mt-6 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
			Rate your last stop, report a faulty charger or get help with a payment. No account needed.
		</p>
		<svg
			viewBox="0 0 550 130"
			class="mt-6 w-full max-w-lg text-primary"
			fill="none"
			stroke="currentColor"
			stroke-linecap="round"
			stroke-linejoin="round"
			aria-hidden="true"
		>
			<defs>
				<pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse">
					<circle cx="2" cy="2" r=".9" stroke="none" fill="#415963" />
				</pattern>
			</defs>
			<rect width="550" height="130" fill="url(#dots)" stroke="none" />
			<path d="M8 112H530M24 119H126M344 119H488" stroke="#445963" />
			<g stroke-width="2">
				<path
					d="M55 99L31 95L32 75L42 66L38 52L100 44Q167 9 245 34L303 58Q364 64 379 79L384 95L350 100Q345 50 299 76Q290 82 289 101H116Q112 64 82 70Q59 73 55 99Z"
					fill="#14282b"
				/>
				<path
					d="M106 51Q156 24 232 37L286 58Z M181 32L187 54M193 33L198 55M49 64L279 70L361 72M126 94L277 90M161 64h11M237 65h11"
					stroke="#71979b"
				/>
				{#each [85, 319] as x (x)}
					<circle cx={x} cy="90" r="22" fill="#101419" stroke="#98b7bd" /><circle
						cx={x}
						cy="90"
						r="13"
						stroke="#56767b"
					/><circle cx={x} cy="90" r="5" />
				{/each}
				<path d="M358 78l17 3M40 58h23" stroke-width="4" />
				<rect x="456" y="14" width="46" height="96" rx="7" fill="#14282b" />
				<rect x="463" y="22" width="32" height="22" rx="3" stroke="#71979b" />
				<path d="M483 54l-13 17h10l-4 13 13-18h-10Z" fill="currentColor" />
				<path d="M456 36C406 36 455 103 414 103Q390 103 394 82T381 70H354" stroke-width="3" />
			</g>
		</svg>
	</div>

	<div class="rounded-2xl border border-border bg-card p-6 shadow-xl shadow-black/10 sm:p-9">
		<div class="mb-9 flex items-center gap-3 border-b border-border pb-5">
			<div class="grid size-10 place-items-center rounded-lg bg-primary/10 text-primary">
				<Zap size={21} aria-hidden="true" />
			</div>
			<p class="font-medium">Station feedback</p>
		</div>
		<h2 class="text-2xl font-semibold tracking-tight sm:text-[1.7rem]">
			How was your last charge?
		</h2>
		<p class="mt-3 mb-6 text-sm leading-relaxed text-muted-foreground">
			Choose a rating to start. You can add details on the next screen.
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
			Track an existing complaint →
		</a>
	</div>
</section>
