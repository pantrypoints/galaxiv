<script lang="ts">
	let { user, userTech, colonies = [], transfers = [], onoptech, onleaderboard } = $props<any>();

	const myColonies = $derived(colonies.filter((c: any) => c.user_id === user?.id));
	const totalPop = $derived(myColonies.reduce((s: number, c: any) => s + c.population, 0));
	const researchRate = $derived(myColonies.reduce((s: number, c: any) => s + c.population * c.research_allocation, 0));
	const industryRate = $derived(myColonies.reduce((s: number, c: any) => s + c.population * (1 - c.research_allocation), 0));
	const myTransfers = $derived(transfers.filter((t: any) => t.user_id === user?.id));
	const storedRP = $derived(userTech?.research_points ?? 0);

	function fmt(n: number): string {
		if (!n || isNaN(n)) return '0';
		if (n >= 1e9) return (n / 1e9).toFixed(1) + 'B';
		if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
		if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
		return Math.round(n).toString();
	}
</script>

<header class="hud">
	<div class="logo">
		<svg viewBox="0 0 26 26" width="20" height="20" style="flex-shrink:0">
			<circle cx="13" cy="13" r="11" fill="none" stroke="rgba(0,212,255,0.4)" stroke-width="1"/>
			<circle cx="13" cy="13" r="6" fill="none" stroke="rgba(0,212,255,0.6)" stroke-width="0.8" stroke-dasharray="3 2"/>
			<circle cx="13" cy="13" r="2.5" fill="#00d4ff"/>
			<circle cx="23" cy="13" r="1.8" fill="rgba(255,200,80,0.9)"/>
			<circle cx="5" cy="13" r="1.2" fill="rgba(130,180,255,0.7)"/>
		</svg>
		<span class="logo-name">GALAXIV</span>
	</div>

	<div class="stats">
		<div class="s"><span class="sl">COLONIES</span><span class="sv">{myColonies.length}</span></div>
		<div class="div"></div>
		<div class="s"><span class="sl">POPULATION</span><span class="sv">{fmt(totalPop)}</span></div>
		<div class="div"></div>
		<div class="s"><span class="sl">RESEARCH/H</span><span class="sv cyan">{fmt(researchRate)}</span></div>
		<div class="div"></div>
		<div class="s"><span class="sl">INDUSTRY/H</span><span class="sv amber">{fmt(industryRate)}</span></div>
		<div class="div"></div>
		<div class="s"><span class="sl">RP STORED</span><span class="sv violet">{fmt(storedRP)}</span></div>
		<div class="div"></div>
	</div>

	<div class="tech-row">
		{#each [['🚀','propulsion','propulsion_level'],['🌱','ecology','ecology_level'],['⚙️','industry','industry_level']] as [icon, cat, key]}
			<button class="tb" onclick={onoptech} title="Open Tech Tree — {cat} Lv{userTech?.[key] ?? 1}">
				<span class="tb-icon">{icon}</span>
				<span class="tb-lv">Lv{userTech?.[key] ?? 1}</span>
			</button>
		{/each}
	</div>

	<div class="right">
		<button class="lb-btn" onclick={onleaderboard} title="Leaderboard">
			<svg viewBox="0 0 18 18" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8">
				<path d="M2 16v-4M6 16V6M10 16v-6M14 16V2"/>
			</svg>
			RANKS
		</button>
		<div class="cmdr" style="border-color:{user?.color ?? '#00d4ff'}44">
			<div class="cdot" style="background:{user?.color ?? '#00d4ff'};box-shadow:0 0 5px {user?.color ?? '#00d4ff'}"></div>
			<span class="cname">{user?.username ?? 'COMMANDER'}</span>
		</div>
		<form method="POST" action="/auth/logout">
			<button type="submit" class="exit-btn">EXIT</button>
		</form>
	</div>
</header>

<style>
.hud{height:44px;background:rgba(2,5,18,0.99);border-bottom:1px solid rgba(0,212,255,0.16);display:flex;align-items:center;padding:0 0.9rem;flex-shrink:0;position:relative;z-index:10;gap:0;overflow:hidden;}
.hud::after{content:'';position:absolute;bottom:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,rgba(0,212,255,0.3) 25%,rgba(0,212,255,0.3) 75%,transparent);}
.logo{display:flex;align-items:center;gap:0.4rem;margin-right:1.2rem;flex-shrink:0;}
.logo-name{font-family:'Orbitron',sans-serif;font-size:0.82rem;font-weight:700;color:#00d4ff;letter-spacing:0.22em;text-shadow:0 0 10px rgba(0,212,255,0.5);}
.stats{display:flex;align-items:center;flex:1;min-width:0;overflow:hidden;}
.s{display:flex;flex-direction:column;align-items:center;padding:0 0.75rem;flex-shrink:0;}
.sl{font-family:'JetBrains Mono',monospace;font-size:0.6rem;color:white;letter-spacing:0.07em;line-height:1;}
.sv{font-family:'JetBrains Mono',monospace;font-size:0.8rem;color:#e2e8f0;line-height:1.3;font-weight:500;}
.sv.cyan{color:#00d4ff;text-shadow:0 0 6px rgba(0,212,255,0.4);}
.sv.amber{color:#f59e0b;}
.sv.violet{color:#a78bfa;}
.sv.green{color:#10b981;}
.div{width:1px;height:20px;background:rgba(0,212,255,0.1);flex-shrink:0;}
.tech-row{display:flex;gap:3px;margin:0 0.7rem;flex-shrink:0;}
.tb{display:flex;align-items:center;gap:3px;background:rgba(0,212,255,0.04);border:1px solid rgba(0,212,255,0.18);padding:2px 6px;cursor:pointer;transition:all 0.2s;}
.tb:hover{background:rgba(0,212,255,0.1);border-color:rgba(0,212,255,0.4);}
.tb-icon{font-size:0.65rem;}
.tb-lv{font-family:'Orbitron',sans-serif;font-size:0.54rem;color:rgba(0,212,255,0.8);}
.right{display:flex;align-items:center;gap:0.55rem;flex-shrink:0;margin-left:auto;}
.lb-btn{background:rgba(251,191,36,0.07);border:1px solid rgba(251,191,36,0.3);color:rgba(251,191,36,0.8);font-family:'Orbitron',sans-serif;font-size:0.52rem;letter-spacing:0.1em;padding:3px 8px;cursor:pointer;display:flex;align-items:center;gap:4px;transition:all 0.2s;}
.lb-btn:hover{background:rgba(251,191,36,0.14);box-shadow:0 0 10px rgba(251,191,36,0.2);}
.cmdr{display:flex;align-items:center;gap:5px;border:1px solid;padding:2px 8px;background:rgba(0,0,0,0.25);}
.cdot{width:7px;height:7px;border-radius:50%;flex-shrink:0;}
.cname{font-family:'Orbitron',sans-serif;font-size:0.58rem;color:rgba(255,255,255,0.6);letter-spacing:0.08em;}
.exit-btn{background:transparent;border:1px solid rgba(244,63,94,0.28);color:rgba(244,63,94,0.55);font-family:'Orbitron',sans-serif;font-size:0.5rem;letter-spacing:0.1em;padding:3px 7px;cursor:pointer;transition:all 0.2s;}
.exit-btn:hover{border-color:rgba(244,63,94,0.7);color:#f43f5e;background:rgba(244,63,94,0.07);}
</style>
