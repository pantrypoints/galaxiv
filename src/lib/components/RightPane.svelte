<script lang="ts">
	import { getSpectralColor, getSpectralClass, getNearestStars } from '$lib/game/stars';
	import { transferCost, maxPopulation } from '$lib/game/mechanics';

	let {selectedStar, selectedPlanet, planets = [], colonies = [], transfers = [],
		users = [], user, userTech, stars = [], onselectplanet, oncolonize, onallocationchange
	} = $props<any>();

	let sendPop = $state(1000);
	let selectedColonyId = $state<string | null>(null);
	let starterLoading = $state(false);

	const starPlanets = $derived(selectedStar ? planets.filter((p: any) => p.star_id === selectedStar.id) : []);
	const selectedColony = $derived(selectedPlanet ? colonies.find((c: any) => c.planet_id === selectedPlanet.id) : null);
	const myColonies = $derived(colonies.filter((c: any) => c.user_id === user?.id));
	const hasNoColonies = $derived(myColonies.length === 0);
	const planetOwner = $derived(selectedColony ? users.find((u: any) => u.id === selectedColony.user_id) : null);
	const isMyColony = $derived(selectedColony?.user_id === user?.id);

	const homeStar = $derived(() => {
		if (user?.home_star_id) return user.home_star_id;
		if (myColonies.length === 0) return null;
		const firstPlanet = planets.find((p: any) => p.id === myColonies[0].planet_id);
		return firstPlanet?.star_id ?? null;
	});
	const isHomeStar = $derived(selectedStar && homeStar() === selectedStar.id);

	const nearestStarIds = $derived(selectedStar ? getNearestStars(selectedStar.id, stars) : []);
	const nearestStarNames = $derived(nearestStarIds.map((id: string) => stars.find((s: any) => s.id === id)?.name ?? id));

	const sourceColony = $derived(selectedColonyId ? colonies.find((c: any) => c.id === selectedColonyId) : myColonies[0] ?? null);
	const sourcePlanet = $derived(sourceColony ? planets.find((p: any) => p.id === sourceColony.planet_id) : null);
	const sourceStar = $derived(sourcePlanet ? stars.find((s: any) => s.id === sourcePlanet.star_id) : null);

	const isNeighborStar = $derived(() => {
		if (!selectedStar || !sourceStar) return true;
		if (sourceStar.id === selectedStar.id) return true;
		const nearest = getNearestStars(sourceStar.id, stars);
		return nearest.includes(selectedStar.id);
	});

	const costInfo = $derived(() => {
		if (!selectedStar || !sourceStar || !selectedPlanet) return null;
		return transferCost(sourceStar, selectedStar, sendPop, userTech?.propulsion_level ?? 1);
	});

	const currentPop = $derived(selectedColony?.population ?? 0);
	const popMax = $derived(selectedPlanet ? maxPopulation(selectedPlanet, userTech?.ecology_level ?? 1) : 1);
	const currentResources = $derived(selectedColony?.resources ?? 0);
	const resourcePct = $derived(selectedPlanet && selectedColony
		? Math.min(100, (selectedColony.resources / selectedPlanet.base_resources) * 100) : 0);
	const popPct = $derived(popMax > 0 ? Math.min(100, (currentPop / popMax) * 100) : 0);

	const planetTransfers = $derived(selectedPlanet
		? transfers.filter((t: any) => t.to_planet_id === selectedPlanet.id || t.from_planet_id === selectedPlanet.id)
		: []);

	function fmt(n: number): string {
		if (!n || isNaN(n)) return '0';
		if (n >= 1e9) return (n / 1e9).toFixed(1) + 'B';
		if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
		if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
		return Math.round(n).toString();
	}

	function fmtTime(secs: number): string {
		if (secs < 60) return `${secs}s`;
		if (secs < 3600) return `${Math.floor(secs / 60)}m ${secs % 60}s`;
		return `${Math.floor(secs / 3600)}h ${Math.floor((secs % 3600) / 60)}m`;
	}

	function fmtETA(t: number): string {
		const r = t - Math.floor(Date.now() / 1000);
		return r <= 0 ? 'Arriving…' : fmtTime(r);
	}

	const PT_COLORS: Record<string, string> = {
		rocky: '#a8956a', desert: '#d4a847', oceanic: '#4488cc',
		volcanic: '#cc4422', ice: '#aaccee', gas: '#8866aa', barren: '#667788'
	};
	const SZ: Record<string, string> = {
		tiny: 'Tiny', small: 'Small', medium: 'Medium', large: 'Large', giant: 'Giant'
	};

	async function handleStarterColony(planetId: string) {
		starterLoading = true;
		await oncolonize({ toPlanetId: planetId, isStarter: true });
		starterLoading = false;
	}

	function handleColonize() {
		if (!sourceColony || !selectedPlanet) return;
		oncolonize({ fromColonyId: sourceColony.id, toPlanetId: selectedPlanet.id, population: sendPop });
	}

	function handleAllocChange(e: Event) {
		if (!selectedColony || !isMyColony) return;
		const val = parseFloat((e.target as HTMLInputElement).value);
		onallocationchange({ colonyId: selectedColony.id, allocation: val });
	}

	function colonyStarName(c: any): string {
		const p = planets.find((pl: any) => pl.id === c.planet_id);
		const s = p ? stars.find((st: any) => st.id === p.star_id) : null;
		return s?.name ?? '?';
	}
