# Despliegue

## Como se publica

- **Firebase Hosting** con destinos: `produccion`, `qa`

## Despliegue automatico

Hay 1 flujo(s) en `.github/workflows/`:

- `deploy.yml`

Revisa en GitHub que los *secrets* que usan esos flujos esten puestos:
*Settings > Secrets and variables > Actions*. Si falta alguno, el
despliegue publica una version incompleta o falla.

## Antes de publicar

- [ ] El proyecto compila sin errores
- [ ] Revisado con la version compilada, no solo en desarrollo
- [ ] Todas las variables de [configuracion.md](configuracion.md) estan puestas en el destino
- [ ] Probado el recorrido principal de punta a punta
