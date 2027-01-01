// Única puerta a los datos: cada llamada es una función de la base que revisa quién la hace.
import { SUPABASE_URL, SUPABASE_CLAVE } from './config.js';

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_CLAVE);
const MENSAJES = {
  invalid_credentials: 'El correo o la contraseña no coinciden.',
  email_not_confirmed: 'Falta confirmar tu correo. Busca el mensaje que te enviamos.',
  email_address_not_authorized: 'Todavía no podemos enviar mensajes a ese correo. Avisa en recepción.',
  user_already_exists: 'Ese correo ya tiene cuenta. Entra con tu contraseña.',
  weak_password: 'Esa contraseña es muy fácil de adivinar. Usa al menos 10 caracteres.',
  same_password: 'Usa una contraseña distinta a la anterior.',
  mfa_verification_failed: 'El código no coincide. Revisa que sea el más reciente.',
  over_email_send_rate_limit: 'Ya enviamos varios correos. Espera unos minutos antes de pedir otro.',
  over_request_rate_limit: 'Demasiados intentos. Espera unos minutos.',
};
const revisa = ({ data, error }) => {
  if (!error) return data;
  if (MENSAJES[error.code]) throw new Error(MENSAJES[error.code]);
  // P0001 y 42501 son mensajes escritos por nuestras funciones; lo demás no se enseña tal cual.
  if (['P0001', '42501'].includes(error.code) && !/permission denied/.test(error.message)) throw new Error(error.message);
  if (['23514', '23502', '22P02', '22001'].includes(error.code)) throw new Error('Revisa los datos: hay un campo vacío o con un valor que no se permite.');
  throw new Error('No pudimos completar esto. Revisa tu conexión e inténtalo de nuevo.');
};
const regreso = () => location.origin + location.pathname;

export const api = {
  demo: false,
  ahora: () => new Date(),
  async rpc(fn, args = {}) { return revisa(await sb.rpc(fn, args)); },
  async sesion() { return (await sb.auth.getSession()).data.session; },
  alCambiar(fn) { sb.auth.onAuthStateChange(e => setTimeout(() => fn(e))); },
  async entrar(email, password) { revisa(await sb.auth.signInWithPassword({ email, password })); },
  // Devuelve true si la cuenta entró de una vez, sin pedir que confirme el correo.
  async crear(email, password) { return !!revisa(await sb.auth.signUp({ email, password, options: { emailRedirectTo: regreso() } })).session; },
  async olvide(email) { revisa(await sb.auth.resetPasswordForEmail(email, { redirectTo: regreso() })); },
  async nuevaClave(password) { revisa(await sb.auth.updateUser({ password })); },
  async salir() { await sb.auth.signOut(); },
  // Verificación en dos pasos, obligatoria para administración.
  async pasoDos() {
    const { all } = revisa(await sb.auth.mfa.listFactors());
    const listo = all.find(f => f.status === 'verified');
    if (listo) return { id: listo.id };
    for (const f of all) await sb.auth.mfa.unenroll({ factorId: f.id });
    const n = revisa(await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Vortex', issuer: 'Vortex' }));
    return { id: n.id, qr: n.totp.qr_code, secreto: n.totp.secret };
  },
  async verificar(factorId, code) { revisa(await sb.auth.mfa.challengeAndVerify({ factorId, code })); },
};
