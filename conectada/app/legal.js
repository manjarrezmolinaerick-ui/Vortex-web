// Pone en los documentos los datos del responsable que administración captura en su panel.
import { SUPABASE_URL, SUPABASE_CLAVE } from './config.js';
try {
  const r = await fetch(SUPABASE_URL + '/rest/v1/rpc/publico', { method: 'POST', headers: { apikey: SUPABASE_CLAVE, 'Content-Type': 'application/json' }, body: '{}' });
  if (r.ok) pon(await r.json());
} catch { /* sin conexión quedan los textos por completar */ }
export function pon(datos) {
  for (const e of document.querySelectorAll('[data-legal]')) { const v = datos[e.dataset.legal]; if (v) { e.textContent = v; e.classList.remove('pend'); } }
}
