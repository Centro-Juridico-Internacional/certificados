import { ES_PRODUCCION, ETIQUETA_ENTORNO } from "../entorno";

/**
 * Banda superior que avisa cuando el sitio NO es produccion.
 *
 * QA es una copia identica de la pagina real, en un dominio parecido. Sin algo
 * que las distinga, alguien puede agendar ahi una capacitacion de verdad y
 * quedarse esperando un correo que nunca se envio: en QA los correos estan
 * apagados a proposito. La banda cuesta poco y evita justo ese caso.
 *
 * En produccion no renderiza nada.
 */
export default function BandaEntorno() {
  if (ES_PRODUCCION) return null;

  return (
    <div
      role="status"
      style={{
        position: "sticky",
        top: 0,
        zIndex: 9999,
        background: "#8a5a00",
        color: "#fff",
        textAlign: "center",
        padding: "6px 12px",
        fontFamily: "var(--sans, system-ui)",
        fontSize: 13,
        fontWeight: 600,
        letterSpacing: "0.02em",
      }}
    >
      Entorno de {ETIQUETA_ENTORNO} — los datos son de prueba y los correos no se envian
    </div>
  );
}
