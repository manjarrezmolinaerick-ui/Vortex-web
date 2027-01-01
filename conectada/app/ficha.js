// Piezas que comparten recepción y administración: ficha, cobro y altas.
import { api } from './api.js';
import { llena, h, boton, forma, dialogo, confirmar, aviso, hoy, suma, fecha, cuando, hora, dinero, marca, marcaCuota, detalleCuota, METODO, CUOTA, buscador, mayus, vacio } from './comun.js';
import { formaMenor } from './socio.js';
import { casillas } from './acceso.js';

// socio null = visitante sin registro. Resuelve true si se cobró.
export async function cobrar(socio, { dia = hoy(), planes } = {}) {
  planes ??= (await api.rpc('recepcion_dia', { p_fecha: hoy() })).planes;
  if (!socio) planes = planes.filter(p => p.visita);
  const clave = crypto.randomUUID();
  return new Promise(res => {
    let hecho = false, plan = (socio?.pagado_hoy && planes.find(p => !p.visita)) || planes[0];
    const total = h('b', { class: 'total' }), cambio = h('p', { class: 'cambio', 'aria-live': 'polite' }), rec = h('input', { type: 'number', inputmode: 'decimal', min: 0, step: '0.5', id: 'recibido' });
    const cuenta = () => {
      total.textContent = dinero(plan.precio); const r = parseFloat(rec.value);
      cambio.textContent = isNaN(r) ? '' : r < plan.precio ? `Faltan ${dinero(plan.precio - r)}` : `Cambio: ${dinero(r - plan.precio)}`;
    };
    const conEfectivo = h('label', { class: 'campo' }, h('span', {}, 'Con cuánto paga ', h('small', {}, '(opcional)')), rec, cambio);
    const f = forma([
      h('fieldset', { class: 'opciones' }, h('legend', {}, 'Qué paga'), planes.map(p => h('label', {}, h('input', { type: 'radio', name: 'plan', value: p.id, checked: p === plan, onchange: () => { plan = p; cuenta(); } }), h('span', {}, h('b', {}, p.nombre), h('small', {}, p.visita ? (dia === hoy() ? 'Válida hoy' : `Válida ${cuando(dia)}`) : p.dias ? `${p.dias} días` : `Del ${fecha(p.desde)} al ${fecha(p.hasta)}`)), h('b', { class: 'num' }, dinero(p.precio))))),
      h('fieldset', { class: 'opciones dos' }, h('legend', {}, 'Cómo paga'), Object.entries(METODO).map(([v, t]) => h('label', {}, h('input', { type: 'radio', name: 'metodo', value: v, checked: v === 'efectivo', onchange: () => { conEfectivo.hidden = v !== 'efectivo'; } }), h('span', {}, h('b', {}, t))))),
      conEfectivo, h('p', { class: 'suma' }, 'Total', total), h('p', { class: 'sub' }, 'El precio es el mismo con tarjeta. Cobra en tu terminal y confirma aquí; no se guarda ningún dato de la tarjeta.'), h('p', { class: 'sub' }, h('b', {}, 'Dile antes de cobrar: '), 'no hay devoluciones si cancela o deja de venir.'),
    ], 'Confirmar pago', async v => {
      const r = await api.rpc('cobrar', { p_socio: socio?.id ?? null, p_plan: v.plan, p_metodo: v.metodo, p_fecha: dia, p_clave: clave });
      hecho = true; d.close(); aviso(`Pago de ${dinero(r.monto)} registrado, folio ${r.folio}.`);
    });
    cuenta(); rec.addEventListener('input', cuenta);
    const d = dialogo(socio ? `Cobrar a ${socio.nombre}` : 'Visita sin registro', !socio && h('p', {}, 'Para quien viene de paso. No se piden datos personales y su entrada queda contada.'), f);
    d.addEventListener('close', () => res(hecho));
  });
}

