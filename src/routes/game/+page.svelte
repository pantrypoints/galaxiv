<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import type { PageData } from './$types';
	import StarMap from '$lib/components/StarMap.svelte';
	import RightPane from '$lib/components/RightPane.svelte';
	import HUD from '$lib/components/HUD.svelte';
	import TechPanel from '$lib/components/TechPanel.svelte';
	import Leaderboard from '$lib/components/Leaderboard.svelte';

	let { data }: { data: PageData } = $props();

	let stars = $state<any[]>(data.stars);
	let planets = $state<any[]>(data.planets);
	let colonies = $state<any[]>(data.colonies);
	let userTech = $state<any>(data.tech);
	let users = $state<any[]>([]);
	let transfers = $state<any[]>([]);
	let allTech = $state<any[]>([]);

	let selectedStarId = $state<string | null>(null);
	let selectedPlanetId = $state<string | null>(null);
	let showTech = $state(false);
	let showLeaderboard = $state(false);
	let notification = $state<{ msg: string; type: string } | null>(null);

	const selectedStar = $derived(stars.find((s) => s.id === selectedStarId) ?? null);
	const selectedPlanet = $derived(planets.find((p) => p.id === selectedPlanetId) ?? null);

	let pollInterval: ReturnType<typeof setInterval>;

	async function fetchGameState() {
		try {
			const res = await fetch('/api/gamestate');
			if (!res.ok) return;
			const gs = await res.json();
			stars = gs.stars;
			planets = gs.planets;
			colonies = gs.colonies;
			userTech = gs.tech;
			users = gs.users;
			transfers = gs.transfers;
		} catch (e) {
			console.error('Failed to fetch game state', e);
		}
	}

	async function fetchLeaderboard() {
		try {
			const res = await fetch('/api/leaderboard');
			if (!res.ok) return;
			const lb = await res.json();
			users = lb.users;
			allTech = lb.tech;
		} catch {}
	}

	function showNotif(msg: string, type: string = 'info') {
		notification = { msg, type };
		setTimeout(() => (notification = null), 4500);
	}

	async function handleColonize(detail: any) {
		try {
			const res = await fetch('/api/colonize', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(detail)
			});
			const d = await res.json();
			if (!res.ok) {
				showNotif(d.message ?? 'Operation failed', 'error');
			} else if (detail.isStarter) {
				showNotif('🌍 First colony established! Welcome to the galaxy, Commander.', 'success');
				await fetchGameState();
			} else {
				const eta = Math.round(d.travelTimeSeconds / 60);
				const etaStr = eta < 1 ? '<1m' : `${eta}m`;
				showNotif(
					d.isInvasion
						? `⚔️ Invasion fleet launched! ETA ${etaStr}`
						: `🚀 Fleet en route! ETA ${etaStr}`,
					'success'
				);
				await fetchGameState();
			}
		} catch {
			showNotif('Network error — check your connection', 'error');
		}
	}

	async function handleAllocationChange(detail: { colonyId: string; allocation: number }) {
		try {
			await fetch(`/api/colonies/${detail.colonyId}`, {
				method: 'PATCH',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ research_allocation: detail.allocation })
			});
			colonies = colonies.map((c) =>
				c.id === detail.colonyId ? { ...c, research_allocation: detail.allocation } : c
			);
		} catch {
			showNotif('Failed to update allocation', 'error');
		}
	}

	async function handleTechUpgrade(category: string) {
		try {
			const res = await fetch('/api/tech', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ category })
			});
			const d = await res.json();
			if (!res.ok) {
				showNotif(d.message ?? 'Upgrade failed', 'error');
			} else {
				showNotif(`✨ ${category.charAt(0).toUpperCase() + category.slice(1)} upgraded to Lv${d.newLevel}!`, 'success');
				await fetchGameState();
			}
		} catch {
			showNotif('Network error', 'error');
		}
	}

	onMount(async () => {
		await fetchGameState();
		await fetchLeaderboard();
		pollInterval = setInterval(async () => {
			await fetchGameState();
		}, 10000);
	});

	onDestroy(() => clearInterval(pollInterval));
</script>

<svelte:head><title>GALAXIV – Star Command</title></svelte:head>

