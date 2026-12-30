<div align="center">

<img src="docs/social-preview.png" alt="nomad — recomendaciones turísticas por mérito" width="100%" />

<br /><br />

[![Demo en vivo](https://img.shields.io/badge/Demo_en_vivo-danix29.github.io%2Fnomad-E6A82E?style=for-the-badge&labelColor=0F1E36)](https://danix29.github.io/nomad/)
[![CI](https://img.shields.io/github/actions/workflow/status/Danix29/nomad/ci-pages.yml?branch=master&style=for-the-badge&logo=githubactions&logoColor=white&label=CI&labelColor=0F1E36)](https://github.com/Danix29/nomad/actions/workflows/ci-pages.yml)
[![Tests](https://img.shields.io/badge/Vitest-45%20passed-10B981?style=for-the-badge&labelColor=0F1E36)](#stack-y-tests)
[![License: MIT](https://img.shields.io/badge/License-MIT-E6A82E?style=for-the-badge&labelColor=0F1E36)](LICENSE)

<p>
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 18" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript 5" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 8" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Zustand-4-443E38?style=flat-square" alt="Zustand" />
</p>

[Capturas](#-capturas) · [Cómo funciona](#-modelo-de-mérito-sin-pay-to-rank) · [Tests](#-stack-y-tests) · [Ejecutar](#-ejecución-en-local) · [Landing LocalMérit →](https://github.com/Danix29/localmerit-landing)

</div>

---

> [!TIP]
> Este es el **prototipo web interactivo**. Para ver la landing de presentación de producto comparando feed orgánico vs. carril publicitario, visita **[Danix29/localmerit-landing](https://github.com/Danix29/localmerit-landing)** ([demo en vivo](https://danix29.github.io/localmerit-landing/)).

## 📸 Capturas

<table>
<tr>
<td width="33%" align="center" valign="top">
  <img src="docs/screenshots/feed.png" alt="Feed orgánico de nomad" width="100%" /><br />
  <sub><b>Feed orgánico</b> · ordenado exclusivamente por mérito</sub>
</td>
<td width="33%" align="center" valign="top">
  <img src="docs/screenshots/mapa.png" alt="Mapa interactivo de nomad" width="100%" /><br />
  <sub><b>Mapa interactivo</b> · exploración por barrio y detalle · © OpenStreetMap</sub>
</td>
<td width="33%" align="center" valign="top">
  <img src="docs/screenshots/pool.png" alt="Simulador del pool de mérito" width="100%" /><br />
  <sub><b>Simulador de pool</b> · reparto proporcional exacto</sub>
</td>
</tr>
</table>

---

## 🧭 Modelo de mérito sin *pay-to-rank*

```mermaid
flowchart LR
    R["Residente<br/>publica lugar"] --> F["Feed 100 % orgánico<br/>(ordenado solo por mérito)"]
    T["Turista<br/>valida visita (check-in / QR)"] --> M["Sube mérito del autor<br/>(tierCalculator)"]
    M --> P["Pool común mensual<br/>reparto proporcional exacto"]
    AD["Carril publicitario"] -. "estrictamente separado" .-x F
```

- **Sin *pay-to-rank*:** los anuncios viven en un carril separado y **nunca** modifican el ranking orgánico.
- **Arquitectura limpia y desacoplada:** dominio puro, casos de uso y `MockRepository` (persistido en `localStorage`) listo para intercambiarse por un `ApiRepository` real sin tocar la UI.

---

## 🧪 Stack y tests

| Suite de tests (`Vitest`) | Qué valida | Resultado |
|---|---|---:|
| `recommendationSort.test.ts` | Ordenación orgánica por mérito | 4 passed |
| `meritPool.test.ts` | Reparto proporcional exacto del pool común | 8 passed |
| `tierCalculator.test.ts` | Cálculo de niveles/tiers de residentes | 3 passed |
| `visitValidation.test.ts` | Validación de visitas / check-ins | 3 passed |
| `MockRepository.test.ts` | Repositorio desacoplado | 1 passed |
| `persistence.test.ts` | Persistencia local y datos corruptos | 9 passed |
| `errors.test.ts` · `saved.test.ts` | Errores de carga y favoritos | 8 passed |
| `documentTitle` · `filters` · `mapGeometry` | Utilidades de presentación | 13 passed |
| **Total** | | **45 / 45 passed** |

---

## 🚀 Ejecución en local

Requiere **Node.js ≥ 22.12**.

```bash
npm install
npm run dev      # Servidor de desarrollo en http://localhost:5174
npm test         # Tests unitarios del dominio (Vitest)
npm run build    # Comprobación de tipos (tsc) + build de producción
npm run preview  # Previsualizar el build de producción
```

<details>
<summary>📁 <b>Estructura del repositorio</b></summary>

```text
nomad/
├── src/
│   ├── domain/          # Entidades y servicios puros (mérito, pool, tiers, ranking)
│   ├── application/     # Casos de uso
│   ├── infrastructure/  # MockRepository + persistencia local (intercambiable por API real)
│   ├── presentation/    # Layout, páginas y componentes React
│   └── shared/          # Tokens y utilidades compartidas
├── docs/
│   ├── screenshots/     # Capturas reales (feed, mapa, pool)
│   └── social-preview.png
└── .github/workflows/   # CI (tests + build) y despliegue a GitHub Pages
```

</details>

---

## 📄 Licencia

Distribuido bajo la licencia **[MIT](LICENSE)**.
