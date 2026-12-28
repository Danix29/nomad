<div align="center">

# nomad

**Prototipo funcional de recomendaciones turísticas locales basadas en mérito.**<br />
Los residentes publican recomendaciones, los turistas validan visitas (check-in / QR) y un **pool común** se reparte en proporción exacta al mérito acumulado. La publicidad vive en un carril separado y **nunca** altera el ranking orgánico.

[![Demo en vivo](https://img.shields.io/badge/Demo_en_vivo-danix29.github.io%2Fnomad-FF5A36?style=for-the-badge)](https://danix29.github.io/nomad/)
[![CI](https://github.com/Danix29/nomad/actions/workflows/ci-pages.yml/badge.svg)](https://github.com/Danix29/nomad/actions/workflows/ci-pages.yml)
[![React 18](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

Landing de presentación del concepto: **[localmerit-landing](https://github.com/Danix29/localmerit-landing)** · **[Demo de la landing](https://danix29.github.io/localmerit-landing/)**

</div>

---

## Capturas

| Feed orgánico | Mapa interactivo | Simulador del pool |
|:---:|:---:|:---:|
| ![Feed de nomad](docs/screenshots/feed.png) | ![Mapa de nomad](docs/screenshots/mapa.png) | ![Simulador del pool de mérito](docs/screenshots/pool.png) |

---

## Funcionalidades

- **Feed 100 % orgánico:** ordenación transparente basada exclusivamente en mérito verificado (sin *pay-to-rank*).
- **Vista de mapa (`/mapa`):** exploración visual de recomendaciones locales con detalle por lugar (`/place/:id`).
- **Validación de visitas:** modelo de dominio para check-in y crecimiento de mérito del autor.
- **Simulador de pool (`/pool`):** cálculo proporcional exacto del reparto del fondo común según el mérito.
- **Panel de residente (`/dashboard` y `/new`):** gestión y creación de nuevas recomendaciones.
- **Arquitectura desacoplada:** dominio puro, casos de uso y `MockRepository` en memoria listo para intercambiarse por un `ApiRepository` real sin tocar la UI.

---

## Stack y tests

- **Frontend:** React 18, TypeScript 5, Vite 5, Tailwind CSS 3, React Router 6, Zustand 4.
- **Tests unitarios:** Vitest (`19` tests en servicios de dominio: `recommendationSort`, `meritPool`, `tierCalculator`, `visitValidation` y `MockRepository`).

## Ejecución en local

Requiere **Node.js ≥ 18**.

```bash
npm install
npm run dev      # Servidor de desarrollo en http://localhost:5174
npm test         # Tests unitarios del dominio (Vitest)
npm run build    # Comprobación de tipos (tsc) + build de producción
npm run preview  # Previsualizar el build de producción
```

---

## Estructura

```text
nomad/
├── src/
│   ├── domain/          # Entidades y servicios puros (mérito, pool, tiers, ranking)
│   ├── application/     # Casos de uso
│   ├── infrastructure/  # MockRepository (intercambiable por API real)
│   ├── presentation/    # Layout, páginas y componentes React
│   └── shared/          # Tokens y utilidades compartidas
├── docs/screenshots/    # Capturas del prototipo
└── .github/workflows/   # CI (tests + build) y despliegue a GitHub Pages
```

## Licencia

Distribuido bajo la licencia [MIT](LICENSE).
