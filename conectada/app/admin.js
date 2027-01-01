import { api } from './api.js';
import { llena, h, boton, forma, dialogo, aviso, pestanas, adelanta, fecha, hora, dinero, cuantos, marca, marcaCuota, DIAS, CUOTA, METODO, vacio } from './comun.js';
import { ficha, altaSocio } from './ficha.js';

export function admin(raiz, cuenta) {
  let filtro = '', texto = '', semanas = 4;
  const otra = () => p.ir(p.actual()), conf = lee => lee('admin_config');
  const HR = h => `${h % 12 || 12} ${h < 12 ? 'a.' : 'p.'} m.`;

  const vistas = {
    async socios(lee) {
      const R = await lee('admin_resumen'), act = R.socios.filter(s => s.activo), n = e => act.filter(s => s.cuota.estado === e).length;
      const cuerpo = h('tbody'), nada = vacio('Nadie coincide con esta búsqueda.');
      const orden = { vencida: 0, por_vencer: 1, al_dia: 2, sin_cuota: 3 };
      const pinta = () => {
        const l = R.socios.filter(s => (filtro === 'baja' ? !s.activo : s.activo && (!filtro || s.cuota.estado === filtro)) && (!texto || s.nombre.toLowerCase().includes(texto) || String(s.numero).includes(texto) || (s.telefono ?? '').includes(texto)))
          .sort((a, b) => filtro ? (a.cuota.vence ?? '').localeCompare(b.cuota.vence ?? '') : orden[a.cuota.estado] - orden[b.cuota.estado] || a.nombre.localeCompare(b.nombre, 'es'));
        llena(cuerpo, ...l.map(s => h('tr', {}, h('td', {}, h('button', { type: 'button', class: 'nom', onclick: () => ficha(s.id, { rol: 'admin', cambio: otra }).catch(e => aviso(e.message, true)) }, s.nombre), h('small', {}, `${s.numero}`)), h('td', {}, s.activo ? marcaCuota(s.cuota) : marca('neutra', 'De baja')), h('td', {}, s.cuota.vence ? fecha(s.cuota.vence) : 'Por visita'), h('td', { class: 'op' }, s.ultimo ? fecha(s.ultimo) : 'Aún no viene'))));
        nada.hidden = l.length > 0;
        for (const b of conteo.children) b.setAttribute('aria-pressed', b.dataset.f === filtro);
      };
      const conteo = h('div', { class: 'conteo' }, [['', act.length, 'Socios activos'], ['al_dia', n('al_dia'), 'Al día'], ['por_vencer', n('por_vencer'), 'Por vencer en 7 días'], ['vencida', n('vencida'), 'Vencidas'], ['sin_cuota', n('sin_cuota'), 'Pagan por visita'], ['baja', R.socios.length - act.length, 'De baja']].map(([f, c, t]) => h('button', { type: 'button', 'data-f': f, class: f, onclick: () => { filtro = f; pinta(); } }, h('b', {}, c), h('span', {}, t))));
      const busca = h('input', { type: 'search', id: 'filtra', value: texto, placeholder: 'Nombre, número o teléfono', oninput: e => { texto = e.target.value.trim().toLowerCase(); pinta(); } });
      pinta();
      return [conteo, h('div', { class: 'mes' }, h('p', {}, 'Ingresos del mes ', h('b', {}, dinero(R.mes.efectivo + R.mes.tarjeta))), h('p', {}, `${dinero(R.mes.efectivo)} en efectivo, ${dinero(R.mes.tarjeta)} con tarjeta`), h('p', {}, cuantos(R.hoy, 'entrada hoy', 'entradas hoy')), R.solicitudes > 0 && boton(cuantos(R.solicitudes, 'solicitud de datos por responder', 'solicitudes de datos por responder'), () => p.ir('solicitudes', true), 'liso')),
        h('div', { class: 'junto barra-t' }, h('label', { class: 'campo' }, h('span', {}, 'Buscar a un socio'), busca), boton('Nuevo socio', () => altaSocio(otra), 'btn')),
        h('table', {}, h('thead', {}, h('tr', {}, ['Socio', 'Membresía', 'Vence', 'Última visita'].map((t, i) => h('th', { scope: 'col', class: i === 3 ? 'op' : '' }, t)))), cuerpo), nada];
    },
    async horas(lee) {
      const R = await lee('horas_pico', { p_semanas: semanas }), C = R.celdas;
      const sel = h('label', { class: 'campo corto' }, h('span', {}, 'Periodo'), h('select', { id: 'periodo', onchange: e => { semanas = +e.target.value; otra(); } }, [4, 8, 12, 26].map(n => h('option', { value: n, selected: n === semanas }, `Últimas ${n} semanas`))));
      if (!C.length) return [sel, vacio('Todavía no hay entradas registradas en este periodo.')];
      const max = Math.max(...C.map(c => c.promedio)), top = C.reduce((a, b) => b.total > a.total ? b : a), hs = C.map(c => c.hora), de = (d, o) => C.find(c => c.dia === d && c.hora === o);
      const porDia = DIAS.slice(1).map((n, i) => [n, C.filter(c => c.dia === i + 1).reduce((a, c) => a + c.total, 0) / R.semanas]).sort((a, b) => b[1] - a[1]);
      const tono = v => { const t = v / max, a = [253, 232, 241], m = [240, 74, 140], z = [122, 16, 66], x = t < .5 ? [a, m, t * 2] : [m, z, t * 2 - 1]; return { bg: `rgb(${x[0].map((c, i) => Math.round(c + (x[1][i] - c) * x[2]))})`, tx: (l => 1.05 / (l + .05) > (l + .05) / .056)(x[0].map((c, i) => c + (x[1][i] - c) * x[2]).map(c => (c /= 255) <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).reduce((a, c, i) => a + c * [.2126, .7152, .0722][i], 0)) ? '#fff' : '#121212' }; };
      const filas = []; for (let o = Math.min(...hs); o <= Math.max(...hs); o++) filas.push(o);
      return [h('div', { class: 'junto entre' }, h('div', {}, h('h2', {}, `${DIAS[top.dia]} a las ${HR(top.hora)}`), h('p', {}, `Es la hora con más gente: ${Math.round(top.promedio)} personas en promedio. El día más lleno es el ${porDia[0][0].toLowerCase()}, con unas ${Math.round(porDia[0][1])} entradas.`)), sel),
        h('table', { class: 'calor' }, h('caption', {}, `Entradas promedio por hora, del ${fecha(R.desde)} al ${fecha(R.hasta)}`), h('thead', {}, h('tr', {}, h('td'), DIAS.slice(1).map(d => h('th', { scope: 'col', 'aria-label': d }, d.slice(0, 3))))),
          h('tbody', {}, filas.map(o => h('tr', {}, h('th', { scope: 'row' }, HR(o)), DIAS.slice(1).map((d, i) => { const c = de(i + 1, o); if (!c) return h('td', { class: 'cero', title: `${d}, ${HR(o)}: sin entradas` }); const t = tono(c.promedio); return h('td', { style: `background:${t.bg};color:${t.tx}`, title: `${d}, ${HR(o)}: ${c.promedio} en promedio, ${c.total} en total` }, c.promedio < 1 ? '<1' : Math.round(c.promedio)); }))))),
        h('p', { class: 'sub' }, 'Cuenta a socios, invitados y visitas sin registro al momento de entrar.')];
    },
    async clases(lee) {
      const { clases } = await conf(lee);
      const edita = (k = { dia: 1, hora: '19:00', minutos: 60, cupo: 15, activa: true }) => { const d = dialogo(k.id ? 'Editar clase' : 'Nueva clase', forma([
        { id: 'nombre', etiqueta: 'Nombre', valor: k.nombre, minlength: 2, maxlength: 60 }, { id: 'dia', etiqueta: 'Día', valor: k.dia, opciones: DIAS.slice(1).map((d, i) => [i + 1, d]) }, { id: 'hora', etiqueta: 'Hora', tipo: 'time', valor: k.hora },
        { id: 'minutos', etiqueta: 'Duración en minutos', tipo: 'number', min: 15, max: 240, valor: k.minutos }, { id: 'cupo', etiqueta: 'Lugares', tipo: 'number', min: 1, max: 200, valor: k.cupo }, { id: 'instructor', etiqueta: 'Quién la da', valor: k.instructor, maxlength: 80, opcional: true },
        { id: 'gratis', tipo: 'checkbox', etiqueta: 'Sin costo', valor: k.gratis, opcional: true }, { id: 'menores', tipo: 'checkbox', etiqueta: 'Solo para menores', valor: k.solo_menores, opcional: true }, { id: 'activa', tipo: 'checkbox', etiqueta: 'Se puede reservar', valor: k.activa, opcional: true },
      ], 'Guardar', async v => { await api.rpc('guardar_clase', { p_id: k.id ?? null, p_nombre: v.nombre, p_dia: +v.dia, p_hora: v.hora, p_minutos: +v.minutos, p_cupo: +v.cupo, p_instructor: v.instructor, p_gratis: v.gratis, p_menores: v.menores, p_activa: v.activa }); d.close(); aviso('Clase guardada.'); await otra(); })); };
      return [h('div', { class: 'acc' }, boton('Nueva clase', () => edita(), 'btn')), h('ul', { class: 'gente-l' }, clases.map(k => h('li', { class: k.activa ? '' : 'anulado' }, h('div', {}, h('b', {}, k.nombre), h('small', {}, `${DIAS[k.dia]}, ${hora(k.hora)}, ${k.minutos} min${k.instructor ? `, con ${k.instructor}` : ''}`)), h('span', { class: 'met' }, [cuantos(k.cupo, 'lugar', 'lugares'), k.gratis && 'sin costo', k.solo_menores && 'menores', !k.activa && 'oculta'].filter(Boolean).join(', ')), boton('Editar', () => edita(k), 'liso'))))];
    },
    async planes(lee) {
      const { planes } = await conf(lee);
      const edita = (x = { activo: true, dias: 30, pases: 0 }) => { const d = dialogo(x.id ? 'Editar precio' : 'Nuevo plan', forma([
        { id: 'nombre', etiqueta: 'Nombre', valor: x.nombre, minlength: 2, maxlength: 60 }, { id: 'precio', etiqueta: 'Precio total en pesos, con impuestos', tipo: 'number', min: 0, step: '0.01', valor: x.precio },
        ...(x.visita || x.desde ? [] : [{ id: 'dias', etiqueta: 'Días que dura', tipo: 'number', min: 1, max: 400, valor: x.dias }]), ...(x.visita ? [] : [{ id: 'pases', etiqueta: 'Pases de invitado', tipo: 'number', min: 0, max: 100, valor: x.pases }]), { id: 'activo', tipo: 'checkbox', etiqueta: 'A la venta', valor: x.activo, opcional: true },
      ], 'Guardar', async v => { await api.rpc('guardar_plan', { p_id: x.id ?? null, p_nombre: v.nombre, p_precio: +v.precio, p_dias: v.dias ? +v.dias : null, p_pases: +(v.pases ?? 0), p_activo: v.activo }); d.close(); aviso('Plan guardado. Los pagos anteriores no cambian.'); await otra(); })); };
      return [h('div', { class: 'acc' }, boton('Nuevo plan', () => edita(), 'btn')), h('ul', { class: 'gente-l' }, planes.map(x => h('li', { class: x.activo ? '' : 'anulado' }, h('div', {}, h('b', {}, x.nombre), h('small', {}, x.visita ? 'Una visita' : x.dias ? `${x.dias} días` : `Del ${fecha(x.desde)} al ${fecha(x.hasta)}`, x.pases ? `, ${x.pases} pases de invitado` : '')), h('b', { class: 'num' }, dinero(x.precio)), boton('Editar', () => edita(x), 'liso'))))];
    },
    async equipo(lee) {
      const { personal, bitacora } = await conf(lee), ROL = [['recepcion', 'Recepción'], ['entrenador', 'Entrenador'], ['admin', 'Administración']];
      const edita = (x = { activo: true }) => { const d = dialogo(x.id ? 'Editar acceso' : 'Dar acceso', forma([{ id: 'nombre', etiqueta: 'Nombre', valor: x.nombre, minlength: 2, maxlength: 80 }, !x.id ? { id: 'correo', etiqueta: 'Correo', tipo: 'email', ayuda: 'Crea su cuenta con este correo y entra directo a su panel.' } : h('p', {}, x.correo),
        { id: 'rol', etiqueta: 'Puesto', opciones: ROL, valor: x.rol, ayuda: 'Recepción cobra y ve los datos de contacto. El entrenador solo ve nombres. Administración ve todo.' }, { id: 'activo', tipo: 'checkbox', etiqueta: 'Tiene acceso', valor: x.activo, opcional: true }], 'Guardar', async v => { await api.rpc('guardar_personal', { p_id: x.id ?? null, p_nombre: v.nombre, p_correo: v.correo ?? null, p_rol: v.rol, p_activo: v.activo }); d.close(); aviso('Acceso guardado.'); await otra(); })); };
      return [h('div', { class: 'acc' }, boton('Dar acceso', () => edita(), 'btn')), h('ul', { class: 'gente-l' }, personal.map(x => h('li', { class: x.activo ? '' : 'anulado' }, h('div', {}, h('b', {}, x.nombre), h('small', {}, x.correo)), h('span', { class: 'met' }, `${ROL.find(r => r[0] === x.rol)[1]}${!x.activo ? ', sin acceso' : x.entro ? '' : ', aún no entra'}`), boton('Editar', () => edita(x), 'liso')))),
        h('h2', {}, 'Actividad del equipo'), h('p', {}, 'Cada cobro, cambio o consulta de una ficha queda registrado.'), bitacora.length ? h('ul', { class: 'gente-l densa' }, bitacora.map(b => h('li', {}, h('time', {}, `${fecha(b.en)}, ${hora(b.en.slice(11))}`), h('b', {}, b.quien), h('span', { class: 'met' }, b.accion)))) : vacio('Sin actividad.')];
    },
    async solicitudes(lee) {
      const { solicitudes } = await conf(lee), T = { acceso: 'Quiere ver sus datos', rectificacion: 'Quiere corregir un dato', cancelacion: 'Quiere que borres sus datos', oposicion: 'Se opone a un uso', revocacion: 'Retira su consentimiento', baja_membresia: 'Canceló su membresía' };
      return [h('p', {}, 'La ley da 20 días hábiles para responder y 15 más para cumplir. Ver una ficha o borrar los datos se hace desde el nombre del socio.'), solicitudes.length ? h('ul', { class: 'gente-l' }, solicitudes.map(s => h('li', { class: s.estado === 'abierta' ? '' : 'anulado' }, h('div', {}, h('button', { type: 'button', class: 'nom', onclick: () => ficha(s.socio_id, { rol: 'admin', cambio: otra }).catch(e => aviso(e.message, true)) }, s.nombre), h('small', {}, `Folio ${s.folio}. ${T[s.tipo]}.`), s.detalle && h('p', {}, s.detalle), s.respuesta && h('p', {}, h('b', {}, 'Respuesta: '), s.respuesta)), h('span', { class: 'met' }, s.estado === 'abierta' ? `Responde antes del ${fecha(s.limite)}` : s.estado === 'atendida' ? 'Atendida' : 'No procedió'),
        s.estado === 'abierta' && boton('Responder', () => { const d = dialogo(`Responder folio ${s.folio}`, forma([{ id: 'estado', etiqueta: 'Resultado', opciones: [['atendida', 'Se atendió'], ['rechazada', 'No procede']] }, { id: 'respuesta', etiqueta: 'Qué le dices a la persona', tipo: 'textarea', maxlength: 1500, ayuda: 'Si no procede, explica el motivo.' }], 'Enviar respuesta', async v => { await api.rpc('resolver_solicitud', { p_id: s.id, p_estado: v.estado, p_respuesta: v.respuesta }); d.close(); aviso('Respuesta guardada.'); await otra(); })); }, 'btn chico')))) : vacio('No hay solicitudes.')];
    },
    async legal(lee) {
      const { ajustes: a } = await conf(lee);
      const falta = [['responsable', 'quién es responsable'], ['domicilio', 'su domicilio'], ['correo_privacidad', 'un correo de contacto'], ['devoluciones', 'la política de devoluciones']].filter(([k]) => !a[k]).map(x => x[1]);
      return [falta.length > 0 && h('p', { class: 'nota' }, `Antes del lanzamiento falta escribir ${new Intl.ListFormat('es').format(falta)}. Sin eso no se puede abrir el registro.`), forma([
        { id: 'responsable', etiqueta: 'Responsable de los datos', valor: a.responsable, opcional: 'luego', ayuda: 'Nombre completo de la persona o razón social de la empresa dueña del gym.' }, { id: 'domicilio', etiqueta: 'Domicilio', valor: a.domicilio, opcional: 'luego', ayuda: 'Calle, número, colonia, código postal y ciudad.' },
        { id: 'correo', etiqueta: 'Correo para temas de datos personales', tipo: 'email', valor: a.correo_privacidad, opcional: 'luego' }, { id: 'telefono', etiqueta: 'Teléfono', tipo: 'tel', valor: a.telefono, opcional: 'luego' }, { id: 'devoluciones', etiqueta: 'Política de devoluciones', tipo: 'textarea', valor: a.devoluciones, opcional: 'luego', ayuda: 'Qué pasa con el dinero si alguien cancela su mensualidad o anualidad. Aparece en los términos.' },
        { id: 'promo', tipo: 'checkbox', opcional: true, etiqueta: 'Mostrar a los socios la promoción de 50% por calificar en Google', valor: a.promo_google }, { id: 'abrir', tipo: 'checkbox', opcional: true, etiqueta: 'Registro abierto: cualquier adulto puede crear su carnet', valor: a.registro_abierto },
      ], 'Guardar', async v => { await api.rpc('guardar_legales', { p_responsable: v.responsable, p_domicilio: v.domicilio, p_correo: v.correo, p_telefono: v.telefono, p_devoluciones: v.devoluciones, p_promo: v.promo, p_abrir: v.abrir }); aviso('Datos guardados. Ya aparecen en los documentos.'); await otra(); }, 'estrecha'),
      h('p', {}, h('a', { href: 'privacidad.html' }, 'Ver aviso de privacidad'), ' · ', h('a', { href: 'terminos.html' }, 'Ver términos'))];
    },
  };
  const p = pestanas([['socios', 'Socios'], ['horas', 'Horas pico'], ['clases', 'Clases'], ['planes', 'Precios'], ['equipo', 'Equipo'], ['solicitudes', 'Solicitudes'], ['legal', 'Datos legales']], 'socios', (id, lee) => vistas[id](lee));
  llena(raiz, h('main', { class: 'ancha' }, h('h1', {}, 'Administración'), p.barra, p.zona));
  adelanta('admin_config');
  return p;
}
