import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Por defecto se compila como produccion. Asi un build hecho a mano, sin
// definir nada, se comporta como siempre — que es lo que espera cualquiera
// que clone el repositorio y corra `npm run build`.
//
// En los despliegues no se deja al azar: .github/workflows/deploy.yml define
// VITE_ENTORNO segun la rama (main -> produccion, cualquier otra -> qa).
process.env.VITE_ENTORNO = process.env.VITE_ENTORNO || 'produccion'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
  ],
})
