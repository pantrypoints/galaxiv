<script lang="ts">
	import { enhance } from '$app/forms';

	let { form } = $props<{ form: any }>();
	let loading = $state(false);
</script>

<svelte:head><title>GALAXIV – Login</title></svelte:head>

<div class="auth-bg">
	<div class="stars-layer">
		{#each {length: 120} as _, i}
			<div class="star-dot" style="left:{(i*37.3)%100}%;top:{(i*53.7)%100}%;width:{(i%3)+1}px;height:{(i%3)+1}px;animation-delay:{(i*0.4)%5}s;animation-duration:{2+(i%4)}s;"></div>
		{/each}
	</div>
	<div class="auth-container">
		<div class="logo-area">
			<div class="logo-ring">
				<svg viewBox="0 0 80 80" width="80" height="80">
					<circle cx="40" cy="40" r="35" fill="none" stroke="rgba(0,212,255,0.3)" stroke-width="1"/>
					<circle cx="40" cy="40" r="28" fill="none" stroke="rgba(0,212,255,0.5)" stroke-width="1" stroke-dasharray="4 3"/>
					<circle cx="40" cy="40" r="6" fill="rgba(0,212,255,0.8)"/>
					<circle cx="68" cy="40" r="4" fill="rgba(255,204,99,0.9)"/>
					<circle cx="15" cy="40" r="2.5" fill="rgba(100,180,255,0.8)"/>
				</svg>
			</div>
			<h1 class="logo-text">GALAXIV</h1>
			<p class="logo-sub">COLONIZE THE MILKY WAY</p>
		</div>
		<div class="auth-panel">
			<div class="panel-header">COMMANDER ACCESS</div>
			{#if form?.error}
				<div class="error-msg">{form.error}</div>
			{/if}
			<form method="POST" use:enhance={() => { loading=true; return async({update})=>{loading=false;update();}; }}>
				<div class="field">
					<label class="field-label" for="username">COMMANDER ID</label>
					<input id="username" type="text" name="username" class="field-input" placeholder="enter callsign" autocomplete="username" required />
				</div>
				<div class="field">
					<label class="field-label" for="password">SECURITY CODE</label>
					<input id="password" type="password" name="password" class="field-input" placeholder="••••••••" autocomplete="current-password" required />
				</div>
				<button type="submit" class="submit-btn" disabled={loading}>{loading?'AUTHENTICATING...':'INITIATE ACCESS'}</button>
			</form>
			<div class="auth-footer"><span>NEW COMMANDER?</span><a href="/auth/register" class="auth-link">ENLIST NOW →</a></div>
		</div>
	</div>
</div>

<style>
.auth-bg{min-height:100vh;background:radial-gradient(ellipse at 30% 50%,#060b1a 0%,#01020a 70%);display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;}
.stars-layer{position:absolute;inset:0;pointer-events:none;}
.star-dot{position:absolute;background:white;border-radius:50%;animation:twinkle linear infinite;}
@keyframes twinkle{0%,100%{opacity:0.2}50%{opacity:0.9}}
.auth-container{display:flex;flex-direction:column;align-items:center;gap:2rem;z-index:1;width:100%;max-width:380px;padding:1rem;}
.logo-area{text-align:center;display:flex;flex-direction:column;align-items:center;gap:0.5rem;}
.logo-ring{animation:spin 20s linear infinite;}
@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
.logo-text{font-family:'Orbitron',sans-serif;font-size:2.5rem;font-weight:900;color:#00d4ff;letter-spacing:0.3em;margin:0;text-shadow:0 0 20px rgba(0,212,255,0.8),0 0 40px rgba(0,212,255,0.4);}
.logo-sub{font-family:'JetBrains Mono',monospace;font-size:0.65rem;color:rgba(0,212,255,0.5);letter-spacing:0.3em;margin:0;}
.auth-panel{width:100%;background:rgba(6,14,35,0.95);border:1px solid rgba(0,212,255,0.25);backdrop-filter:blur(16px);padding:1.5rem;box-shadow:0 0 40px rgba(0,212,255,0.1);}
.panel-header{font-family:'Orbitron',sans-serif;font-size:0.7rem;color:rgba(0,212,255,0.6);letter-spacing:0.2em;border-bottom:1px solid rgba(0,212,255,0.15);padding-bottom:0.75rem;margin-bottom:1.5rem;}
.error-msg{background:rgba(244,63,94,0.1);border:1px solid rgba(244,63,94,0.3);color:#f43f5e;font-size:0.8rem;padding:0.5rem 0.75rem;margin-bottom:1rem;font-family:'JetBrains Mono',monospace;}
.field{margin-bottom:1.25rem;}
.field-label{display:block;font-family:'JetBrains Mono',monospace;font-size:0.65rem;color:rgba(0,212,255,0.5);letter-spacing:0.1em;margin-bottom:0.4rem;}
.field-input{width:100%;background:rgba(0,0,0,0.4);border:1px solid rgba(0,212,255,0.2);color:#e2e8f0;font-family:'Exo 2',sans-serif;font-size:0.9rem;padding:0.6rem 0.75rem;outline:none;transition:border-color 0.2s;}
.field-input:focus{border-color:rgba(0,212,255,0.6);box-shadow:0 0 10px rgba(0,212,255,0.15);}
.field-input::placeholder{color:rgba(255,255,255,0.2);}
.submit-btn{width:100%;background:linear-gradient(135deg,rgba(0,212,255,0.2),rgba(0,212,255,0.08));border:1px solid rgba(0,212,255,0.5);color:#00d4ff;font-family:'Orbitron',sans-serif;font-size:0.75rem;letter-spacing:0.15em;padding:0.75rem;cursor:pointer;transition:all 0.2s;margin-top:0.5rem;}
.submit-btn:hover:not(:disabled){background:linear-gradient(135deg,rgba(0,212,255,0.3),rgba(0,212,255,0.15));box-shadow:0 0 20px rgba(0,212,255,0.3);}
.submit-btn:disabled{opacity:0.5;cursor:not-allowed;}
.auth-footer{margin-top:1.25rem;display:flex;gap:0.5rem;align-items:center;justify-content:center;font-family:'JetBrains Mono',monospace;font-size:0.65rem;color:rgba(255,255,255,0.3);}
.auth-link{color:rgba(0,212,255,0.7);text-decoration:none;transition:color 0.2s;}
.auth-link:hover{color:#00d4ff;}
</style>
