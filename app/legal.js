// DEMO: los datos que se escriban en Administración, Datos legales, aparecen aquí hasta cerrar la pestaña.
try { const d = JSON.parse(sessionStorage.getItem('vortex-legal') ?? '{}'); for (const e of document.querySelectorAll('[data-legal]')) { const v = d[e.dataset.legal]; if (v) { e.textContent = v; e.classList.remove('pend'); } } } catch { /* quedan por completar */ }
