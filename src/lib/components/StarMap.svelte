<script lang="ts">
	import { onMount } from 'svelte';
	import { getSpectralColor } from '$lib/game/stars';
	import { propulsionRange } from '$lib/game/mechanics';

	let {
		stars = [], planets = [], colonies = [], transfers = [],
		users = [], user, userTech,
		selectedStarId, selectedPlanetId,
		onselectstar, onselectplanet
	} = $props<any>();

	let canvas: HTMLCanvasElement;
	let ctx: CanvasRenderingContext2D;
	let animFrame: number;

	let camX = $state(0);
	let camY = $state(0);
	let zoom = $state(1.0);
	let isDragging = false;
	let lastMouse = { x: 0, y: 0 };
	let hasDragged = false;
	let hoveredStarId = $state<string | null>(null);
	let tooltip = $state<{ x: number; y: number; lines: string[] } | null>(null);

	// Background star field (deterministic)
	const BG_STARS: { x: number; y: number; r: number; phase: number }[] = [];
	for (let i = 0; i < 400; i++) {
		const a = i * 2.399963; // golden angle
		const r2 = Math.sqrt(i / 400);
		BG_STARS.push({ x: (Math.sin(a) * r2 * 0.5 + 0.5), y: (Math.cos(a) * r2 * 0.5 + 0.5), r: 0.3 + (i % 3) * 0.25, phase: i * 0.37 });
	}

	function starToScreen(sx: number, sy: number) {
		const scale = zoom * 4.5;
		const cx = canvas?.width / 2 ?? 400;
		const cy = canvas?.height / 2 ?? 300;
		return { x: cx + (sx + camX) * scale, y: cy + (-sy + camY) * scale };
	}

	function getStarR(star: any): number {
		const l = Math.log10(Math.max(star.luminosity, 0.0001));
		const base = l > 4 ? 7 : l > 2 ? 5.5 : l > 0 ? 4 : l > -1 ? 2.8 : 2;
		return Math.max(2, Math.min(base * zoom * 0.72, 14));
	}

	function getUserColor(uid: string): string {
		return users.find((u: any) => u.id === uid)?.color ?? '#888';
	}

	function getStarColonies(starId: string) {
		const sp = planets.filter((p: any) => p.star_id === starId);
		return colonies.filter((c: any) => sp.some((p: any) => p.id === c.planet_id));
	}

	function draw(ts: number) {
		if (!canvas || !ctx) { animFrame = requestAnimationFrame(draw); return; }
		const W = canvas.width, H = canvas.height;
		ctx.clearRect(0, 0, W, H);

		// Deep space background
		const bg = ctx.createRadialGradient(W/2, H*.45, 0, W/2, H*.45, Math.max(W, H) * 0.85);
		bg.addColorStop(0, '#050e28'); bg.addColorStop(0.5, '#020810'); bg.addColorStop(1, '#01020a');
		ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

		// Galactic plane haze
		for (let i = 0; i < 4; i++) {
			const gz = ctx.createLinearGradient(0, H * (0.25 + i*0.1), W, H * (0.6 + i*0.08));
			gz.addColorStop(0, 'transparent');
			gz.addColorStop(0.35, `rgba(8,18,55,${0.09 - i*0.02})`);
			gz.addColorStop(0.65, `rgba(6,14,42,${0.06 - i*0.015})`);
			gz.addColorStop(1, 'transparent');
			ctx.fillStyle = gz; ctx.fillRect(0, 0, W, H);
		}

		// Background micro-stars (fixed in screen space, no parallax)
		for (const bs of BG_STARS) {
			const bx = bs.x * W, by = bs.y * H;
			const alpha = 0.12 + 0.12 * Math.sin(ts / 2200 + bs.phase);
			ctx.beginPath(); ctx.arc(bx, by, bs.r, 0, Math.PI * 2);
			ctx.fillStyle = `rgba(200,220,255,${alpha})`; ctx.fill();
		}

		// ── Propulsion range ring from selected star ──────────────────────
		if (selectedStarId) {
			const sel = stars.find((s: any) => s.id === selectedStarId);
			const myColony = sel ? getStarColonies(sel.id).find((c: any) => c.user_id === user?.id) : null;
			if (sel && myColony) {
				const { x: sx, y: sy } = starToScreen(sel.x, sel.y);
				const rangeKm = propulsionRange(userTech?.propulsion_level ?? 1);
				const rangeScreen = rangeKm * zoom * 4.5;
				ctx.beginPath(); ctx.arc(sx, sy, rangeScreen, 0, Math.PI * 2);
				ctx.strokeStyle = 'rgba(0,212,255,0.12)'; ctx.lineWidth = 1.5;
				ctx.setLineDash([5, 8]); ctx.stroke(); ctx.setLineDash([]);
			}
		}

		// ── In-transit fleet lines ─────────────────────────────────────────
		const now = Date.now() / 1000;
		for (const t of transfers) {
			const fp = planets.find((p: any) => p.id === t.from_planet_id);
			const tp = planets.find((p: any) => p.id === t.to_planet_id);
			if (!fp || !tp) continue;
			const fs = stars.find((s: any) => s.id === fp.star_id);
			const ts2 = stars.find((s: any) => s.id === tp.star_id);
			if (!fs || !ts2) continue;
			const from = starToScreen(fs.x, fs.y);
			const to = starToScreen(ts2.x, ts2.y);
			const prog = Math.min(1, Math.max(0, (now - t.departure_time) / (t.arrival_time - t.departure_time)));

			ctx.beginPath(); ctx.setLineDash([3, 7]);
			ctx.strokeStyle = t.is_invasion ? 'rgba(244,63,94,0.22)' : 'rgba(0,212,255,0.18)';
			ctx.lineWidth = 0.9; ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.stroke();
			ctx.setLineDash([]);

			// Fleet dot
			const fx = from.x + (to.x - from.x) * prog, fy = from.y + (to.y - from.y) * prog;
			const dotColor = t.is_invasion ? '#f43f5e' : '#00d4ff';
			const pulsR = 3 + Math.sin(ts / 300) * 1;
			ctx.beginPath(); ctx.arc(fx, fy, pulsR, 0, Math.PI * 2);
			ctx.fillStyle = dotColor; ctx.fill();
			ctx.beginPath(); ctx.arc(fx, fy, pulsR + 2, 0, Math.PI * 2);
			ctx.strokeStyle = dotColor + '55'; ctx.lineWidth = 1; ctx.stroke();
		}

		// ── Stars ─────────────────────────────────────────────────────────
		for (const star of stars) {
			const { x, y } = starToScreen(star.x, star.y);
			if (x < -40 || x > W + 40 || y < -40 || y > H + 40) continue;
			const r = getStarR(star);
			const color = getSpectralColor(star.spectral_type);
			const isSelected = star.id === selectedStarId;
			const isHovered = star.id === hoveredStarId;
			const starColonies = getStarColonies(star.id);

			// Selection rings
			if (isSelected) {
				for (let ri = 1; ri <= 2; ri++) {
					ctx.beginPath(); ctx.arc(x, y, r + 7 * ri, 0, Math.PI * 2);
					ctx.strokeStyle = `rgba(0,212,255,${0.55 - ri * 0.18})`; ctx.lineWidth = ri === 1 ? 1.5 : 0.8; ctx.stroke();
				}
			}

			// Glow halo
			const glowR = isHovered || isSelected ? r * 5.5 : r * 3.5;
			const glow = ctx.createRadialGradient(x, y, 0, x, y, glowR);
			glow.addColorStop(0, color + 'cc'); glow.addColorStop(0.25, color + '44'); glow.addColorStop(1, 'transparent');
			ctx.beginPath(); ctx.arc(x, y, glowR, 0, Math.PI * 2); ctx.fillStyle = glow; ctx.fill();

			// Star core
			ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();

			// White hot center for brighter stars
			if (star.luminosity > 5) {
				ctx.beginPath(); ctx.arc(x, y, r * 0.4, 0, Math.PI * 2);
				ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill();
			}

			// Colony owner dots
			if (starColonies.length > 0) {
				const owners = [...new Set(starColonies.map((c: any) => c.user_id))] as string[];
				owners.forEach((uid, i) => {
					const angle = (i / Math.max(owners.length, 1)) * Math.PI * 2 - Math.PI / 2;
					const dr = r + 8;
					const cx2 = x + Math.cos(angle) * dr, cy2 = y + Math.sin(angle) * dr;
					const oc = getUserColor(uid);
					ctx.beginPath(); ctx.arc(cx2, cy2, 3, 0, Math.PI * 2);
					ctx.fillStyle = oc; ctx.fill();
					if (uid === user?.id) {
						const pr = 3 + Math.sin(ts / 420 + i) * 1.4;
						ctx.beginPath(); ctx.arc(cx2, cy2, pr, 0, Math.PI * 2);
						ctx.strokeStyle = oc + '99'; ctx.lineWidth = 1.2; ctx.stroke();
					}
				});
			}

			// Name label
			if (zoom > 1.0 || isSelected || isHovered) {
				const fs = Math.max(8.5, Math.min(11 * zoom, 14));
				ctx.font = `${fs}px "JetBrains Mono",monospace`;
				ctx.fillStyle = isSelected ? '#00d4ff' : isHovered ? 'rgba(200,225,255,0.9)' : 'rgba(160,200,240,0.65)';
				ctx.fillText(star.name, x + r + 5, y + 4);
			}
		}

		animFrame = requestAnimationFrame(draw);
	}

	function findStarAt(px: number, py: number): any {
		let best: any = null, bestD = Infinity;
		for (const s of stars) {
			const { x, y } = starToScreen(s.x, s.y);
			const d = Math.hypot(px - x, py - y);
			if (d < getStarR(s) + 9 && d < bestD) { best = s; bestD = d; }
		}
		return best;
	}

	function onMouseMove(e: MouseEvent) {
		const rect = canvas.getBoundingClientRect();
		const px = e.clientX - rect.left, py = e.clientY - rect.top;
		if (isDragging) {
			hasDragged = true;
			camX += (e.clientX - lastMouse.x) / (zoom * 4.5);
			camY += (e.clientY - lastMouse.y) / (zoom * 4.5);
			lastMouse = { x: e.clientX, y: e.clientY };
			return;
		}
		const star = findStarAt(px, py);
		if (star) {
			hoveredStarId = star.id; canvas.style.cursor = 'pointer';
			const sc = getStarColonies(star.id);
			const colonized = sc.length > 0 ? ` · ${sc.length} colon${sc.length > 1 ? 'ies' : 'y'}` : ' · uninhabited';
			tooltip = { x: e.clientX + 14, y: e.clientY - 8, lines: [
				`${star.name} [${star.spectral_type}]`,
				`${star.distance === 0 ? 'Home system' : star.distance.toFixed(2) + ' ly from Sol'}${colonized}`,
				`${star.temperature.toLocaleString()} K · ${star.mass.toFixed(2)} M☉`
			]};
		} else { hoveredStarId = null; canvas.style.cursor = 'grab'; tooltip = null; }
	}

	function onMouseDown(e: MouseEvent) {
		isDragging = true; hasDragged = false;
		lastMouse = { x: e.clientX, y: e.clientY }; canvas.style.cursor = 'grabbing';
	}
	function onMouseUp(e: MouseEvent) {
		isDragging = false; canvas.style.cursor = 'grab';
		if (!hasDragged) {
			const rect = canvas.getBoundingClientRect();
			const star = findStarAt(e.clientX - rect.left, e.clientY - rect.top);
			if (star) onselectstar(star.id);
		}
		hasDragged = false;
	}
	function onWheel(e: WheelEvent) {
		e.preventDefault();
		const delta = e.deltaY > 0 ? 0.85 : 1.15;
		zoom = Math.max(0.25, Math.min(zoom * delta, 10));
	}

	function resize() {
		if (!canvas) return;
		canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight;
	}

	onMount(() => {
		ctx = canvas.getContext('2d')!;
		resize();
		animFrame = requestAnimationFrame(draw);
		window.addEventListener('resize', resize);
		return () => {
			cancelAnimationFrame(animFrame);
			window.removeEventListener('resize', resize);
		};
	});
