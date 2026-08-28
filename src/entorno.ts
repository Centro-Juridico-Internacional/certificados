/**
 * Que puede tocar del mundo real este despliegue.
 *
 * Produccion y QA son el MISMO codigo compilado dos veces, contra el MISMO
 * proyecto Firebase y con las mismas credenciales. Nada impide tecnicamente
 * que una prueba en QA guarde una capacitacion real y le mande el correo con
 * el enlace de Meet a la empresa cliente. Lo unico que lo impide son las dos
 * variables de abajo.
 *
 * Los valores por defecto son los de produccion: si no se define nada, el
 * comportamiento es exactamente el de siempre.
 */

const ENTORNO = (import.meta.env.VITE_ENTORNO ?? 'produccion').trim();

export const ES_PRODUCCION = ENTORNO === 'produccion';

/**
 * Coleccion de Firestore con las capacitaciones.
 *
 * QA escribe en `capacitaciones_qa`, que tiene su propia regla en
 * `firestore.rules`. Asi las pruebas no ensucian el listado del panel ni
 * disparan el control de "ya existe una capacitacion en esta fecha y hora".
 */
export const COLECCION_CAPACITACIONES = ES_PRODUCCION
  ? 'capacitaciones'
  : 'capacitaciones_qa';

/**
 * Si este despliegue puede mandar correos por EmailJS.
 *
 * Apagado en QA. El correo lleva el enlace de Meet y va al buzon que se
 * escriba en el formulario: en una prueba, eso es el correo de una empresa
 * real recibiendo una invitacion a una capacitacion que no existe.
 */
export const EMAIL_ACTIVO = ES_PRODUCCION;

/** Etiqueta para la banda superior. Vacia en produccion. */
export const ETIQUETA_ENTORNO = ES_PRODUCCION ? '' : ENTORNO.toUpperCase();
