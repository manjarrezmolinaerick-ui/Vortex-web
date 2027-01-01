// DEMO: mismos datos y reglas que la versión real, pero inventados y dentro de esta página.
// Nada sale del navegador y todo vuelve al inicio al recargar.
const DIA = 864e5, id = () => crypto.randomUUID();
const mx = d => new Date(d.getTime() - 6 * 36e5).toISOString(); // Ciudad de México, UTC-6 todo el año
// La demo ocurre un jueves a las 6:25 p. m., el día con más clases.
const ya = new Date(), jueves = (4 - new Date(mx(ya)).getUTCDay() + 7) % 7;
const inicio = new Date(mx(new Date(ya.getTime() + jueves * DIA)).slice(0, 10) + 'T18:25:00-06:00');
const ahora = () => new Date(inicio.getTime() + (Date.now() - ya.getTime()));
const hoy = () => mx(ahora()).slice(0, 10), local = d => mx(d).slice(0, 16);
const mas = (f, n) => new Date(Date.parse(f + 'T12:00:00Z') + n * DIA).toISOString().slice(0, 10);
const isod = f => new Date(f + 'T12:00:00Z').getUTCDay() || 7;
const en = (f, h) => new Date(`${f}T${h}:00-06:00`);
const dias = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / DIA);
const mal = t => { throw new Error(t); };
const limpio = t => (t ?? '').trim().replace(/\s+/g, ' ');
let semilla = 7; const azar = () => (semilla = semilla * 16807 % 2147483647) / 2147483647, uno = l => l[Math.floor(azar() * l.length)];

// ── Datos inventados
const planes = [
  { id: id(), nombre: 'Visita', precio: 50, visita: true, dias: 1, desde: null, hasta: null, pases: 0, activo: true },
  { id: id(), nombre: 'Visita con 50% (promoción Google)', precio: 25, visita: true, dias: 1, desde: null, hasta: null, pases: 0, activo: true },
  { id: id(), nombre: 'Mensualidad', precio: 500, visita: false, dias: 30, desde: null, hasta: null, pases: 0, activo: true },
  { id: id(), nombre: 'Anualidad 2027', precio: 2500, visita: false, dias: null, desde: '2027-01-01', hasta: '2027-12-31', pases: 12, activo: true },
];
const [VISITA, , MES, ANUAL] = planes;
const clases = [[1, '09:00', 'Pilates', 'Cecy'], [1, '19:00', 'Calistenia', ''], [2, '08:00', 'Barre', 'Andy'], [2, '19:00', 'Barre', 'Andy'], [2, '19:00', 'Calistenia', ''], [2, '19:00', 'Niños', 'Venesa y Jesús Tapia'], [3, '17:30', 'Niños', 'Jesús Tapia'], [3, '19:00', 'Calistenia', ''], [4, '07:00', 'Barre', 'Andy'], [4, '08:00', 'Movilidad', 'Mimi'], [4, '09:00', 'Strong', 'Mimi'], [4, '19:00', 'Barre', 'Andy'], [4, '19:00', 'Calistenia', ''], [4, '19:00', 'Niños', 'Venesa y Jesús Tapia'], [5, '08:00', 'Barre', 'Andy'], [5, '09:00', 'Pilates', 'Cecy'], [5, '17:00', 'Running club', ''], [6, '12:30', 'Defensa personal', 'Jesús Tapia']]
  .map(([dia, hora, nombre, instructor]) => ({ id: id(), dia, hora, nombre, instructor, minutos: 60, cupo: 15, gratis: nombre === 'Running club', solo_menores: nombre === 'Niños', activa: true }));
const personal = [['Persona de administración', 'admin'], ['Persona de recepción', 'recepcion'], ['Persona entrenadora', 'entrenador']].map(([nombre, rol]) => ({ id: id(), nombre, rol, correo: `${rol}@ejemplo.mx`, activo: true, entro: true }));
const socios = [], pagos = [], membresias = [], reservas = [], ingresos = [], solicitudes = [], grupos = [], rutinas = [], canceladas = [], cortes = {}, bitacora = [];
const ajustes = { responsable: '', domicilio: '', correo_privacidad: '', telefono: '', devoluciones: 'Lo que pagaste por visitas, mensualidades o anualidades no se devuelve si decides cancelar o dejas de venir. En recepción te lo recordamos antes de cobrarte. Sí te devolvemos lo que corresponda si no podemos darte el servicio por causa nuestra, si te cobramos por error o en los demás casos que marque la ley, con la bonificación que esta señale.', registro_abierto: false, promo_google: true, aviso_version: '2026-12-27', terminos_version: '2026-12-27' };
const nuevoSocio = d => { const n = 1001 + socios.length, s = { id: id(), numero: n, qr: 'vortexdemo' + String(n * 7919).padStart(22, '0'), activo: true, telefono: null, correo: null, tutor: null, parentesco: null, emergencia_nombre: null, emergencia_telefono: null, promociones: false, consentido: true, cuenta: false, desde: hoy(), ...d }; socios.push(s); return s; };
const pago = (s, p, metodo, cuando, por = personal[1]) => { const g = { id: id(), folio: pagos.length + 1, socio: s, plan: p, concepto: p.nombre, monto: p.precio, metodo, por, en: cuando, clave: id(), anulado: false, motivo: null }; pagos.push(g); return g; };
const miembro = (s, p, g, ini, fin) => membresias.push({ socio: s, plan: p, pago: g, inicio: ini, fin, visita: p.visita, pases: p.pases, usados: 0, cancelada: false });

