---
name: peyrano-edificios
description: >-
  Guía especializada para modelar y corregir edificios, fachadas, manzanas, plazoletas y
  carteles en Peyrano 3D (Three.js). Incluye la grilla exacta de calles/coordenadas, mapa de
  archivos en src/blocks/, descarga rápida de Street View, exclusiones de autofill, reglas
  estrictas anti Z-fighting, manejo de veredas/elevaciones, luces cálidas y flujo de commit.
  Usar siempre que el usuario pida crear, mejorar o corregir construcciones o zonas del pueblo.
---

# Peyrano 3D — Modelado de Edificios y Manzanas

## 1. Arquitectura y mapa de zonas (`src/blocks/`)

Un archivo por zona (evita conflictos en Git). Antes de crear o tocar una manzana, ubicarla en el archivo correspondiente:

| Archivo | Zona / Calles cubiertas |
| :--- | :--- |
| `src/world/civic.js` | Edificios cívicos centrales: Parroquia, Escuela 186, Córdoba×Lavalle, Museo, Bomberos, Comuna, Banco Macro |
| `src/world/plazas.js` | Mástil central, las 4 plazas, letras PEYRANO del bulevar |
| `src/world/roads.js` | Red vial, veredas, ferrocarril, Acceso a Peyrano, portal de entrada, plazoleta de la Virgen, carteles de ruta |
| `src/blocks/norte_iriondo_shell.js` | Zona Norte: Av. Centenario e Iriondo, Shell, Av. Centenario O/E hasta Bolívar |
| `src/blocks/centro_oeste_brunet.js` | Comisaría, Jujuy SO/N, Av. Centenario O, Farmacia Ferretti, Dr. Brunet N/S, Lo del Ariga, Córdoba E |
| `src/blocks/festival_monguillot.js` | Zona Festival, Monguillot, Taller de Mario, Sagarduy, Entre Ríos, Bv. Lavalle |
| `src/blocks/sur_clubes_diablito.js` | Club Rivadavia, Pilates Gym, Diablito Bar, Av. Centenario S, Escuela Dr. Brunet, Dr. Brunet/Independencia |
| `src/blocks/oeste_ferrocarril_rural.js` | Predio ferroviario, Estación, silos, RP 26-S, 25 de Mayo 1070, Acopio, Hogar de Ancianos, Plazoleta del Inmigrante |
| `src/blocks/plaza_se_agua.js` | Plaza SE, tanque de agua y cuadras aledañas |
| `src/blocks/manzana_amfac_malvinas.js` | Manzana AMFAC, Plaza Islas Malvinas, Correo Argentino, paso a nivel central |
| `src/blocks/sanluis_sur_oeste.js` | San Luis sur/oeste, Peyrano Diesel y entorno |
| `src/blocks/sur_terminal_quinta.js` | Terminal de Ómnibus / "Lo del Tío", Almacén de Arébalo, Quinta de Maipú, Galpón RP 26-S |

Si se crea un bloque nuevo, registrarlo en `src/blocks/index.js`.

## 2. Sistema de coordenadas y grilla de Peyrano

- Conversión grilla `(a, b)` ↔ mundo `(x, z)` (`src/core/engine.js`):
  - `S = 2.5`, `CA = 195`, `CB = 253`, `G = 39` (cada cuadra mide `39 * 2.5 = 97.5 m`).
  - `W(a, b) = [(a - 195) * 2.5, (b - 253) * 2.5]`
  - `inner(i, j)` devuelve `[x0, z0, x1, z1]` (líneas municipales internas de la manzana `(i, j)`).
  - `latLonToXZ(lat, lon)` convierte coordenadas GPS de Google Maps a `(x, z)` del juego.

### Ejes `A` (Norte–Sur, `x = (i - 5) * 97.5`)

| `i` | Calle `A` | `x` centro |
| :-: | :--- | --: |
| 0 | Av. 25 de Mayo | `-487.5` |
| 1 | Buenos Aires | `-390.0` |
| 2 | Bv. Independencia | `-292.5` |
| 3 | Santa Fe | `-195.0` |
| 4 | Córdoba | `-97.5` |
| 5 | **Av. Centenario** (`main`, ancho `18 m`, vereda `4.5 m`) | **`0.0`** |
| 6 | Entre Ríos | `+97.5` |
| 7 | Mendoza | `+195.0` |
| 8 | Bv. Constitución | `+292.5` |
| 9 | San Juan | `+390.0` |
| 10 | Av. 9 de Julio | `+487.5` |

### Ejes `B` (Oeste–Este, `z = (j * 39 - 253) * 2.5`)

