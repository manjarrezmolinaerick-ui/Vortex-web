import { api } from './api.js';
import { llena, h, forma, boton, aviso, espiral, logo } from './comun.js';

const enlace = (t, a) => h('a', { href: a, target: '_blank', rel: 'noopener' }, t);
export const casillas = [
  { id: 'privacidad', tipo: 'checkbox', etiqueta: h('span', {}, 'Leí y acepto el ', enlace('aviso de privacidad', 'privacidad.html'), '.') },
  { id: 'terminos', tipo: 'checkbox', etiqueta: h('span', {}, 'Leí y acepto los ', enlace('términos y el reglamento', 'terminos.html'), ', y entiendo los riesgos de escalar y entrenar.') },
];
const clonar = l => l.map(c => ({ ...c, etiqueta: c.etiqueta.cloneNode(true) }));
const marco = (titulo, texto, ...x) => h('main', { class: 'acceso' }, h('div', { class: 'lado' }, espiral(), h('a', { href: 'index.html', 'aria-label': 'Ir a la página de Vortex' }, logo()), h('h1', {}, titulo), texto && h('p', {}, texto)), h('div', { class: 'caja' }, x));

export function acceso(raiz, modo = 'entrar') {
  const ir = m => acceso(raiz, m);
  const correo = { id: 'correo', etiqueta: 'Correo', tipo: 'email', autocomplete: 'email' };
  const clave = n => ({ id: 'clave', etiqueta: 'Contraseña', tipo: 'password', autocomplete: n ? 'new-password' : 'current-password', ...(n && { minlength: 10, ayuda: 'Mínimo 10 caracteres. No uses la de otro sitio.' }) });
  const v = {
    entrar: () => marco('Tu lugar en el muro', 'Aparta clase, consulta tu rutina y entra con tu código.', h('h2', {}, 'Entrar'),
      forma([correo, clave()], 'Entrar', d => api.entrar(d.correo, d.clave)),
      h('div', { class: 'enl' }, boton('Crear mi cuenta', () => ir('crear'), 'liso'), boton('Olvidé mi contraseña', () => ir('olvide'), 'liso'))),
    crear: () => marco('Tu lugar en el muro', 'Una cuenta por persona adulta. Desde ella puedes agregar a los menores a tu cargo.', h('h2', {}, 'Crear mi cuenta'),
      forma([correo, clave(true)], 'Crear cuenta', async d => { if (await api.crear(d.correo, d.clave)) return; llena(raiz, marco('Revisa tu correo', null, h('h2', {}, 'Falta un paso'), h('p', {}, `Si ${d.correo} no tenía cuenta, te enviamos un enlace para confirmarla. Ábrelo y termina tu registro.`), boton('Volver a entrar', () => ir('entrar'), 'btn'))); }),
      h('div', { class: 'enl' }, boton('Ya tengo cuenta', () => ir('entrar'), 'liso'))),
    olvide: () => marco('Recupera tu cuenta', null, h('h2', {}, 'Nueva contraseña'),
      forma([correo], 'Enviarme el enlace', async d => { await api.olvide(d.correo); aviso('Si ese correo tiene cuenta, el enlace ya va en camino.'); ir('entrar'); }),
      h('div', { class: 'enl' }, boton('Volver', () => ir('entrar'), 'liso'))),
    nueva: () => marco('Recupera tu cuenta', null, h('h2', {}, 'Escribe tu nueva contraseña'),
      forma([clave(true)], 'Guardar', async d => { await api.nuevaClave(d.clave); aviso('Contraseña guardada.'); dispatchEvent(new Event('vortex:pinta')); })),
  };
  llena(raiz, v[modo]());
}

export async function pasoDos(raiz, listo) {
  const f = await api.pasoDos();
  llena(raiz, marco('Administración', 'Esta cuenta ve los datos de todos los socios. Por eso pide un segundo paso.',
    h('h2', {}, f.qr ? 'Activa la verificación' : 'Escribe tu código'),
    f.qr ? [h('ol', { class: 'pasos' }, h('li', {}, 'Instala y abre Google Authenticator en tu celular.'), h('li', {}, 'Ahí toca + y «Escanear un código QR». La cámara normal no sirve, porque abre otra app.'), h('li', {}, 'Escribe aquí los 6 números que aparecen en el celular. Cambian cada 30 segundos.')),
      h('img', { class: 'qr-mfa', src: f.qr, alt: 'Código QR para la app de verificación' }), h('p', {}, h('small', {}, 'Si no puedes escanearlo, escribe esta clave en la app: '), h('code', {}, f.secreto))]
      : h('p', {}, 'Abre tu app de códigos y escribe los 6 números de Vortex.'),
    forma([{ id: 'codigo', etiqueta: 'Código de 6 números', inputmode: 'numeric', autocomplete: 'one-time-code', pattern: '[0-9]{6}', maxlength: 6 }], 'Verificar', async d => { await api.verificar(f.id, d.codigo); await listo(); }),
    h('div', { class: 'enl' }, boton('Salir', () => api.salir(), 'liso'))));
}

export function registro(raiz, cuenta, listo) {
  llena(raiz, marco('Tu carnet de Vortex', 'Con esto creamos tu carnet. Te toma un minuto.', h('h2', {}, 'Completa tu registro'),
    cuenta.registro_abierto ? forma([
      { id: 'nombre', etiqueta: 'Nombre completo', autocomplete: 'name', minlength: 2, maxlength: 80 },
      { id: 'telefono', etiqueta: 'Teléfono', tipo: 'tel', autocomplete: 'tel', maxlength: 25, ayuda: 'Solo para avisarte de tus clases y tu membresía.' },
      { id: 'nacimiento', etiqueta: 'Fecha de nacimiento', tipo: 'date', autocomplete: 'bday', ayuda: 'La cuenta es para mayores de 18 años.' },
      ...clonar(casillas),
      { id: 'promociones', tipo: 'checkbox', opcional: true, etiqueta: 'Quiero recibir promociones. Es opcional y lo puedo cambiar cuando quiera.' },
    ], 'Crear mi carnet', async d => { await api.rpc('registrarme', { p_nombre: d.nombre, p_telefono: d.telefono, p_nacimiento: d.nacimiento, p_privacidad: d.privacidad, p_terminos: d.terminos, p_promociones: d.promociones }); await listo(); })
      : h('p', {}, 'El registro en línea todavía no está abierto. Tu correo ya quedó confirmado; vuelve cuando Vortex lo anuncie o pregunta en recepción.'),
    !api.demo && h('div', { class: 'enl' }, boton('Salir', () => api.salir(), 'liso'))));
}

export function consentir(raiz, listo, derechos) {
  llena(raiz, marco('Antes de seguir', 'Necesitamos tu autorización para usar tus datos.', h('h2', {}, 'Revisa y acepta'),
    forma(clonar(casillas), 'Aceptar y continuar', async d => { await api.rpc('consentir', { p_privacidad: d.privacidad, p_terminos: d.terminos }); await listo(); }),
    h('p', {}, 'Si no quieres aceptar, puedes pedir una copia de tus datos o que los borremos.'),
    h('div', { class: 'enl' }, boton('Mis derechos sobre mis datos', derechos, 'liso'), boton('Salir', () => api.salir(), 'liso'))));
}