const N = ['Valeria Ríos', 'Tomás Aguilar', 'Renata Cuevas', 'Iván Morales', 'Daniela Ponce', 'Óscar Beltrán', 'Fernanda Luna', 'Rodrigo Sáenz', 'Mariana Toledo', 'Emiliano Vera', 'Paola Quiroz', 'Héctor Nava', 'Lucía Barrera', 'Bruno Carmona', 'Ximena Rosas', 'Andrés Palacios', 'Natalia Vega', 'Julio Cisneros', 'Karla Montes', 'Sebastián Duarte', 'Elena Robles', 'Mauricio Lara', 'Jimena Soto', 'Arturo Peña', 'Camila Ibarra', 'Diego Zamora', 'Regina Salas', 'Pablo Trejo', 'Abril Medina', 'Gael Fuentes', 'Montserrat Gil', 'Raúl Espino', 'Sofía Arce', 'Leonardo Bravo', 'Claudia Mena', 'Hugo Rangel', 'Ingrid Osorio', 'Samuel Corona', 'Teresa Olmos', 'Nicolás Ávila', 'Berenice Cano', 'Adrián Rueda'];
N.forEach((nombre, i) => {
  const s = nuevoSocio({ nombre, telefono: `244 555 ${String(1000 + i * 37).slice(-4)}`, correo: `socio${i + 1}@ejemplo.mx`, nacimiento: `${1975 + i % 30}-0${1 + i % 9}-1${i % 9}`, cuenta: i % 3 !== 2, desde: mas(hoy(), -30 - i * 6) });
  const fin = i === 0 ? 5 : i % 7 === 3 ? -(3 + i % 11) : i % 9 === 5 ? 1 + i % 7 : i % 8 === 6 ? null : 8 + (i * 5) % 22;
  if (fin === null) return;
  const f = mas(hoy(), fin), a = mas(f, -29);
  miembro(s, MES, pago(s, MES, i % 3 ? 'efectivo' : 'tarjeta', en(a, '17:' + (10 + i))), a, f);
  if (i % 10 === 4) { const g = pago(s, ANUAL, 'tarjeta', en(mas(hoy(), -4), '18:' + (10 + i))); const ini = hoy() > ANUAL.desde ? hoy() : ANUAL.desde; miembro(s, ANUAL, g, ini, ANUAL.hasta); }
});
const adultos = [...socios], VAL = socios[0];
Object.assign(VAL, { emergencia_nombre: 'Marco Ríos', emergencia_telefono: '244 555 0101' });
[['Emilio Ríos', 0, 'madre'], ['Mateo Morales', 3, 'padre'], ['Julia Ponce', 4, 'madre'], ['Bruno Nava', 11, 'padre'], ['Isabel Soto', 22, 'madre'], ['León Mena', 34, 'tutor']].forEach(([nombre, t, parentesco], i) => {
  const s = nuevoSocio({ nombre, tutor: socios[t], parentesco, nacimiento: `${2015 + i % 4}-0${3 + i}-12`, desde: mas(hoy(), -40) });
  if (i !== 4) { const a = mas(hoy(), -12 - i); miembro(s, MES, pago(s, MES, 'efectivo', en(a, '18:' + (30 + i))), a, mas(a, 29)); }
});
const menores = socios.filter(s => s.tutor);
pagos.sort((a, b) => a.en - b.en).forEach((g, i) => { g.folio = i + 1; });
const cubre = (s, f) => membresias.some(m => m.socio === s && !m.cancelada && m.inicio <= f && f <= m.fin);
const aparta = (k, f, s, estado) => reservas.push({ id: id(), clase: k, fecha: f, socio: s, estado, n: reservas.length });
const de = (d, h, n) => clases.find(k => k.dia === d && k.hora === h && k.nombre === n);
[['07:00', 'Barre', 8, 9], ['08:00', 'Movilidad', 20, 7], ['09:00', 'Strong', 29, 10]].forEach(([h, n, a, c]) => { for (let i = 0; i < c; i++) aparta(de(4, h, n), hoy(), adultos[a + i], i === 4 ? 'falto' : 'asistio'); });
for (let i = 1; i < 18; i++) aparta(de(4, '19:00', 'Barre'), hoy(), adultos[i], i < 16 ? (i < 5 ? 'asistio' : 'reservada') : 'espera');
for (let i = 18; i < 29; i++) aparta(de(4, '19:00', 'Calistenia'), hoy(), adultos[i], i < 22 ? 'asistio' : 'reservada');
menores.slice(1).forEach(s => aparta(de(4, '19:00', 'Niños'), hoy(), s, 'reservada'));
for (let d = 1; d < 8; d++) { const f = mas(hoy(), d); for (const k of clases.filter(k => k.dia === isod(f))) { const g = k.solo_menores ? menores.slice(1) : [...adultos.slice(1)].sort(() => azar() - .5).slice(0, d === 5 && k.nombre === 'Barre' ? 15 : 2 + Math.floor(azar() * 11)); g.forEach(s => aparta(k, f, s, 'reservada')); } }
aparta(de(5, '09:00', 'Pilates'), mas(hoy(), 1), VAL, 'reservada');
// Entradas de 26 semanas con la forma del horario del gym; las de hoy, hasta esta hora.
const PESO = { 1: { 9: 5, 17: 5, 18: 9, 19: 15, 20: 9, 21: 4 }, 2: { 8: 6, 17: 6, 18: 11, 19: 22, 20: 12, 21: 5 }, 3: { 17: 8, 18: 10, 19: 14, 20: 9, 21: 4 }, 4: { 7: 5, 8: 6, 9: 6, 17: 7, 18: 12, 19: 20, 20: 11, 21: 5 }, 5: { 8: 5, 9: 6, 17: 8, 18: 9, 19: 7, 20: 5, 21: 2 }, 6: { 11: 6, 12: 11, 13: 9, 14: 6, 15: 4 }, 7: { 11: 5, 12: 8, 13: 7, 14: 5, 15: 3 } };
for (let d = -182; d < 0; d++) { const f = mas(hoy(), d), fueron = new Set(); for (const [h, n] of Object.entries(PESO[isod(f)])) for (let i = Math.round(n * (.75 + azar() * .5)); i > 0; i--) { const quien = uno(socios), va = !fueron.has(quien) && azar() < .6; if (va) fueron.add(quien); ingresos.push({ socio: va ? quien : null, tipo: va ? 'socio' : 'visitante', metodo: va ? 'qr' : 'manual', en: en(f, String(h).padStart(2, '0') + ':' + String(Math.floor(azar() * 60)).padStart(2, '0')) }); } }
const llego = new Map(); for (const r of reservas) if (r.fecha === hoy() && r.estado === 'asistio') llego.set(r.socio, r.clase.hora);
let q = 0; for (const [s, h] of llego) { const m = q++ % 14; ingresos.push({ socio: s, tipo: 'socio', metodo: q % 5 ? 'qr' : 'manual', en: h === '19:00' ? en(hoy(), '18:' + String(4 + m).padStart(2, '0')) : new Date(en(hoy(), h) - (15 - m) * 6e4) }); if (!cubre(s, hoy())) miembro(s, VISITA, pago(s, VISITA, q % 2 ? 'efectivo' : 'tarjeta', new Date(ingresos.at(-1).en - 6e4)), hoy(), hoy()); }
for (const m of ['17:20', '17:48', '18:12']) { const g = pago(null, VISITA, 'efectivo', en(hoy(), m)); ingresos.push({ socio: null, tipo: 'visitante', metodo: 'manual', en: g.en, pago: g }); }
pagos.sort((a, b) => a.en - b.en).forEach((g, i) => { g.folio = i + 1; }); ingresos.sort((a, b) => a.en - b.en);
grupos.push({ id: id(), nombre: 'Calistenia avanzados', socios: adultos.slice(18, 26) }, { id: id(), nombre: 'Escalada principiantes', socios: [VAL, ...adultos.slice(5, 11)] });
const ej = l => l.map(([nombre, series, reps, descanso]) => ({ nombre, series, reps, descanso }));
rutinas.push({ id: id(), titulo: 'Primeros bloques', nota: 'Descansa bien entre intentos. La técnica va antes que la fuerza.', ejercicios: ej([['Travesía fácil para calentar', '2', '5 min', '2 min'], ['Bloques con pies silenciosos', '4', '4', '2 min'], ['Colgarse con brazos estirados', '3', '20 s', '60 s'], ['Plancha', '3', '40 s', '45 s'], ['Estiramiento de antebrazo', '2', '60 s', '']]), socio: null, grupo: grupos[1], por: personal[2], en: mas(hoy(), -3) },
  { id: id(), titulo: 'Tu primera dominada', nota: '', ejercicios: ej([['Dominada con liga', '4', '6', '90 s'], ['Bajadas lentas', '4', '5', '90 s'], ['Remo en anillas', '3', '10', '60 s'], ['Escápulas en barra', '3', '12', '45 s']]), socio: VAL, grupo: null, por: personal[2], en: mas(hoy(), -1) },
  { id: id(), titulo: 'Fuerza en barra', nota: '', ejercicios: ej([['Dominadas', '5', '6', '2 min'], ['Fondos en paralelas', '4', '10', '90 s'], ['L-sit', '4', '15 s', '60 s'], ['Elevación de piernas', '3', '12', '45 s'], ['Remo australiano', '3', '15', '45 s']]), socio: null, grupo: grupos[0], por: personal[2], en: mas(hoy(), -6) });