| `j` | Calle `B` | `z` centro |
| :-: | :--- | --: |
| 0 | Iriondo | `-632.5` |
| 1 | Bolívar | `-535.0` |
| 2 | Monguillot | `-437.5` |
| 3 | Bv. Lavalle (mástil `MZ = -340`) | `-340.0` |
| 4 | San Luis | `-242.5` |
| 5 | Jujuy | `-145.0` |
| 6 | Dr. Brunet | `-47.5` |
| 7 | La Rioja | `+50.0` |
| 8 | Catamarca | `+147.5` |
| 9 | Tucumán (SO) / Maipú (NE) | `+245.0` |
| 10 | Santiago del Estero | `+342.5` |
| 11 | Bv. Gálvez | `+440.0` |
| 12 | Corrientes | `+537.5` |
| 13 | Av. 3 de Febrero | `+635.0` |

### Elevaciones estándar (`y`) — RESPETAR SIEMPRE

| Capa | `y` | Notas |
| :--- | --: | :--- |
| Pasto base global (`ground`) | `-0.18` | Base del terreno |
| Campos rurales | `-0.12` | `flat.rect` |
| Calzada (`ROAD_Y`, `roadLayer`) | `0.015` | Calles: ancho `9 m` (normales), `17 m` (bulevares), `18 m` (`main`) |
| Pasto interior de lote (`flat.rect`) | `0.05`–`0.065` | **NUNCA** debe invadir la calzada (`0.015`) ni tapar veredas |
| Vereda automática (`roadLayer.addSidewalk`) | `0.095` | Ancho `3.5 m` (normales), `4.5 m` (`main`), `2.0 m` (`pAve`) |
| Cordón 3D (`trims`) | `0.112` | Borde exterior de la vereda |
| Vereda/piso manual (`flat.rect`) | `0.204` | Por encima de `addSidewalk`; franja de pasto de vereda en `0.205`–`0.210`, entradas vehiculares en `0.214`–`0.216` |

## 3. Referencias desde Google Maps Street View

Cuando el usuario pegue links de Google Maps Street View, **no hace falta abrir el navegador**: los links traen embebida la URL directa del thumbnail (`streetviewpixels-pa.clients6.google.com/v1/thumbnail?...`).

1. Decodificar `panoid`, `yaw` y `pitch` del link y descargar en el directorio scratch con PowerShell:
   ```powershell
   Invoke-WebRequest -Uri "https://streetviewpixels-pa.clients6.google.com/v1/thumbnail?cb_client=maps_sv.tactile&w=1200&h=800&pitch=<P>&panoid=<ID>&yaw=<Y>" -OutFile "<scratch>\sv_ref.jpg"
   ```
2. Inspeccionar la imagen con `read_file` para sacar colores exactos, proporciones, aberturas, carteles, techos, veredas y relación con linderos.

## 4. Helpers principales de `ctx`

Verificar SIEMPRE que cada helper usado esté desestructurado en `const { ... } = ctx;` al inicio del archivo (`lam`, `THREE`, `scene`, etc. — olvidar `lam` rompe toda la carga del mapa).

- `group(x, z, ry = 0)` — crea `THREE.Group` en `(x, 0, z)` rotado `ry` en Y y lo agrega a `scene`.
- `bx(g, x, y0, z, sx, sy, sz, col, rx = 0, rz = 0)` — caja con **base en `y0`** (tope en `y0 + sy`).
- `boxIn(g, x, y, z, sx, sy, sz, col, rx = 0, rz = 0)` — caja **centrada en `y`**.
- `cylIn(g, x, y, z, r, h, col, rz = 0)` — cilindro centrado en `y`.
- `poleIn(g, [x0,y0,z0], [x1,y1,z1], r, col)` — caño/poste entre dos puntos.
- `gableIn(g, x, y, z, sx, sy, sz, col, ry = 0)` — techo a dos aguas con base en `y`.
- `hipIn(...)` / `frustumMesh(bot, top, y0, h, col)` — techos a cuatro aguas / mansardas.
- `extrudePoly(pts, y0, h, col)` — extruye un polígono 2D `[x, z]` en coordenadas de mundo desde `y0` hasta `y0 + h`.
- `flat.rect(x0, z0, x1, z1, y, col)` / `flat.tri(...)` — planos horizontales fusionados de piso/vereda/pasto.
- `signIn(g, text, x, y, z, w, h, bg, fg, ry = 0)` — cartel rectangular rápido con texto.
- `colLocal(g, x0, z0, x1, z1, mapCol)` — registra colisión (AABB u OBB si el grupo está rotado) y huella en el minimapa (`mapCol = null` si no se quiere en el mapa).
- `addCol(x0, z0, x1, z1)` / `addColOBB(cx, cz, hx, hz, ry)` — colisiones directas en coordenadas de mundo.
- `mapLabels.push([x, z, 'Nombre'])` — etiqueta visible en el mapa grande (`M`).

## 5. Exclusión del relleno automático (`autofill.js`)

Al modelar un lote o cuadra nueva que reemplaza edificios genéricos de Overture/OSM:

1. Agregar el polígono `MI_ZONA_POLY = [[x0,z0],[x1,z0],[x1,z1],[x0,z1]]` en `src/data/polygons.js`.
2. Exportarlo en `ctx` dentro de `src/core/engine.js` (si el archivo ya lo importa de `polygons.js`).
3. Desestructurarlo y agregar `|| inPoly(qx, qz, MI_ZONA_POLY)` en el filtro de `REAL_BUILDINGS` de `src/world/autofill.js`.
4. Agregar `plazaRects.push([x0, z0, x1, z1])` en el bloque modelado para evitar casas o árboles aleatorios encima.

