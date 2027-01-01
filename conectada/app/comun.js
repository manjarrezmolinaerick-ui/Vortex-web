import { api } from './api.js';

// Todo se arma con nodos y texto, nunca con HTML: un nombre raro no puede ejecutar nada.
export function h(etq, atr, ...hijos) {
  const e = document.createElement(etq);
  for (const [k, v] of Object.entries(atr ?? {})) {
    if (k === 'aria-pressed') { e.setAttribute(k, String(!!v)); continue; }
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (['value', 'checked', 'disabled', 'open', 'selected'].includes(k)) e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...limpia(hijos));
  return e;
}
const limpia = l => l.flat(9).filter(x => x != null && x !== false && x !== '');
export const llena = (e, ...hijos) => e.replaceChildren(...limpia(hijos));
const SVG = 'http://www.w3.org/2000/svg';
export function svg(caja, atr = {}, ...partes) {
  const s = document.createElementNS(SVG, 'svg');
  s.setAttribute('viewBox', caja);
  for (const [k, v] of Object.entries(atr)) s.setAttribute(k, v);
  for (const [etq, a] of partes) { const n = document.createElementNS(SVG, etq); for (const [k, v] of Object.entries(a)) n.setAttribute(k, v); s.append(n); }
  return s;
}
export const logo = () => svg('0 0 1400 308', { class: 'logo', role: 'img', 'aria-label': 'Vortex' }, ['use', { href: '#logo' }]);
export const espiral = () => svg('0 0 696 696', { class: 'esp', 'aria-hidden': 'true' }, ['use', { href: '#esp' }]);

const TZ = 'America/Mexico_City';
export const hoy = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(api.ahora());
export const suma = (f, n) => { const d = new Date(f + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const fmt = o => { const f = new Intl.DateTimeFormat('es-MX', { ...o, timeZone: 'UTC' }); return t => f.format(new Date(t.slice(0, 10) + 'T12:00:00Z')); };
export const fecha = fmt({ day: 'numeric', month: 'short', year: 'numeric' });
export const diaLargo = fmt({ weekday: 'long', day: 'numeric', month: 'long' });
export const diaCorto = fmt({ weekday: 'short' });
export const diaMes = fmt({ day: 'numeric', month: 'short' });
export const numDia = f => +f.slice(8, 10);
export const cuando = f => f === hoy() ? 'hoy' : f === suma(hoy(), 1) ? 'mañana' : 'el ' + diaLargo(f);
export const hora = t => { const [a, b] = t.slice(0, 5).split(':'); return `${a % 12 || 12}:${b}\u00a0${a < 12 ? 'a.' : 'p.'}\u00a0m.`; };
export const dinero = n => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: n % 1 ? 2 : 0 }).format(n);
export const cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
export const DIAS = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
export const mayus = t => t[0].toUpperCase() + t.slice(1);

let quita;
export function aviso(texto, mal) {
  const a = document.getElementById('aviso');
  a.textContent = texto; a.className = mal ? 'mal' : ''; a.hidden = false;
  // Capa superior: se ve también encima de un diálogo abierto.
  if (a.matches(':popover-open')) a.hidePopover();
  a.showPopover();
  clearTimeout(quita); quita = setTimeout(() => { a.hidePopover(); a.hidden = true; }, mal ? 7000 : 4000);
}

// Se desactiva mientras trabaja: un doble toque no manda dos veces.
export function boton(texto, fn, clase = '', atr = {}) {
  const b = h('button', { type: 'button', class: clase, ...atr }, texto);
  b.addEventListener('click', async () => {
    if (b.getAttribute('aria-busy')) return;
    b.setAttribute('aria-busy', 'true');
    try { await fn(b); } catch (e) { aviso(e.message, true); } finally { b.removeAttribute('aria-busy'); }
  });
  return b;
}

export function dialogo(titulo, ...cuerpo) {
  const d = h('dialog', { 'aria-label': titulo });
  d.append(h('div', { class: 'cab-d' }, h('h2', {}, titulo), boton('Cerrar', () => d.close(), 'liso')), ...cuerpo.flat(9).filter(Boolean));
  d.addEventListener('close', () => d.remove());
  document.body.append(d); d.showModal();
  return d;
}
export const confirmar = (titulo, texto, si, no = 'Volver') => new Promise(r => {
  let ok = false;
  const d = dialogo(titulo, h('p', {}, texto), h('div', { class: 'acc' }, boton(si, () => { ok = true; d.close(); }, 'btn'), boton(no, () => d.close(), 'btn claro')));
  d.addEventListener('close', () => r(ok));
});

