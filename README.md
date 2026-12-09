# ☕ CLIENTE FIEL — Programa de fidelización para cafetería (Huánuco, Perú)

*Cada compra suma, cada visita tiene recompensa.* CRM web con clientes, productos, compras, puntos (S/ 10 = 1 punto con saldo acumulable), recompensas y canjes, historial, reportes y configuración.

**Stack:** React 18 · Vite · Tailwind CSS 3 · Recharts · Lucide · localStorage.

## Ejecutar en local
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # genera /dist
```

## Subir a GitHub y publicar (GitHub Pages)
```bash
git init
git add .
git commit -m "CLIENTE FIEL v1"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/cliente-fiel.git
git push -u origin main
```
Luego en GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**. Cada `push` a `main` desplegará la app automáticamente (`.github/workflows/deploy.yml`).

## Estructura
- `src/logic.js` — reglas de negocio puras (puntos, canjes, validaciones, datos demo).
- `src/store.jsx` — estado global + persistencia en localStorage.
- `src/ui.jsx` — componentes reutilizables.
- `src/pages/*` — un módulo por sección del menú.

## Reglas clave
- Puntos = ⌊(saldo de consumo + compra) ÷ S/ por punto⌋; el residuo se conserva.
- Todo cambio de puntos genera un movimiento en el historial (saldo resultante incluido).
- Cambios de configuración no alteran compras ni canjes pasados.
- Los clientes con historial no se eliminan (se desactivan) para mantener la consistencia.

## Limitaciones
Datos solo en el navegador (sin sincronización entre dispositivos), sin login real, sin integraciones externas. Para producción real se necesita un backend y base de datos.
