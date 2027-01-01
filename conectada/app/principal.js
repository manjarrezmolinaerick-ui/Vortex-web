import { api } from './api.js';
import { llena, h, boton, logo, aviso, olvida } from './comun.js';
import { acceso, pasoDos, registro, consentir } from './acceso.js';
import { socio, derechos } from './socio.js';
import { entrenador } from './entrenador.js';
import { recepcion } from './recepcion.js';
import { admin } from './admin.js';

const raiz = document.getElementById('raiz');
const NOMBRES = { socio: 'Mi carnet', entrenador: 'Entrenador', recepcion: 'Recepción', admin: 'Administración' };
let vista, recuperando = false, turno = 0, dentro = false;

// Con cuenta ya leída, cambiar de panel no la vuelve a pedir: cada función de la base revisa el permiso de todos modos.
async function pinta(pestana, leida) {
  const yo = ++turno;
  document.querySelectorAll('dialog').forEach(d => d.close());
  dentro = !!await api.sesion();
  if (!dentro) { vista = null; olvida(); return acceso(raiz); }
  if (recuperando) return acceso(raiz, 'nueva');
  const c = leida ?? await api.rpc('mi_cuenta');
  if (yo !== turno) return;
  if (c.falta_2fa) return pasoDos(raiz, () => pinta());
  const vistas = [...{ admin: ['admin', 'recepcion', 'entrenador'], recepcion: ['recepcion'], entrenador: ['entrenador'] }[c.rol] ?? [], ...(c.socio ? ['socio'] : [])];
  if (!vistas.length) return registro(raiz, c, () => pinta());
  if (!vistas.includes(vista)) vista = vistas[0];
  if (vista === 'socio' && !c.socio.consentido) return consentir(raiz, () => pinta(), derechos);
  const cuerpo = h('div', { class: 'cuerpo' });
  llena(raiz, h('header', { class: 'arriba' }, h('a', { href: 'index.html', 'aria-label': 'Ir a la página de Vortex' }, logo()),
    vistas.length > 1 && h('nav', { 'aria-label': 'Paneles' }, vistas.map(v => h('button', { type: 'button', 'aria-current': v === vista && 'page', onclick: e => { vista = v; for (const b of e.currentTarget.parentNode.children) b.removeAttribute('aria-current'); e.currentTarget.setAttribute('aria-current', 'page'); pinta(null, v === 'socio' ? null : c).catch(falla); } }, NOMBRES[v]))),
    !api.demo && boton('Salir', () => api.salir(), 'liso')), cuerpo);
  const p = { socio: () => socio(cuerpo, c, t => pinta(t)), entrenador: () => entrenador(cuerpo), recepcion: () => recepcion(cuerpo, c), admin: () => admin(cuerpo, c) }[vista]();
  await p.ir(typeof pestana === 'string' ? pestana : { socio: 'carnet', entrenador: 'rutinas', recepcion: 'clases', admin: 'socios' }[vista]);
  vigila(c.rol && vista !== 'socio');
}
const falla = e => llena(raiz, h('main', { class: 'ancha' }, h('h1', {}, 'No pudimos abrir tu cuenta'), h('p', {}, e.message), h('div', { class: 'acc' }, boton('Intentar de nuevo', () => pinta().catch(falla), 'btn'), !api.demo && boton('Salir', () => api.salir(), 'liso'))));

// Los paneles se cierran solos tras 30 minutos sin uso: la computadora de recepción queda a la vista.
let reloj, cuida = false;
const reinicia = () => { clearTimeout(reloj); if (cuida && !api.demo) reloj = setTimeout(() => api.salir(), 30 * 60e3); };
const vigila = si => { cuida = !!si; reinicia(); };
for (const e of ['pointerdown', 'keydown']) addEventListener(e, reinicia, { passive: true });

if (!api.demo && self !== top) raiz.textContent = 'Por seguridad, abre esta página en su propia pestaña.';
else {
  addEventListener('vortex:pinta', () => { recuperando = false; vista = null; pinta().catch(falla); });
  api.alCambiar(e => {
    if (e === 'SIGNED_OUT' || (e === 'SIGNED_IN' && !dentro)) olvida();
    if (e === 'PASSWORD_RECOVERY') recuperando = true;
    // Supabase repite SIGNED_IN al volver a la pestaña: solo cuenta si no había sesión, para no borrar lo escrito.
    if (['SIGNED_OUT', 'PASSWORD_RECOVERY'].includes(e) || (e === 'SIGNED_IN' && !dentro)) pinta().catch(falla);
  });
  pinta().catch(falla);
}
