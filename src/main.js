// Punto de entrada de Peyrano 3D con pantalla de carga
const bar = document.getElementById('loadBar'), msg = document.getElementById('loadMsg'), pctEl = document.getElementById('loadPct');
const setPct = p => { if (bar) bar.style.width = p + '%'; if (pctEl) pctEl.textContent = 'CARGANDO… ' + p + '%'; };
const step = async (pct, text, fn) => {
  setPct(pct);
  if (msg) msg.textContent = text;
  await new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))); // deja pintar la pantalla
  return fn();
};
try {
  const { ctx } = await step(5, 'Cargando motor…', () => import('./core/engine.js'));
  const m = await step(15, 'Cargando módulos…', () => Promise.all([
    import('./world/roads.js'), import('./world/plazas.js'), import('./world/civic.js'),
    import('./blocks/index.js'), import('./world/autofill.js'), import('./world/arroyo.js'),
    import('./world/collisions.js'), import('./world/terrain.js'), import('./world/daynight.js'),
    import('./world/weather.js'), import('./gameplay/game.js')]));
  const [roads, plazas, civic, blocks, autofill, arroyo, colls, terrain, dn, weather, game] = m;
  await step(30, 'Construyendo calles…', () => roads.buildRoads(ctx));
  await step(38, 'Plazas y edificios públicos…', () => { plazas.buildPlazas(ctx); civic.buildCivic(ctx); });
  await step(50, 'Levantando manzanas…', () => { ctx.inRiver = arroyo.inRiver; blocks.buildAllBlocks(ctx); });
  await step(68, 'Arroyo del Medio…', () => arroyo.buildArroyo(ctx));
  await step(76, 'Arbolado y terrenos…', () => autofill.buildAutofill(ctx));
  await step(86, 'Colisiones…', () => colls.buildMissingCollisions(ctx));
  await step(92, 'Relieve del terreno…', () => terrain.applyWorldRelief(ctx));
  await step(96, 'Ciclo día/noche y clima…', () => { dn.initDayNight(ctx); weather.initWeather(ctx); });
  await step(99, 'Preparando jugador…', () => game.startGame(ctx));
  setPct(100);
} catch (e) {
  if (msg) msg.textContent = 'Error al cargar: ' + e.message;
  throw e;
}
const L = document.getElementById('loading');
if (L) { L.style.opacity = '0'; setTimeout(() => L.remove(), 700); }