const habiles = (f, n) => { while (n) { f = mas(f, 1); if (isod(f) < 6) n--; } return f; };
solicitudes.push({ id: id(), folio: 1, socio: adultos[9], tipo: 'rectificacion', detalle: 'Mi fecha de nacimiento está mal, es 14 de abril.', estado: 'abierta', respuesta: '', limite: habiles(mas(hoy(), -4), 20) });

// ── Reglas
// app.html?ver=admin abre la demo directo en ese puesto.
const ver = new URLSearchParams(location.search).get('ver');
let quien = ['socio', 'recepcion', 'admin', 'entrenador', 'nuevo'].includes(ver) ? ver : 'socio', yo = quien === 'nuevo' ? null : VAL;
const anota = accion => bitacora.unshift({ en: local(ahora()), quien: personal.find(p => p.rol === quien)?.nombre ?? 'Sistema', accion });
const cuota = s => { const m = membresias.filter(m => m.socio === s && !m.visita && !m.cancelada).sort((a, b) => b.fin.localeCompare(a.fin))[0]; if (!m) return { estado: 'sin_cuota' }; const d = dias(hoy(), m.fin); return { plan: m.plan.nombre, inicio: m.inicio, vence: m.fin, dias: d, pases: m.pases - m.usados, pases_total: m.pases, estado: d < 0 ? 'vencida' : d <= 7 ? 'por_vencer' : 'al_dia' }; };
const S = i => socios.find(s => s.id === i) ?? mal('No encontramos a ese socio.'), mio = i => i ? S(i) : yo;
const edad = n => { const h = hoy(); return +h.slice(0, 4) - +n.slice(0, 4) - (h.slice(5) < n.slice(5) ? 1 : 0); };
const VIVE = ['reservada', 'espera', 'asistio', 'falto'], empieza = (k, f) => en(f, k.hora), cancelada = (k, f) => canceladas.find(x => x.clase === k && x.fecha === f);
const ocupa = (k, f) => reservas.filter(r => r.clase === k && r.fecha === f && ['reservada', 'asistio', 'falto'].includes(r.estado)).length;
const sube = (k, f) => { while (ocupa(k, f) < k.cupo && empieza(k, f) > ahora()) { const r = reservas.filter(r => r.clase === k && r.fecha === f && r.estado === 'espera').sort((a, b) => a.n - b.n)[0]; if (!r) break; r.estado = 'reservada'; } };
const resJ = (s, desde) => reservas.filter(r => r.socio === s && r.fecha >= desde && r.estado !== 'liberada').sort((a, b) => (a.fecha + a.clase.hora).localeCompare(b.fecha + b.clase.hora)).map(r => ({ id: r.id, fecha: r.fecha, hora: r.clase.hora, clase: r.clase.nombre, instructor: r.clase.instructor, estado: r.estado, pagado: r.clase.gratis || cubre(s, r.fecha), libre: ['reservada', 'espera'].includes(r.estado) && empieza(r.clase, r.fecha) > ahora() }));
const pagJ = s => pagos.filter(g => g.socio === s).reverse().map(g => ({ id: g.id, folio: g.folio, concepto: g.concepto, monto: g.monto, metodo: g.metodo, fecha: local(g.en), anulado: g.anulado }));
const rutJ = r => ({ id: r.id, titulo: r.titulo, nota: r.nota, ejercicios: r.ejercicios, socio_id: r.socio?.id ?? null, grupo_id: r.grupo?.id ?? null, para: (r.socio ?? r.grupo).nombre, entrenador: r.por.nombre, fecha: r.en, grupal: !!r.grupo });
const corta = s => ({ id: s.id, nombre: s.nombre, numero: s.numero });
const deK = i => clases.find(k => k.id === i) ?? mal('Esa clase ya no existe.');
function reserva(s, k, f, espera, web) {
  if (k.solo_menores && !s.tutor) mal('Esta clase es solo para menores.');
  if (cancelada(k, f)) mal('Esa clase está cancelada ese día.');
  if (+empieza(k, f) + (web ? 0 : k.minutos * 6e4) <= +ahora()) mal('Esa clase ya empezó.');
  if (reservas.some(r => r.socio === s && r.clase === k && r.fecha === f && VIVE.includes(r.estado))) mal('Ya hay una reserva para esta clase.');
  if (reservas.some(r => r.socio === s && r.fecha === f && ['reservada', 'espera', 'asistio'].includes(r.estado) && +empieza(r.clase, f) < +empieza(k, f) + k.minutos * 6e4 && +empieza(k, f) < +empieza(r.clase, f) + r.clase.minutos * 6e4)) mal('Ya hay otra reserva a esa hora. Libérala primero.');
  const lleno = ocupa(k, f) >= k.cupo; if (lleno && !espera) mal('La clase se acaba de llenar. Puedes entrar a la lista de espera.');
  aparta(k, f, s, lleno ? 'espera' : 'reservada'); return lleno ? 'espera' : 'reservada';
}
const libera = i => { const r = reservas.find(r => r.id === i); if (!r || !['reservada', 'espera'].includes(r.estado)) mal('Esa reserva ya no se puede liberar.'); r.estado = 'liberada'; sube(r.clase, r.fecha); };
const adulto = n => { if (!n || n > hoy() || n < '1900') mal('Revisa la fecha de nacimiento.'); if (edad(n) < 18) mal('La cuenta debe ser de una persona mayor de 18 años. Un menor se agrega desde la cuenta de su madre, padre o tutor.'); };
const menor = (t, a) => { if (!a.p_acepto) mal('La madre, el padre o el tutor debe dar su autorización.'); if (!a.p_nacimiento || a.p_nacimiento >= hoy() || edad(a.p_nacimiento) >= 18) mal('Aquí solo se agregan menores de 18 años. Un adulto necesita su propia cuenta.'); return nuevoSocio({ nombre: limpio(a.p_nombre), nacimiento: a.p_nacimiento, tutor: t, parentesco: a.p_parentesco }).id; };
const baja = (s, si) => { s.activo = si; if (!si) { reservas.filter(r => r.socio === s && r.fecha >= hoy() && ['reservada', 'espera'].includes(r.estado)).forEach(r => libera(r.id)); socios.filter(m => m.tutor === s && m.activo).forEach(m => baja(m, false)); } };
const borra = s => { socios.filter(m => m.tutor === s).forEach(borra); baja(s, false); Object.assign(s, { nombre: 'Datos borrados', correo: null, telefono: null, nacimiento: null, emergencia_nombre: null, emergencia_telefono: null, borrado: true }); for (let i = rutinas.length; i--;) if (rutinas[i].socio === s) rutinas.splice(i, 1); grupos.forEach(g => { g.socios = g.socios.filter(x => x !== s); }); };

