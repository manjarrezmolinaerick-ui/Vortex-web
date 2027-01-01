// Aviso de cookies. Solo informa: la página no usa nada opcional que haya que aceptar.
{
  const K = 'vortex-cookies';
  let visto = false;
  try { visto = localStorage.getItem(K); } catch { /* navegación privada */ }
  if (!visto) {
    const d = document.createElement('div');
    d.setAttribute('role', 'region'); d.setAttribute('aria-label', 'Aviso de cookies');
    d.style.cssText = 'position:fixed;z-index:20;left:0;right:0;bottom:0;background:#fff;color:#121212;border-top:4px solid #121212;padding:14px clamp(16px,4vw,56px);display:flex;flex-wrap:wrap;gap:10px 28px;align-items:center;justify-content:space-between';
    const p = document.createElement('p'); p.style.cssText = 'margin:0;max-width:46em;flex:1 1 300px';
    p.append('Solo guardamos en tu navegador lo necesario para que la página funcione. Sin publicidad ni rastreadores. ');
    const a = document.createElement('a'); a.href = 'cookies.html'; a.textContent = 'Qué guardamos'; p.append(a);
    const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Entendido';
    b.style.cssText = 'font:700 16px Barlow,Arial,sans-serif;min-height:46px;padding:8px 22px;background:#121212;color:#fff;border:0;cursor:pointer';
    b.addEventListener('click', () => { try { localStorage.setItem(K, '1'); } catch { /* igual se cierra */ } quita(); });
    d.append(p, b); document.body.append(d);
    // El aviso no debe tapar lo último de la página.
    const o = new ResizeObserver(() => { document.body.style.paddingBottom = `${d.offsetHeight + 16}px`; });
    o.observe(d);
    const quita = () => { o.disconnect(); document.body.style.paddingBottom = ''; d.remove(); };
  }
}
