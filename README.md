# nomad — Prototipo funcional

Prototipo ejecutable de **nomad**: recomendaciones turísticas hechas por
residentes que se ganan su reputación con mérito. Los turistas validan visitas
(check-in / QR), el mérito del autor crece y un **pool común** se reparte entre
residentes en proporción exacta a su mérito. La publicidad vive en un carril
separado y **nunca** toca el ranking orgánico.

Sin backend: todos los datos son mock en memoria (`MockRepository`), pero la
arquitectura permite sustituirlo por un `ApiRepository` real sin tocar la UI.

## Ejecución

Requiere Node.js ≥ 18. **En esta máquina hay una copia portable en
`C:\Claude\.tools\node`** (no hay Node en el PATH del sistema):

```powershell
# Opción A: wrapper que configura el PATH él solo
.\dev.cmd                        # dev server en http://localhost:5174

# Opción B: PATH manual
$env:Path = 'C:\Claude\.tools\node;' + $env:Path
npm install
npm run dev        # http://localhost:5174
npm run test       # tests unitarios del dominio (Vitest)
npm run build      # type-check estricto (tsc) + build de producción
npm run preview    # sirve dist/
```

En cualquier otra máquina con Node instalado: `npm install && npm run dev`.

## Funcionalidades

- **Feed de descubrimiento** (`/`) — recomendaciones orgánicas ordenadas por
  mérito; carril de **Publicidad** separado y etiquetado.
- **Filtros ricos** — buscador (insensible a mayúsculas y acentos), chips de
  categoría con icono, chips de barrio, orden (mejor valoradas / más visitadas /
  más recientes), contador de resultados y "limpiar".
- **KPIs de la comunidad** — recomendaciones, visitas validadas, guías locales y
  pool mensual.
- **Mapa** (`/mapa`) — pines situados por lat/lng reales de Madrid (sin tiles
  externos), tamaño según visitas, color por categoría, popover con detalle.
- **Guardar lugares** (favoritos) con filtro "Guardados".
- **Detalle de lugar** (`/place/:id`) — validar visita (check-in / QR) como turista.
- **Panel del residente** (`/dashboard`) — tier, wallet e histórico, tus recomendaciones.
- **Crear recomendación** (`/new`) — autocomplete de lugares y validación.
- **Simulador del pool** (`/pool`) — slider, gráfico de reparto y **ranking de Guías Locales**.

## Arquitectura (Clean Architecture + SOLID)

```
src/
├── domain/            # SIN dependencias de React ni de infraestructura
│   ├── entities/      # User, Place, Recommendation, Visit, Reward
│   ├── services/      # meritPool, tierCalculator, visitValidation, recommendationSort
│   │   └── __tests__/ # Vitest sobre la lógica de negocio
│   └── repositories/  # IDataRepository (puerto)
├── infrastructure/    # MockRepository (adaptador) + seed de Madrid + container (DI)
│   └── __tests__/     # neutralidad publicitaria del flujo de creación
├── application/       # Zustand stores (feed, user, saved) + hooks de vista
└── presentation/      # Componentes tontos, páginas y layout (React Router v6)
```

- **Regla de dependencia**: `presentation → application → domain` e
  `infrastructure → domain`. El dominio no importa nada de fuera.
- **Inyección**: `infrastructure/container.ts` expone `getRepository()` /
  `setRepository()`. Para conectar un backend real basta con implementar
  `IDataRepository` y llamar a `setRepository(new ApiRepository(...))` — la UI
  no cambia.
- **Flujo de una visita validada** (diagrama del spec): el turista valida →
  `canValidateVisit` (domain) autoriza → `validatedVisits++` y recálculo de
  `organicScore` → `+10` puntos de mérito al autor y recálculo de tier →
  el reparto del pool y el wallet mostrado se derivan en tiempo real de
  `calculatePoolDistribution`.

## Reglas de negocio clave

- `calculatePoolDistribution(residents, poolTotal)`: función pura; reparto
  proporcional al mérito con redondeo por **resto mayor** en céntimos (la suma
  es exactamente el pool).
- `calculateOrganicScore(validatedVisits, authorMeritPoints)`: sin ningún
  parámetro publicitario — pagar publicidad no puede alterar el score por
  construcción. `rankOrganic` ordena el feed solo con ese score.
- `isAdvertised` solo controla el carril "PUBLICIDAD" (separado y etiquetado).

## Tests

`npm run test` ejecuta 19 tests: reparto proporcional, suma exacta con redondeo
(incluido el reparto del céntimo sobrante por resto mayor), pool vacío sin NaN,
exclusión de no-residentes, neutralidad publicitaria del score y del ranking
(unitaria y por el flujo real de `MockRepository`), umbrales de tier, orden del
feed y validación de visitas (rol + anti-duplicado).

## Demo

El toggle **Residente / Turista** del header cambia de usuario para probar los
dos roles: como turista, valida visitas en el detalle de un lugar y observa en
`/pool` cómo sube la parte del autor; como residente, crea recomendaciones y
revisa tu wallet en `/dashboard`. Prueba también el **buscador y los filtros**
del feed, guarda lugares con el icono ★ y explóralos en el **mapa** (`/mapa`).