## 6. Reglas estrictas anti-bugs (obligatorias)

1. **Cero Z-fighting**:
   - Separar siempre revestimientos, molduras, marcos, vidrios, puertas y carteles al menos **`0.025 m`–`0.04 m`** delante de la pared (`z` o normal).
   - Nunca superponer dos `plano()` con textura en el mismo plano `z` (ej. un zócalo horizontal y una pilastra vertical deben toparse borde con borde, sin solaparse).
   - Nunca arrancar un techo (`ConeGeometry`, `gableIn`, faldones inclinados o tapa metálica) en el mismo `y` de una cornisa/tapa plana (`extrudePoly(..., 3.0, .12)` → apoyar el techo desde `y = 3.125`, no `3.0`).
   - En techos inclinados sobre tímpanos triangulares (`ExtrudeGeometry`), hacer el tímpano `2–3 cm` más chico/bajo que el plano interior de las tejas para que el techo no corte el tímpano.
2. **Veredas y pavimento limpios**:
   - Nunca usar `roadLayer.addRect` sobre una zona de vereda: `RoadLayer.build()` recorta las veredas contra cualquier rectángulo vial y tapa la vereda con asfalto.
   - Nunca extender `flat.rect(..., .05, '#6f9a4a')` (pasto de lote) más allá de la línea interior de la vereda (`z` o `x` de calle ± `w/2 + swW`): como `0.05 > ROAD_Y (0.015)`, tapa la calle con una franja verde.
3. **Porches, galerías y entradas rehundidas**:
   - Si la fachada se mete hacia adentro detrás de escalones o pilastras, extender el piso (`bx(..., TILE)`) hasta debajo de la puerta trasera (`z` del fondo del porche), al ras del último escalón, sin solapar la cara superior del escalón.
4. **Luces cálidas (bares, farolitos, guirnaldas)**:
   - Nunca usar `balls` (`InstancedMesh` de luminarias públicas) para focos cálidos: `daynight.js` cambia su `emissive` a blanco-celeste frío de noche.
   - Crear un `lam({ color, emissive, emissiveIntensity })` propio y registrarlo en `ctx.warmBulbMats` (y `PointLight`s en `ctx.warmLights`) para que `daynight.js` los intensifique cálidos al anochecer.
5. **Carteles de calidad**:
   - Para carteles icónicos o señales circulares (velocidad máxima, portales, logos), usar `THREE.Shape` + `ExtrudeGeometry` (letras 3D) o `CanvasTexture` en `CircleGeometry` / `PlaneGeometry` en lugar de apilar un `signIn` cuadrado sobre un cilindro.
6. **Rendimiento y fusión de mallas**:
   - Preferir `lam({ color })` opaco sin mapa en geometrías fijas: `game.js` las fusiona por zona con colores por vértice automáticamente.
   - Evitar crear cientos de `CanvasTexture` o `PointLight` innecesarios; reutilizar geometrías/materiales en bucles.

## 6b. Cuadras de relleno con el generador de casas por tipo (`src/world/casas.js`)

Para cuadras comunes (no edificios icónicos) usar el generador: cada lote es UNA línea de datos y arma fachada, zócalo, puerta, ventanas (marcos, rejas, postigos, persianas), techo (plano, parapeto, tejas, chapa), cochera, cerco del frente (reja, muro o alambrado), pasto del jardín, medianeras y colisión.

```js
import { createCasas } from '../world/casas.js';
const q = createCasas(ctx).cuadra(9, 1);   // manzana (i, j) de la grilla
q.lote({ lado: 'N', desde: 48, lote: 13, frente: 9, fondo: 6.5, retiro: 2.6, tipo: 'chalet', alinear: 'der', cochera: 'izq' });
```

- `lado`: calle del frente (`N`, `S`, `O`, `E`); `desde`: metros desde la esquina oeste (N/S) o norte (O/E) de la línea municipal; `lote`: ancho del lote.
- `tipo`: `ladrillo`, `chalet`, `clasica`, `moderna`, `galpon`, `local`, `baldio`. Colores opcionales: `pared`, `techo`, `zocalo`, `abert`, `marco`.
- Partir de las huellas de Overture de la manzana y corregir con fotos cambiando solo los datos. Ejemplo completo: `src/blocks/hogar_sur_bolivar.js`.
- La manzana igual se excluye del autofill con su `_POLY` (sección 5); `cuadra()` ya hace el `plazaRects.push`.

## 7. Verificación y entrega

1. Correr `node --check` sobre **todos** los archivos `.js` modificados antes de commitear.
2. **No abrir el navegador** para verificar los cambios salvo que el usuario lo pida explícitamente.
3. Hacer `git add`, `git commit`, `git pull --rebase origin main` y `git push origin main` directo a `main` (sin PRs).
