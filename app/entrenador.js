import { api } from './api.js';
import { llena, h, boton, forma, dialogo, confirmar, aviso, pestanas, buscador, fecha, hora, cuantos, marca, DIAS, vacio } from './comun.js';

const PLANTILLAS = { // punto de partida editable
  'Fuerza de agarre': [['Suspensiones en presa grande', '5', '10 s', '90 s'], ['Dominadas', '4', '6', '2 min'], ['Remo en anillas', '3', '10', '60 s'], ['Plancha', '3', '40 s', '45 s']],
  'Calistenia básica': [['Fondos en paralelas', '4', '8', '90 s'], ['Dominada australiana', '4', '10', '60 s'], ['Sentadilla', '4', '15', '60 s'], ['Elevación de piernas', '3', '12', '45 s']],
};

export function entrenador(raiz) {
  let D;
  const otra = () => p.ir(p.actual());
  const editor = (r = {}, destino) => {
    let quien = destino ?? (r.socio_id ? { socio: r.socio_id, nombre: r.para } : r.grupo_id ? { grupo: r.grupo_id } : D.grupos.length ? { grupo: D.grupos[0].id } : {});
    const filas = h('ol', { class: 'ejs' });
    const fila = (e = {}) => { const li = h('li', {}, [['nombre', 'Ejercicio', 80], ['series', 'Series', 20], ['reps', 'Repeticiones o tiempo', 30], ['descanso', 'Descanso', 30]].map(([k, t, m]) => h('label', { class: 'campo ' + k }, h('span', {}, t), h('input', { 'data-k': k, value: e[k] ?? '', maxlength: m }))), boton('Quitar', () => li.remove(), 'liso')); return li; };
    filas.append(...(r.ejercicios ?? [{}, {}, {}]).map(fila));
    const para = h('div');
    const pintaPara = () => llena(para, 
      h('div', { class: 'si-no', role: 'group', 'aria-label': 'Para quién' }, boton('Un grupo', () => { quien = { grupo: D.grupos[0]?.id }; pintaPara(); }, '', { 'aria-pressed': !quien.socio && !quien.buscar }), boton('Una persona', () => { quien = { buscar: true }; pintaPara(); }, '', { 'aria-pressed': !!(quien.socio || quien.buscar) })),
      quien.socio ? h('div', { class: 'renglon' }, h('b', {}, quien.nombre), boton('Cambiar', () => { quien = { buscar: true }; pintaPara(); }, 'liso')) : quien.buscar ? buscador('Busca al socio', s => { quien = { socio: s.id, nombre: s.nombre }; pintaPara(); })
        : D.grupos.length ? h('label', { class: 'campo' }, h('span', {}, 'Grupo'), h('select', { onchange: e => { quien = { grupo: e.target.value }; } }, D.grupos.map(g => h('option', { value: g.id, selected: g.id === quien.grupo }, `${g.nombre} (${g.socios.length})`)))) : h('p', {}, 'Todavía no hay grupos. Crea uno en la pestaña Grupos o elige a una persona.'));
    pintaPara();
    const d = dialogo(r.id ? 'Editar rutina' : 'Nueva rutina', para, forma([
      { id: 'titulo', etiqueta: 'Nombre de la rutina', valor: r.titulo, minlength: 2, maxlength: 80 },
      !r.id ? h('div', { class: 'enl' }, h('small', {}, 'Empezar con:'), Object.entries(PLANTILLAS).map(([n, l]) => boton(n, () => { d.querySelector('#c-titulo').value ||= n; llena(filas, ...l.map(([nombre, series, reps, descanso]) => fila({ nombre, series, reps, descanso }))); }, 'liso'))) : h('span'),
      filas, boton('Agregar ejercicio', () => { filas.append(fila()); filas.lastChild.querySelector('input').focus(); }, 'btn claro chico'),
      { id: 'nota', etiqueta: 'Indicaciones', tipo: 'textarea', valor: r.nota, maxlength: 1000, opcional: true, ayuda: 'No escribas lesiones, enfermedades ni diagnósticos: son datos sensibles y la ley pide un permiso especial.' },
    ], 'Guardar rutina', async v => {
      const ej = [...filas.children].map(li => Object.fromEntries([...li.querySelectorAll('input')].map(i => [i.dataset.k, i.value.trim()]))).filter(e => e.nombre);
      await api.rpc('guardar_rutina', { p_id: r.id ?? null, p_titulo: v.titulo, p_nota: v.nota, p_ejercicios: ej, p_socio: quien.socio ?? null, p_grupo: quien.grupo ?? null });
      d.close(); aviso('Rutina guardada. Ya la pueden ver.'); await otra();
    }));
    d.classList.add('ancho');
  };
  const editaGrupo = (g = { nombre: '', socios: [] }) => {
    const m = new Map(g.socios.map(s => [s.id, s])), lista = h('ul', { class: 'gente-l' });
    const pinta = () => { llena(lista, ...[...m.values()].map(s => h('li', {}, h('div', {}, h('b', {}, s.nombre), h('small', {}, `${s.numero}`)), boton('Quitar', () => { m.delete(s.id); pinta(); }, 'liso')))); if (!m.size) lista.append(h('li', { class: 'vacio' }, 'Agrega a las personas del grupo.')); };
    const sel = h('select', { 'aria-label': 'Clase' }, D.todas.map(k => h('option', { value: k.id }, `${k.nombre}, ${DIAS[k.dia].toLowerCase()} ${hora(k.hora)}`)));
    pinta();
    const d = dialogo(g.id ? 'Editar grupo' : 'Nuevo grupo', forma([{ id: 'nombre', etiqueta: 'Nombre del grupo', valor: g.nombre, minlength: 2, maxlength: 60 },
      buscador('Agregar persona', s => { m.set(s.id, s); pinta(); }),
      h('label', { class: 'campo' }, h('span', {}, 'O agrega a quienes van a una clase'), h('div', { class: 'junto' }, sel, boton('Agregar', async () => { const l = await api.rpc('asistentes_clase', { p_clase: sel.value }); l.forEach(s => m.set(s.id, s)); pinta(); aviso(l.length ? `${cuantos(l.length, 'persona', 'personas')} de los últimos 30 días.` : 'Nadie ha reservado esa clase en 30 días.'); }, 'btn claro chico'))), lista],
    'Guardar grupo', async v => { await api.rpc('guardar_grupo', { p_id: g.id ?? null, p_nombre: v.nombre, p_socios: [...m.keys()] }); d.close(); aviso('Grupo guardado.'); await otra(); }));
  };
  const vistas = {
    rutinas: () => [h('div', { class: 'acc' }, boton('Nueva rutina', () => editor(), 'btn')),
      D.rutinas.length ? h('div', { class: 'tarjetas' }, D.rutinas.map(r => h('article', { class: r.grupo_id ? 'grupo' : '' }, h('p', { class: 'sub' }, r.grupo_id ? `Grupo ${r.para}` : r.para), h('h3', {}, r.titulo), h('ul', {}, r.ejercicios.slice(0, 4).map(e => h('li', {}, e.nombre, e.series && ` ${e.series}×${e.reps}`)), r.ejercicios.length > 4 && h('li', {}, `y ${r.ejercicios.length - 4} más`)), h('small', {}, `${r.entrenador ?? ''}, ${fecha(r.fecha)}`),
        h('div', { class: 'acc' }, boton('Editar', () => editor(r), 'btn claro chico'), boton('Copiar', () => editor({ titulo: r.titulo, nota: r.nota, ejercicios: r.ejercicios }), 'liso'), boton('Borrar', async () => { if (await confirmar('¿Borrar la rutina?', `«${r.titulo}» deja de aparecer para ${r.para}.`, 'Borrar')) { await api.rpc('borrar_rutina', { p_id: r.id }); await otra(); } }, 'liso'))))) : vacio('Todavía no hay rutinas.')],
    grupos: () => [h('div', { class: 'acc' }, boton('Nuevo grupo', () => editaGrupo(), 'btn')), D.grupos.length ? h('ul', { class: 'gente-l' }, D.grupos.map(g => h('li', {}, h('div', {}, h('b', {}, g.nombre), h('small', {}, g.socios.map(s => s.nombre.split(' ')[0]).join(', ') || 'Sin personas')), h('span', { class: 'met' }, cuantos(g.socios.length, 'persona', 'personas')),
      h('div', { class: 'ops' }, boton('Cargar rutina', () => editor({}, { grupo: g.id }), 'btn chico'), boton('Editar', () => editaGrupo(g), 'liso'), boton('Borrar', async () => { if (await confirmar('¿Borrar el grupo?', `Se borran también las rutinas de ${g.nombre}.`, 'Borrar')) { await api.rpc('borrar_grupo', { p_id: g.id }); await otra(); } }, 'liso'))))) : vacio('Crea un grupo para mandar la misma rutina a varias personas.')],
    hoy: () => D.clases.length ? D.clases.map(k => h('details', { class: 'sesion', open: k.personas.length > 0 }, h('summary', {}, h('time', {}, hora(k.hora)), h('b', {}, k.nombre), k.cancelada ? marca('vencida', 'Cancelada') : h('span', { class: 'cuenta' }, cuantos(k.personas.filter(x => x.estado !== 'espera').length, 'persona', 'personas'))), h('ul', { class: 'gente-l' }, k.personas.map(x => h('li', {}, h('b', {}, x.nombre), h('small', {}, { reservada: 'Apartado', asistio: 'Ya llegó', falto: 'No llegó', espera: 'En espera' }[x.estado])))))) : vacio('Hoy no hay clases.'),
  };
  const p = pestanas([['rutinas', 'Rutinas'], ['grupos', 'Grupos'], ['hoy', 'Clases de hoy']], 'rutinas', async (id, lee) => { D = await lee('entrenador'); return vistas[id](); });
  llena(raiz, h('main', { class: 'ancha' }, h('h1', {}, 'Entrenador'), p.barra, p.zona));
  return p;
}