// campos: { id, etiqueta, tipo, valor, opciones: [[valor, texto]], ayuda, ...atributos }
export function forma(campos, texto, enviar, clase = '') {
  const error = h('p', { class: 'error', role: 'alert', hidden: true });
  const listo = h('button', { class: 'btn', type: 'submit' }, texto);
  const f = h('form', { class: 'forma ' + clase, novalidate: true }, campos.map(c => {
    if (c instanceof Node) return c;
    const { id, etiqueta, tipo = 'text', valor, opciones, ayuda, opcional, ...resto } = c;
    const base = { id: 'c-' + id, name: id, required: !opcional && tipo !== 'checkbox', 'aria-describedby': ayuda && 'a-' + id, ...resto };
    if (tipo === 'checkbox') return h('label', { class: 'casilla' }, h('input', { type: 'checkbox', ...base, required: !opcional, checked: !!valor }), h('span', {}, etiqueta));
    const campo = opciones ? h('select', base, opciones.map(([v, t]) => h('option', { value: v, selected: v == valor }, t)))
      : tipo === 'textarea' ? h('textarea', { rows: 4, ...base, value: valor ?? '' }) : h('input', { type: tipo, ...base, value: valor ?? '' });
    return h('label', { class: 'campo' }, h('span', {}, etiqueta, opcional === true && h('small', {}, ' (opcional)')), campo, ayuda && h('small', { id: 'a-' + id }, ayuda));
  }), error, h('div', { class: 'acc' }, listo));
  f.addEventListener('submit', async ev => {
    ev.preventDefault();
    if (listo.getAttribute('aria-busy')) return;
    const falta = [...f.elements].find(x => x.willValidate && !x.checkValidity());
    const di = t => { error.textContent = t; error.hidden = false; };
    if (falta) { di(falta.type === 'checkbox' ? 'Falta marcar una casilla para continuar.' : `Revisa «${falta.closest('label').querySelector('span').firstChild.textContent}».`); falta.focus(); return; }
    const v = {};
    for (const x of f.elements) if (x.name) { if (x.type === 'radio') { if (x.checked) v[x.name] = x.value; } else v[x.name] = x.type === 'checkbox' ? x.checked : x.value.trim(); }
    error.hidden = true; listo.setAttribute('aria-busy', 'true');
    try { await enviar(v, f); } catch (e) { di(e.message); } finally { listo.removeAttribute('aria-busy'); }
  });
  return f;
}

export const CUOTA = { al_dia: 'Al día', por_vencer: 'Por vencer', vencida: 'Vencida', sin_cuota: 'Sin membresía' };
export const marca = (tipo, texto) => h('span', { class: 'marca ' + tipo }, texto);
export const marcaCuota = c => marca(c.estado, CUOTA[c.estado]);
export function detalleCuota(c, sinPlan) {
  const plan = sinPlan ? '' : c.plan + ', ', dice = t => plan ? plan + t : mayus(t);
  if (c.estado === 'sin_cuota') return 'Paga por visita';
  if (c.estado === 'vencida') return dice(`venció el ${fecha(c.vence)}`);
  if (c.inicio > hoy()) return dice(`empieza el ${fecha(c.inicio)}`);
  return dice(`vence ${c.dias === 0 ? 'hoy' : 'el ' + fecha(c.vence)}`);
}
export const METODO = { efectivo: 'Efectivo', tarjeta: 'Tarjeta' };

