import { api } from './api.js';
import { llena, h, boton, forma, dialogo, confirmar, aviso, pestanas, codigoQR, espiral, logo, hoy, suma, fecha, diaCorto, diaLargo, numDia, cuando, hora, dinero, cuantos, marca, marcaCuota, detalleCuota, METODO, mayus, vacio } from './comun.js';

const TIPOS = [['acceso', 'Acceso: qué datos míos tienen'], ['rectificacion', 'Rectificación: corregir un dato'], ['cancelacion', 'Cancelación: borrar mis datos y mi cuenta'], ['oposicion', 'Oposición: que dejen de usarlos para algo'], ['revocacion', 'Retirar mi consentimiento']];
const NOMBRE_TIPO = { acceso: 'Acceso', rectificacion: 'Rectificación', cancelacion: 'Cancelación', oposicion: 'Oposición', revocacion: 'Retiro de consentimiento', baja_membresia: 'Cancelación de membresía' };

export async function derechos() {
  const lista = h('div');
  const pinta = async () => {
    const l = await api.rpc('mis_solicitudes');
    llena(lista, ...l.map(s => h('div', { class: 'renglon' }, h('div', {}, h('b', {}, `${NOMBRE_TIPO[s.tipo]}, folio ${s.folio}`), h('small', {}, s.estado === 'abierta' ? `Te respondemos a más tardar el ${fecha(s.limite)}` : s.respuesta)), marca(s.estado === 'abierta' ? 'por_vencer' : 'neutra', { abierta: 'En revisión', atendida: 'Atendida', rechazada: 'No procedió' }[s.estado]))));
  };
  await pinta();
  dialogo('Tus derechos sobre tus datos',
    h('p', {}, 'La ley te da derecho a ver, corregir, borrar u oponerte al uso de tus datos. Es gratis y respondemos en 20 días hábiles o menos.'),
    boton('Ver una copia de mis datos', async () => {
      const t = JSON.stringify(await api.rpc('mis_datos'), null, 2);
      dialogo('Tus datos en Vortex', h('pre', { tabindex: 0 }, t), h('div', { class: 'acc' }, boton('Copiar', async () => { await navigator.clipboard.writeText(t); aviso('Copiado.'); }, 'btn'),
        !api.demo && boton('Descargar', () => { const a = h('a', { href: URL.createObjectURL(new Blob([t], { type: 'application/json' })), download: 'mis-datos-vortex.json' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }, 'btn claro')));
    }, 'btn claro'),
    h('h3', {}, 'Hacer una solicitud'),
    forma([{ id: 'tipo', etiqueta: 'Qué necesitas', opciones: TIPOS }, { id: 'detalle', etiqueta: 'Cuéntanos', tipo: 'textarea', maxlength: 1500, opcional: true, ayuda: 'Si es una corrección, dinos qué dato y cómo debe quedar.' }], 'Enviar solicitud',
      async (d, f) => { const n = await api.rpc('solicitar', { p_tipo: d.tipo, p_detalle: d.detalle }); f.reset(); aviso(`Solicitud recibida. Tu folio es ${n}.`); await pinta(); }),
    lista);
}

export function socio(raiz, cuenta, recargar) {
  const yo = cuenta.socio, gente = [yo, ...cuenta.menores];
  let quien = yo, dia = hoy();
  const args = () => ({ p_socio: quien.id });
  const mio = () => quien.id === yo.id;

  const vistas = {
    async carnet() {
      const res = (await api.rpc('mis_reservas', args())).filter(r => r.libre || r.estado === 'clase_cancelada').slice(0, 3);
      const c = quien.cuota;
      return [
        h('section', { class: 'carnet' }, espiral(),
          h('div', { class: 'datos' }, logo(), h('div', {}, h('h1', {}, quien.nombre), h('p', {}, `Socio ${quien.numero}`))),
          h('button', { type: 'button', class: 'marco-qr', 'aria-label': 'Ver el código en grande', onclick: () => dialogo(quien.nombre, h('div', { class: 'qr-grande' }, codigoQR(quien.qr)), h('p', { class: 'centro' }, 'Muéstralo en recepción al llegar.')) }, codigoQR(quien.qr)),
          h('div', { class: 'franja ' + c.estado }, h('b', {}, { al_dia: 'Al día', por_vencer: c.dias === 0 ? 'Vence hoy' : `Vence en ${cuantos(c.dias, 'día', 'días')}`, vencida: 'Membresía vencida', sin_cuota: quien.pagado_hoy ? 'Visita pagada' : 'Sin membresía' }[c.estado]),
            h('span', {}, detalleCuota(c)), c.pases_total > 0 && h('span', {}, `Te quedan ${cuantos(c.pases, 'pase', 'pases')} para invitar`))),
        ['por_vencer', 'vencida'].includes(c.estado) && h('p', { class: 'nota' }, 'Renueva en recepción, en efectivo o con tarjeta. No hacemos cargos automáticos.'),
        h('section', {}, h('h2', {}, 'Próximas clases'), res.length ? res.map(r => reserva(r)) : vacio('Todavía no apartas ninguna.'), boton('Ver clases', () => p.ir('clases', true), 'btn')),
        cuenta.promo_google && h('section', { class: 'promo' }, h('img', { src: 'img/mural.jpg', alt: 'Mural de espirales de Vortex', loading: 'lazy' }),
          h('div', {}, h('h2', {}, '50% en tu próxima visita'), h('p', {}, 'Califícanos en Google, muéstralo en recepción y paga la mitad.'), h('a', { class: 'btn', href: 'https://maps.app.goo.gl/SvRa4gMPMSXCB46k8', target: '_blank', rel: 'noopener' }, 'Calificar en Google'))),
      ];
    },
    async clases() {
      const zona = h('div', { class: 'lista' });
      const tira = h('div', { class: 'dias', role: 'group', 'aria-label': 'Elige el día' });
      const pinta = async () => {
        const f = dia; for (const b of tira.children) b.setAttribute('aria-pressed', b.dataset.f === dia);
        const l = (await api.rpc('clases_dia', { p_fecha: dia, ...args() })).filter(k => !k.solo_menores || !mio()).sort((a, b) => a.empezo - b.empezo); // primero lo que falta por empezar
        if (f !== dia) return;
        llena(zona, h('h2', {}, mayus(f === hoy() ? 'Hoy, ' + diaLargo(f) : diaLargo(f))), ...l.map(k => clase(k, pinta)));
        if (!l.length) zona.append(vacio('Este día no hay clases. Puedes venir a entrenar en el horario abierto.'));
      };
      for (let i = 0; i < 8; i++) { const f = suma(hoy(), i); tira.append(h('button', { type: 'button', 'data-f': f, 'aria-label': diaLargo(f), onclick: () => { dia = f; pinta().catch(e => aviso(e.message, true)); } }, h('small', {}, i ? diaCorto(f) : 'hoy'), h('b', {}, numDia(f)))); }
      await pinta();
      return [tira, zona];
    },
    async rutina() {
      const l = await api.rpc('mis_rutinas', args());
      if (!l.length) return [h('h2', {}, 'Rutina'), vacio('Tu entrenador todavía no te asigna una. Cuando lo haga, aparece aquí.')];
      return l.map(r => h('section', { class: 'rutina' }, h('h2', {}, r.titulo), h('p', { class: 'sub' }, `${r.grupal ? `Para el grupo ${r.para}` : 'Solo para ' + (mio() ? 'ti' : quien.nombre)}${r.entrenador ? `, de ${r.entrenador}` : ''}. Actualizada el ${fecha(r.fecha)}.`),
        r.nota && h('p', { class: 'nota' }, r.nota),
        h('ol', {}, r.ejercicios.map(e => h('li', {}, h('label', {}, h('input', { type: 'checkbox' }), h('b', {}, e.nombre), h('span', {}, [e.series && `${e.series} series`, e.reps && (/^\d+$/.test(e.reps) ? `${e.reps} repeticiones` : e.reps), e.descanso && `descanso ${e.descanso}`].filter(Boolean).join(', '))))))));
    },
    async cuenta() {
      const pagos = await api.rpc('mis_pagos', args()), c = quien.cuota;
      return [
        h('section', {}, h('h2', {}, 'Membresía'), h('div', { class: 'renglon' }, h('div', {}, h('b', {}, c.plan ?? 'Visita'), h('small', {}, detalleCuota(c, true))), marcaCuota(c)),
          h('p', {}, 'Se paga en recepción, en efectivo o con tarjeta, y no se renueva sola.'),
          ['al_dia', 'por_vencer'].includes(c.estado) && boton('Cancelar la membresía', async () => {
            if (await confirmar('¿Cancelar la membresía?', `Pierdes el acceso hoy mismo y no se devuelve lo que pagaste. Tu membresía no se renueva sola: si solo quieres dejar de pagar, úsala hasta que venza.`, 'Sí, cancelar', 'Conservarla')) { await api.rpc('cancelar_membresia', args()); aviso('Membresía cancelada.'); await recargar('cuenta'); }
          }, 'liso')),
        h('section', {}, h('h2', {}, 'Pagos'), pagos.length ? pagos.map(g => h('div', { class: 'renglon' }, h('div', {}, h('b', {}, g.concepto), h('small', {}, `Folio ${g.folio}, ${fecha(g.fecha)}, ${METODO[g.metodo].toLowerCase()}`)), g.anulado ? marca('neutra', 'Anulado') : h('b', { class: 'num' }, dinero(g.monto)))) : vacio('Aquí verás lo que pagues en recepción.')),
        mio() && h('section', {}, h('h2', {}, 'Menores a tu cargo'), cuenta.menores.map(m => h('div', { class: 'renglon' }, h('div', {}, h('b', {}, m.nombre), h('small', {}, `Socio ${m.numero}`)), marcaCuota(m.cuota))), cuenta.menores.length ? null : h('p', {}, 'Agrega a tu hija o hijo para apartarle clase y tener su carnet. No necesita correo ni contraseña.'),
          boton('Agregar a un menor', () => { const d = dialogo('Agregar a un menor', formaMenor(async v => { await api.rpc('agregar_menor', v); d.close(); aviso('Listo, ya tiene su carnet.'); await recargar('cuenta'); })); }, 'btn claro')),
        mio() && h('section', {}, h('h2', {}, 'Contacto'), forma([
          { id: 'telefono', etiqueta: 'Tu teléfono', tipo: 'tel', valor: yo.telefono, maxlength: 25 },
          { id: 'en', etiqueta: 'A quién llamamos en una emergencia', valor: yo.emergencia_nombre, maxlength: 80, opcional: true, ayuda: 'Avísale a esa persona que nos diste sus datos.' },
          { id: 'et', etiqueta: 'Su teléfono', tipo: 'tel', valor: yo.emergencia_telefono, maxlength: 25, opcional: true }], 'Guardar', async d => { await api.rpc('actualizar_datos', { p_telefono: d.telefono, p_emergencia_nombre: d.en, p_emergencia_telefono: d.et }); aviso('Datos guardados.'); await recargar('cuenta'); })),
        h('section', {}, h('h2', {}, 'Privacidad'),
          mio() && h('label', { class: 'casilla' }, h('input', { type: 'checkbox', checked: yo.promociones, onchange: async e => { try { await api.rpc('promociones', { p_acepta: e.target.checked }); yo.promociones = e.target.checked; aviso(e.target.checked ? 'Te enviaremos promociones.' : 'Ya no te enviaremos promociones.'); } catch (x) { e.target.checked = !e.target.checked; aviso(x.message, true); } } }), h('span', {}, 'Quiero recibir promociones')),
          h('div', { class: 'acc' }, boton('Mis derechos sobre mis datos', derechos, 'btn claro'),
            boton('Cambiar el código QR', async () => { if (await confirmar('¿Cambiar el código QR?', 'El código anterior deja de servir. Hazlo si alguien más tiene una foto del tuyo.', 'Cambiar código')) { await api.rpc('renovar_qr', args()); aviso('Código nuevo listo.'); await recargar('carnet'); } }, 'btn claro')),
          h('p', {}, h('a', { href: 'privacidad.html' }, 'Aviso de privacidad'), ' · ', h('a', { href: 'terminos.html' }, 'Términos y reglamento'), ' · ', h('a', { href: 'cookies.html' }, 'Cookies'))),
      ];
    },
  };

  const reserva = r => h('div', { class: 'renglon' }, h('div', {}, h('b', {}, r.clase), h('small', {}, `${mayus(cuando(r.fecha))}, ${hora(r.hora)}`)),
    r.estado === 'clase_cancelada' ? marca('vencida', 'Clase cancelada') : [r.estado === 'espera' && marca('por_vencer', 'En espera'), boton('Liberar', () => soltar(r, () => p.ir('carnet')), 'btn claro chico')]);
  const soltar = async (r, luego) => {
    const espera = r.estado === 'espera';
    if (await confirmar(espera ? '¿Salir de la lista?' : '¿Liberar tu lugar?', espera ? `Dejas la lista de espera de ${r.clase}.` : `${r.clase}, ${cuando(r.fecha)} a las ${hora(r.hora)} El lugar pasa a quien esté en espera.`, espera ? 'Salir de la lista' : 'Liberar lugar', 'Conservarlo')) {
      await api.rpc('liberar', { p_reserva: r.id }); aviso(espera ? 'Saliste de la lista de espera.' : 'Lugar liberado. Gracias por avisar.'); await luego();
    }
  };
  const clase = (k, pinta) => {
    const m = k.mia, lleno = k.lugares === 0;
    const aparta = espera => async () => {
      let e; try { e = await api.rpc('reservar', { p_clase: k.id, p_fecha: dia, p_espera: espera, ...args() }); } catch (x) { await pinta(); throw x; }
      aviso(e === 'espera' ? 'Estás en la lista de espera. Si se libera un lugar, es tuyo.' : `Lugar apartado en ${k.nombre}.`); await pinta();
    };
    return h('article', { class: 'clase' + (m && ['reservada', 'asistio'].includes(m.estado) ? ' mia' : '') + (k.cancelada || (k.empezo && !m) ? ' pasada' : '') },
      h('time', { datetime: k.hora }, hora(k.hora)),
      h('div', { class: 'que' }, h('h3', {}, k.nombre), h('p', {}, [k.instructor && `con ${k.instructor}`, `${k.minutos} min`, k.gratis && 'sin costo'].filter(Boolean).join(', ')),
        k.cancelada ? h('p', { class: 'mot' }, k.motivo || 'Cancelada por hoy') : [h('div', { class: 'presas', 'aria-hidden': 'true' }, Array.from({ length: Math.min(k.cupo, 30) }, (_, i) => h('i', { class: i < Math.round((k.cupo - k.lugares) / k.cupo * Math.min(k.cupo, 30)) ? 'o' : '' }))),
          h('p', { class: 'lug' }, lleno ? `Llena, ${k.cupo} lugares` : `${cuantos(k.lugares, 'lugar libre', 'lugares libres')} de ${k.cupo}`)]),
      h('div', { class: 'ac' }, k.cancelada ? marca('vencida', 'Cancelada') : m ? [marca(m.estado === 'espera' ? 'por_vencer' : 'al_dia', { reservada: 'Apartado', espera: 'En espera', asistio: 'Asististe', falto: 'No llegaste' }[m.estado]), ['reservada', 'espera'].includes(m.estado) && !k.empezo && boton(m.estado === 'espera' ? 'Salir' : 'Liberar', () => soltar({ ...m, clase: k.nombre, fecha: dia, hora: k.hora }, pinta), 'btn claro chico')]
        : k.empezo ? h('span', { class: 'sub' }, 'Ya empezó') : lleno ? boton('Entrar a la espera', aparta(true), 'btn claro chico') : boton('Reservar', aparta(false), 'btn chico')));
  };

  const p = pestanas([['carnet', 'Carnet'], ['clases', 'Clases'], ['rutina', 'Rutina'], ['cuenta', 'Cuenta']], 'carnet', id => vistas[id](), 'pes abajo');
  const selector = gente.length > 1 && h('div', { class: 'gente', role: 'group', 'aria-label': 'De quién' }, gente.map(g => h('button', { type: 'button', 'aria-pressed': g === quien, onclick: e => { quien = g; for (const b of selector.children) b.setAttribute('aria-pressed', b === e.currentTarget); p.ir(p.actual()); } }, g === yo ? 'Yo' : g.nombre.split(' ')[0])));
  llena(raiz, h('main', { class: 'socio' }, selector || '', p.zona), p.barra);
  return p;
}

export const formaMenor = enviar => forma([
  { id: 'nombre', etiqueta: 'Nombre del menor', minlength: 2, maxlength: 80 },
  { id: 'nacimiento', etiqueta: 'Fecha de nacimiento', tipo: 'date' },
  { id: 'parentesco', etiqueta: 'Relación contigo', opciones: [['madre', 'Soy su madre'], ['padre', 'Soy su padre'], ['tutor', 'Tengo su tutela legal']] },
  { id: 'acepto', tipo: 'checkbox', etiqueta: 'Declaro que tengo la patria potestad o la tutela, y autorizo que Vortex use estos datos para sus reservas y su acceso.' },
], 'Agregar', d => enviar({ p_nombre: d.nombre, p_nacimiento: d.nacimiento, p_parentesco: d.parentesco, p_acepto: d.acepto }));