</script>

<canvas bind:this={canvas} class="map"
	onmousemove={onMouseMove} onmousedown={onMouseDown} onmouseup={onMouseUp}
	onmouseleave={() => { isDragging = false; tooltip = null; hoveredStarId = null; }}
	onwheel={onWheel}
></canvas>

{#if tooltip}
<div class="ttip" style="left:{tooltip.x}px;top:{tooltip.y}px;">
	{#each tooltip.lines as line, i}<div class="{i === 0 ? 'ttip-title' : 'ttip-sub'}">{line}</div>{/each}
</div>
{/if}

<div class="zoom-ctrl">
	<button onclick={() => zoom = Math.min(zoom * 1.3, 10)}>+</button>
	<button onclick={() => zoom = Math.max(zoom * 0.77, 0.25)}>−</button>
	<button onclick={() => { zoom = 1; camX = 0; camY = 0; }}>⌂</button>
</div>

<div class="legend">
	<div class="legend-title">SPECTRAL TYPE</div>
	{#each [['#fff4e0','G','Yellow Dwarf'],['#ffcc99','K','Orange Dwarf'],['#ff7744','M','Red Dwarf'],['#cad7ff','A','White Star'],['#aabfff','B','Blue Giant'],['#9bb0ff','O','Blue Supergiant'],['#b0c8ff','D','White Dwarf']] as [c, t, l]}
		<div class="lr"><span class="ld" style="background:{c}"></span><span class="lt">{t}</span><span class="ll">{l}</span></div>
	{/each}
	<div class="lr" style="margin-top:6px"><div class="ld-pulse"></div><span class="ll" style="color:rgba(0,212,255,0.5)">Your colonies (pulsing)</span></div>
	<div class="lr"><div class="ld-inv" style="opacity:0.8"></div><span class="ll" style="color:rgba(244,63,94,0.5)">Invasion fleet</span></div>
</div>

<style>
.map{display:block;width:100%;height:100%;cursor:grab;user-select:none;touch-action:none;}
.ttip{position:fixed;background:rgba(2,5,18,0.97);border:1px solid rgba(0,212,255,0.28);pointer-events:none;z-index:20;padding:0.3rem 0.65rem 0.4rem;}
.ttip-title{font-family:'Orbitron',monospace;font-size:0.68rem;color:#00d4ff;letter-spacing:0.05em;}
.ttip-sub{font-family:'JetBrains Mono',monospace;font-size:0.6rem;color:rgba(200,220,255,0.6);margin-top:1px;}
.zoom-ctrl{position:absolute;top:1rem;left:1rem;display:flex;flex-direction:column;gap:3px;}
.zoom-ctrl button{background:rgba(5,12,32,0.92);border:1px solid rgba(0,212,255,0.22);color:#00d4ff;font-size:1rem;width:30px;height:30px;cursor:pointer;transition:all 0.2s;display:flex;align-items:center;justify-content:center;}
.zoom-ctrl button:hover{background:rgba(0,212,255,0.13);}
.legend{position:absolute;bottom:1rem;left:1rem;background:rgba(2,5,18,0.9);border:1px solid rgba(0,212,255,0.13);padding:0.5rem 0.7rem;display:flex;flex-direction:column;gap:2px;}
.legend-title{font-family:'Orbitron',sans-serif;font-size:0.5rem;color:rgba(0,212,255,0.4);letter-spacing:0.12em;margin-bottom:4px;}
.lr{display:flex;align-items:center;gap:5px;}
.ld{width:7px;height:7px;border-radius:50%;flex-shrink:0;}
.lt{font-family:'Orbitron',sans-serif;font-size:0.5rem;color:rgba(255,255,255,0.4);width:10px;}
.ll{font-family:'JetBrains Mono',monospace;font-size:0.56rem;color:rgba(180,210,255,0.5);}
.ld-pulse{width:7px;height:7px;border-radius:50%;background:#00d4ff;box-shadow:0 0 4px #00d4ff;flex-shrink:0;}
.ld-inv{width:18px;height:2px;background:rgba(244,63,94,0.6);border-top:1px dashed rgba(244,63,94,0.8);flex-shrink:0;}
</style>