</script>

<div class="rp">
	{#if !selectedStar}
		<div class="empty-state">
			<div class="es-orb">
				<svg viewBox="0 0 80 80" width="70" height="70">
					<circle cx="40" cy="40" r="34" fill="none" stroke="rgba(0,212,255,0.12)" stroke-width="1.5"/>
					<circle cx="40" cy="40" r="22" fill="none" stroke="rgba(0,212,255,0.2)" stroke-width="1" stroke-dasharray="4 3"/>
					<circle cx="40" cy="40" r="6" fill="rgba(0,212,255,0.35)"/>
					<circle cx="60" cy="40" r="4" fill="rgba(255,200,80,0.6)"/>
					<circle cx="22" cy="40" r="2.5" fill="rgba(100,160,255,0.5)"/>
					<circle cx="48" cy="20" r="3" fill="rgba(255,90,80,0.4)"/>
				</svg>
			</div>
			<p class="es-title">SELECT A STAR</p>
			<p class="es-sub">Click any star on the map to view its system and manage colonies.</p>
			<div class="es-hints">
				<div class="hint">🌟 Colored dots = faction colonies</div>
				<div class="hint">🚀 Dashed line = fleet in transit</div>
				<div class="hint">⚔️ Red dashed = invasion fleet</div>
				<div class="hint">🔵 Ring = your propulsion range</div>
			</div>
			{#if hasNoColonies}
				<div class="starter-banner">
					<div class="sb-title">🚀 GETTING STARTED</div>
					<p>Click any unclaimed star, then choose a planet to settle your free starting colony. You will own that star system as your home.</p>
				</div>
			{/if}
		</div>
	{:else}
		<div class="star-hdr">
			<div class="sh-dot" style="background:{getSpectralColor(selectedStar.spectral_type)};box-shadow:0 0 14px {getSpectralColor(selectedStar.spectral_type)}88"></div>
			<div class="sh-info">
				<h2 class="sh-name">{selectedStar.name}</h2>
				<div class="sh-type">{getSpectralClass(selectedStar.spectral_type)} · {selectedStar.spectral_type}</div>
				{#if nearestStarNames.length > 0}
					<div class="sh-nearest">
						<span class="sn-label">NEAREST:</span>
						{#each nearestStarNames as name, i}
							<span class="sn-name">{name}{i < nearestStarNames.length - 1 ? ' ·' : ''}</span>
						{/each}
					</div>
				{/if}
			</div>
			{#if isHomeStar}
				<span class="home-badge">HOME</span>
			{/if}
		</div>

		<div class="star-stats">
			<div class="ss-item"><span class="ssi-l">DISTANCE FROM SUN</span><span class="ssi-v">{selectedStar.distance === 0 ? '0 ly (Sol)' : selectedStar.distance.toFixed(2) + ' ly'}</span></div>
			<div class="ss-item"><span class="ssi-l">TEMPERATURE</span><span class="ssi-v">{selectedStar.temperature.toLocaleString()} K</span></div>
			<div class="ss-item"><span class="ssi-l">MASS</span><span class="ssi-v">{selectedStar.mass.toFixed(3)} M☉</span></div>
			<div class="ss-item"><span class="ssi-l">LUMINOSITY</span><span class="ssi-v">{selectedStar.luminosity >= 1 ? selectedStar.luminosity.toFixed(1) : selectedStar.luminosity.toFixed(4)} L☉</span></div>
			<div class="ss-item"><span class="ssi-l">RADIUS</span><span class="ssi-v">{selectedStar.radius.toFixed(3)} R☉</span></div>
			{#if selectedStar.constellation}<div class="ss-item"><span class="ssi-l">CONSTELLATION</span><span class="ssi-v">{selectedStar.constellation}</span></div>{/if}
		</div>

		<!-- Educational fact commented out per spec -->

		<div class="section-hdr">PLANETS ({starPlanets.length})</div>
		<div class="planets-list">
			{#each starPlanets as planet}
				{@const pc = colonies.find((c: any) => c.planet_id === planet.id)}
				{@const po = pc ? users.find((u: any) => u.id === pc.user_id) : null}
				{@const isSel = planet.id === selectedPlanet?.id}
				<button class="pl-row {isSel ? 'sel' : ''}" onclick={() => onselectplanet(planet.id)}>
					<div class="pl-left">
						<div class="pl-dot" style="background:{PT_COLORS[planet.planet_type] ?? '#888'}"></div>
						<div>
							<div class="pl-name">{planet.name}</div>
							<div class="pl-sub">{planet.planet_type} · {SZ[planet.size] ?? planet.size} · {planet.distance_from_star} AU</div>
						</div>
					</div>
					<div class="pl-right">
						{#if planet.in_habitable_zone}<span class="hz-tag">🌍</span>{/if}
						{#if pc}
							<div class="owner-tag" style="border-color:{po?.color ?? '#888'}55;background:{po?.color ?? '#888'}15">
								<span class="ot-dot" style="background:{po?.color ?? '#888'}"></span>
								<span class="ot-name">{po?.username ?? '?'}</span>
							</div>
						{:else}
							<span class="empty-tag">EMPTY</span>
						{/if}
					</div>
				</button>
			{/each}
		</div>

		{#if selectedPlanet}
			<div class="section-hdr">PLANET DETAILS</div>
			<div class="planet-detail">
				<div class="pd-hdr">
					<div class="pd-dot" style="background:{PT_COLORS[selectedPlanet.planet_type] ?? '#888'}"></div>
					<div>
						<h3 class="pd-name">{selectedPlanet.name}</h3>
						<div class="pd-meta">{selectedPlanet.planet_type} · {SZ[selectedPlanet.size]} · {selectedPlanet.atmosphere ?? 'No atmosphere'}</div>
					</div>
					{#if selectedPlanet.in_habitable_zone}
						<span class="hz-full">🌍 HABITABLE</span>
					{/if}
				</div>

				<p class="pd-desc">{selectedPlanet.description}</p>

				<div class="pd-stats">
					<div class="pd-s">
						<span class="pds-l">CURRENT POP</span>
						<span class="pds-v {selectedColony ? 'cyan' : ''}">{selectedColony ? fmt(currentPop) : '—'}</span>
					</div>
					<div class="pd-s">
						<span class="pds-l">MAX POP</span>
						<span class="pds-v">{fmt(popMax)}</span>
					</div>
					<div class="pd-s">
						<span class="pds-l">CURRENT RESOURCES</span>
						<span class="pds-v {selectedColony ? (resourcePct < 25 ? 'red' : resourcePct < 60 ? 'amber' : 'green') : ''}">{selectedColony ? fmt(currentResources) : '—'}</span>
					</div>
					<div class="pd-s">
						<span class="pds-l">RESOURCE REPLENISH RATE</span>
						<span class="pds-v">{fmt(selectedPlanet.resource_replenishment_rate)}</span>
					</div>
					<div class="pd-s">
						<span class="pds-l">POP GROWTH RATE</span>
						<span class="pds-v">{(selectedPlanet.population_growth_rate * 100).toFixed(2)}%</span>
					</div>
					<div class="pd-s">
						<span class="pds-l">LIVABLE SPACE</span>
						<span class="pds-v">{fmt(selectedPlanet.livable_space)}</span>
					</div>
				</div>

				{#if selectedColony}
					<div class="colony-box">
						<div class="cb-hdr">
							<div class="cb-dot" style="background:{planetOwner?.color ?? '#888'}"></div>
							<span class="cb-owner">{planetOwner?.username ?? 'Unknown'}</span>
							{#if isMyColony}
								<span class="mine-tag">YOUR COLONY</span>
							{:else}
								<span class="enemy-tag">ENEMY</span>
							{/if}
						</div>

						<div class="bar-wrap">
							<div class="bar-hdr"><span class="bar-l">RESOURCES</span><span class="bar-v">{fmt(currentResources)} / {fmt(selectedPlanet.base_resources)}</span></div>
							<div class="bar-track"><div class="bar-fill" style="width:{resourcePct}%;background:{resourcePct < 25 ? '#f43f5e' : resourcePct < 60 ? '#f59e0b' : '#10b981'}"></div></div>
						</div>

						<div class="bar-wrap">
							<div class="bar-hdr"><span class="bar-l">POPULATION</span><span class="bar-v">{fmt(currentPop)} / {fmt(popMax)}</span></div>
							<div class="bar-track"><div class="bar-fill" style="width:{popPct}%;background:#00d4ff"></div></div>
						</div>

						<div class="pd-stats" style="margin-top:0.5rem">
							<div class="pd-s"><span class="pds-l">RESEARCH/H</span><span class="pds-v cyan">{fmt(selectedColony.population * selectedColony.research_allocation)}</span></div>
							<div class="pd-s"><span class="pds-l">INDUSTRY/H</span><span class="pds-v amber">{fmt(selectedColony.population * (1 - selectedColony.research_allocation))}</span></div>
							<div class="pd-s"><span class="pds-l">TOTAL RP</span><span class="pds-v">{fmt(selectedColony.accumulated_research)}</span></div>
							<div class="pd-s"><span class="pds-l">TOTAL IP</span><span class="pds-v">{fmt(selectedColony.accumulated_industry)}</span></div>
						</div>

						{#if isMyColony}
							<div class="alloc-wrap">
								<div class="alloc-hdr">
									<span class="alloc-l">📡 RESEARCH ←→ INDUSTRY ⚙️</span>
									<span class="alloc-pct">{Math.round(selectedColony.research_allocation * 100)}% / {Math.round((1 - selectedColony.research_allocation) * 100)}%</span>
								</div>
								<input type="range" min="0" max="1" step="0.05"
									value={selectedColony.research_allocation}
									class="alloc-slider" onchange={handleAllocChange}
								/>
							</div>
						{/if}
					</div>
				{:else if hasNoColonies}
					<div class="starter-wrap">
						<div class="starter-hdr">🌍 ESTABLISH HOME COLONY</div>
						<p class="starter-desc">Settle this world as your free starting colony. You will become Commander of the <strong>{selectedStar.name}</strong> system.</p>
						<button class="colonize-btn" disabled={starterLoading} onclick={() => handleStarterColony(selectedPlanet.id)}>
							{starterLoading ? '⏳ DEPLOYING…' : '🚀 SETTLE — FREE START'}
						</button>
					</div>
				{/if}

				{#if planetTransfers.length > 0}
					<div class="section-hdr" style="margin-top:0.5rem">IN TRANSIT ({planetTransfers.length})</div>
					<div class="transit-list">
						{#each planetTransfers as t}
							{@const tu = users.find((u:any) => u.id === t.user_id)}
							<div class="transit-row {t.is_invasion ? 'inv' : ''}">
								<div class="tr-l">
									<span>{t.is_invasion ? '⚔️' : '🚀'}</span>
									<span class="tr-who">{tu?.username ?? '?'}</span>
								</div>
								<div class="tr-r">
									<span class="tr-pop">{fmt(t.population)} pop</span>
									<span class="tr-eta">{fmtETA(t.arrival_time)}</span>
								</div>
							</div>
						{/each}
					</div>
				{/if}

				{#if myColonies.length > 0}
					<div class="section-hdr" style="margin-top:0.5rem">
						{#if selectedColony && !isMyColony}⚔️ INVADE{:else if selectedColony && isMyColony}🚀 REINFORCE{:else}🌍 COLONIZE{/if}
					</div>
					<div class="fleet-panel">
						{#if !isNeighborStar()}
							<div class="range-warn">
								⚠ NOT A NEIGHBORING SYSTEM<br/>
								<small>You can only send fleets to the 2 nearest stars from your source colony.</small><br/>
								<small>Nearest to your colony: {sourceStar ? getNearestStars(sourceStar.id, stars).map((id: string) => stars.find((s:any) => s.id === id)?.name).join(' · ') : '—'}</small>
							</div>
						{:else}
							<div class="fp-field">
								<label class="fp-l" for="src-col">SOURCE COLONY</label>
								<select id="src-col" class="fp-select" bind:value={selectedColonyId}>
									{#each myColonies as c}
										{@const cp = planets.find((p:any) => p.id === c.planet_id)}
										<option value={c.id}>{colonyStarName(c)} – {cp?.name ?? '?'} ({fmt(c.population)} pop)</option>
									{/each}
								</select>
							</div>

							<div class="fp-field">
								<label class="fp-l" for="send-pop">SEND POPULATION <span class="fp-hint">(min 1,000)</span></label>
								<div class="fp-row">
									<input id="send-pop" type="number" min="1000" step="1000"
										max={sourceColony ? Math.max(1000, Math.floor(sourceColony.population - 1000)) : 1000}
										bind:value={sendPop} class="fp-input"
									/>
									<button class="fp-btn" onclick={() => sendPop = Math.max(1000, Math.floor((sourceColony?.population ?? 2000) / 2))}>½</button>
									<button class="fp-btn" onclick={() => sendPop = Math.max(1000, Math.floor((sourceColony?.population ?? 2000) - 1000))}>MAX</button>
								</div>
							</div>

							{#if costInfo()}
								{@const cost = costInfo()!}
								{@const hasIP = (sourceColony?.accumulated_industry ?? 0) >= cost.industryCost}
								<div class="cost-box">
									<div class="cost-row"><span class="cr-l">Industry Cost</span><span class="cr-v {hasIP ? 'ok' : 'bad'}">{fmt(cost.industryCost)} IP</span></div>
									<div class="cost-row"><span class="cr-l">Travel Time</span><span class="cr-v">{fmtTime(cost.travelTimeSeconds)}</span></div>
									<div class="cost-row"><span class="cr-l">Available IP</span><span class="cr-v">{fmt(sourceColony?.accumulated_industry ?? 0)}</span></div>
									{#if selectedColony && !isMyColony}
										<div class="combat-preview">
											<span class="cp-label">COMBAT PREVIEW</span>
											<span class="cp-atk">Your fleet: {fmt(sendPop)}</span>
											<span class="cp-def">Defender: {fmt(selectedColony.population)}</span>
											{#if sendPop > selectedColony.population}
												<span class="cp-result win">⚔️ WIN — {fmt(sendPop - selectedColony.population)} remain</span>
											{:else if sendPop === selectedColony.population}
												<span class="cp-result tie">⚔️ TIE — defender holds at 1,000</span>
											{:else}
												<span class="cp-result lose">⚔️ LOSE — defender keeps {fmt(selectedColony.population - sendPop)}</span>
											{/if}
										</div>
									{/if}
								</div>

								<button
									class="send-btn {selectedColony && !isMyColony ? 'danger' : ''}"
									disabled={!sourceColony || sendPop < 1000 || !costInfo() || (sourceColony?.accumulated_industry ?? 0) < costInfo()!.industryCost}
									onclick={handleColonize}
								>
									{#if selectedColony && !isMyColony}⚔️ LAUNCH INVASION
									{:else if selectedColony && isMyColony}🚀 SEND REINFORCEMENTS
									{:else}🌍 COLONIZE PLANET{/if}
								</button>
							{/if}
						{/if}
					</div>
				{:else if !selectedColony}
					<div class="no-col-hint">Select a planet in any star system to establish your free home colony first.</div>
				{/if}
			</div>
		{/if}
	{/if}
</div>

<style>
.rp{height:100%;display:flex;flex-direction:column;overflow-y:auto;font-family:'Exo 2',sans-serif;}
.empty-state{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem 1.5rem;text-align:center;gap:0.65rem;}
.es-orb{opacity:0.6;}
.es-title{font-family:'Orbitron',sans-serif;font-size:0.75rem;color:rgba(0,212,255,0.5);letter-spacing:0.2em;margin:0;}
.es-sub{font-size:0.73rem;color:rgba(255,255,255,0.3);line-height:1.5;margin:0;max-width:240px;}
.es-hints{display:flex;flex-direction:column;gap:3px;margin-top:0.25rem;align-self:stretch;}
.hint{font-family:'JetBrains Mono',monospace;font-size:0.6rem;color:rgba(255,255,255,0.2);text-align:left;padding:2px 0;}
.starter-banner{background:rgba(0,212,255,0.05);border:1px solid rgba(0,212,255,0.2);padding:0.75rem 1rem;margin-top:0.5rem;text-align:left;}
.sb-title{font-family:'Orbitron',sans-serif;font-size:0.62rem;color:#00d4ff;letter-spacing:0.15em;margin-bottom:0.4rem;}
.starter-banner p{font-size:0.71rem;color:rgba(255,255,255,0.4);line-height:1.5;margin:0;}
.star-hdr{display:flex;align-items:flex-start;gap:0.7rem;padding:0.85rem 1rem 0.7rem;border-bottom:1px solid rgba(0,212,255,0.1);flex-wrap:wrap;}
.sh-dot{width:18px;height:18px;border-radius:50%;flex-shrink:0;margin-top:2px;}
.sh-info{flex:1;min-width:0;}
.sh-name{font-family:'Orbitron',sans-serif;font-size:0.92rem;color:#e2e8f0;margin:0;letter-spacing:0.05em;}
.sh-type{font-family:'JetBrains Mono',monospace;font-size:0.6rem;color:rgba(255,255,255,0.38);margin-top:2px;}
.sh-nearest{display:flex;align-items:center;gap:0.3rem;flex-wrap:wrap;margin-top:4px;}
.sn-label{font-family:'JetBrains Mono',monospace;font-size:0.52rem;color:rgba(0,212,255,0.38);letter-spacing:0.06em;}
.sn-name{font-family:'JetBrains Mono',monospace;font-size:0.58rem;color:rgba(0,212,255,0.65);}
.home-badge{font-family:'Orbitron',sans-serif;font-size:0.5rem;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.4);color:#10b981;padding:2px 7px;letter-spacing:0.1em;flex-shrink:0;margin-top:2px;}
.star-stats{padding:0.5rem 1rem;display:grid;grid-template-columns:1fr 1fr;gap:2px;}
.ss-item{display:flex;flex-direction:column;padding:3px 0;}
.ssi-l{font-family:'JetBrains Mono',monospace;font-size:0.8rem;color:rgba(0,212,255,0.8);letter-spacing:0.05em;}
.ssi-v{font-family:'JetBrains Mono',monospace;font-size:0.7rem;color:#e2e8f0;}
.star-fact{margin:0.4rem 1rem;background:rgba(0,212,255,0.04);border-left:2px solid rgba(0,212,255,0.25);padding:0.55rem 0.7rem;display:flex;gap:0.5rem;align-items:flex-start;}
.fact-ico{font-size:0.85rem;flex-shrink:0;margin-top:1px;}
.fact-txt{font-size:0.68rem;color:rgba(255,255,255,0.45);line-height:1.55;margin:0;}
.section-hdr{font-family:'Orbitron',sans-serif;font-size:0.9rem;color:rgba(0,212,255,0.8);letter-spacing:0.18em;padding:0.45rem 1rem 0.2rem;border-top:1px solid rgba(0,212,255,0.07);}
.planets-list{padding:0 0.5rem 0.35rem;}
.pl-row{width:100%;display:flex;align-items:center;justify-content:space-between;background:transparent;border:1px solid transparent;padding:0.35rem 0.55rem;cursor:pointer;transition:all 0.15s;text-align:left;color:inherit;gap:0.5rem;}
.pl-row:hover{background:rgba(0,212,255,0.05);border-color:rgba(0,212,255,0.15);}
.pl-row.sel{background:rgba(0,212,255,0.08);border-color:rgba(0,212,255,0.3);}
.pl-left{display:flex;align-items:center;gap:0.45rem;min-width:0;}
.pl-dot{width:7px;height:7px;border-radius:50%;flex-shrink:0;}
.pl-name{font-size:0.76rem;color:#e2e8f0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.pl-sub{font-family:'JetBrains Mono',monospace;font-size:0.54rem;color:rgba(255,255,255,0.3);}
.pl-right{display:flex;align-items:center;gap:0.35rem;flex-shrink:0;}
.hz-tag{font-size:0.75rem;}
.owner-tag{display:flex;align-items:center;gap:3px;padding:1px 5px;border:1px solid;}
.ot-dot{width:5px;height:5px;border-radius:50%;}
.ot-name{font-family:'JetBrains Mono',monospace;font-size:0.52rem;color:rgba(255,255,255,0.6);}
.empty-tag{font-family:'JetBrains Mono',monospace;font-size:0.52rem;color:rgba(255,255,255,0.18);border:1px solid rgba(255,255,255,0.08);padding:1px 5px;}
.planet-detail{padding:0.7rem 1rem;border-top:1px solid rgba(0,212,255,0.1);background:rgba(0,0,0,0.18);}
.pd-hdr{display:flex;align-items:center;gap:0.5rem;margin-bottom:0.45rem;flex-wrap:wrap;}
.pd-dot{width:11px;height:11px;border-radius:50%;flex-shrink:0;}
.pd-name{font-family:'Orbitron',sans-serif;font-size:0.82rem;color:#e2e8f0;margin:0;}
.pd-meta{font-family:'JetBrains Mono',monospace;font-size:0.57rem;color:rgba(255,255,255,0.35);margin-top:2px;}
.hz-full{font-size:0.58rem;background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.3);color:#10b981;padding:2px 6px;margin-left:auto;}
.pd-desc{font-size:0.69rem;color:rgba(255,255,255,0.4);line-height:1.5;margin:0 0 0.65rem;font-style:italic;}
.pd-stats{display:grid;grid-template-columns:1fr 1fr;gap:3px;margin-bottom:0.5rem;}
.pd-s{background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.05);padding:0.3rem 0.45rem;}
.pds-l{display:block;font-family:'JetBrains Mono',monospace;font-size:0.6rem;color:rgba(0,212,255,0.8);letter-spacing:0.04em;}
.pds-v{font-family:'JetBrains Mono',monospace;font-size:0.7rem;color:#e2e8f0;}
.pds-v.cyan{color:#00d4ff;} .pds-v.amber{color:#f59e0b;} .pds-v.red{color:#f43f5e;} .pds-v.green{color:#10b981;}
.colony-box{background:rgba(0,0,0,0.22);border:1px solid rgba(0,212,255,0.12);padding:0.7rem;margin-bottom:0.6rem;}
.cb-hdr{display:flex;align-items:center;gap:0.45rem;margin-bottom:0.65rem;}
.cb-dot{width:9px;height:9px;border-radius:50%;}
.cb-owner{font-family:'Orbitron',sans-serif;font-size:0.68rem;color:#e2e8f0;}
.mine-tag{font-family:'JetBrains Mono',monospace;font-size:0.52rem;background:rgba(0,212,255,0.1);border:1px solid rgba(0,212,255,0.3);color:#00d4ff;padding:1px 6px;margin-left:auto;}
.enemy-tag{font-family:'JetBrains Mono',monospace;font-size:0.52rem;background:rgba(244,63,94,0.1);border:1px solid rgba(244,63,94,0.3);color:#f43f5e;padding:1px 6px;margin-left:auto;}
.bar-wrap{margin-bottom:0.45rem;}
.bar-hdr{display:flex;justify-content:space-between;margin-bottom:3px;}
.bar-l{font-family:'JetBrains Mono',monospace;font-size:0.52rem;color:rgba(255,255,255,0.28);}
.bar-v{font-family:'JetBrains Mono',monospace;font-size:0.55rem;color:rgba(255,255,255,0.45);}
.bar-track{height:4px;background:rgba(255,255,255,0.06);border-radius:2px;overflow:hidden;}
.bar-fill{height:100%;border-radius:2px;transition:width 0.5s ease;}
.alloc-wrap{margin-top:0.6rem;padding-top:0.5rem;border-top:1px solid rgba(255,255,255,0.05);}
.alloc-hdr{display:flex;justify-content:space-between;margin-bottom:0.35rem;}
.alloc-l{font-family:'JetBrains Mono',monospace;font-size:0.5rem;color:rgba(255,255,255,0.28);}
.alloc-pct{font-family:'JetBrains Mono',monospace;font-size:0.52rem;color:rgba(255,255,255,0.45);}
.alloc-slider{width:100%;accent-color:#00d4ff;cursor:pointer;}
.starter-wrap{background:rgba(0,212,255,0.04);border:1px solid rgba(0,212,255,0.2);padding:0.75rem;margin-bottom:0.6rem;}
.starter-hdr{font-family:'Orbitron',sans-serif;font-size:0.62rem;color:#00d4ff;letter-spacing:0.12em;margin-bottom:0.4rem;}
.starter-desc{font-size:0.7rem;color:rgba(255,255,255,0.4);line-height:1.5;margin:0 0 0.6rem;}
.starter-desc strong{color:rgba(0,212,255,0.7);}
.colonize-btn{width:100%;background:rgba(0,212,255,0.12);border:1px solid rgba(0,212,255,0.5);color:#00d4ff;font-family:'Orbitron',sans-serif;font-size:0.65rem;letter-spacing:0.08em;padding:0.55rem;cursor:pointer;transition:all 0.2s;}
.colonize-btn:hover:not(:disabled){background:rgba(0,212,255,0.22);box-shadow:0 0 15px rgba(0,212,255,0.3);}
.colonize-btn:disabled{opacity:0.4;cursor:not-allowed;}
.transit-list{padding:0 0.5rem 0.35rem;}
.transit-row{display:flex;justify-content:space-between;align-items:center;padding:0.28rem 0.5rem;border-left:2px solid rgba(0,212,255,0.3);margin-bottom:3px;background:rgba(0,212,255,0.03);}
.transit-row.inv{border-left-color:rgba(244,63,94,0.5);background:rgba(244,63,94,0.03);}
.tr-l{display:flex;align-items:center;gap:0.4rem;}
.tr-who{font-size:0.68rem;color:rgba(255,255,255,0.55);}
.tr-r{display:flex;flex-direction:column;align-items:flex-end;}
.tr-pop{font-family:'JetBrains Mono',monospace;font-size:0.6rem;color:#e2e8f0;}
.tr-eta{font-family:'JetBrains Mono',monospace;font-size:0.52rem;color:rgba(0,212,255,0.5);}
.fleet-panel{padding:0.5rem 0.75rem 0.7rem;background:rgba(0,0,0,0.18);border:1px solid rgba(0,212,255,0.1);}
.range-warn{font-family:'JetBrains Mono',monospace;font-size:0.65rem;color:rgba(244,63,94,0.7);padding:0.55rem;background:rgba(244,63,94,0.05);border:1px solid rgba(244,63,94,0.2);line-height:1.65;}
.range-warn small{color:rgba(255,255,255,0.32);}
.fp-field{margin-bottom:0.5rem;}
.fp-l{display:block;font-family:'JetBrains Mono',monospace;font-size:0.5rem;color:rgba(0,212,255,0.4);letter-spacing:0.05em;margin-bottom:3px;}
.fp-hint{color:rgba(255,255,255,0.2);font-size:0.48rem;}
.fp-select{width:100%;background:rgba(0,0,0,0.4);border:1px solid rgba(0,212,255,0.2);color:#e2e8f0;font-family:'Exo 2',sans-serif;font-size:0.7rem;padding:0.32rem 0.45rem;outline:none;}
.fp-row{display:flex;gap:3px;}
.fp-input{flex:1;background:rgba(0,0,0,0.4);border:1px solid rgba(0,212,255,0.2);color:#e2e8f0;font-family:'JetBrains Mono',monospace;font-size:0.78rem;padding:0.28rem 0.45rem;outline:none;}
.fp-btn{background:rgba(0,212,255,0.05);border:1px solid rgba(0,212,255,0.2);color:rgba(0,212,255,0.7);font-family:'Orbitron',sans-serif;font-size:0.52rem;padding:0 0.45rem;cursor:pointer;transition:all 0.2s;}
.fp-btn:hover{background:rgba(0,212,255,0.12);}
.cost-box{background:rgba(0,0,0,0.3);padding:0.35rem 0.45rem;margin-bottom:0.5rem;}
.cost-row{display:flex;justify-content:space-between;padding:2px 0;}
.cr-l{font-family:'JetBrains Mono',monospace;font-size:0.52rem;color:rgba(255,255,255,0.28);}
.cr-v{font-family:'JetBrains Mono',monospace;font-size:0.63rem;color:rgba(255,255,255,0.55);}
.cr-v.ok{color:#10b981;} .cr-v.bad{color:#f43f5e;}
.combat-preview{margin-top:0.4rem;padding-top:0.4rem;border-top:1px solid rgba(244,63,94,0.15);display:flex;flex-direction:column;gap:2px;}
.cp-label{font-family:'JetBrains Mono',monospace;font-size:0.48rem;color:rgba(255,255,255,0.28);letter-spacing:0.06em;margin-bottom:2px;}
.cp-atk,.cp-def{font-family:'JetBrains Mono',monospace;font-size:0.6rem;color:rgba(255,255,255,0.45);}
.cp-result{font-family:'Orbitron',sans-serif;font-size:0.58rem;letter-spacing:0.05em;margin-top:2px;}
.cp-result.win{color:#10b981;} .cp-result.lose{color:#f43f5e;} .cp-result.tie{color:#f59e0b;}
.send-btn{width:100%;background:rgba(0,212,255,0.1);border:1px solid rgba(0,212,255,0.4);color:#00d4ff;font-family:'Orbitron',sans-serif;font-size:0.63rem;letter-spacing:0.1em;padding:0.5rem;cursor:pointer;transition:all 0.2s;}
.send-btn:hover:not(:disabled){background:rgba(0,212,255,0.2);box-shadow:0 0 14px rgba(0,212,255,0.3);}
.send-btn:disabled{opacity:0.35;cursor:not-allowed;}
.send-btn.danger{background:rgba(244,63,94,0.1);border-color:rgba(244,63,94,0.4);color:#f43f5e;}
.send-btn.danger:hover:not(:disabled){background:rgba(244,63,94,0.2);}
.no-col-hint{font-size:0.7rem;color:rgba(255,255,255,0.3);padding:0.7rem;line-height:1.5;background:rgba(0,0,0,0.2);border:1px dashed rgba(255,255,255,0.07);}
</style>