<div class="game-root">
	<HUD
		user={data.user}
		{userTech}
		{colonies}
		{transfers}
		onoptech={() => (showTech = true)}
		onleaderboard={async () => { await fetchLeaderboard(); showLeaderboard = true; }}
	/>

	<div class="game-main">
		<div class="map-container">
			<StarMap
				{stars} {planets} {colonies} {transfers} {users}
				user={data.user} {userTech}
				{selectedStarId} {selectedPlanetId}
				onselectstar={(id: string) => { selectedStarId = id; selectedPlanetId = null; }}
				onselectplanet={(id: string) => (selectedPlanetId = id)}
			/>
		</div>
		<div class="right-pane">
			<RightPane
				{selectedStar} {selectedPlanet} {planets} {colonies} {transfers}
				{users} user={data.user} {userTech} {stars}
				onselectplanet={(id: string) => (selectedPlanetId = id)}
				oncolonize={handleColonize}
				onallocationchange={handleAllocationChange}
			/>
		</div>
	</div>

	<!-- Tech modal -->
	{#if showTech}
		<div class="modal-bg" onclick={() => (showTech = false)} role="presentation">
			<div class="modal-box" onclick={(e) => e.stopPropagation()} role="presentation">
				<TechPanel {userTech} {colonies} onupgrade={handleTechUpgrade} onclose={() => (showTech = false)} />
			</div>
		</div>
	{/if}

	<!-- Leaderboard modal -->
	{#if showLeaderboard}
		<div class="modal-bg" onclick={() => (showLeaderboard = false)} role="presentation">
			<div class="modal-box" onclick={(e) => e.stopPropagation()} role="presentation">
				<Leaderboard {users} {colonies} tech={allTech} user={data.user} onclose={() => (showLeaderboard = false)} />
			</div>
		</div>
	{/if}

	<!-- Toast notification -->
	{#if notification}
		<div class="toast toast-{notification.type}">{notification.msg}</div>
	{/if}

	<!-- FAB buttons -->
	<div class="fab-group">
		<button class="fab-btn fab-tech" onclick={() => (showTech = !showTech)} title="Technology Tree">
			<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8">
				<path d="M10 2L2 6l8 4 8-4-8-4zM2 14l8 4 8-4M2 10l8 4 8-4"/>
			</svg>
			TECH
		</button>
		<button class="fab-btn fab-lb" onclick={async () => { await fetchLeaderboard(); showLeaderboard = true; }} title="Leaderboard">
			<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8">
				<path d="M3 17v-4M7 17V7M11 17v-7M15 17V3"/>
			</svg>
			RANKS
		</button>
	</div>
</div>

<style>
.game-root { display:flex; flex-direction:column; height:100vh; width:100vw; overflow:hidden; background:#01020a; }
.game-main { flex:1; display:flex; overflow:hidden; min-height:0; }
.map-container { flex:1; position:relative; overflow:hidden; min-width:0; }
.right-pane { width:316px; flex-shrink:0; border-left:1px solid rgba(0,212,255,0.13); overflow-y:auto; overflow-x:hidden; background:rgba(3,6,15,0.98); }

.modal-bg { position:fixed; inset:0; background:rgba(0,0,0,0.78); backdrop-filter:blur(5px); z-index:50; display:flex; align-items:center; justify-content:center; padding:1rem; }
.modal-box { max-width:660px; width:100%; max-height:88vh; overflow-y:auto; }

.toast { position:fixed; bottom:5.5rem; left:50%; transform:translateX(-50%); z-index:60; padding:0.55rem 1.5rem; font-family:'Exo 2',sans-serif; font-size:0.82rem; backdrop-filter:blur(12px); animation:toastIn 0.3s ease; white-space:nowrap; border-radius:1px; }
.toast-success { background:rgba(16,185,129,0.15); border:1px solid rgba(16,185,129,0.5); color:#10b981; }
.toast-error { background:rgba(244,63,94,0.15); border:1px solid rgba(244,63,94,0.5); color:#f43f5e; }
.toast-info { background:rgba(0,212,255,0.1); border:1px solid rgba(0,212,255,0.4); color:#00d4ff; }
@keyframes toastIn { from{transform:translateX(-50%) translateY(8px);opacity:0} to{transform:translateX(-50%) translateY(0);opacity:1} }

.fab-group { position:fixed; bottom:1.5rem; right:332px; display:flex; flex-direction:column; gap:5px; z-index:10; }
.fab-btn { background:rgba(6,14,35,0.95); border:1px solid rgba(0,212,255,0.35); color:#00d4ff; font-family:'Orbitron',sans-serif; font-size:0.58rem; letter-spacing:0.15em; padding:0.45rem 0.75rem; cursor:pointer; display:flex; align-items:center; gap:0.4rem; transition:all 0.2s; }
.fab-btn:hover { background:rgba(0,212,255,0.14); box-shadow:0 0 14px rgba(0,212,255,0.28); }
.fab-lb { border-color:rgba(251,191,36,0.35); color:#fbbf24; }
.fab-lb:hover { background:rgba(251,191,36,0.1); box-shadow:0 0 14px rgba(251,191,36,0.25); }
</style>