export function codigoQR(texto) {
  const q = window.qrcode(0, 'M'); q.addData(texto); q.make();
  const n = q.getModuleCount(); let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + 2} ${y + 2}h1v1h-1z`;
  return svg(`0 0 ${n + 4} ${n + 4}`, { class: 'qr', role: 'img', 'aria-label': 'Código QR del carnet', 'shape-rendering': 'crispEdges' }, ['path', { d: `M0 0h${n + 4}v${n + 4}h-${n + 4}z`, fill: '#fff' }], ['path', { d, fill: '#121212' }]);
}

// Lo último que se vio de cada sección, solo en la memoria de esta pestaña: al volver aparece
// de inmediato y se compara con la base. Se borra al salir de la cuenta.
const visto = new Map();
export const olvida = () => visto.clear();
const lector = usados => async (fn, args = {}) => {
  const k = fn + JSON.stringify(args);
  if (usados && visto.has(k)) { usados.push([k, fn, args]); return JSON.parse(visto.get(k)); }
  const r = await api.rpc(fn, args); visto.set(k, JSON.stringify(r)); return r;
};
export const adelanta = (fn, args) => lector([])(fn, args).catch(() => {});

export function pestanas(lista, inicial, pinta, clase = 'pes') {
  let turno = 0, toco = false;
  const zona = h('div', { class: 'zona', oninput: e => { if (e.target.type !== 'search') toco = true; } });
  // Cambia el contenido y devuelve el cursor al buscador que se estaba usando.
  const cambia = n => { const a = document.activeElement, b = zona.contains(a) && a.type === 'search' && a.id, v = b && a.value; llena(zona, ...[n].flat(9).filter(Boolean)); const c = b && document.getElementById(b); if (c) { c.value = v; c.focus({ preventScroll: true }); } };
  const barra = h('nav', { class: clase, 'aria-label': 'Secciones' });
  const ir = async (id, foco) => {
    // Al actualizar la misma sección, la pantalla y el botón en uso se quedan donde estaban.
    const misma = barra.querySelector('[aria-current]')?.dataset.id === id;
    if (!misma) for (const b of barra.children) { if (b.dataset.id === id) { b.setAttribute('aria-current', 'page'); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } else b.removeAttribute('aria-current'); }
    const usados = misma ? null : [], yo = ++turno, sigue = () => yo === turno && barra.querySelector('[aria-current]')?.dataset.id === id;
    zona.setAttribute('aria-busy', 'true');
    try {
      const n = await pinta(id, lector(usados));
      if (sigue()) {
        const y = scrollY, botones = () => [...zona.querySelectorAll('button')], uso = document.activeElement, i = botones().indexOf(uso);
        llena(zona, ...[n].flat(9).filter(Boolean));
        if (foco) scrollTo(0, 0);
        else if (misma) { const b = botones()[i]; if (b?.textContent === uso.textContent) b.focus({ preventScroll: true }); scrollTo(0, y); }
        toco = false;
      }
    }
    catch (e) { llena(zona, h('p', { class: 'vacio' }, e.message), boton('Intentar de nuevo', () => ir(id), 'btn')); }
    if (yo === turno) zona.removeAttribute('aria-busy');
    if (!usados?.length || !sigue()) return;
    // Lo guardado ya está en pantalla; si la base trae algo distinto, se actualiza sin borrar lo que se esté escribiendo.
    try {
      const cambios = await Promise.all(usados.map(async ([k, fn, args]) => { const antes = visto.get(k), ahora = JSON.stringify(await api.rpc(fn, args)); visto.set(k, ahora); return antes !== ahora; }));
      if (!cambios.some(Boolean) || !sigue() || !zona.isConnected || toco) return;
      const n = await pinta(id, lector([])), y = scrollY;
      if (sigue() && !toco) { cambia(n); scrollTo(0, y); }
    } catch { if (sigue() && zona.isConnected) aviso('No pudimos actualizar. Puede que estés viendo datos de hace un momento.', true); }
  };
  for (const [id, t] of lista) barra.append(h('button', { type: 'button', 'data-id': id, onclick: () => ir(id, true) }, t));
  return { barra, zona, ir, actual: () => barra.querySelector('[aria-current]')?.dataset.id };
}

// Buscador con resultados debajo; espera a que se deje de escribir.
export function buscador(etiqueta, alElegir, pie) {
  const res = h('ul', { class: 'res', 'aria-live': 'polite' }); let t, n = 0;
  const campo = h('input', { type: 'search', autocomplete: 'off', placeholder: 'Nombre o número', id: 'b-' + Math.random().toString(36).slice(2) });
  const busca = async () => {
    const q = campo.value.trim(), yo = ++n;
    if (q.length < 2) return llena(res);
    try {
      const l = await api.rpc('buscar_socios', { p_texto: q });
      if (yo !== n) return;
      llena(res, ...l.map(s => h('li', {}, boton([h('b', {}, s.nombre), h('small', {}, `Socio ${s.numero}`), s.cuota && marcaCuota(s.cuota)], async () => { await alElegir(s); campo.value = ''; llena(res); }, 'fila'))));
      if (!l.length) res.append(h('li', { class: 'vacio' }, 'Nadie con ese nombre o número.'));
    } catch (e) { aviso(e.message, true); }
  };
  campo.addEventListener('input', () => { clearTimeout(t); t = setTimeout(busca, 250); });
  return h('div', { class: 'busca' }, h('label', { class: 'campo' }, h('span', {}, etiqueta), campo), res, pie);
}
export const vacio = t => h('p', { class: 'vacio' }, t);
