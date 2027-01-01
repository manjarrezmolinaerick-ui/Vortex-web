import { api } from './api.js';
import { llena, h, boton, forma, dialogo, confirmar, aviso, pestanas, buscador, hoy, suma, diaLargo, hora, dinero, cuantos, marca, marcaCuota, detalleCuota, METODO, mayus, vacio } from './comun.js';
import { cobrar, altaSocio, ficha, elegirSocio } from './ficha.js';

export function recepcion(raiz, cuenta) {
  let dia = hoy(), datos;
  const rol = cuenta.rol, abiertas = new Map();
  const cifras = h('div', { class: 'cifras' }), res = h('div', { class: 'resultado', 'aria-live': 'assertive' });
  const trae = async lee => {
    datos = await lee('recepcion_dia', { p_fecha: dia });
    const van = datos.clases.flatMap(k => k.personas.filter(x => x.estado !== 'espera')), t = m => datos.pagos.filter(g => !g.anulado && (!m || g.metodo === m)).reduce((a, g) => a + g.monto, 0);
    llena(cifras, ...[[datos.ingresos.length, 'entradas'], [van.length, 'reservas'], [van.filter(x => !x.pagado).length, 'por cobrar'], [dinero(t()), 'en caja y terminal']].map(([n, x]) => h('div', {}, h('b', {}, n), h('span', {}, x))));
  };
  const otra = () => p.ir(p.actual());

  // ── Registrar entrada
  const lector = h('input', { id: 'lector', autocomplete: 'off', spellcheck: 'false', placeholder: 'Escanea el carnet' });
  const muestra = (r, codigo) => {
    const T = { ok: ['si', 'Puede pasar'], cobrar: ['no', 'Falta pagar'], repetido: ['ya', `Ya entró a las ${r.hora && hora(r.hora)}`], baja: ['no', 'Está de baja'], desconocido: ['no', 'Código no reconocido'] }[r.resultado];
    res.className = 'resultado ' + T[0];
    llena(res, h('strong', {}, T[1]), ...[r.nombre && h('b', {}, r.nombre), r.tutor && h('span', {}, `Menor a cargo de ${r.tutor}`), r.cuota && h('span', {}, detalleCuota(r.cuota)), r.clase && h('span', {}, `Hoy: ${r.clase}`),
      r.resultado === 'desconocido' && h('span', {}, 'Pide que actualice su carnet o búscalo por nombre.'),
      r.resultado === 'cobrar' && boton('Cobrar y dar entrada', async () => { if (await cobrar({ id: r.socio, nombre: r.nombre }, { planes: datos.planes })) await entra(null, r.socio); }, 'btn')].filter(Boolean));
  };
  const entra = async (codigo, socio = null) => { const r = await api.rpc('registrar_ingreso', { p_codigo: codigo, p_socio: socio }); muestra(r); await otra(); };
  lector.addEventListener('keydown', async e => { if (e.key !== 'Enter') return; e.preventDefault(); const c = lector.value.trim(); lector.value = ''; if (c) try { await entra(c); } catch (x) { aviso(x.message, true); } });

  const camara = async () => {
    let flujo; try { flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } }); }
    catch { throw new Error('No se pudo usar la cámara aquí. Da permiso en el navegador, usa un lector USB o busca por nombre.'); }
    const v = h('video', { playsinline: true, muted: true }), c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
    let sigue = true; v.srcObject = flujo; v.muted = true;
    const d = dialogo('Escanear carnet', h('div', { class: 'visor' }, v), h('p', { class: 'centro' }, 'Apunta al código del socio.'));
    d.addEventListener('close', () => { sigue = false; flujo.getTracks().forEach(t => t.stop()); });
    await v.play();
    const mira = async () => {
      if (!sigue) return;
      if (v.videoWidth) {
        const e = Math.min(1, 640 / v.videoWidth); c.width = v.videoWidth * e; c.height = v.videoHeight * e; x.drawImage(v, 0, 0, c.width, c.height);
        const q = window.jsQR(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: 'dontInvert' });
        if (q?.data) { d.close(); try { await entra(q.data); } catch (y) { aviso(y.message, true); } return; }
      }
      setTimeout(mira, 160);
    };
    mira();
  };

  // ── Clases
  const persona = (x, k) => h('li', { class: x.estado === 'espera' ? 'espera' : '' },
    h('div', {}, h('button', { type: 'button', class: 'nom', onclick: () => ficha(x.socio, { rol, cambio: otra }).catch(e => aviso(e.message, true)) }, x.nombre), h('small', {}, `${x.numero}${x.menor ? ', menor' : ''}`)),
    marca(x.pagado ? 'al_dia' : 'vencida', x.pagado ? 'Pagado' : 'Falta pagar'),
    h('div', { class: 'ops' }, !x.pagado && dia >= hoy() && boton('Cobrar', async () => { if (await cobrar({ id: x.socio, nombre: x.nombre }, { dia, planes: datos.planes })) await otra(); }, 'btn chico'),
      x.estado === 'espera' ? marca('por_vencer', 'En espera') : dia <= hoy() ? h('div', { class: 'si-no', role: 'group', 'aria-label': `Asistencia de ${x.nombre}` }, [['asistio', 'Llegó', true], ['falto', 'No llegó', false]].map(([e, t, si]) => boton(t, async () => { await api.rpc('marcar_asistencia', { p_reserva: x.reserva, p_asistio: si }); await otra(); }, '', { 'aria-pressed': x.estado === e }))) : null,
      ['reservada', 'espera'].includes(x.estado) && dia >= hoy() && boton('Liberar', async () => { if (await confirmar('¿Liberar este lugar?', `${x.nombre} deja ${k.nombre}. Si hay lista de espera, pasa la siguiente persona.`, 'Liberar')) { await api.rpc('liberar_por', { p_reserva: x.reserva }); await otra(); } }, 'liso')));
  const vistas = {
    async clases(lee) {
      await trae(lee);
      if (!datos.clases.length) return vacio('Este día no hay clases.');
      const sigue = dia === hoy() && datos.clases.find(k => !k.termino && !k.cancelada);
      return datos.clases.map(k => {
        const van = k.personas.filter(x => x.estado !== 'espera'), pag = van.filter(x => x.pagado).length;
        const d = h('details', { class: 'sesion' + (k.cancelada ? ' pasada' : ''), open: abiertas.get(k.id + dia) ?? (sigue ? k.hora === sigue.hora : false), ontoggle: e => abiertas.set(k.id + dia, e.target.open) },
          h('summary', {}, h('time', {}, hora(k.hora)), h('b', {}, k.nombre, k.instructor && h('small', {}, `con ${k.instructor}`)), k.cancelada ? marca('vencida', 'Cancelada') : h('span', { class: 'cuenta' }, h('span', {}, h('b', {}, `${k.ocupados}/${k.cupo}`), ' lugares'), h('span', {}, h('b', {}, `${pag}/${van.length}`), ' pagados'))),
          k.personas.length ? h('ul', { class: 'gente-l' }, k.personas.map(x => persona(x, k))) : vacio('Nadie ha reservado.'),
          dia >= hoy() && h('div', { class: 'acc' }, !k.cancelada && !k.termino && boton('Apuntar a alguien', async () => { const s = await elegirSocio(`Apuntar en ${k.nombre}`); if (!s) return; const e = await api.rpc('reservar_por', { p_socio: s.id, p_clase: k.id, p_fecha: dia, p_espera: k.ocupados >= k.cupo }); aviso(e === 'espera' ? `${s.nombre} quedó en lista de espera.` : `Lugar apartado para ${s.nombre}.`); await otra(); }, 'btn claro chico'),
            k.cancelada ? boton('Reabrir la clase', async () => { await api.rpc('cancelar_clase', { p_clase: k.id, p_fecha: dia, p_motivo: '', p_reabrir: true }); aviso('Clase abierta. Las reservas anteriores no regresan.'); await otra(); }, 'btn claro chico')
              : !k.termino && boton('Cancelar esta clase', () => { const c = dialogo(`Cancelar ${k.nombre}`, h('p', {}, `Solo la del ${diaLargo(dia)}. ${k.personas.length ? `${cuantos(k.personas.length, 'persona verá', 'personas verán')} el aviso en su cuenta.` : ''}`), forma([{ id: 'motivo', etiqueta: 'Motivo que verán los socios', maxlength: 200, opcional: true }], 'Cancelar la clase', async v => { await api.rpc('cancelar_clase', { p_clase: k.id, p_fecha: dia, p_motivo: v.motivo, p_reabrir: false }); c.close(); aviso('Clase cancelada.'); await otra(); })); }, 'liso')));
        return d;
      });
    },
    async entradas(lee) {
      await trae(lee);
      const T = { socio: '', visitante: 'Visita sin registro', invitado: 'Invitado de ' };
      return datos.ingresos.length ? h('ul', { class: 'gente-l' }, datos.ingresos.map(i => h('li', {}, h('time', {}, hora(i.hora)), h('div', {}, h('b', {}, i.tipo === 'visitante' ? T.visitante : T[i.tipo] + i.nombre), i.numero && h('small', {}, `${i.numero}`)), h('small', {}, i.metodo === 'qr' ? 'Con carnet' : 'Manual')))) : vacio(dia > hoy() ? 'Ese día todavía no llega.' : 'Nadie ha entrado.');
    },
    async caja(lee) {
      await trae(lee);
      const t = m => datos.pagos.filter(g => !g.anulado && g.metodo === m).reduce((a, g) => a + g.monto, 0), c = datos.corte;
      return [h('div', { class: 'caja-t' }, Object.entries(METODO).map(([m, n]) => h('div', {}, h('span', {}, n), h('b', {}, dinero(t(m)))))),
        datos.pagos.length ? h('ul', { class: 'gente-l' }, datos.pagos.map(g => h('li', { class: g.anulado ? 'anulado' : '' }, h('div', {}, h('b', {}, g.nombre ?? 'Visita sin registro'), h('small', {}, `${g.concepto}, folio ${g.folio}, ${hora(g.hora)}${g.recibio ? `, recibió ${g.recibio}` : ''}`)), h('span', { class: 'met' }, g.anulado ? `Anulado: ${g.motivo}` : METODO[g.metodo]), h('b', { class: 'num' }, dinero(g.monto)),
          !g.anulado && boton('Anular', () => { const d = dialogo('Anular pago', h('p', {}, `Folio ${g.folio}, ${dinero(g.monto)}. Lo que pagó deja de ser válido.`), forma([{ id: 'motivo', etiqueta: 'Motivo', maxlength: 200 }], 'Anular pago', async v => { await api.rpc('anular_pago', { p_pago: g.id, p_motivo: v.motivo }); d.close(); aviso('Pago anulado.'); await otra(); })); }, 'liso')))) : vacio('Sin pagos este día.'),
        c ? h('section', { class: 'corte' }, h('h3', {}, 'Corte de caja'), h('p', {}, `Efectivo esperado ${dinero(c.esperado)}, contado ${dinero(c.contado)}. `, h('b', {}, c.contado === c.esperado ? 'Cuadra.' : c.contado > c.esperado ? `Sobran ${dinero(c.contado - c.esperado)}.` : `Faltan ${dinero(c.esperado - c.contado)}.`)), c.nota && h('p', {}, c.nota)) : null,
        dia === hoy() && (!c || rol === 'admin') && h('section', { class: 'corte' }, !c && h('h3', {}, 'Corte de caja'), forma([{ id: 'contado', etiqueta: 'Efectivo contado, sin el fondo de cambio', tipo: 'number', inputmode: 'decimal', min: 0, step: '0.5' }, { id: 'nota', etiqueta: 'Nota', maxlength: 300, opcional: true }], c ? 'Repetir corte' : 'Hacer corte', async v => { const r = await api.rpc('corte', { p_contado: +v.contado, p_nota: v.nota }); aviso(r.diferencia === 0 ? 'Corte hecho, la caja cuadra.' : `Corte hecho, diferencia de ${dinero(r.diferencia)}.`); await otra(); }))];
    },
  };
  const titulo = h('h2'), sig = boton('Día siguiente', () => mueve(1), 'liso'), ant = boton('Día anterior', () => mueve(-1), 'liso'), hy = boton('Hoy', () => mueve(0), 'liso');
  const titula = () => { titulo.textContent = mayus(dia === hoy() ? 'Hoy, ' + diaLargo(dia) : diaLargo(dia)); hy.hidden = dia === hoy(); sig.disabled = dia >= suma(hoy(), 7); };
  const mueve = async n => { dia = n ? suma(dia, n) : hoy(); titula(); await otra(); };
  const p = pestanas([['clases', 'Clases'], ['entradas', 'Entradas'], ['caja', 'Caja']], 'clases', (id, lee) => vistas[id](lee));
  llena(raiz, h('main', { class: 'recep' },
    h('aside', {}, h('h1', {}, 'Recepción'), h('label', { class: 'campo lector' }, h('span', {}, 'Registrar entrada'), lector), h('div', { class: 'acc' }, boton('Usar la cámara', camara, 'btn')), res,
      buscador('Buscar a un socio', s => ficha(s.id, { rol, cambio: otra })),
      h('div', { class: 'acc' }, boton('Nuevo socio', () => altaSocio(id => ficha(id, { rol, cambio: otra })), 'btn claro'), boton('Visita sin registro', async () => { if (await cobrar(null, { planes: datos?.planes })) await otra(); }, 'btn claro'))),
    h('div', { class: 'panel' }, h('div', { class: 'fecha' }, titulo, h('div', {}, ant, hy, sig)), cifras, p.barra, p.zona)));
  titula();
  return { ...p, ir: (id, f) => p.ir(vistas[id] ? id : 'clases', f) };
}
