// Manzana San Juan / Av. 9 de Julio / Bolívar / Monguillot (frente al Hogar de Ancianos, cruzando Bolívar)
// Primera cuadra hecha con el generador de casas por tipo (src/world/casas.js): cada lote es UNA línea de datos.
// Las casas salen de las huellas reales de Overture; para corregirlas con fotos alcanza con cambiar estas líneas.
import { createCasas } from '../world/casas.js';

export function buildHogarSurBolivar(ctx) {
  const q = createCasas(ctx).cuadra(9, 1);   // líneas municipales: x 398 … 479,5 · z −527 … −445,5

  // ---- Bolívar (frente al Hogar), desde San Juan hacia la 9 de Julio ----
  q.lote({ lado: 'N', desde: 12,   lote: 24, tipo: 'baldio', monte: 1.3 });   // enmalezado con árboles (Street View desde Bolívar 932)
  q.lote({ lado: 'N', desde: 38.5, lote: 9,  frente: 5.6, fondo: 7.6, retiro: 0,   tipo: 'ladrillo', alinear: 'der' });
  q.lote({ lado: 'N', desde: 48,   lote: 13, frente: 9,   fondo: 6.5, retiro: 2.6, tipo: 'chalet', alinear: 'der', arbol: true });
  q.lote({ lado: 'N', desde: 61,   lote: 6,  frente: 4.5, fondo: 10,  retiro: 0,   tipo: 'moderna', alinear: 'izq', medianeras: false });
  q.lote({ lado: 'N', desde: 67,   lote: 14.5, fondo: 20, tipo: 'baldio' });

  // ---- San Juan, desde Bolívar hacia Monguillot ----
  q.lote({ lado: 'O', desde: 0,    lote: 12, tipo: 'baldio', monte: 1 });
  // casa de ladrillo visto con techo de chapa, cochera abierta a la izquierda, postigos de madera, jardín con árboles y sin reja (Street View San Juan)
  q.lote({ lado: 'O', desde: 12,   lote: 17, frente: 11.5, fondo: 8, retiro: 7.5, tipo: 'ladrillo', pared: '#a8644c', zocalo: '#7d4331', cubierta: 'chapa', techo: '#8f979c',
    cochera: 'izq', carport: true, postigos: true, reja: false, tapial: null, alinear: 'der', arbolesFrente: 2, medianeras: false });
  q.lote({ lado: 'O', desde: 21,   lote: 3.5, frente: 3.5, fondo: 4.2, retiro: 17, tipo: 'galpon', medianeras: false, tapial: null });   // quincho del fondo
  // galpón blanco con base de ladrillo, atrás de un tapialito blanco, y después yuyos hasta Monguillot
  q.lote({ lado: 'O', desde: 29,   lote: 12, frente: 10, fondo: 9, retiro: 9, tipo: 'galpon', pared: '#e6e3dc', zocalo: '#a8644c', tapial: 'muro', medianeras: false });
  q.lote({ lado: 'O', desde: 41,   lote: 19, tipo: 'baldio', monte: .6 });

  // ---- Monguillot: casa grande retirada en el medio de la manzana ----
  q.lote({ lado: 'S', desde: 14,   lote: 30, frente: 20, fondo: 12.5, retiro: 21.4, tipo: 'chalet', alinear: 'centro', cochera: 'der', tapial: 'alambre', arbol: true });

  // ---- Av. 9 de Julio (calle de tierra): todavía campo ----
  q.lote({ lado: 'E', desde: 20,   lote: 50, tipo: 'baldio' });
}
