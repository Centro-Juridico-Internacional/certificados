# Configuracion

Plataforma de capacitaciones: solicitudes, salas de Google Meet, aviso por correo y certificados en PDF.

---

## Variables de entorno

Esta tabla sale de **leer el codigo**, no de copiar el `.env.example`: cada
variable aparece con el archivo que de verdad la usa. Si una deja de aparecer
aqui, es que ya nadie la lee.

| Variable | Secreta | Donde se usa |
|---|---|---|
| `VITE_EMAILJS_PUBLIC_KEY` | No (viaja al navegador) | `src/pages/Home.tsx` |
| `VITE_EMAILJS_SERVICE_ID` | No (viaja al navegador) | `src/pages/Home.tsx` |
| `VITE_EMAILJS_TEMPLATE_ID` | No (viaja al navegador) | `src/pages/Home.tsx` |
| `VITE_ENTORNO` | No (viaja al navegador) | `src/entorno.ts`, `vite.config.ts` |
| `VITE_FIREBASE_API_KEY` | No (viaja al navegador) | `src/firebase.ts` |
| `VITE_FIREBASE_APP_ID` | No (viaja al navegador) | `src/firebase.ts` |
| `VITE_FIREBASE_AUTH_DOMAIN` | No (viaja al navegador) | `src/firebase.ts` |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | No (viaja al navegador) | `src/firebase.ts` |
| `VITE_FIREBASE_PROJECT_ID` | No (viaja al navegador) | `src/firebase.ts` |
| `VITE_FIREBASE_STORAGE_BUCKET` | No (viaja al navegador) | `src/firebase.ts` |

---

## Donde va cada una

| Entorno | Donde |
|---|---|
| Local | Archivo `.env` en la raiz (esta en `.gitignore`) |
| Produccion | En el panel del servicio donde se publica — ver [despliegue.md](despliegue.md) |

**Ninguna variable secreta debe entrar al repositorio.** Si alguna se filtra no
basta con borrarla del archivo: queda en el historial de git y hay que rotarla
en el servicio que la emitio.

> Las variables con prefijo `PUBLIC_` (Astro) o `VITE_` (Vite) **viajan al
> navegador**. Estan pensadas para eso, pero por lo mismo nunca deben llevar un
> secreto: una clave privada con prefijo publico queda expuesta a cualquiera.
