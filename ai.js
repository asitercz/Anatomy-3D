// SEM vlož adresu svého Cloudflare Workeru:
const AI_URL = '[https://anatomie-ai.asiter670.workers.dev](https://anatomie-ai.asiter670.workers.dev)';
(() => {
  const css = document.createElement('style');
  css.textContent = `#ai-btn{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:33}
  #ai{position:fixed;left:10px;bottom:70px;z-index:37;width:min(360px,calc(100vw - 20px));height:min(460px,65vh);display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:16px;background:var(--panel);border:1px solid var(--border)}
  #ai[hidden]{display:none} #ai-log{flex:1;overflow-y:auto;touch-action:pan-y;font-size:14px;line-height:1.45}
  #ai-log p{white-space:pre-wrap;margin-bottom:8px;padding:8px 10px;border-radius:10px;background:var(--btn)} #ai-log p.me{margin-left:30px;border:1px solid var(--accent)}
  #ai-row{display:flex;gap:6px} #ai-q{flex:1;min-width:0;font:16px system-ui;padding:8px;border-radius:10px;border:1px solid var(--btn-border);background:var(--btn);color:var(--text)}`;
  document.head.appendChild(css);
  document.body.insertAdjacentHTML('beforeend', `<button id="ai-btn" type="button">Zeptat se AI</button>
    <div id="ai" hidden><b>AI pomocník s anatomií</b><div id="ai-log"><p>Zeptej se na cokoli z anatomie. AI se může mýlit a nenahrazuje lékaře.</p></div>
    <div id="ai-row"><input id="ai-q" maxlength="500" placeholder="Tvoje otázka…" aria-label="Otázka"><button id="ai-send" type="button">Poslat</button></div></div>`);
  const $ = id => document.getElementById(id), history = [];
  let busy = false;
  const add = (text, me) => { const p = document.createElement('p'); p.textContent = text; if (me) p.className = 'me'; $('ai-log').appendChild(p); $('ai-log').scrollTop = 1e9; return p; };
  $('ai-btn').onclick = () => { $('ai').hidden = !$('ai').hidden; };
  async function send() {
    const q = $('ai-q').value.trim();
    if (!q || busy) return;
    if (!AI_URL) return add('AI ještě není nastavená (chybí adresa v souboru ai.js).');
    let code = '';
    try { code = localStorage.getItem('ai-code') || ''; } catch (_) {}
    if (!code) code = prompt('Zadej přístupový kód') || '';
    if (!code) return;
    const part = document.querySelector('#info .names .cs')?.textContent;
    busy = true; $('ai-q').value = ''; add(q, true);
    const wait = add('Přemýšlím…');
    history.push({ role: 'user', content: q });
    try {
      const r = await fetch(AI_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, part, messages: history.slice(-7) }) });
      if (r.status === 401) { try { localStorage.removeItem('ai-code'); } catch (_) {} throw new Error('Špatný kód.'); }
      if (!r.ok) throw new Error('AI teď neodpovídá, zkus to za chvíli.');
      const { text } = await r.json();
      try { localStorage.setItem('ai-code', code); } catch (_) {}
      history.push({ role: 'assistant', content: text }); wait.textContent = text;
    } catch (e) {
      history.pop(); wait.textContent = navigator.onLine ? e.message : 'AI potřebuje internet.';
    }
    busy = false;
  }
  $('ai-send').onclick = send;
  $('ai-q').onkeydown = e => { if (e.key === 'Enter') send(); };
})();