export function altaSocio(luego) {
  const d = dialogo('Nuevo socio', h('p', {}, 'Entrégale el aviso de privacidad y los términos antes de pedirle sus datos.'), forma([
    { id: 'nombre', etiqueta: 'Nombre completo', minlength: 2, maxlength: 80 },
    { id: 'correo', etiqueta: 'Correo', tipo: 'email', maxlength: 160, opcional: true, ayuda: 'Con este correo crea su cuenta y ve su carnet. Léelo en voz alta para confirmarlo.' },
    { id: 'telefono', etiqueta: 'Teléfono', tipo: 'tel', maxlength: 25 },
    { id: 'nacimiento', etiqueta: 'Fecha de nacimiento', tipo: 'date', ayuda: 'Mayor de 18 años. A los menores se les agrega desde la ficha de su tutor.' },
    { id: 'acepto', tipo: 'checkbox', etiqueta: h('span', {}, 'La persona leyó y aceptó el ', h('a', { href: 'privacidad.html', target: '_blank', rel: 'noopener' }, 'aviso de privacidad'), ' y los ', h('a', { href: 'terminos.html', target: '_blank', rel: 'noopener' }, 'términos'), '.') },
  ], 'Dar de alta', async v => { const id = await api.rpc('alta_socio', { p_nombre: v.nombre, p_correo: v.correo, p_telefono: v.telefono, p_nacimiento: v.nacimiento, p_acepto: v.acepto }); d.close(); aviso('Socio registrado.'); await luego?.(id); }));
}

