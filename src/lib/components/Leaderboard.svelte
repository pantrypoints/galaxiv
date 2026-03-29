<script lang="ts">
	let { users = [], colonies = [], tech: allTech = [], user, onclose } = $props<any>();

	function fmt(n: number): string {
		if (!n || isNaN(n)) return '0';
		if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
		if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
		return Math.round(n).toString();
	}

	function getScore(userId: string): number {
		const myColonies = colonies.filter((c: any) => c.user_id === userId);
		const totalPop = myColonies.reduce((s: number, c: any) => s + c.population, 0);
		const ut = allTech.find((t: any) => t.user_id === userId);
		const techSum = ut ? ut.propulsion_level + ut.ecology_level + ut.industry_level : 3;
		return Math.round(totalPop * 0.1 + myColonies.length * 1000 + techSum * 300);
	}

	const ranked = $derived(
		users
			.map((u: any) => ({
				...u,
				colonyCount: colonies.filter((c: any) => c.user_id === u.id).length,
				totalPop: colonies.filter((c: any) => c.user_id === u.id).reduce((s: number, c: any) => s + c.population, 0),
				score: getScore(u.id),
				tech: allTech.find((t: any) => t.user_id === u.id) ?? { propulsion_level: 1, ecology_level: 1, industry_level: 1 }
			}))
			.sort((a: any, b: any) => b.score - a.score)
	);
</script>

<div class="lb">
	<div class="lb-hdr">
		<span class="lb-title">GALACTIC LEADERBOARD</span>
		<button class="lb-close" onclick={onclose}>✕</button>
	</div>

	<div class="lb-list">
		{#each ranked as player, i}
			<div class="lb-row {player.id === user?.id ? 'me' : ''}">
				<div class="lb-rank">
					{#if i === 0}<span class="medal gold">★</span>
					{:else if i === 1}<span class="medal silver">★</span>
					{:else if i === 2}<span class="medal bronze">★</span>
					{:else}<span class="rank-num">#{i + 1}</span>{/if}
				</div>
				<div class="lb-dot" style="background:{player.color};box-shadow:0 0 5px {player.color}88"></div>
				<div class="lb-info">
					<div class="lb-name">{player.username} {player.id === user?.id ? '(you)' : ''}</div>
					<div class="lb-meta">{player.colonyCount} colonies · {fmt(player.totalPop)} pop</div>
				</div>
				<div class="lb-tech">
					<span title="Propulsion">🚀{player.tech.propulsion_level}</span>
					<span title="Ecology">🌱{player.tech.ecology_level}</span>
					<span title="Industry">⚙️{player.tech.industry_level}</span>
				</div>
				<div class="lb-score">{fmt(player.score)}</div>
			</div>
		{/each}
		{#if ranked.length === 0}
			<div class="lb-empty">No commanders enlisted yet.</div>
		{/if}
	</div>
</div>

<style>
.lb{background:rgba(3,6,15,0.98);border:1px solid rgba(0,212,255,0.25);font-family:'Exo 2',sans-serif;min-width:400px;}
.lb-hdr{display:flex;justify-content:space-between;align-items:center;padding:1rem 1.25rem 0.75rem;border-bottom:1px solid rgba(0,212,255,0.12);}
.lb-title{font-family:'Orbitron',sans-serif;font-size:0.75rem;color:#00d4ff;letter-spacing:0.18em;text-shadow:0 0 10px rgba(0,212,255,0.4);}
.lb-close{background:transparent;border:1px solid rgba(255,255,255,0.15);color:rgba(255,255,255,0.4);width:26px;height:26px;cursor:pointer;transition:all 0.2s;font-size:0.75rem;}
.lb-close:hover{border-color:rgba(244,63,94,0.5);color:#f43f5e;}
.lb-list{padding:0.5rem;}
.lb-row{display:flex;align-items:center;gap:0.7rem;padding:0.5rem 0.75rem;border:1px solid transparent;transition:all 0.15s;margin-bottom:2px;}
.lb-row:hover{background:rgba(0,212,255,0.04);border-color:rgba(0,212,255,0.1);}
.lb-row.me{background:rgba(0,212,255,0.06);border-color:rgba(0,212,255,0.2);}
.lb-rank{width:24px;text-align:center;flex-shrink:0;}
.medal{font-size:1rem;}
.medal.gold{color:#fbbf24;text-shadow:0 0 8px #fbbf24;}
.medal.silver{color:#94a3b8;text-shadow:0 0 6px #94a3b8;}
.medal.bronze{color:#b45309;text-shadow:0 0 6px #b45309;}
.rank-num{font-family:'JetBrains Mono',monospace;font-size:0.65rem;color:rgba(255,255,255,0.3);}
.lb-dot{width:10px;height:10px;border-radius:50%;flex-shrink:0;}
.lb-info{flex:1;min-width:0;}
.lb-name{font-family:'Orbitron',sans-serif;font-size:0.68rem;color:#e2e8f0;letter-spacing:0.05em;}
.lb-meta{font-family:'JetBrains Mono',monospace;font-size:0.55rem;color:rgba(255,255,255,0.3);margin-top:1px;}
.lb-tech{display:flex;gap:0.35rem;font-family:'JetBrains Mono',monospace;font-size:0.6rem;color:rgba(255,255,255,0.4);}
.lb-score{font-family:'Orbitron',sans-serif;font-size:0.82rem;color:#00d4ff;letter-spacing:0.05em;flex-shrink:0;min-width:50px;text-align:right;}
.lb-empty{font-family:'JetBrains Mono',monospace;font-size:0.7rem;color:rgba(255,255,255,0.25);text-align:center;padding:1.5rem;}
</style>