const F = {
  mi_cuenta: () => quien === 'nuevo' && !yo ? { rol: null, registro_abierto: true, socio: null, menores: [] } : { rol: ['socio', 'nuevo'].includes(quien) ? null : quien, registro_abierto: ajustes.registro_abierto, promo_google: ajustes.promo_google, falta_2fa: false,
    socio: ['socio', 'nuevo'].includes(quien) ? { ...yo, tutor: undefined, cuota: cuota(yo), pagado_hoy: cubre(yo, hoy()) } : null, menores: socios.filter(m => m.tutor && m.tutor === yo && m.activo).map(m => ({ ...corta(m), qr: m.qr, nacimiento: m.nacimiento, cuota: cuota(m), pagado_hoy: cubre(m, hoy()) })) },
  registrarme: a => { adulto(a.p_nacimiento); yo = nuevoSocio({ nombre: limpio(a.p_nombre), telefono: limpio(a.p_telefono), nacimiento: a.p_nacimiento, promociones: a.p_promociones, cuenta: true, correo: 'nuevo@ejemplo.mx' }); },
  agregar_menor: a => menor(yo, a), promociones: a => { yo.promociones = a.p_acepta; }, consentir: () => { yo.consentido = true; },
  actualizar_datos: a => { Object.assign(yo, { telefono: limpio(a.p_telefono), emergencia_nombre: limpio(a.p_emergencia_nombre), emergencia_telefono: limpio(a.p_emergencia_telefono) }); },
  renovar_qr: a => mio(a.p_socio).qr = id().replaceAll('-', ''),
  clases_dia: a => { const s = mio(a.p_socio), f = a.p_fecha; return clases.filter(k => k.activa && k.dia === isod(f)).sort((x, y) => (x.hora + x.nombre).localeCompare(y.hora + y.nombre)).map(k => { const r = reservas.find(r => r.clase === k && r.fecha === f && r.socio === s && VIVE.includes(r.estado)), x = cancelada(k, f); return { ...k, lugares: Math.max(0, k.cupo - ocupa(k, f)), cancelada: !!x, motivo: x?.motivo, empezo: empieza(k, f) <= ahora(), mia: r ? { id: r.id, estado: r.estado } : null }; }); },
  reservar: a => reserva(mio(a.p_socio), deK(a.p_clase), a.p_fecha, a.p_espera, true), liberar: a => libera(a.p_reserva),
  mis_reservas: a => resJ(mio(a.p_socio), hoy()), mis_pagos: a => pagJ(mio(a.p_socio)),
  mis_rutinas: a => rutinas.filter(r => r.socio === mio(a.p_socio) || r.grupo?.socios.includes(mio(a.p_socio))).sort((x, y) => y.en.localeCompare(x.en)).map(rutJ),
  cancelar_membresia: a => { const s = mio(a.p_socio); membresias.filter(m => m.socio === s && !m.visita && m.fin >= hoy()).forEach(m => { m.cancelada = true; }); solicitudes.push({ id: id(), folio: solicitudes.length + 1, socio: s, tipo: 'baja_membresia', detalle: 'Canceló su membresía desde la web.', estado: 'abierta', respuesta: '', limite: habiles(hoy(), 20) }); },
  solicitar: a => { solicitudes.push({ id: id(), folio: solicitudes.length + 1, socio: yo, tipo: a.p_tipo, detalle: limpio(a.p_detalle), estado: 'abierta', respuesta: '', limite: habiles(hoy(), 20) }); return solicitudes.length; },
  mis_solicitudes: () => solicitudes.filter(s => s.socio === yo).reverse().map(({ socio, ...s }) => s),
  mis_datos: () => { const f = s => ({ nombre: s.nombre, numero: s.numero, nacimiento: s.nacimiento, cuota: cuota(s), pagos: pagJ(s), reservas: resJ(s, '2000') }); return { ...f(yo), telefono: yo.telefono, correo: yo.correo, contacto_de_emergencia: yo.emergencia_nombre, menores: socios.filter(m => m.tutor === yo).map(f) }; },

  buscar_socios: a => { const t = limpio(a.p_texto).toLowerCase(); return t.length < 2 ? [] : socios.filter(s => s.activo && (s.nombre.toLowerCase().includes(t) || String(s.numero) === t || (quien !== 'entrenador' && (s.telefono ?? '').includes(t)))).slice(0, 20).map(s => quien === 'entrenador' ? corta(s) : { ...corta(s), telefono: s.telefono, cuota: cuota(s), pagado_hoy: cubre(s, hoy()) }); },
  entrenador: () => ({ grupos: grupos.map(g => ({ id: g.id, nombre: g.nombre, socios: g.socios.map(corta) })), rutinas: [...rutinas].sort((x, y) => y.en.localeCompare(x.en)).map(rutJ), todas: clases.filter(k => k.activa).map(k => ({ ...k })),
    clases: clases.filter(k => k.activa && k.dia === isod(hoy())).sort((x, y) => x.hora.localeCompare(y.hora)).map(k => ({ id: k.id, nombre: k.nombre, hora: k.hora, cancelada: !!cancelada(k, hoy()), personas: reservas.filter(r => r.clase === k && r.fecha === hoy() && VIVE.includes(r.estado)).map(r => ({ nombre: r.socio.nombre, estado: r.estado })) })) }),
  asistentes_clase: a => [...new Set(reservas.filter(r => r.clase.id === a.p_clase && ['reservada', 'asistio'].includes(r.estado)).map(r => r.socio))].map(corta),
  guardar_grupo: a => { let g = grupos.find(g => g.id === a.p_id); if (!g) grupos.push(g = { id: id() }); g.nombre = limpio(a.p_nombre); g.socios = a.p_socios.map(S); anota('guardar grupo'); return g.id; },
  borrar_grupo: a => { const g = grupos.findIndex(g => g.id === a.p_id); for (let i = rutinas.length; i--;) if (rutinas[i].grupo === grupos[g]) rutinas.splice(i, 1); grupos.splice(g, 1); },
  guardar_rutina: a => { if (!a.p_socio === !a.p_grupo) mal('Elige un socio o un grupo.'); if (!a.p_ejercicios.length) mal('Agrega al menos un ejercicio.'); let r = rutinas.find(r => r.id === a.p_id); if (!r) rutinas.push(r = { id: id() }); Object.assign(r, { titulo: limpio(a.p_titulo), nota: a.p_nota ?? '', ejercicios: a.p_ejercicios, socio: a.p_socio ? S(a.p_socio) : null, grupo: grupos.find(g => g.id === a.p_grupo) ?? null, por: personal[2], en: hoy() }); anota('guardar rutina'); return r.id; },
  borrar_rutina: a => { rutinas.splice(rutinas.findIndex(r => r.id === a.p_id), 1); anota('borrar rutina'); },

  recepcion_dia: ({ p_fecha: f }) => ({
    clases: clases.filter(k => k.activa && k.dia === isod(f)).sort((x, y) => (x.hora + x.nombre).localeCompare(y.hora + y.nombre)).map(k => ({ ...k, ocupados: ocupa(k, f), cancelada: !!cancelada(k, f), termino: +empieza(k, f) + k.minutos * 6e4 <= +ahora(), personas: reservas.filter(r => r.clase === k && r.fecha === f && VIVE.includes(r.estado)).sort((a, b) => (a.estado === 'espera') - (b.estado === 'espera') || a.n - b.n).map(r => ({ reserva: r.id, socio: r.socio.id, nombre: r.socio.nombre, numero: r.socio.numero, menor: !!r.socio.tutor, estado: r.estado, pagado: k.gratis || cubre(r.socio, f) })) })),
    ingresos: ingresos.filter(i => local(i.en).slice(0, 10) === f).reverse().map(i => ({ hora: local(i.en).slice(11), tipo: i.tipo, metodo: i.metodo, nombre: i.socio?.nombre, numero: i.socio?.numero })),
    pagos: pagos.filter(g => local(g.en).slice(0, 10) === f).reverse().map(g => ({ id: g.id, folio: g.folio, hora: local(g.en).slice(11), nombre: g.socio?.nombre, concepto: g.concepto, monto: g.monto, metodo: g.metodo, recibio: g.por?.nombre, anulado: g.anulado, motivo: g.motivo })),
    corte: cortes[f] ?? null, planes: planes.filter(p => p.activo && (!p.hasta || p.hasta >= hoy())).sort((x, y) => y.visita - x.visita || (x.visita ? y.precio - x.precio : x.precio - y.precio)) }),
  registrar_ingreso: a => { const s = a.p_socio ? S(a.p_socio) : socios.find(s => s.qr === limpio(a.p_codigo).toLowerCase()); if (!s) return { resultado: 'desconocido' };
    const rs = reservas.filter(r => r.socio === s && r.fecha === hoy() && ['reservada', 'asistio'].includes(r.estado)), b = { socio: s.id, nombre: s.nombre, numero: s.numero, cuota: cuota(s), tutor: s.tutor?.nombre, clase: rs.map(r => `${r.clase.nombre} ${r.clase.hora}`).join(', ') || null };
    if (!s.activo) return { ...b, resultado: 'baja' };
    const u = ingresos.findLast(i => i.socio === s && i.tipo === 'socio' && ahora() - i.en < 72e5); if (u) return { ...b, resultado: 'repetido', hora: local(u.en).slice(11) };
    if (!cubre(s, hoy()) && !rs.some(r => r.clase.gratis)) return { ...b, resultado: 'cobrar' };
    ingresos.push({ socio: s, tipo: 'socio', metodo: a.p_socio ? 'manual' : 'qr', en: ahora() }); rs.forEach(r => { if (r.estado === 'reservada' && empieza(r.clase, hoy()) - ahora() <= 108e5 && +empieza(r.clase, hoy()) + r.clase.minutos * 6e4 >= +ahora()) r.estado = 'asistio'; }); return { ...b, resultado: 'ok' }; },
  cobrar: a => { const p = planes.find(p => p.id === a.p_plan) ?? mal('Elige qué se va a cobrar.'), rep = pagos.find(g => g.clave === a.p_clave); if (rep) return { folio: rep.folio, monto: rep.monto }; const s = a.p_socio && S(a.p_socio); let i = hoy(), f = i;
    if (s) { if (p.visita) { i = f = a.p_fecha ?? hoy(); if (cubre(s, i)) mal('Este socio ya tiene cubierto ese día.'); } else if (p.dias) { const u = membresias.filter(m => m.socio === s && !m.visita && !m.cancelada).map(m => mas(m.fin, 1)).sort().at(-1); i = u > i ? u : i; f = mas(i, p.dias - 1); } else { if (membresias.some(m => m.socio === s && m.plan === p && !m.cancelada)) mal('Este socio ya pagó este plan.'); i = i > p.desde ? i : p.desde; f = p.hasta; } }
    const g = pago(s || null, p, a.p_metodo, ahora(), personal.find(x => x.rol === quien)); g.clave = a.p_clave; if (s) miembro(s, p, g, i, f); else ingresos.push({ socio: null, tipo: 'visitante', metodo: 'manual', en: ahora(), pago: g }); anota('cobrar'); return { folio: g.folio, monto: g.monto, inicio: i, vence: f }; },
  anular_pago: a => { const g = pagos.find(g => g.id === a.p_pago); if (quien !== 'admin' && cortes[hoy()]) mal('Solo administración puede anular pagos de otro día o con el corte ya hecho.'); g.anulado = true; g.motivo = limpio(a.p_motivo); membresias.filter(m => m.pago === g).forEach(m => { m.cancelada = true; }); const i = ingresos.findIndex(i => i.pago === g); if (i >= 0) ingresos.splice(i, 1); anota('anular pago'); },
  usar_pase: a => { const s = S(a.p_socio), m = membresias.find(m => m.socio === s && !m.cancelada && m.inicio <= hoy() && hoy() <= m.fin && m.usados < m.pases) ?? mal('No tiene pases de invitado disponibles hoy.'); m.usados++; ingresos.push({ socio: s, tipo: 'invitado', metodo: 'manual', en: ahora() }); anota('usar pase'); return m.pases - m.usados; },
  marcar_asistencia: a => { reservas.find(r => r.id === a.p_reserva).estado = a.p_asistio ? 'asistio' : 'falto'; anota('marcar asistencia'); },
  reservar_por: a => { const e = reserva(S(a.p_socio), deK(a.p_clase), a.p_fecha, a.p_espera, false); anota('reservar por socio'); return e; }, liberar_por: a => { libera(a.p_reserva); anota('liberar por socio'); },
  alta_socio: a => { adulto(a.p_nacimiento); const c = limpio(a.p_correo).toLowerCase() || null; if (c && socios.some(s => s.correo === c)) mal('Ya hay un socio con ese correo.'); anota('alta de socio'); return nuevoSocio({ nombre: limpio(a.p_nombre), correo: c, telefono: limpio(a.p_telefono), nacimiento: a.p_nacimiento }).id; },
  alta_menor: a => { anota('alta de menor'); return menor(S(a.p_tutor), a); },
  corte: a => { const t = m => pagos.filter(g => local(g.en).slice(0, 10) === hoy() && !g.anulado && g.metodo === m).reduce((x, g) => x + g.monto, 0); cortes[hoy()] = { esperado: t('efectivo'), tarjeta: t('tarjeta'), contado: a.p_contado, nota: limpio(a.p_nota) }; anota('corte de caja'); return { diferencia: a.p_contado - t('efectivo') }; },
  socio_detalle: a => { const s = S(a.p_id), m = ingresos.filter(i => i.socio === s && i.tipo === 'socio'); anota('ver ficha'); return { ...corta(s), correo: s.correo, telefono: s.telefono, nacimiento: s.nacimiento, emergencia_nombre: s.emergencia_nombre, emergencia_telefono: s.emergencia_telefono, activo: s.activo, anonimizado: !!s.borrado, con_cuenta: s.cuenta, desde: s.desde, consentido: s.consentido, parentesco: s.parentesco, tutor: s.tutor && { ...corta(s.tutor), telefono: s.tutor.telefono }, menores: socios.filter(x => x.tutor === s && !x.borrado).map(corta), cuota: cuota(s), pagado_hoy: cubre(s, hoy()), pagos: pagJ(s), reservas: resJ(s, mas(hoy(), -30)), visitas_30: m.filter(i => ahora() - i.en < 30 * DIA).length, ultimo: m.length ? local(m.at(-1).en) : null }; },
  editar_socio: a => { const s = S(a.p_id); if (!s.tutor || edad(a.p_nacimiento) >= 18) { adulto(a.p_nacimiento); if (s.tutor && !limpio(a.p_correo)) mal('Ya es mayor de edad: escribe su correo para que tenga su propia cuenta.'); s.tutor = s.parentesco = null; } if (!s.cuenta) s.correo = limpio(a.p_correo).toLowerCase() || null; Object.assign(s, { nombre: limpio(a.p_nombre), telefono: limpio(a.p_telefono) || null, nacimiento: a.p_nacimiento }); anota('editar socio'); },
  cancelar_clase: a => { const k = deK(a.p_clase), i = canceladas.findIndex(x => x.clase === k && x.fecha === a.p_fecha); if (a.p_reabrir) canceladas.splice(i, 1); else { canceladas.push({ clase: k, fecha: a.p_fecha, motivo: limpio(a.p_motivo) }); reservas.filter(r => r.clase === k && r.fecha === a.p_fecha && ['reservada', 'espera'].includes(r.estado)).forEach(r => { r.estado = 'clase_cancelada'; }); } anota(a.p_reabrir ? 'reabrir clase' : 'cancelar clase'); },

  admin_resumen: () => { const m = pagos.filter(g => !g.anulado && local(g.en).slice(0, 7) === hoy().slice(0, 7)), t = x => m.filter(g => g.metodo === x).reduce((a, g) => a + g.monto, 0), u = new Map(ingresos.filter(i => i.tipo === 'socio').map(i => [i.socio, local(i.en).slice(0, 10)])); return { socios: socios.filter(s => !s.borrado).map(s => ({ ...corta(s), telefono: s.telefono, activo: s.activo, cuota: cuota(s), ultimo: u.get(s) ?? null })), mes: { efectivo: t('efectivo'), tarjeta: t('tarjeta'), pagos: m.length }, hoy: ingresos.filter(i => local(i.en).slice(0, 10) === hoy()).length, solicitudes: solicitudes.filter(s => s.estado === 'abierta').length }; },
  horas_pico: ({ p_semanas: n }) => { const a = mas(hoy(), -n * 7), c = {}; for (const i of ingresos) { const l = local(i.en), f = l.slice(0, 10); if (f >= a && f < hoy()) { const k = isod(f) + '-' + +l.slice(11, 13); c[k] = (c[k] ?? 0) + 1; } } return { semanas: n, desde: a, hasta: mas(hoy(), -1), celdas: Object.entries(c).map(([k, total]) => { const [dia, hora] = k.split('-').map(Number); return { dia, hora, total, promedio: Math.round(total / n * 10) / 10 }; }) }; },
  admin_config: () => ({ clases: [...clases].sort((x, y) => y.activa - x.activa || x.dia - y.dia || x.hora.localeCompare(y.hora)), planes: [...planes].sort((x, y) => y.activo - x.activo || x.precio - y.precio), personal, solicitudes: [...solicitudes].sort((x, y) => (x.estado !== 'abierta') - (y.estado !== 'abierta')).map(s => ({ ...s, socio: undefined, socio_id: s.socio.id, nombre: s.socio.nombre, numero: s.socio.numero })), bitacora: bitacora.slice(0, 100), ajustes }),
  guardar_clase: a => { let k = clases.find(k => k.id === a.p_id); const n = k ? reservas.filter(r => r.clase === k && empieza(k, r.fecha) > ahora() && ['reservada', 'espera'].includes(r.estado)).length : 0; if (n && (k.dia !== a.p_dia || k.hora !== a.p_hora || !a.p_activa)) mal(`Hay ${n} reservas para esta clase. Cancela primero esas fechas para que los socios se enteren.`); if (!k) clases.push(k = { id: id() }); Object.assign(k, { nombre: limpio(a.p_nombre), dia: a.p_dia, hora: a.p_hora, minutos: a.p_minutos, cupo: a.p_cupo, instructor: limpio(a.p_instructor), gratis: a.p_gratis, solo_menores: a.p_menores, activa: a.p_activa }); new Set(reservas.filter(r => r.clase === k).map(r => r.fecha)).forEach(f => sube(k, f)); anota('guardar clase'); },
  guardar_plan: a => { let p = planes.find(p => p.id === a.p_id); if (!p) planes.push(p = { id: id(), visita: false, desde: null, hasta: null }); Object.assign(p, { nombre: limpio(a.p_nombre), precio: a.p_precio, pases: a.p_pases, activo: a.p_activo }); if (!p.visita && !p.desde) p.dias = a.p_dias; anota('guardar plan'); },
  guardar_personal: a => { let p = personal.find(p => p.id === a.p_id); if (p?.rol === 'admin' && (a.p_rol !== 'admin' || !a.p_activo)) mal('No puedes quitarte a ti mismo el acceso de administración.'); if (!p) personal.push(p = { id: id(), correo: limpio(a.p_correo).toLowerCase(), entro: false }); Object.assign(p, { nombre: limpio(a.p_nombre), rol: a.p_rol, activo: a.p_activo }); anota('guardar personal'); },
  guardar_legales: a => { if (a.p_abrir && !ajustes.registro_abierto && !(a.p_responsable && a.p_domicilio && a.p_correo && a.p_devoluciones)) mal('Para abrir el registro faltan datos: la ley pide responsable, domicilio y contacto, y los términos necesitan la política de devoluciones.'); Object.assign(ajustes, { responsable: a.p_responsable, domicilio: a.p_domicilio, correo_privacidad: a.p_correo, telefono: a.p_telefono, devoluciones: a.p_devoluciones, promo_google: a.p_promo, registro_abierto: a.p_abrir }); try { sessionStorage.setItem('vortex-legal', JSON.stringify(ajustes)); } catch { /* solo en esta vista */ } anota('guardar datos legales'); },
  resolver_solicitud: a => { Object.assign(solicitudes.find(s => s.id === a.p_id), { estado: a.p_estado, respuesta: a.p_respuesta }); anota('resolver solicitud'); },
  activar_socio: a => { baja(S(a.p_id), a.p_activo); anota(a.p_activo ? 'reactivar socio' : 'dar de baja socio'); },
  borrar_datos_socio: a => { const s = S(a.p_id); if (s.numero !== a.p_numero) mal('El número de socio no coincide.'); borra(s); anota('borrar datos de socio'); },
};

export const api = {
  demo: true, ahora,
  async rpc(fn, args = {}) { await new Promise(r => setTimeout(r, 60)); return structuredClone(F[fn](args) ?? null); },
  async sesion() { return {}; }, alCambiar() {}, async salir() {},
};

// Barra para cambiar de persona
const barra = document.createElement('div'); barra.className = 'demo';
const t = document.createElement('span'); t.textContent = 'Demo con personas inventadas. Ver como:'; barra.append(t);
const grupo = document.createElement('div'); barra.append(grupo);
for (const [r, n] of [['socio', 'Socia'], ['recepcion', 'Recepción'], ['admin', 'Administración'], ['entrenador', 'Entrenador'], ['nuevo', 'Persona nueva']]) {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.setAttribute('aria-pressed', r === quien);
  b.addEventListener('click', () => { quien = r; yo = r === 'nuevo' ? null : VAL; for (const x of grupo.children) x.setAttribute('aria-pressed', x === b); scrollTo(0, 0); dispatchEvent(new Event('vortex:pinta')); });
  grupo.append(b);
}
document.body.prepend(barra);