export async function ficha(id, { rol, cambio = () => {} } = {}) {
  let s = await api.rpc('socio_detalle', { p_id: id });
  const zona = h('div'), d = dialogo('Ficha del socio', zona);
  const otra = async () => { s = await api.rpc('socio_detalle', { p_id: id }); pinta(); await cambio(); };
  const dato = (t, v) => v && h('div', {}, h('dt', {}, t), h('dd', {}, v));
  const pinta = () => {
    const prox = s.reservas.filter(r => r.fecha >= hoy() && r.estado !== 'clase_cancelada');
    llena(zona, 
      h('div', { class: 'renglon grande' }, h('div', {}, h('b', {}, s.nombre), h('small', {}, `Socio ${s.numero}, desde el ${fecha(s.desde)}`)), s.activo ? marcaCuota(s.cuota) : marca('neutra', s.anonimizado ? 'Datos borrados' : 'De baja')),
      h('p', {}, detalleCuota(s.cuota), s.cuota.pases_total ? `. Pases de invitado: ${s.cuota.pases} de ${s.cuota.pases_total}` : ''),
      !s.consentido && s.activo && h('p', { class: 'nota' }, 'Le falta aceptar el aviso de privacidad y los términos vigentes. Se le pedirá al entrar a su cuenta.'),
      s.activo && h('div', { class: 'acc' },
        boton('Cobrar', async () => { if (await cobrar(s)) await otra(); }, 'btn'),
        boton('Registrar entrada', async () => { const r = await api.rpc('registrar_ingreso', { p_codigo: null, p_socio: id }); aviso({ ok: 'Entrada registrada.', cobrar: 'Falta pagar antes de entrar.', repetido: `Ya entró a las ${r.hora}.`, baja: 'Está de baja.' }[r.resultado], r.resultado === 'cobrar'); await otra(); }, 'btn claro'),
        s.cuota.pases > 0 && s.cuota.inicio <= hoy() && boton('Usar pase de invitado', async () => { if (await confirmar('¿Usar un pase?', `Entra una persona invitada por ${s.nombre}.`, 'Usar pase')) { const n = await api.rpc('usar_pase', { p_socio: id }); aviso(`Invitado registrado. Quedan ${n}.`); await otra(); } }, 'btn claro')),
      h('dl', { class: 'ficha' }, dato('Teléfono', s.telefono), dato('Correo', s.correo && `${s.correo}${s.con_cuenta ? '' : ', aún no entra a su cuenta'}`), dato('Nacimiento', s.nacimiento && fecha(s.nacimiento)),
        dato('En una emergencia', [s.emergencia_nombre, s.emergencia_telefono].filter(Boolean).join(', ')), dato('A cargo de', s.tutor && `${s.tutor.nombre} (${s.parentesco}), ${s.tutor.telefono ?? 'sin teléfono'}`),
        dato('Visitas en 30 días', String(s.visitas_30)), dato('Última visita', s.ultimo ? `${fecha(s.ultimo)}, ${hora(s.ultimo.slice(11))}` : 'Todavía no viene')),
      s.menores.length > 0 && [h('h3', {}, 'Menores a su cargo'), s.menores.map(m => h('div', { class: 'renglon' }, h('b', {}, m.nombre), boton('Ver ficha', () => { d.close(); return ficha(m.id, { rol, cambio }); }, 'liso')))],
      prox.length > 0 && [h('h3', {}, 'Reservas'), prox.map(r => h('div', { class: 'renglon' }, h('div', {}, h('b', {}, r.clase), h('small', {}, `${mayus(cuando(r.fecha))}, ${hora(r.hora)}`)), marca(r.pagado ? 'al_dia' : 'vencida', r.pagado ? 'Pagado' : 'Falta pagar')))],
      h('h3', {}, 'Pagos'), s.pagos.length ? s.pagos.slice(0, 8).map(g => h('div', { class: 'renglon' }, h('div', {}, h('b', {}, g.concepto), h('small', {}, `Folio ${g.folio}, ${fecha(g.fecha)}, ${METODO[g.metodo].toLowerCase()}`)), g.anulado ? marca('neutra', 'Anulado') : h('b', { class: 'num' }, dinero(g.monto)))) : vacio('Sin pagos.'),
      !s.anonimizado && h('div', { class: 'acc fin' },
        boton('Editar datos', () => { const e = dialogo('Editar datos', forma([
          { id: 'nombre', etiqueta: 'Nombre completo', valor: s.nombre, minlength: 2, maxlength: 80 },
          { id: 'correo', etiqueta: 'Correo', tipo: 'email', valor: s.correo, opcional: true, ayuda: s.con_cuenta ? 'Ya entra con este correo; no se puede cambiar aquí.' : s.tutor ? 'Solo si ya cumplió 18 años y tendrá su propia cuenta.' : null },
          { id: 'telefono', etiqueta: 'Teléfono', tipo: 'tel', valor: s.telefono, maxlength: 25, opcional: true }, { id: 'nacimiento', etiqueta: 'Fecha de nacimiento', tipo: 'date', valor: s.nacimiento },
        ], 'Guardar', async v => { await api.rpc('editar_socio', { p_id: id, p_nombre: v.nombre, p_correo: v.correo, p_telefono: v.telefono, p_nacimiento: v.nacimiento }); e.close(); aviso('Datos guardados.'); await otra(); })); }, 'btn claro chico'),
        !s.tutor && s.activo && boton('Agregar a un menor', () => { const m = dialogo(`Menor a cargo de ${s.nombre}`, h('p', {}, 'Llénalo con la madre, el padre o el tutor presente.'), formaMenor(async v => { await api.rpc('alta_menor', { p_tutor: id, ...v }); m.close(); aviso('Menor registrado.'); await otra(); })); }, 'btn claro chico'),
        rol === 'admin' && boton(s.activo ? 'Dar de baja' : 'Reactivar', async () => { if (!s.activo || await confirmar('¿Dar de baja?', `${s.nombre} deja de poder reservar y entrar, y se liberan sus lugares. Puedes reactivarlo después.`, 'Dar de baja')) { await api.rpc('activar_socio', { p_id: id, p_activo: !s.activo }); await otra(); } }, 'btn claro chico'),
        rol === 'admin' && boton('Borrar sus datos', () => { const b = dialogo('Borrar los datos de forma definitiva', h('p', {}, `Se borran nombre, contacto, rutinas y cuenta de ${s.nombre}${s.menores.length ? ', y los de los menores a su cargo' : ''}. Los pagos quedan sin nombre para la contabilidad. No se puede deshacer.`), forma([{ id: 'numero', etiqueta: `Escribe su número de socio (${s.numero}) para confirmar`, inputmode: 'numeric' }], 'Borrar para siempre', async v => { await api.rpc('borrar_datos_socio', { p_id: id, p_numero: parseInt(v.numero) || 0 }); b.close(); aviso('Datos borrados.'); await otra(); })); }, 'liso')));
  };
  pinta();
}

export async function elegirSocio(titulo) {
  return new Promise(res => { let s = null; const d = dialogo(titulo, buscador('Busca al socio', x => { s = x; d.close(); })); d.addEventListener('close', () => res(s)); });
}
