<script lang="ts">
	import { enhance } from '$app/forms';
	let { form } = $props<{ form: any }>();
	let loading = $state(false);
</script>
<svelte:head><title>GALAXIV – Enlist</title></svelte:head>
<div class="auth-bg">
	<div class="stars-layer">{#each {length:100} as _,i}<div class="star-dot" style="left:{(i*41.1)%100}%;top:{(i*57.3)%100}%;width:{(i%3)+0.5}px;height:{(i%3)+0.5}px;animation-delay:{(i*0.35)%5}s;animation-duration:{2+(i%4)}s;"></div>{/each}</div>
	<div class="auth-container">
		<div class="logo-area"><h1 class="logo-text">GALAXIV</h1><p class="logo-sub">COMMANDER ENLISTMENT</p></div>
		<div class="auth-panel">
			<div class="panel-header">NEW COMMANDER REGISTRATION</div>
			{#if form?.error}<div class="error-msg">{form.error}</div>{/if}
			<form method="POST" use:enhance={()=>{loading=true;return async({update})=>{loading=false;update();};}}>
				<div class="field"><label class="fl" for="u">COMMANDER ID</label><input id="u" type="text" name="username" class="fi" placeholder="3-20 characters" minlength="3" maxlength="20" required /></div>
				<div class="field"><label class="fl" for="p">SECURITY CODE</label><input id="p" type="password" name="password" class="fi" placeholder="min 6 characters" minlength="6" required /></div>
				<div class="field"><label class="fl" for="c">CONFIRM CODE</label><input id="c" type="password" name="confirm" class="fi" placeholder="repeat code" minlength="6" required /></div>
				<button type="submit" class="submit-btn" disabled={loading}>{loading?'ENLISTING...':'BEGIN COMMAND'}</button>
			</form>
			<div class="auth-footer"><span>ALREADY ENLISTED?</span><a href="/auth/login" class="auth-link">ACCESS NOW →</a></div>
		</div>
	</div>
</div>
<style>
.auth-bg{min-height:100vh;background:radial-gradient(ellipse at 70% 50%,#060b1a 0%,#01020a 70%);display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;}
.stars-layer{position:absolute;inset:0;pointer-events:none;}
.star-dot{position:absolute;background:white;border-radius:50%;animation:twinkle linear infinite;}
@keyframes twinkle{0%,100%{opacity:0.2}50%{opacity:0.9}}
.auth-container{display:flex;flex-direction:column;align-items:center;gap:2rem;z-index:1;width:100%;max-width:380px;padding:1rem;}
.logo-area{text-align:center;}
.logo-text{font-family:'Orbitron',sans-serif;font-size:2.5rem;font-weight:900;color:#00d4ff;letter-spacing:0.3em;margin:0;text-shadow:0 0 20px rgba(0,212,255,0.8);}
.logo-sub{font-family:'JetBrains Mono',monospace;font-size:0.65rem;color:rgba(0,212,255,0.5);letter-spacing:0.3em;margin:0.3rem 0 0;}
.auth-panel{width:100%;background:rgba(6,14,35,0.95);border:1px solid rgba(0,212,255,0.25);backdrop-filter:blur(16px);padding:1.5rem;}
.panel-header{font-family:'Orbitron',sans-serif;font-size:0.65rem;color:rgba(0,212,255,0.6);letter-spacing:0.2em;border-bottom:1px solid rgba(0,212,255,0.15);padding-bottom:0.75rem;margin-bottom:1.5rem;}
.error-msg{background:rgba(244,63,94,0.1);border:1px solid rgba(244,63,94,0.3);color:#f43f5e;font-size:0.8rem;padding:0.5rem 0.75rem;margin-bottom:1rem;font-family:'JetBrains Mono',monospace;}
.field{margin-bottom:1.1rem;}
.fl{display:block;font-family:'JetBrains Mono',monospace;font-size:0.62rem;color:rgba(0,212,255,0.5);letter-spacing:0.1em;margin-bottom:0.35rem;}
.fi{width:100%;background:rgba(0,0,0,0.4);border:1px solid rgba(0,212,255,0.2);color:#e2e8f0;font-family:'Exo 2',sans-serif;font-size:0.9rem;padding:0.6rem 0.75rem;outline:none;transition:border-color 0.2s;}
.fi:focus{border-color:rgba(0,212,255,0.6);}
.fi::placeholder{color:rgba(255,255,255,0.2);}
.submit-btn{width:100%;background:linear-gradient(135deg,rgba(0,212,255,0.2),rgba(0,212,255,0.08));border:1px solid rgba(0,212,255,0.5);color:#00d4ff;font-family:'Orbitron',sans-serif;font-size:0.75rem;letter-spacing:0.15em;padding:0.75rem;cursor:pointer;transition:all 0.2s;margin-top:0.5rem;}
.submit-btn:hover:not(:disabled){background:linear-gradient(135deg,rgba(0,212,255,0.3),rgba(0,212,255,0.15));box-shadow:0 0 20px rgba(0,212,255,0.3);}
.submit-btn:disabled{opacity:0.5;cursor:not-allowed;}
.auth-footer{margin-top:1.25rem;display:flex;gap:0.5rem;align-items:center;justify-content:center;font-family:'JetBrains Mono',monospace;font-size:0.65rem;color:rgba(255,255,255,0.3);}
.auth-link{color:rgba(0,212,255,0.7);text-decoration:none;}
.auth-link:hover{color:#00d4ff;}
</style>
