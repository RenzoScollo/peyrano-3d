// Zona Norte: Av. Centenario e Iriondo, Shell, Av. Centenario oeste/este hasta Bolívar
import { drawRuanosLogo } from '../gameplay/ruanos_custom.js';
import { ruralReliefY } from '../world/terrain.js';
export function buildNorteIriondoShell(ctx) {
  const {
    OSM, PUMPS, R, S, THREE, W, addCol, anims, bx, canvas, crowns, cylIn, flat, group, lam, mapLabels, mapRects, palmTrunks, pick, plazaRects, poleIn, poles, scene, signIn, trunks
  } = ctx;

//    puertita en el muro de ladrillo con alerito y escalera, y el muro de ladrillo con pilastras y portón de madera
//  · jardín al frente con palmera, arbusto redondo y cantero de ladrillo; caminos de adoquines al garaje
{
  const g = group(0, 0), XF = -13.5, ZI = -624.5;   // líneas municipales de Av. Centenario (lado oeste) y de Iriondo (lado sur)
  const LAD = '#b98a70', LADO = '#a9785f', MAD = '#a8643a', BLANCO = '#efeee9', TEJA = '#b5462e';
  const rayas = (x0, x1, y0, y1, fixed, alongZ) => {   // juntas horizontales de ladrillo sobre una cara
    for (let y = y0 + .2; y < y1; y += .24) alongZ ? bx(g, fixed, y, (x0 + x1) / 2, .02, .02, x1 - x0, LADO) : bx(g, (x0 + x1) / 2, y, fixed, x1 - x0, .02, .02, LADO);
  };
  // persiana de madera (abertura) sobre la cara +x (frente a la avenida) o -z (Iriondo)
  const persX = (x, z, y, w, h) => { bx(g, x + .03, y, z, .06, h, w + .2, '#8a5232'); bx(g, x + .07, y + .05, z, .03, h - .1, w, MAD); for (let yy = y + .15; yy < y + h - .1; yy += .14) bx(g, x + .09, yy, z, .02, .02, w, '#8a5232'); };
  const persZ = (x, z, y, w, h) => { bx(g, x, y, z - .03, w + .2, h, .06, '#8a5232'); bx(g, x, y + .05, z - .07, w, h - .1, .03, MAD); for (let yy = y + .15; yy < y + h - .1; yy += .14) bx(g, x, yy, z - .09, w, .02, .02, '#8a5232'); };
  const tejas = (cx, cz, w, d, y, rise, alongX) => {   // techo de tejas a dos aguas; alongX = cumbrera a lo largo de x
    const span = alongX ? d : w, ang = Math.atan2(rise, span / 2), L = Math.hypot(rise, span / 2);
    for (const s of [-1, 1]){
      if (alongX) bx(g, cx, y + rise / 2 - .07, cz + s * d / 4, w + .6, .14, L + .6, TEJA, s * ang, 0);
      else bx(g, cx + s * w / 4, y + rise / 2 - .07, cz, L + .6, .14, d + .6, TEJA, 0, -s * ang);
    }
    for (let k = 0; k < 6; k++){ const ww = span * (1 - (k + .5) / 6);   // hastiales de ladrillo
      if (alongX) for (const x of [cx - w / 2, cx + w / 2]) bx(g, x, y + k * rise / 6, cz, .1, rise / 6, ww, LAD);
      else for (const z of [cz - d / 2, cz + d / 2]) bx(g, cx, y + k * rise / 6, z, ww, rise / 6, .1, LAD); }
  };

  // ---- jardín al frente, caminos y vereda ----
  flat.rect(XF - 4.2, ZI, XF, -595, .075, '#6fa046');
  flat.rect(-16, -604.4, XF, -600.4, .078, '#8d8f93'); flat.rect(XF, -604.4, -9.2, -600.4, .2072, '#8d8f93');   // adoquines al garaje de dos hojas
  flat.rect(-17.5, -614.8, XF, -612.4, .078, '#b9b4a8'); flat.rect(XF, -614.8, -9.2, -612.4, .2072, '#b9b4a8');  // al garaje del semisótano
  flat.rect(XF, -617.3, -9.2, -615.9, .2072, '#c9c4b8');                                                         // caminito a la escalera
  flat.rect(-52, ZI - 3.5, XF, ZI, .2062, '#7a9a4a');                                                             // vereda de pasto sobre Iriondo
  bx(g, -15.6, 0, -622, 2.4, .45, 4.2, LAD); bx(g, -15.6, .45, -622, 2.5, .06, 4.3, BLANCO);                    // cantero de ladrillo con pasto
  crowns.add(-15.6, .55, -622, 1.1, .25, 1.9, 0, '#6fa046');
  addCol(-16.8, -624.1, -14.4, -619.9);
  palmTrunks.add(-15.2, 0, -618.3, .38, 6.2, .38, 0, '#7a6a4a'); addCol(-15.4, -618.5, -15, -618.1);
  for (let k = 0; k < 8; k++){ const a = k / 8 * Math.PI * 2; crowns.add(-15.2 + Math.cos(a) * 1.3, 6.4 - (k % 2) * .25, -618.3 + Math.sin(a) * 1.3, 1.7, .2, .4, -a, '#5f8a3c'); }
  crowns.add(-14.8, 1.0, -597.4, 1.35, 1.05, 1.35, 0, '#4f7f35'); addCol(-15.8, -598.4, -13.8, -596.4);   // arbusto redondo
  crowns.add(-16.6, .6, -606.4, .9, .6, .8, 0, '#3e6a2e'); crowns.add(-16.4, .6, -598.8, .7, .5, .7, 1, '#3e6a2e');
  { const p = group(-15.3, -605.8); bx(p, 0, 0, 0, .18, 1.5, .18, '#9a7a56'); bx(p, 0, 1.5, 0, .6, .12, .12, '#9a7a56'); bx(p, 0, 1.62, 0, .14, .3, .14, '#9a7a56'); addCol(-15.4, -605.9, -15.2, -605.7); }   // poste tallado

  // ---- A) cuerpo principal en la esquina: dos plantas con planta baja elevada ----
  { const a = -29.2, b = -17.5, z0 = -624, z1 = -612.3, P = 1.3, H1 = 4.2, cx = (a + b) / 2, cz = (z0 + z1) / 2;
    bx(g, cx, 0, cz, b - a, H1, z1 - z0, LAD); rayas(z0, z1, 0, H1, b + .01, true); rayas(a, b, 0, H1, z0 - .01, false);
    bx(g, cx, P - .08, cz, b - a + .3, .16, z1 - z0 + .3, BLANCO);                       // borde blanco a la altura de la planta baja
    // losa del balcón, volada 1,2 m al frente y sobre Iriondo, con parapeto de ladrillo y baranda de caño
    const sx0 = a, sx1 = b + 1.2, sz0 = z0 - 1.2, sz1 = z1, scx = (sx0 + sx1) / 2, scz = (sz0 + sz1) / 2;
    bx(g, scx, H1, scz, sx1 - sx0, .22, sz1 - sz0, BLANCO);
    bx(g, sx1 - .12, H1 + .22, scz, .25, .45, sz1 - sz0, LAD); bx(g, scx, H1 + .22, sz0 + .12, sx1 - sx0, .45, .25, LAD);
    bx(g, sx1 - .12, H1 + .95, scz, .05, .05, sz1 - sz0, '#3a3a36'); bx(g, scx, H1 + .95, sz0 + .12, sx1 - sx0, .05, .05, '#3a3a36');
    for (let z = sz0 + .2; z < sz1; z += 1.6) bx(g, sx1 - .12, H1 + .6, z, .04, .4, .04, '#3a3a36');
    for (let x = sx0 + .2; x < sx1; x += 1.6) bx(g, x, H1 + .6, sz0 + .12, .04, .4, .04, '#3a3a36');
    // planta alta retirada, con borde verde
    const ua = a + .3, ub = b - 1.4, uz0 = z0 + 1.1, uz1 = z1;
    bx(g, (ua + ub) / 2, H1 + .22, (uz0 + uz1) / 2, ub - ua, 2.8, uz1 - uz0, LAD); rayas(uz0, uz1, H1 + .22, H1 + 3, ub + .01, true); rayas(ua, ub, H1 + .22, H1 + 3, uz0 - .01, false);
    bx(g, (ua + ub) / 2, H1 + 3.02, (uz0 + uz1) / 2, ub - ua + 1.2, .25, uz1 - uz0 + 1.2, '#e9e7e0'); bx(g, (ua + ub) / 2, H1 + 3.0, (uz0 + uz1) / 2, ub - ua + 1.25, .12, uz1 - uz0 + 1.25, '#3d6b45');
    bx(g, -22, H1 + 3.27, -617, 2.2, .9, 1.6, LAD);   // tanque / sala de máquinas
    // frente a la avenida
    persX(b, -620.6, P + .45, 2.0, 1.6); persX(b, -613.6, P + .45, 1.5, 1.6);
    bx(g, b + .03, P, -616.4, .06, 2.2, 1.5, '#8a5232'); bx(g, b + .07, P + .05, -616.8, .03, 2.1, .65, MAD); bx(g, b + .07, P + .05, -616, .03, 2.1, .65, MAD);   // puerta doble
    bx(g, b + .1, P + 2.35, -616.4, .05, .25, .25, '#f2eccc');   // aplique
    bx(g, b + .03, 0, -613.5, .06, 1.15, 2.1, '#7a4428');         // portón del semisótano
    for (const [y, z] of [[P + .3, -617.8], [P + .3, -615]]) crowns.add(b + .5, y + .3, z, .4, .35, .4, 0, '#4f7f35');   // macetas
    // escalera de la entrada con baranda
    for (let k = 0; k < 6; k++){ const h = P * (k + 1) / 6; bx(g, b + 2.7 - k * .45, 0, -616.4, .45, h, 1.6, k % 2 ? '#bdb7ab' : '#c8c2b6'); }
    poleIn(g, [b + 2.9, .9, -617.25], [b + .2, P + .9, -617.25], .03, '#e6e6e2'); poleIn(g, [b + 2.9, .9, -615.55], [b + .2, P + .9, -615.55], .03, '#e6e6e2');
    bx(g, b + 1.3, 0, -614.15, 2.6, P, .3, LAD); bx(g, b + 1.3, P, -614.15, 2.7, .08, .4, BLANCO);   // murito al costado de la rampa del garaje
    // arriba al frente: ventanales con persianas y el aire acondicionado
    persX(ub, -620.4, H1 + .6, 2.4, 1.9); persX(ub, -616.4, H1 + .6, 1.4, 1.9); bx(g, ub + .25, H1 + 2.25, -614.2, .4, .5, .85, '#f2f2f0');
    // sobre Iriondo
    for (const x of [-27, -25]) { bx(g, x, .25, z0 - .03, 1.5, .75, .06, '#8a5232'); bx(g, x, .3, z0 - .07, 1.35, .65, .03, MAD); }
    { const o = new THREE.Mesh(new THREE.TorusGeometry(.33, .07, 6, 18), lam({ color: 0x6f4a32 })); o.position.set(-21.2, .7, z0 - .05); scene.add(o); bx(g, -21.2, .4, z0 - .03, .5, .6, .02, '#3a3430'); }
    persZ(-26.4, z0, P + .45, 1.9, 1.7); persZ(-22.4, z0, P + .45, 1.5, 1.4); persZ(-19, z0, P + .3, 2.0, 1.9);
    for (const x of [-26.2, -23.8]){ bx(g, x, H1 + .9, uz0 - .03, 1.0, 1.6, .06, '#f2f0ea'); bx(g, x, H1 + .95, uz0 - .07, .8, 1.5, .03, '#3a4148'); }   // ventanitas de arco
    persZ(-20.6, uz0, H1 + .6, 1.6, 1.9);
    crowns.add(-24, H1 + .55, z0 - 1.1, 1.8, .3, .3, 0, "#5d8a3e"); crowns.add(-19.5, H1 + .55, z0 - 1.1, 1.2, .3, .3, 0, "#5d8a3e");   // plantas colgando del balcón
    addCol(a, z0, b, z1); addCol(b, -617.3, b + 2.95, -615.5);
    mapRects.push([a, z0, b, z1, '#b98a70']);
    // losa volada con columna redonda en la punta oeste y puertita en el muro con alerito
    bx(g, -31, H1, -622.4, 3.8, .22, 3.6, BLANCO); cylIn(g, -32.4, H1 / 2, -623.6, .17, H1, '#efeee9'); addCol(-32.6, -623.8, -32.2, -623.4);
    bx(g, -31.6, 0, ZI + .15, 3.4, 2.5, .3, LAD); rayas(-33.3, -29.9, 0, 2.5, ZI - .01, false);
    bx(g, -31.6, 2.5, ZI - .1, 3.8, .14, .9, BLANCO); bx(g, -31, 0, ZI - .02, 1.0, 2.15, .06, '#8a5232'); bx(g, -31, .1, ZI - .06, .8, 1.95, .03, MAD);
    poleIn(g, [-29.8, 0, ZI - .6], [-29.3, 1.3, ZI - .2], .04, '#f0f0ec');   // borde blanco de la escalera que baja al semisótano
    bx(g, -27.6, .3, ZI - 1.0, .45, .8, .3, '#4a4a46');                       // cesto de basura
    addCol(-33.3, ZI, -29.2, ZI + .3);
  }

  // ---- B) cuerpo bajo con techo de tejas coloradas y chimenea ----
  { const a = -24, b = -15.5, z0 = -612.3, z1 = -605.5, H = 3.0;
    bx(g, (a + b) / 2, 0, (z0 + z1) / 2, b - a, H, z1 - z0, LAD); rayas(z0, z1, 0, H, b + .01, true);
    tejas((a + b) / 2, (z0 + z1) / 2, b - a, z1 - z0, H, 1.6, true);
    persX(b, -609.6, .9, 1.2, 1.5); bx(g, b + .05, .75, -609.6, .12, .1, 1.5, BLANCO);
    bx(g, b + .6, 0, -608.6, 1.0, .4, 5.2, LAD); crowns.add(b + .6, .7, -609.8, .55, .45, 1.4, 0, '#3f6a2e');   // cantero
    bx(g, -24.6, 0, -608.6, 1.0, 8.4, 1.0, LAD); bx(g, -24.6, 8.4, -608.6, 1.2, .15, 1.2, '#8f6a55');           // chimenea
    addCol(a, z0, b, z1); addCol(-25.1, -609.1, -24.1, -608.1);
    mapRects.push([a, z0, b, z1, '#b5462e']);
  }

  // ---- C) cuerpo de dos plantas con techo de tejas: portón de garaje de dos hojas, entrada metida y repisa con la vasija ----
  { const a = -27, b = -16, z0 = -605.5, z1 = -595.5, H = 5.8, F = 2.9;
    bx(g, (a + b) / 2, 0, (z0 + z1) / 2, b - a, H, z1 - z0, LAD); rayas(z0, z1, 0, H, b + .01, true);
    tejas((a + b) / 2, (z0 + z1) / 2, b - a, z1 - z0, H, 2.0, false);
    bx(g, b + .4, F, (z0 + z1) / 2, .9, .25, z1 - z0 + .2, LAD); bx(g, b + .4, F - .06, (z0 + z1) / 2, .95, .08, z1 - z0 + .25, BLANCO);   // repisa
    for (let y = F + .3; y < F + .75; y += .15) bx(g, b + .82, y, (z0 + z1) / 2, .04, .05, z1 - z0, LADO);
    // portón de dos hojas con tableros
    bx(g, b + .03, 0, -602.4, .06, 2.35, 3.6, '#8a5232');
    for (const zz of [-603.3, -601.5]) for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) bx(g, b + .07, .2 + r * .52, zz + (c - .5) * .82, .03, .42, .72, MAD);
    bx(g, b - .3, 0, -599.6, .1, 2.3, 1.2, '#3a3430'); for (const z of [-600.25, -598.95]) bx(g, b + .02, 0, z, .12, 2.4, .1, LADO);   // entrada metida
    persX(b, -597.4, .5, 1.5, 1.7);
    persX(b, -603.2, F + .6, 1.4, 1.6); bx(g, b + .03, F + 1.35, -599.4, .06, .55, 1.0, '#f2f0ea'); bx(g, b + .06, F + 1.4, -599.4, .03, .45, .85, '#3a4148');
    { const v = new THREE.Mesh(new THREE.SphereGeometry(.38, 12, 10), lam({ color: 0xb5603a })); v.scale.set(1, 1.15, 1); v.position.set(b + .45, F + .55, -601.4); scene.add(v);
      for (const s of [-1, 1]) poleIn(g, [b + .45, F + .8, -601.4], [b + .45 + s * .15, F + 1.6, -601.4 + s * .35], .015, '#b8a46a'); }
    addCol(a, z0, b, z1);
    mapRects.push([a, z0, b, z1, '#b5462e']);
  }
  // muro de ladrillo al costado del garaje, sobre la avenida
  bx(g, XF - .15, 0, -592.6, .3, 1.9, 5.8, LAD); rayas(-595.5, -589.7, 0, 1.9, XF + .01, true); addCol(XF - .3, -595.5, XF, -589.7);

  // ---- muro de ladrillo con pilastras sobre Iriondo y portón de madera con cruces ----
  { const x0 = -52, x1 = -33.3, zf = ZI + .15;
    for (const [a, b] of [[x0, -45.4], [-41.2, x1]]){
      bx(g, (a + b) / 2, 0, zf, b - a, 2.3, .25, LAD); rayas(a, b, 0, 2.3, zf - .14, false); bx(g, (a + b) / 2, 2.3, zf, b - a, .08, .32, LADO);
      for (let x = a; x <= b + .01; x += 3.6) bx(g, Math.min(x, b), 0, zf - .08, .4, 2.5, .4, LAD);
      addCol(a, zf - .2, b, zf + .2);
    }
    bx(g, -43.3, 0, zf, 4.2, 2.2, .08, '#c2a27a');
    for (const s of [-1, 1]){ const cx = -43.3 + s * 1.05; bx(g, cx, 1.1, zf - .06, 2.6, .12, .04, '#a88a62', 0, s * .75); bx(g, cx, 1.1, zf - .06, 2.6, .12, .04, '#a88a62', 0, -s * .75); }
    for (const x of [-45.4, -41.2]) bx(g, x, 0, zf - .08, .5, 2.6, .5, LAD);
    addCol(-45.4, zf - .05, -41.2, zf + .05);
    bx(g, (-52 + -29.2) / 2, 0, -590.2, 22.8, 1.8, .2, '#b9b2a4'); addCol(-52, -590.3, -29.2, -590.1);   // medianera del fondo
    bx(g, -52, 0, (ZI + -590.2) / 2, .2, 1.8, -590.2 - ZI, '#b9b2a4'); addCol(-52.1, ZI, -51.9, -590.2);
  }
  // patio del fondo: pasto, araucaria y árboles
  flat.rect(-52, ZI, -27, -590.2, .07, '#6e9a45');
  trunks.add(-40, 0, -612, .5, 9, .5, 0, '#6b5240');
  for (let k = 0; k < 5; k++) crowns.add(-40, 5.5 + k * 1.1, -612, 2.6 - k * .45, .45, 2.6 - k * .45, k, '#2f5a2e');
  for (const [x, z, s, c] of [[-46, -600, 1.3, '#4b7a30'], [-34, -598, 1.1, '#9c7a45'], [-47.5, -617, 1.2, '#3f6b2a']]){ trunks.add(x, 0, z, .45 * s, 2.4 * s, .45 * s, 0, '#5b4330'); crowns.add(x, 2.4 * s + 2.4 * s * .7, z, 2.4 * s, 2.2 * s, 2.4 * s, 1, c); addCol(x - .3, z - .3, x + .3, z + .3); }
}

// Av. Centenario lado oeste, de la casa de ladrillo de Iriondo hacia el sur hasta la esquina de Bolívar (fotos de Street View del usuario, en orden):
//  · muro de ladrillo con pilastras y portón verde de chapa con marco de reja
//  · casa moderna baja: paredes beige, borde gris grueso, columna de piedra, cochera abierta, galería con la puerta y ventanal; adoquines al frente
//  · pilar de ladrillo y portón de chapa blanco, con la construcción de bloques grises y el tanque atrás
//  · galpón viejo de techo curvo oxidado, con murito bajo, media sombra verde, palos y yuyos al frente; tronco cortado en la vereda
//  · casa de la esquina de Bolívar con techo a dos aguas muy empinado (frente triangular), zócalo de piedra, chimenea de ladrillo,
//    persiana y puerta blancas, canteros bajos de ladrillo con celosía y mucho pasto adelante
{
  const g = group(0, 0), XF = -13.5;   // línea municipal de Av. Centenario (lado oeste); los frentes miran al +x
  const hsh = k => { const s = Math.sin(k * 71.3 + 2.7) * 43758.5453; return s - Math.floor(s); };
  flat.rect(XF, -589.7, -9.2, -543.5, .2062, '#6f9a47');   // vereda de pasto

  // ---- muro de ladrillo con pilastras (sigue el de la casa de ladrillo) y portón verde ----
  for (const z of [-595.3, -592.5, -589.9]) bx(g, XF - .15, 0, z, .45, 2.05, .45, '#a9785f');
  { const z0 = -589.6, z1 = -585.8, zc = (z0 + z1) / 2;
    bx(g, XF - .1, 0, zc, .06, 2.2, z1 - z0, '#3f9a5c');
    for (let z = z0 + .1; z < z1; z += .16) bx(g, XF - .02, 2.2, z, .03, .25, .03, '#2f6b45');
    for (const y of [0, 1.1, 2.2]) bx(g, XF - .02, y, zc, .05, .06, z1 - z0, '#2f6b45');
    bx(g, XF - .02, 0, zc, .05, 2.45, .06, '#2f6b45');
    for (const z of [z0, z1]) bx(g, XF - .15, 0, z, .35, 2.5, .35, '#d9d4c8');
    addCol(XF - .3, z0, XF, z1); }

  // ---- casa moderna baja ----
  { const a = -25, b = -15.5, z0 = -585.6, z1 = -573.4, H = 3.3, BEIGE = '#e6dfcc';
    bx(g, (a + b) / 2, 0, (z0 + z1) / 2, b - a, H, z1 - z0, BEIGE);
    bx(g, (a + b) / 2, H - .75, (z0 + z1) / 2, b - a + .5, .8, z1 - z0 + .5, '#7b7d80');   // borde gris grueso
    // de norte a sur: cochera abierta, columna de piedra, galería con la puerta, ventanal
    bx(g, b - 1.5, 0, -583.5, 3, H - .75, 3.4, '#3b3a36'); bx(g, b + .01, 0, -585.4, .4, H - .75, .4, BEIGE);   // cochera
    bx(g, b - 3.2, 0, -583.5, .05, 2.2, 2.6, '#5a5d60');
    bx(g, b + .1, 0, -581.3, .9, 4.7, .9, '#a8a094');                                          // columna de piedra
    for (let k = 0; k < 26; k++) bx(g, b + .57, .1 + hsh(k) * 4.4, -581.3 + (hsh(k + 50) - .5) * .7, .04, .2, .25 + hsh(k + 90) * .2, hsh(k + 3) > .5 ? '#bdb5a8' : '#8f877b');
    bx(g, b - 1.4, 0, -578.6, 2.8, H - .75, 3.4, '#cfc7b3');                                  // galería metida
    bx(g, b - 2.82, 0, -578, .05, 2.1, .9, '#3a3d40'); bx(g, b - 2.82, .9, -579.5, .05, 1.2, 1.4, '#2f3a44');
    crowns.add(b - .6, .45, -577.4, .3, .4, .3, 0, '#4f7f35');
    bx(g, b + .03, .7, -575.4, .06, 1.6, 2.6, '#2b3138'); bx(g, b + .05, .7, -575.4, .03, 1.6, .06, '#9a9a96');   // ventanal
    bx(g, b + .03, .9, -582.4, .06, .02, .02, BEIGE);
    addCol(a, z0, b - 3, z1); addCol(b - 3, -580.2, b, z1); addCol(b - .35, -581.75, b + .55, -580.85);
    mapRects.push([a, z0, b, z1, '#7b7d80']);
    // adoquines a la cochera y al portón verde; obra con bolsas y escombros (foto)
    flat.rect(b, -589.6, XF, -580.4, .078, '#c4c1ba'); flat.rect(XF, -589.6, -9.2, -580.4, .2072, '#c4c1ba');
    flat.rect(b, -580.4, XF, -573.4, .075, '#6f9a47');
    bx(g, -14.5, 0, -578.4, .9, .9, .9, '#ececea'); bx(g, -12.1, .2, -575.5, 1.4, .35, 1.0, '#cfc6b5');
  }

  // ---- pilar de ladrillo y portón de chapa blanco; construcción de bloques grises con el tanque ----
  { const z0 = -572.9, z1 = -568.7;
    bx(g, XF - .2, 0, -573.15, .5, 2.4, .5, '#a0634a');
    bx(g, XF - .1, 0, (z0 + z1) / 2, .06, 2.0, z1 - z0, '#eceeee'); for (let z = z0 + .2; z < z1; z += .35) bx(g, XF - .06, 0, z, .03, 2.0, .05, '#c9cdcf');
    addCol(XF - .45, -573.4, XF, z1);
    bx(g, -23, 0, (z0 + z1) / 2 + .2, 8, 3.4, 4.6, '#8c8c88'); for (let y = .2; y < 3.4; y += .4) bx(g, -19, y, (z0 + z1) / 2 + .2, .02, .02, 4.6, '#7a7a76');
    cylIn(g, -21.5, 3.4 + 1.05, -570.4, .85, 2.1, '#c9c9c4');
    bx(g, -27.5, 0, -566.5, 1.2, 4.2, 1.2, '#9a9a96');   // tanque/chimenea gris de bloques
    addCol(-27, z0, -19, z1 + .4);
    flat.rect(-19, z0, XF, z1, .076, '#a7a397');
  }

  // ---- galpón viejo de techo curvo (frente abierto, costado sur de tablas, techo oxidado adelante) ----
  { const a = -31, b = -17.4, z0 = -568.5, z1 = -559.8, H = 3.1, rise = 2.5, zc = (z0 + z1) / 2, R = (z1 - z0) / 2;
    for (const z of [z0 + .1, z1 - .1]) bx(g, (a + b) / 2, 0, z, b - a, H, .1, '#8a8478');
    bx(g, a + .05, 0, zc, .1, H + rise * .95, z1 - z0, '#4a443c');   // fondo
    for (let k = 0; k < 14; k++){   // arco del techo en tramos
      const t0 = k / 14 * Math.PI, t1 = (k + 1) / 14 * Math.PI, y0 = H + rise * Math.sin(t0), y1 = H + rise * Math.sin(t1), za = zc + R * Math.cos(t0), zb = zc + R * Math.cos(t1);
      const L = Math.hypot(zb - za, y1 - y0), ang = Math.atan2(y1 - y0, zb - za);
      for (const [xa, xb, col] of [[a, b - 3, k % 3 === 1 ? 0x8a8276 : 0x9c9284], [b - 3, b + .8, k % 2 ? 0x8a5a3a : 0x9a6a46]]){   // atrás gris, adelante oxidado
        const m = new THREE.Mesh(new THREE.BoxGeometry(xb - xa, .08, L + .05), lam({ color: col }));
        m.position.set((xa + xb) / 2, (y0 + y1) / 2, (za + zb) / 2); m.rotation.x = -ang; m.castShadow = m.receiveShadow = true; scene.add(m);
      }
    }
    for (let x = a + 2; x < b; x += 3.2) for (const s of [-1, 1]) bx(g, x, 0, zc + s * (R - .4), .2, H, .2, '#6e5a44');   // postes
    // costado sur del frente cerrado con tablas verticales; el resto abierto con trastos adentro
    bx(g, b + .05, 0, z1 - 1.6, .1, H + 1.2, 3.0, '#9c8a6e'); for (let z = z1 - 3; z < z1; z += .25) bx(g, b + .11, 0, z, .02, H + 1.2, .03, '#7a6a52');
    bx(g, b + .05, 0, z0 + .5, .1, H, .9, '#8d7a62');
    for (let k = 0; k < 9; k++) bx(g, b - 1.2 - hsh(k) * 9, 0, zc + (hsh(k + 9) - .5) * 6, .8 + hsh(k + 3), .5 + hsh(k + 5) * 1.3, .8, ['#6a5a48', '#8a3a2a', '#5a6a6e', '#c9b23a'][k % 4]);
    addCol(a, z0, b, z0 + .2); addCol(a, z1 - .2, b, z1); addCol(a, z0, a + .2, z1); addCol(b, z1 - 3.1, b + .1, z1);
    mapRects.push([a, z0, b, z1, '#9c9284']);
    flat.rect(b, z0, XF, z1, .075, '#7b8f48');
  }
  // ---- murito bajo de ladrillo, cerco de palos con media sombra verde y yuyos: del galpón al lote de al lado ----
  { const z0 = -568.5, z1 = -554.8, zc = (z0 + z1) / 2;
    bx(g, XF - .9, 0, -564.2, .3, 1.3, 8.6, '#8a6a52');
    const ms = new THREE.Mesh(new THREE.PlaneGeometry(z1 - z0, .8), new THREE.MeshLambertMaterial({ color: 0x3fa38a, side: THREE.DoubleSide })); ms.position.set(XF - .12, .55, zc); ms.rotation.y = Math.PI / 2; scene.add(ms);
    for (let z = z0 + .2; z < z1; z += .25 + hsh(z) * .25) bx(g, XF - .1, 0, z, .07, 1.1 + hsh(z + 1) * .8, .07, '#7a6a50');
    bx(g, XF - .1, .9, zc, .05, .05, z1 - z0, '#6a5a44');
    for (let k = 0; k < 16; k++) crowns.add(XF - .6 - hsh(k + 30) * 2.5, .6, z0 + .5 + hsh(k + 40) * (z1 - z0 - 1), .6 + hsh(k) * .5, .5 + hsh(k + 2) * .6, .6, hsh(k + 4) * 6, k % 2 ? '#7f8f45' : '#a39a62');
    addCol(XF - .35, z0, XF, z1);
    bx(g, XF - .2, 0, -554.6, .5, 1.9, .5, '#a0634a');   // pilar de ladrillo
    bx(g, -11.6, 0, -563.5, .55, .75, .55, '#7a5a3e'); addCol(-11.9, -563.8, -11.3, -563.2);   // tronco cortado
  }
  // ---- lote con vegetación frondosa entre el galpón y la casa de la esquina ----
  { flat.rect(-31, -559.8, XF, -554.8, .075, '#4f7a35');
    trunks.add(-20.5, 0, -557.3, .7, 2.6, .7, 0, '#4a3a2c');
    crowns.add(-20.5, 5.2, -557.3, 3.6, 2.8, 3.3, 0, '#2f5a2a'); crowns.add(-18.4, 4.2, -556.2, 2.4, 2.2, 2.2, 1, '#3a6530'); crowns.add(-23, 4.6, -558.4, 2.6, 2.4, 2.2, 2, '#2c5228');
    for (let k = 0; k < 14; k++) crowns.add(-15 - hsh(k + 70) * 15, .9 + hsh(k + 71) * .8, -559.3 + hsh(k + 72) * 4, 1.0 + hsh(k + 73) * .8, .8 + hsh(k + 74) * .8, 1.0 + hsh(k + 75) * .6, hsh(k) * 6, ['#3f6a2e', '#4f7a35', '#355e2a'][k % 3]);
    addCol(-21, -557.8, -20, -556.8);
    for (const z of [-559.8, -554.8]) bx(g, -24, 0, z, 14, 1.8, .2, '#a9a59c'); addCol(-31, -559.9, -17, -559.7); addCol(-31, -554.9, -17, -554.7);
  }

  // ---- casa de la esquina con techo a dos aguas muy empinado de chapa oxidada y frente triangular ----
  { const a = -24, b = -16, z0 = -554.4, z1 = -546.2, W = 1.3, rise = 5.3, zc = (z0 + z1) / 2, half = (z1 - z0) / 2;
    bx(g, (a + b) / 2, 0, zc, b - a, W, z1 - z0, '#cfcac0');
    const ang = Math.atan2(rise, half), L = Math.hypot(rise, half);
    for (const s of [-1, 1]){
      bx(g, (a + b) / 2, W + rise / 2 - .07, zc + s * half / 2, b - a + .5, .14, L + .5, '#9a5e3c', s * ang, 0);
      for (let x = a - .2; x < b + .2; x += .35) bx(g, x, W + rise / 2 - .02 + .03, zc + s * half / 2, .05, .04, L + .4, '#7e4a2e', s * ang, 0);   // ondas de la chapa
    }
    for (let k = 0; k < 12; k++){ const ww = (z1 - z0) * (1 - (k + .5) / 12); for (const x of [b + .02, a - .02]) bx(g, x, W + k * rise / 12, zc, .1, rise / 12, ww, '#a9aaa6'); }   // hastiales grises
    bx(g, b + .05, 0, zc, .1, W, z1 - z0, '#9a9488');
    for (let k = 0; k < 30; k++) bx(g, b + .11, .05 + hsh(k) * 1.1, z0 + .2 + hsh(k + 60) * (z1 - z0 - .4), .03, .22, .3 + hsh(k + 8) * .3, hsh(k + 2) > .5 ? '#b4ad9f' : '#857d70');   // zócalo de piedra
    bx(g, b + .08, 3.2, zc, .05, .55, .9, '#f2f2ee');                                                       // tablero blanco
    bx(g, b + .1, .55, -551.8, .06, 1.1, 1.9, '#f4f4f2'); for (let y = .65; y < 1.6; y += .12) bx(g, b + .14, y, -551.8, .02, .02, 1.8, '#d4d4d0');   // persiana blanca
    bx(g, b + .1, 0, -549.4, .06, 2.0, .9, '#f4f4f2');                                                      // puerta blanca
    bx(g, -18.2, 0, -545.4, 1.0, 7.8, 1.0, '#a0523a'); for (let y = .2; y < 7.8; y += .25) bx(g, -18.2, y, -545.4, 1.02, .02, 1.02, '#c9876e');   // chimenea
    // piecita blanca de atrás con la celosía de bloques arriba
    bx(g, -26.2, 0, -550.2, 3.6, 2.6, 4, '#f2f1ec'); for (let z = -551.9; z < -548.5; z += .4) bx(g, -24.38, 2.25, z, .05, .3, .3, '#9a9a96');
    addCol(a, z0, b, z1); addCol(-18.7, -545.9, -17.7, -544.9); addCol(-28, -552.2, -24.4, -548.2);
    mapRects.push([a, z0, b, z1, '#9a5e3c']);
    // canteros bajos de ladrillo con celosía y caminito a la puerta
    for (const [za, zb] of [[-554.4, -550.1], [-548.7, -545]]){
      bx(g, -14.3, 0, (za + zb) / 2, .35, .75, zb - za, '#8a5a42');
      for (let z = za + .2; z < zb; z += .3) for (const r of [-.75, .75]) bx(g, -14.12, .4, z, .02, .45, .02, '#5a3a2a', r, 0);
      crowns.add(-14.9, .7, (za + zb) / 2, .5, .35, (zb - za) / 2 - .2, 0, '#7a8f45');
      addCol(-14.5, za, -14.1, zb);
    }
    flat.rect(-16, -549.8, XF, -549, .078, '#c9c4b8'); flat.rect(XF, -549.8, -9.2, -549, .2072, '#c9c4b8');
    flat.rect(-28, -554.6, XF, -543, .075, '#6f9a47');
    crowns.add(-29.5, 1.6, -547, 1.8, 1.6, 1.8, 0, '#3f6a2e'); addCol(-30, -547.5, -29, -546.5);
  }
  // fondos de pasto y algún árbol
  flat.rect(-52, -590, -25, -543, .07, '#6e9a45');
  for (const [x, z, s, c] of [[-40, -580, 1.2, '#4b7a30'], [-44, -561, 1.3, '#2f5a2e'], [-36, -548, 1.1, '#557f35']]){ trunks.add(x, 0, z, .45 * s, 2.4 * s, .45 * s, 0, '#5b4330'); crowns.add(x, 2.4 * s + 1.7 * s, z, 2.4 * s, 2.2 * s, 2.4 * s, 1, c); addCol(x - .3, z - .3, x + .3, z + .3); }
  for (const z of [-573.4]) bx(g, -38.5, 0, z, 27, 1.8, .2, '#b9b2a4');   // medianeras
}

// Estación de servicio Shell (Ruano Hnos), esquina Av. Centenario e Iriondo, hasta la esquina de Entre Ríos
// (dibujo del usuario sobre el satelital + fotos 360 de Street View; medidas de las huellas de edificios):
//  · marquesina grande sobre la avenida y otra más chica sobre Iriondo, con los surtidores
//  · tiendita / café (Shop) entre las dos marquesinas
//  · oficinas y baños al lado, con las puertas mirando a Iriondo
//  · taller pasante (se entra de un lado y se sale del otro) con la fosa abajo, lubricentro Helix y lavadero
//  · tira larga de garajes / talleres al fondo, con paneles solares
//  · patio de camiones (Transporte Salazar) cercado con murito blanco y tejido sobre Iriondo y Entre Ríos, abierto hacia el playón

{
  const g = group(0, 0);
  plazaRects.push([12, -628, 89.5, -582]);
  const hsh = k => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  // árbol armado sin usar el aleatorio global (para no correr el resto del pueblo)
  const arbol = (x, z, s, cols, k) => {
    const th = 2.4 * s, cr = 2.4 * s * (.88 + hsh(k) * .25);
    trunks.add(x, 0, z, .45 * s, th, .45 * s, 0, '#5b4330');
    crowns.add(x, th + cr * .7, z, cr, cr * (.88 + hsh(k + 7) * .2), cr, hsh(k + 3) * 6, cols[k % cols.length]);
    crowns.add(x + (hsh(k + 5) - .5) * 1.6 * s, th + cr * 1.2, z + (hsh(k + 9) - .5) * 1.6 * s, cr * .7, cr * .7, cr * .7, hsh(k + 11) * 6, cols[(k + 1) % cols.length]);
    addCol(x - .3 * s, z - .3 * s, x + .3 * s, z + .3 * s);
  };
  // logo de Shell
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
  c.fillStyle = '#ffffff'; c.fillRect(0, 0, 256, 256); c.translate(128, 150);
  c.beginPath(); c.moveTo(-38, 55); c.lineTo(38, 55); c.lineTo(80, 0); c.arc(0, 0, 82, 0, Math.PI, true); c.lineTo(-38, 55); c.closePath();
  c.fillStyle = '#f7d117'; c.fill(); c.lineWidth = 11; c.strokeStyle = '#dd1d21'; c.stroke();
  c.lineWidth = 6; for (let k = 0; k < 7; k++){ const a = Math.PI + (k + 1) / 8 * Math.PI; c.beginPath(); c.moveTo(0, 48); c.lineTo(Math.cos(a) * 74, Math.sin(a) * 74); c.stroke(); }
  const logo = new THREE.CanvasTexture(cv); logo.colorSpace = THREE.SRGBColorSpace;
  const logoMat = new THREE.MeshLambertMaterial({ map: logo });
  const logoAt = (p, x, y, z, s, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), logoMat); m.position.set(x, y, z); m.rotation.y = ry; p.add(m); return m; };
  // letras sueltas pintadas sobre una pared (fondo transparente)
  const letras = (p, txt, x, y, z, w, h, col, font, ry) => {
    const cc = document.createElement('canvas'); cc.width = 1024; cc.height = 128; const k = cc.getContext('2d');
    k.fillStyle = col; k.font = font; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(txt, 512, 66);
    const t = new THREE.CanvasTexture(cc); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: t, transparent: true, alphaTest: .3, side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.y = ry; p.add(m); return m;
  };
  const ruedaMat = lam({ color: 0x1c1c1c });
  const ruedaCam = new THREE.CylinderGeometry(.52, .52, .34, 14).rotateX(Math.PI / 2);   // eje a lo largo de z
  const rueda = (p, geo, x, y, z) => { const m = new THREE.Mesh(geo, ruedaMat); m.position.set(x, y, z); m.castShadow = true; p.add(m); };

  // ---- playón de cemento al nivel de la calle + todo el borde de Iriondo (x = 9..67) y sector este (x = 51..67) del MISMO ripio #76797d que la calle Iriondo hasta el pasto verde ----
  flat.rect(9.0, -624.5, 51.0, -592.6, .022, '#bdb8ae');     // playón de hormigón frente a surtidores, shop y baños
  flat.rect(9.0, -629.7, 67.0, -624.5, .021, '#76797d');     // ripio idéntico a Iriondo desde la avenida hasta el pasto verde (x = 67)
  flat.rect(51.0, -624.5, 67.0, -587.0, .021, '#76797d');    // playa de ripio entre Gomería y el patio de camiones
  for (const [x0, z0, x1, z1] of [[14, -603, 27, -594], [38, -604, 47, -594]]) flat.rect(x0, z0, x1, z1, .026, '#a8a296');
  for (let x = 41.5; x < 51; x += 6) flat.rect(x, -624.5, x + .08, -618.6, .028, '#9a958b');
  for (let z = -598.5; z > -625; z -= 6) flat.rect(9.2, z, 27.8, z + .08, .028, '#9a958b');

  // ---- marquesinas: la grande sobre la avenida y la chica sobre Iriondo (con tubos LED emisivos + iluminación real de noche) ----
  const canopyLedMat = lam({ color: 0xfffef5, emissive: 0xfff7e2, emissiveIntensity: .45 });
  (ctx.canopyLightMats || (ctx.canopyLightMats = [])).push(canopyLedMat);
  const canopyLights = ctx.canopyLights || (ctx.canopyLights = []);
  const addCanopyLight = (x, y, z) => {
    const pl = new THREE.PointLight(0xfff6e5, 0, 32, 1.45);
    pl.position.set(x, y, z); scene.add(pl); canopyLights.push(pl);
  };
  const marquesina = (x0, z0, x1, z1, h, logos) => {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
    bx(g, cx, h, cz, w, .12, d, '#f4f4f2');
    bx(g, cx, h + .12, cz, w + .3, .26, d + .3, '#d7261e');
    bx(g, cx, h + .38, cz, w + .32, .62, d + .32, '#f3b21c');
    bx(g, cx, h + 1.0, cz, w + .32, .1, d + .32, '#f7f6f2');
    for (const [x, z, ry] of logos) logoAt(g, x, h + .69, z, 1.05, ry);
    for (let x = x0 + 2; x < x1 - 1; x += 3.2) for (let z = z0 + 1.8; z < z1 - 1; z += 3.2){
      const lm = new THREE.Mesh(new THREE.BoxGeometry(1.3, .06, .36), canopyLedMat);
      lm.position.set(x, h - .03, z); g.add(lm);
    }
    mapRects.push([x0, z0, x1, z1, '#f2c21b']);
  };
  marquesina(12.2, -613.4, 27.8, -604, 5.3, [[20, -613.58, Math.PI], [12.02, -608.7, -Math.PI / 2], [20, -603.82, 0]]);
  marquesina(27.8, -627, 35.4, -619.4, 4.9, [[31.6, -627.18, Math.PI], [35.58, -623.2, Math.PI / 2], [27.62, -623.2, -Math.PI / 2]]);
  addCanopyLight(17, 4.95, -608.7); addCanopyLight(23, 4.95, -608.7); addCanopyLight(31.6, 4.55, -623.2);
  // islas con surtidores (las columnas de la marquesina salen de las puntas de cada isla)
  // isla a lo largo del +x local; vert = a lo largo de z (paralela a la avenida), así los autos entran por un lado y salen por el otro
  const isla = (x, z, len, h, vert) => {
    const q = group(x, z, vert ? Math.PI / 2 : 0);
    bx(q, 0, 0, 0, len, .22, 1.4, '#d9d5cd'); bx(q, 0, 0, 0, len + .2, .1, 1.6, '#f2c21b');
    for (const dx of [-len / 2 + .45, len / 2 - .45]) bx(q, dx, .22, 0, .4, h - .22, .4, '#f4f4f2');
    for (const dx of (len >= 7 ? [-1.7, 1.7] : [0])){
      bx(q, dx, .22, 0, 1.0, 1.95, .62, '#f4f4f2'); bx(q, dx, .22, 0, 1.02, .5, .64, '#f2c21b'); bx(q, dx, 2.17, 0, 1.04, .22, .66, '#d7261e');
      for (const s of [-1, 1]){ bx(q, dx, 1.05, s * .32, .55, .45, .03, '#1d2a33'); bx(q, dx + .33, .75, s * .35, .08, .55, .08, '#2a2a2a'); }
    }
    bx(q, -len / 2 + 1.05, .22, 0, .45, .7, .45, '#3a3d40');   // cesto
    const hx = vert ? .8 : len / 2, hz = vert ? len / 2 : .8;
    addCol(x - hx, z - hz, x + hx, z + hz);
    if (vert) PUMPS.push([x - 2.6, z], [x + 2.6, z]); else PUMPS.push([x, z - 2.6], [x, z + 2.6]);
  };
  isla(17, -608.7, 7.2, 5.3, true); isla(23, -608.7, 7.2, 5.3, true); isla(31.6, -623.2, 6, 4.9);
  // ---- Esquina norte (x = 10.6, z = -623.2, sv_sh1 y sv_sh2): isleta blanca contra el borde de la vereda con cartelito "Entrada <-", arbusto y columna de luz roja/anaranjada ----
  bx(g, 10.6, 0, -623.2, 2.5, .20, 1.35, '#6a7076');
  bx(g, 10.6, .20, -623.2, 2.4, .18, 1.25, '#f2f2ee');
  bx(g, 11.15, .38, -623.2, .75, 1.15, .12, '#f7f7f4');
  for (const s of [-1, 1]) signIn(g, 'Entrada ←', 11.15, .95, -623.2 + s * .07, .70, 1.05, '#ffffff', '#d7261e', s > 0 ? 0 : Math.PI);
  crowns.add(9.95, .72, -623.2, .55, .42, .50, 0, '#4a7035');
  // columna de alumbrado roja/anaranjada saliendo de la isleta (sv_sh1 y sv_sh2)
  poleIn(g, [10.1, .35, -623.2], [10.1, 8.2, -623.2], .075, '#c95434');
  poleIn(g, [10.1, 8.2, -623.2], [8.3, 9.2, -623.2], .055, '#c95434');
  bx(g, 8.1, 9.15, -623.2, .58, .12, .24, '#d8dce0');
  addCol(9.3, -623.9, 11.9, -622.5);

  // ---- Isleta principal CONTRA EL FINAL DE LA VEREDA sobre la avenida (x = 9.8, z = -611.6..-604.6, sin clipear con el techo en x = 12.2):
  //    cartel alto Shell + cantero con flores + canilla/manguera/toma de aire atrás + cartel "Aire y Agua" + cartel de precios ("Tarjetas Habilitadas") ----
  { const IX = 9.8;
    bx(g, IX, 0, -608.1, 1.55, .18, 7.2, '#7d8287');
    bx(g, IX, .18, -608.1, 1.42, .16, 7.05, '#f2f2ee');
    // 1) Toma de aire, canilla y manguera en el extremo norte de la isleta (detrás del cartel alto / cantero, sv_sh3)
    { const tz = -611.25;
      bx(g, IX, .34, tz, .95, .28, .95, '#e8e8e4');
      poleIn(g, [IX, .62, tz], [IX, 1.85, tz], .04, '#aeb4ba');              // columna toma de aire
      bx(g, IX, 1.48, tz + .08, .22, .26, .14, '#d7261e');                   // cajita/manómetro de aire
      poleIn(g, [IX - .25, .62, tz - .22], [IX - .25, 1.05, tz - .22], .025, '#8c949c'); // caño canilla
      poleIn(g, [IX - .25, 1.05, tz - .22], [IX - .42, 1.05, tz - .22], .02, '#c8cdd2'); // pico de canilla
      const mng = new THREE.Mesh(new THREE.TorusGeometry(.16, .025, 6, 16), lam({ color: '#1d2024' }));
      mng.position.set(IX, 1.08, tz - .08); mng.rotation.y = Math.PI / 2; g.add(mng);
    }
    // 2) Cartel alto Shell frente a los surtidores (z = -610.35, sv_sh2 y sv_sh3)
    bx(g, IX, .34, -610.35, .42, 7.8, .42, '#dcdcd8');
    bx(g, IX, 6.2, -610.35, 3.1, 3.2, .48, '#f7f7f5');
    for (const s of [-1, 1]) logoAt(g, IX, 7.8, -610.35 + s * .25, 2.75, s > 0 ? 0 : Math.PI);
    // 3) Cantero con flores entre el poste alto y "Aire y Agua" (z = -609.1, sv_sh3)
    bx(g, IX, .34, -609.1, 1.25, .36, 1.75, '#f0f0ec');
    crowns.add(IX - .05, .82, -609.45, .42, .24, .38, 0, '#4f8236');
    crowns.add(IX + .05, .85, -608.85, .36, .22, .36, 0, '#e07a24');
    crowns.add(IX - .15, .80, -608.60, .30, .20, .30, 0, '#e6b828');
    // 4) Cartel "Aire y Agua" (z = -607.65, sv_sh3)
    bx(g, IX, .34, -607.65, .14, 1.65, .92, '#f2c21b');
    for (const s of [-1, 1]) signIn(g, 'Aire y Agua', IX + s * .08, 1.25, -607.65, .86, .95, '#f2c21b', '#d7261e', s * Math.PI / 2);
    // 5) Cartel de precios ("Tarjetas Habilitadas") al lado de "Aire y Agua" (z = -605.75, sv_sh3)
    bx(g, IX, .34, -605.75, .34, 2.85, 2.05, '#f4f4f2');
    const precios = [['Súper', '$.2345'], ['V-Power', '$.2555'], ['Diesel', '$.2497'], ['V-Power D', '$.2689']];
    for (const s of [-1, 1]){
      const xx = IX + s * .18, ry = s * Math.PI / 2;
      precios.forEach(([n, p], k) => {
        signIn(g, n, xx, 2.75 - k * .50, -605.75 + s * .58, .78, .38, '#ffffff', '#444444', ry);
        signIn(g, p, xx, 2.75 - k * .50, -605.75 - s * .34, 1.18, .42, '#ffffff', '#c8201c', ry);
      });
      signIn(g, 'Tarjetas Habilitadas', xx, .75, -605.75, 1.85, .28, '#ffffff', '#c8201c', ry);
    }
    poleIn(g, [IX, .34, -604.5], [IX, 1.05, -604.5], .045, '#b8bec4');
    addCol(IX - .8, -611.8, IX + .8, -604.4);
  }

  // ---- tiendita / café (Shop): vidriera hacia la marquesina grande (oeste) y hacia la chica (norte) ----
  const X0 = 27.8, X1 = 36.3, Z0 = -618.6, Z1 = -605.3;
  bx(g, (X0 + X1) / 2, 0, (Z0 + Z1) / 2, X1 - X0, 3.9, Z1 - Z0, '#f4f4f2');
  bx(g, (X0 + X1) / 2, 3.05, (Z0 + Z1) / 2, X1 - X0 + .16, .32, Z1 - Z0 + .16, '#d7261e'); bx(g, (X0 + X1) / 2, 3.37, (Z0 + Z1) / 2, X1 - X0 + .2, .5, Z1 - Z0 + .2, '#f3b21c');
  bx(g, X0 - .06, .25, -611.5, .06, 2.5, 11, '#2c3f4f');
  for (let z = -616.6; z <= -606.4; z += 1.7) bx(g, X0 - .1, .25, z, .05, 2.5, .07, '#d5d8da');
  bx(g, X0 - .1, 0, -609.2, .07, 2.3, 1.6, '#4a6272');   // puerta de vidrio
  bx(g, 32, .25, Z0 - .06, 6.5, 2.5, .06, '#2c3f4f');
  for (let x = 29.4; x <= 34.7; x += 1.6) bx(g, x, .25, Z0 - .1, .07, 2.5, .05, '#d5d8da');
  signIn(g, 'Shop', X0 - .22, 3.62, -615.5, 2.2, .42, '#d7261e', '#ffffff', -Math.PI / 2);
  signIn(g, 'Shell Select · Café', X0 - .22, 3.62, -609, 3.6, .42, '#f3b21c', '#d7261e', -Math.PI / 2);
  signIn(g, 'Shop', 32, 3.62, Z0 - .22, 2.2, .42, '#d7261e', '#ffffff', Math.PI);
  addCol(X0, Z0, X1, Z1);
  bx(g, 35.6, 0, -619.1, 1.4, .45, .45, '#8a6a4a');   // banquito del café contra la vidriera

  // ---- sector baños y ventanas mirando a Iriondo (sv_sh5 y sv_sh6): sin cartel "Oficina", con dos techitos inclinados de chapa ----
  { const A0 = 36.3, A1 = 51, h = 3.4;
    bx(g, (A0 + A1) / 2, 0, (Z0 + Z1) / 2, A1 - A0, h, Z1 - Z0, '#f3f3ef');
    bx(g, (A0 + A1) / 2, h, (Z0 + Z1) / 2, A1 - A0 + .2, .18, Z1 - Z0 + .2, '#e2e1dc');
    bx(g, (A0 + A1) / 2, 0, Z0 - .02, A1 - A0, .18, .04, '#5a6168');   // zócalo gris oscuro
    // Techito izquierdo sobre las 2 ventanas (x = 37.0..41.8, sv_sh5)
    { const t1 = new THREE.Mesh(new THREE.BoxGeometry(4.9, .08, 1.05), lam({ color: '#8d9296' }));
      t1.position.set(39.4, 2.48, Z0 - .50); t1.rotation.x = .14; t1.castShadow = true; g.add(t1);
      bx(g, 39.4, 2.38, Z0 - .96, 4.9, .09, .05, '#c8ccc8');
    }
    bx(g, 38.2, 1.15, Z0 - .04, 1.8, 1.08, .05, '#2b3842');   // ventana grande oscura
    bx(g, 38.2, 1.15, Z0 - .06, .05, 1.08, .03, '#cfd4d8');
    bx(g, 40.7, 1.15, Z0 - .04, .95, 1.08, .05, '#2b3842');   // ventana chica con reja
    for (let u = -.35; u <= .35; u += .18) bx(g, 40.7 + u, 1.15, Z0 - .07, .025, 1.08, .025, '#d5d8dc');
    // Techito derecho sobre las 3 puertas de los baños (x = 43.2..50.2, sv_sh5 y sv_sh6)
    { const t2 = new THREE.Mesh(new THREE.BoxGeometry(7.1, .08, 1.12), lam({ color: '#8d9296' }));
      t2.position.set(46.7, 2.48, Z0 - .54); t2.rotation.x = .14; t2.castShadow = true; g.add(t2);
      bx(g, 46.7, 2.38, Z0 - 1.04, 7.1, .09, .05, '#c8ccc8');
    }
    for (const [x, ico] of [[44.5, 'Damas'], [46.8, 'Caballeros'], [49.1, '']]){
      bx(g, x, 0, Z0 - .04, 1.05, 2.22, .06, '#58616a');
      bx(g, x, 1.25, Z0 - .07, .76, .78, .03, '#313d46');
      if (ico) signIn(g, ico, x, 1.65, Z0 - .09, .52, .22, '#f2c21b', '#d7261e', Math.PI);
    }
    for (const x of [43, 48.2]) bx(g, x, 1.3, Z1 + .05, 1.1, .9, .05, '#33414c');
    for (const z of [-615.5, -610, -607.5]) bx(g, A1 + .05, 1.2, z, .05, .9, 1.1, '#33414c');
    bx(g, A1 + .3, .6, -612.6, .5, .7, .7, '#c9cbcd');   // equipo de aire
    // macetas amarillas con plantas frente a los baños + tambor rojo a la derecha (sv_sh5 y sv_sh6)
    for (const x of [45.6, 48.0]){ bx(g, x, 0, Z0 - .55, .52, .46, .52, '#e7c51e'); crowns.add(x, .82, Z0 - .55, .36, .42, .36, 0, '#4f7a3a'); }
    cylIn(g, 50.4, .46, Z0 - .55, .28, .92, '#c82a22');
    addCol(A0, Z0, A1, Z1);
    mapRects.push([X0, Z0, X1, Z1, '#d7261e'], [A0, Z0, A1, Z1, '#e8e8e8']);
  }

  // ---- taller pasante con fosa: lavadero / lubricentro Helix (se entra desde el playón de la avenida y se sale hacia el fondo) ----
  { const T0 = 27.8, T1 = 37.2, U0 = -605.3, U1 = -596, h = 5.0, cz = (U0 + U1) / 2;
    for (const z of [U0 + .15, U1 - .15]) bx(g, (T0 + T1) / 2, 0, z, T1 - T0, h, .3, '#f4f4f2');   // paredes laterales
    bx(g, (T0 + T1) / 2, h, cz, T1 - T0 + .2, .3, U1 - U0 + .2, '#e4e4df');                          // techo
    for (const x of [T0 + .15, T1 - .15]) bx(g, x, 3.4, cz, .3, h - 3.4, U1 - U0, '#f4f4f2');        // dinteles sobre los portones
    bx(g, (T0 + T1) / 2, h - .9, U0 - .02, T1 - T0, .14, .04, '#e0603e'); bx(g, (T0 + T1) / 2, h - .65, U0 - .02, T1 - T0, .1, .04, '#f3b21c');
    signIn(g, 'Lavado', T0 - .02, 4.15, cz, 2.4, .42, '#ffffff', '#d7261e', -Math.PI / 2);
    signIn(g, 'HELIX Lubricentro', T0 - .02, 3.75, cz + 3.1, 2.4, .36, '#f2c21b', '#d7261e', -Math.PI / 2);
    letras(g, 'Gomería', T1 + .04, 4.25, cz, 6, .62, '#d0483a', 'bold 92px Arial', Math.PI / 2);
    for (const y of [3.7, 4.8]) bx(g, T1 + .02, y, cz, .04, .12, 7.5, '#e0603e');
    // fosa con escalones y baranda; mangueras e hidrolavadora
    flat.rect(30.2, cz - .45, 35.6, cz + .45, .082, '#2a2622'); flat.rect(30.2, cz - .62, 35.6, cz - .45, .083, '#e7c51e'); flat.rect(30.2, cz + .45, 35.6, cz + .62, .083, '#e7c51e');
    bx(g, 34.8, 0, U1 - .7, 1.0, 1.0, .6, '#2f6fb5'); bx(g, 34.8, 1.0, U1 - .7, .6, .1, .4, '#2a2a2a');
    for (const x of [29.5, 31.5]) bx(g, x, 0, U1 - .55, .5, .9, .5, '#3c3c3c');   // bidones de aceite
    cylIn(g, 36.4, .45, U1 - .7, .3, .9, '#c62a22');                               // tambor rojo
    addCol(T0, U0, T1, U0 + .3); addCol(T0, U1 - .3, T1, U1);
    // ---- "Los Ruanos Custom": acá se arreglan y se pintan los vehículos (ruanos_custom.js) ----
    { const lc = document.createElement('canvas'); lc.width = 1024; lc.height = 256; drawRuanosLogo(lc.getContext('2d'), 1024, 256);
      const lt = new THREE.CanvasTexture(lc); lt.colorSpace = THREE.SRGBColorSpace; lt.anisotropy = 4;
      const lm = new THREE.MeshLambertMaterial({ map: lt, emissive: 0xffffff, emissiveMap: lt, emissiveIntensity: .45 });   // cartel luminoso, se lee de noche
      const cartel = (x, y, z, w, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / 4), lm); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); };
      for (const s of [-1, 1]){   // sobre el techo, hacia la avenida y hacia el fondo
        const x = s < 0 ? T0 + .25 : T1 - .25;
        bx(g, x, h + .5, cz, .24, 2, 7.4, '#16181b'); for (const q of [-3, 0, 3]) bx(g, x - s * .25, h + .3, cz + q, .12, 1.7, .12, '#8a8f94');
        cartel(x + s * .13, h + 1.5, cz, 7.1, s * Math.PI / 2);
      }
      cartel((T0 + T1) / 2, 3.95, U0 + .32, 5, 0); cartel((T0 + T1) / 2, 3.95, U1 - .32, 5, Math.PI);   // y adentro, en las dos paredes
      // zócalo oscuro con línea roja y amarilla, tubos de luz y franjas en los portones
      for (const [z, s] of [[U0 + .31, 1], [U1 - .31, -1]]){ bx(g, (T0 + T1) / 2, 0, z, T1 - T0 - .6, 1.25, .03, '#3a4047'); bx(g, (T0 + T1) / 2, 1.25, z + s * .005, T1 - T0 - .6, .12, .03, '#d7261e'); bx(g, (T0 + T1) / 2, 1.37, z + s * .005, T1 - T0 - .6, .07, .03, '#f3b21c'); }
      const tubo = lam({ color: 0xffffff, emissive: 0xe8f2ff });
      for (const z of [cz - 2.6, cz, cz + 2.6]){ bx(g, (T0 + T1) / 2, h - .14, z, 6.6, .12, .34, '#c9cdd1'); const m = new THREE.Mesh(new THREE.BoxGeometry(6.3, .06, .16), tubo); m.position.set((T0 + T1) / 2, h - .18, z); g.add(m); }
      for (const x of [T0 + .3, T1 - .75]) for (let k = 0, z = U0 + .35; z < U1 - .5; z += .58, k++) flat.rect(x, z, x + .45, Math.min(U1 - .3, z + .58), .084, k % 2 ? '#1d1f22' : '#f3b21c');
      // contra la pared de las oficinas: carro de herramientas, tablero, estante con latas de pintura, gomas y compresor
      const zp = U0 + .3, GOMA = lam({ color: 0x1b1c1e });
      bx(g, 29.6, .1, zp + .3, 1.3, .95, .5, '#c51d1a'); bx(g, 29.6, 1.05, zp + .3, 1.36, .06, .55, '#23262a'); for (const y of [.3, .52, .74]) bx(g, 29.6, y, zp + .56, 1.15, .03, .03, '#e3e5e7');
      bx(g, 29.6, 1.6, zp + .03, 1.9, 1.1, .05, '#59636d');
      for (let k = 0; k < 8; k++) bx(g, 28.85 + k * .21, 1.8 + (k % 3) * .06, zp + .08, .06, .62 - (k % 3) * .13, .04, k % 2 ? '#d5d8db' : '#f3b21c');
      for (const y of [.5, 1.05, 1.6, 2.15]) bx(g, 32.5, y, zp + .22, 2.2, .05, .4, '#8b9299'); for (const x of [31.42, 33.58]) bx(g, x, 0, zp + .22, .06, 2.5, .4, '#6d747b');
      ['#d62828', '#f2c40f', '#1d63dc', '#65c438', '#7c3aed', '#f2f4f7', '#f76b1c', '#4db8e8', '#181a1e', '#ec4899', '#0fa3b1', '#d4a017'].forEach((col, k) => { const x = 31.75 + (k % 4) * .5, y = [.55, 1.1, 1.65][k / 4 | 0]; cylIn(g, x, y + .16, zp + .22, .13, .32, '#cfd3d6'); cylIn(g, x, y + .17, zp + .22, .135, .18, col); });
      for (let k = 0; k < 4; k++){ const m = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, .23, 16), GOMA); m.position.set(34.5, .12 + k * .24, zp + .4); g.add(m); cylIn(g, 34.5, .12 + k * .24, zp + .4, .18, .235, '#a9afb5'); }
      cylIn(g, 35.8, .55, zp + .36, .28, .8, '#2f6fb5', Math.PI / 2); bx(g, 35.8, .83, zp + .36, .5, .3, .34, '#2a2d31'); for (const x of [35.5, 36.1]) bx(g, x, 0, zp + .36, .06, .4, .4, '#2a2d31');
      // cortinas de enrollar: arriba salvo mientras te atienden
      const cort = new THREE.BoxGeometry(.08, 3.4, U1 - U0 - .6).translate(0, -1.7, 0), cm = document.createElement('canvas'); cm.width = 8; cm.height = 64;
      { const k = cm.getContext('2d'); k.fillStyle = '#a3a9af'; k.fillRect(0, 0, 8, 64); k.fillStyle = '#767d84'; k.fillRect(0, 0, 8, 12); k.fillStyle = '#c2c7cb'; k.fillRect(0, 28, 8, 12); }
      const ct = new THREE.CanvasTexture(cm); ct.colorSpace = THREE.SRGBColorSpace; ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.repeat.set(1, 17);
      const cortinas = [T0 + .15, T1 - .15].map(x => { const m = new THREE.Mesh(cort, new THREE.MeshLambertMaterial({ map: ct })); m.position.set(x, 3.42 + ruralReliefY(x, cz), cz); m.scale.y = .05; m.userData.noMerge = m.userData.noRelief = true; g.add(m); return m; });
      ctx.ruanosTaller = { cortinas };
      mapLabels.push([33, -597, 'Los Ruanos Custom']); }
    mapRects.push([T0, U0, T1, U1, '#5aa9e6']);
  }

  // ---- garajes / talleres al fondo: primer galpón (x = 17.6..34.6, sv_sh4) con UNA sola puerta detallada y canteros/macetas al costado oeste ----
  { const tramos = [[17.6, 34.6, -593, -585.5, 3.6], [34.6, 47.3, -590, -585.5, 3.2], [47.3, 77.1, -592.6, -585, 4.2]];
    for (const [a0, a1, z0, z1, h] of tramos){
      bx(g, (a0 + a1) / 2, 0, (z0 + z1) / 2, a1 - a0, h, z1 - z0, '#f2f2ee');
      bx(g, (a0 + a1) / 2, h, (z0 + z1) / 2, a1 - a0 + .2, .2, z1 - z0 + .2, '#e2e2dc');
      bx(g, (a0 + a1) / 2, h - .7, z0 - .04, a1 - a0, .14, .05, '#d84a3a'); bx(g, (a0 + a1) / 2, h - .48, z0 - .04, a1 - a0, .08, .05, '#f3b21c');
      addCol(a0, z0, a1, z1);
      mapRects.push([a0, z0, a1, z1, '#e8e8e8']);
    }
    // Portón doble blanco detallado en el galpón (x = 24.0, sv_sh4): marco oscuro, hojas con paños/nervaduras, manijas y ventanas con marcos a los costados
    bx(g, 24.0, 0, -593.03, 3.76, 3.04, .06, '#3c434a');         // marco exterior oscuro
    bx(g, 24.0, .04, -593.06, 3.60, 2.94, .05, '#ecece8');       // hojas blancas
    bx(g, 24.0, .04, -593.09, .06, 2.94, .04, '#5a6168');        // junta central
    for (const y of [.72, 1.45, 2.18]) bx(g, 24.0, y, -593.09, 3.56, .04, .03, '#c8ccc8'); // nervaduras horizontales
    for (const s of [-1, 1]) bx(g, 24.0 + s * .14, 1.12, -593.11, .06, .22, .05, '#2b3036'); // manijas
    for (const x of [20.4, 27.7]){
      bx(g, x, 1.10, -593.04, 1.38, 1.15, .05, '#d8dcd8');       // marco ventana
      bx(g, x, 1.16, -593.07, 1.24, 1.02, .04, '#2c3944');       // vidrio
      bx(g, x, 1.66, -593.09, 1.24, .04, .03, '#d8dcd8');        // travesaño
    }
    // cara oeste del galpón (x = 17.6, sv_sh4): dos ventiluces altos + cartelito + canteros escalonados con macetas al costado de todo
    for (const z of [-590.5, -587.4]) bx(g, 17.56, 2.55, z, .05, .42, 1.35, '#3a454f');
    bx(g, 17.55, 1.25, -591.8, .05, .65, .75, '#e8b824');
    bx(g, 16.85, 0, -589.25, 1.35, .36, 7.2, '#e2e1dc');
    bx(g, 16.85, 0, -589.25, 1.40, .16, 7.25, '#7a8086');
    for (const [z, s] of [[-591.6, .85], [-589.6, .95], [-587.2, 1.15]]){
      trunks.add(16.85, .36, z, .16, .42 * s, .16, 0, '#6a5a3a');
      crowns.add(16.85, .78 + .48 * s, z, .24, .58 * s, .24, 0, '#4f7f38');
      crowns.add(16.85, .72 + .36 * s, z, .50 * s, .22, .22, .6, '#628e42');
    }
    addCol(16.15, -592.9, 17.6, -585.6);
    for (let x = 18.9; x < 34; x += 2.05) bx(g, x, 3.95, -589.4, 1.9, .06, 3.2, '#1f2c4a', -.32);   // paneles solares
    for (const x of [38, 42.5]) bx(g, x, 0, -590.05, 3.2, 2.6, .06, '#8e959b');
    for (let x = 50.5; x < 76; x += 4.6) bx(g, x, 0, -592.65, 3.6, 3.1, .06, (Math.round(x) % 2) ? '#7e868d' : '#8e959b');
    // playón libre delante del galpón hasta la avenida al nivel de la calle (sv_sh4)
    flat.rect(9.0, -593.0, 17.6, -585.5, .022, '#bdb8ae');
  }

  // ---- antena reticulada entre el taller y los garajes ----
  { const ag = group(42, -599.5), H = 34, legs = [0, 1, 2].map(k => k * Math.PI * 2 / 3 + .3);
    for (let s = 0; s < H; s += 4){
      const s1 = Math.min(H, s + 4), r0 = .9 * (1 - s / H) + .25, r1 = .9 * (1 - s1 / H) + .25;
      legs.forEach((t, k) => {
        poleIn(ag, [Math.cos(t) * r0, s, Math.sin(t) * r0], [Math.cos(t) * r1, s1, Math.sin(t) * r1], .05, '#c9ccd0');
        const t2 = legs[(k + 1) % 3]; poleIn(ag, [Math.cos(t) * r0, s, Math.sin(t) * r0], [Math.cos(t2) * r1, s1, Math.sin(t2) * r1], .025, '#c9ccd0');
      });
    }
    bx(ag, 0, 0, 0, 2.6, .3, 2.6, '#bdbab2'); addCol(40.8, -600.7, 43.2, -598.3); }

  // ---- tres mástiles con banderas reales: Argentina, Peyrano (amarillo/verde/verde oscuro + escudo circular) y Santa Fe (sv_sh7) ----
  const bTex = draw => { const cc = document.createElement('canvas'); cc.width = 192; cc.height = 120; draw(cc.getContext('2d')); const t = new THREE.CanvasTexture(cc); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const banderas = [
    // 1) Argentina: celeste, blanco, celeste + Sol de Mayo
    bTex(k => {
      k.fillStyle = '#74acdf'; k.fillRect(0, 0, 192, 120);
      k.fillStyle = '#ffffff'; k.fillRect(0, 40, 192, 40);
      k.fillStyle = '#f6b40e'; k.beginPath(); k.arc(96, 60, 12, 0, Math.PI * 2); k.fill();
      k.strokeStyle = '#d99010'; k.lineWidth = 2; k.stroke();
    }),
    // 2) Peyrano: 3 franjas horizontales (amarillo, verde claro, verde oscuro) + escudo circular blanco con borde azul, torre/mástil/palmera
    bTex(k => {
      k.fillStyle = '#f5c400'; k.fillRect(0, 0, 192, 40);
      k.fillStyle = '#1ca61c'; k.fillRect(0, 40, 192, 40);
      k.fillStyle = '#14690a'; k.fillRect(0, 80, 192, 40);
      k.fillStyle = '#ffffff'; k.beginPath(); k.arc(96, 60, 46, 0, Math.PI * 2); k.fill();
      k.strokeStyle = '#0d6efd'; k.lineWidth = 4; k.stroke();
      k.fillStyle = '#1ca61c'; k.beginPath(); k.arc(96, 60, 34, 0, Math.PI * 2); k.fill();
      k.strokeStyle = '#0d6efd'; k.lineWidth = 2.5; k.stroke();
      k.fillStyle = '#ffffff'; k.beginPath(); k.arc(96, 60, 32, Math.PI * 1.15, Math.PI * 1.85); k.lineTo(96, 60); k.closePath(); k.fill();
      // silueta negra: torre iglesia, mástil central, palmera y espigas
      k.fillStyle = '#111111';
      k.fillRect(94, 24, 4, 58);                                // mástil
      k.fillRect(100, 36, 12, 42);                              // torre de la iglesia
      k.fillRect(105, 29, 2, 7); k.fillRect(102, 31, 8, 2);     // cruz
      k.beginPath(); k.arc(84, 52, 11, Math.PI, Math.PI * 1.9); k.fill(); // palmera
      k.beginPath(); k.arc(96, 78, 16, Math.PI, 0); k.fill();   // base/espigas
      k.fillStyle = '#f5c400'; k.beginPath(); k.arc(96, 28, 5, 0, Math.PI * 2); k.fill();
      k.fillStyle = '#111111'; k.font = 'bold 8px Arial'; k.textAlign = 'center';
      k.fillText('SANTA FE', 60, 62); k.fillText('PEYRANO', 132, 62);
    }),
    // 3) Provincia de Santa Fe: 3 franjas VERTICALES rojo, blanco y celeste + escudo ovalado dorado al centro
    bTex(k => {
      k.fillStyle = '#d52b1e'; k.fillRect(0, 0, 64, 120);
      k.fillStyle = '#ffffff'; k.fillRect(64, 0, 64, 120);
      k.fillStyle = '#5ba8e5'; k.fillRect(128, 0, 64, 120);
      k.fillStyle = '#e8b923'; k.beginPath(); k.ellipse(96, 60, 17, 23, 0, 0, Math.PI * 2); k.fill();
      k.fillStyle = '#5ba8e5'; k.beginPath(); k.ellipse(96, 54, 10, 10, 0, 0, Math.PI * 2); k.fill();
      k.fillStyle = '#d52b1e'; k.beginPath(); k.ellipse(96, 67, 10, 8, 0, 0, Math.PI * 2); k.fill();
    })
  ];
  banderas.forEach((t, i) => {
    const x = 64 + i * 1.2, z = -622.8 + i * .7, h = 8.2 - i * .5;
    poles.add(x, 0, z, .12, h, .12, 0, '#e6e6e3');
    // dos caras FrontSide espalda con espalda para que el texto de la bandera de Peyrano se lea derecho de ambos lados
    const fg = new THREE.Group(); fg.position.set(x, h - .6, z); fg.rotation.y = .3;
    const matF = new THREE.MeshLambertMaterial({ map: t });
    const f1 = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1), matF); f1.position.set(.75, 0, .006);
    const f2 = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1), matF); f2.position.set(.75, 0, -.006); f2.rotation.y = Math.PI;
    fg.add(f1, f2); scene.add(fg);
    anims.push(tt => { fg.rotation.y = .3 + Math.sin(tt * 1.7 + i) * .25; });
    addCol(x - .12, z - .12, x + .12, z + .12);
  });
  crowns.add(66.2, .5, -623.6, .7, .5, .6, 0, '#4f7a3a');

  // ---- patio de camiones (Transporte Salazar) cercado sobre Iriondo y Entre Ríos, abierto hacia el playón ----
  flat.rect(67, -624.5, 89.5, -587, .072, '#a59e90');
  for (const [x0, z0, x1, z1] of [[67, -624.5, 89.5, -622], [80, -606, 89.5, -594], [68, -606, 76, -598], [82, -620, 89, -612]]) flat.rect(x0, z0, x1, z1, .074, '#7f9c52');
  flat.rect(67, -630, 89.5, -624.5, .073, '#6f9a47');     // franja de pasto de la vereda sobre Iriondo
  flat.rect(89.5, -624.5, 92.88, -587, .073, '#6f9a47');   // y sobre Entre Ríos
  poles.add(76, 0, -626.5, .3, 8, .3, 0, '#c4c2bb');      // poste de hormigón con farol sobre la vereda
  poleIn(g, [76, 7.6, -626.5], [77.6, 7.9, -626.8], .05, '#9a9a96'); bx(g, 77.8, 7.75, -626.8, .7, .16, .3, '#d8d8d2');
  addCol(75.8, -626.7, 76.2, -626.3);
  // cerco: murito premoldeado bajo, postes de hormigón cada 2,4 m y REJAS AMARILLAS (sv_sh8 y sv_sh9), con tapial blanco al final de Entre Ríos
  const tejidoAm = new THREE.MeshLambertMaterial({ color: 0xdfb624, transparent: true, opacity: .45, side: THREE.DoubleSide, depthWrite: false });
  const mediaVerde = new THREE.MeshLambertMaterial({ color: 0x2e8b4e, transparent: true, opacity: .82, side: THREE.DoubleSide });
  const cerco = (x0, z0, x1, z1, verdeBays = []) => {
    const L = Math.hypot(x1 - x0, z1 - z0), fg = group(x0, z0, -Math.atan2(z1 - z0, x1 - x0));
    bx(fg, L / 2, 0, 0, L, .48, .22, '#dcdad2');
    const n = Math.max(1, Math.round(L / 2.4)), step = L / n;
    for (let i = 0; i <= n; i++) bx(fg, i * step, 0, 0, .14, 2.05, .14, '#e2e0d8');
    // marcos amarillos arriba, abajo y en cada paño (rejas amarillas reales)
    bx(fg, L / 2, 1.96, 0, L, .06, .06, '#dfb624');
    bx(fg, L / 2, .52, 0, L, .06, .06, '#dfb624');
    for (let i = 0; i < n; i++){
      const cx = (i + .5) * step;
      bx(fg, i * step + .10, .52, 0, .05, 1.46, .05, '#dfb624');
      bx(fg, (i + 1) * step - .10, .52, 0, .05, 1.46, .05, '#dfb624');
      const m = new THREE.Mesh(new THREE.PlaneGeometry(step - .2, 1.42), tejidoAm); m.position.set(cx, 1.24, 0); fg.add(m);
      if (verdeBays.includes(i)){
        const mv = new THREE.Mesh(new THREE.PlaneGeometry(step - .24, 1.12), mediaVerde); mv.position.set(cx, 1.18, .03); fg.add(mv);
      }
    }
    addCol(Math.min(x0, x1) - .15, Math.min(z0, z1) - .15, Math.max(x0, x1) + .15, Math.max(z0, z1) + .15);
  };
  cerco(67, -624.5, 89.5, -624.5, [0]);
  cerco(89.5, -624.5, 89.5, -599.0, [4, 5, 9, 10]);
  // Tapial blanco premoldeado al final sobre Entre Ríos (z = -599..-587, sv_sh8 y sv_sh9) y cerrando el fondo sur
  { const tapB = (x0, z0, x1, z1) => {
      const L = Math.hypot(x1 - x0, z1 - z0), fg = group(x0, z0, -Math.atan2(z1 - z0, x1 - x0));
      bx(fg, L / 2, 0, 0, L, 2.25, .20, '#e5e5e0');
      for (let u = 0; u <= L + .01; u += 2.4) bx(fg, Math.min(u, L), 0, 0, .18, 2.30, .24, '#d8d8d2');
      addCol(Math.min(x0, x1) - .15, Math.min(z0, z1) - .15, Math.max(x0, x1) + .15, Math.max(z0, z1) + .15);
    };
    tapB(89.5, -599.0, 89.5, -587.0);
    tapB(77.1, -587.0, 89.5, -587.0);
  }
  crowns.add(70.6, 1.1, -623.7, 1.0, 1.0, .6, 0, '#3f6a2a');
  // cipreses contra el cerco de Iriondo, sauce, árbol del medio MÁS ATRÁS con óvalo de tierra (sv_sh7) y árboles del patio
  const cipres = (x, z, h) => { trunks.add(x, 0, z, .3, 1.2, .3, 0, '#5b4632'); crowns.add(x, h * .45 + .6, z, .95, h * .45, .95, 0, '#34512c'); crowns.add(x, h * .8, z, .6, h * .22, .6, .5, '#3b5a30'); addCol(x - .4, z - .4, x + .4, z + .4); };
  cipres(73.2, -622.9, 10); cipres(79.5, -622.9, 11.5); cipres(85.2, -622.9, 9.5); cipres(88.3, -621.5, 10.5);
  arbol(68.6, -619.3, 1.05, ['#5e8a3a', '#4b7a30', '#6b8f3d'], 1);   // sauce
  // Árbol del medio corrido más atrás (z = -607.5) con óvalo de tierra abajo (sv_sh7)
  { const tx = 58.6, tz = -607.5;
    const ov = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.2, .08, 20), lam({ color: '#7b674d' }));
    ov.position.set(tx, .09, tz); ov.scale.set(.85, 1, 1.38); g.add(ov);
    bx(g, tx, .12, tz - 1.35, .45, .36, .45, '#e7c51e');   // macetita amarilla al pie del árbol (sv_sh7)
    arbol(tx, tz, 1.02, ['#3f6b2a', '#4b7a30'], 2);
  }
  arbol(66.7, -611.6, 1.1, ['#4b7a30', '#557f35', '#3f6b2a'], 3);
  arbol(73.7, -598.7, 1.2, ['#3f6b2a', '#4b7a30'], 4);
  arbol(85, -602, 1.15, ['#4b7a30', '#557f35'], 5);
  arbol(88, -596.5, 1.05, ['#38602a', '#466f2e'], 6);
  // semirremolque blanco "TRANSP. SALAZAR" con franja azul, paralelo a Iriondo
  { const t = group(77.5, -619.6);
    bx(t, 0, .85, 0, 13, .3, 2.5, '#2a2b2e');
    bx(t, .2, 1.15, 0, 12.4, 1.65, 2.5, '#f2f2ee');
    for (const s of [-1, 1]){ bx(t, .2, 1.3, s * 1.26, 12.4, .2, .03, '#2f6fb5'); letras(t, 'TRANSP. SALAZAR', 1.5, 2.25, s * 1.28, 6.5, .7, '#3b4a5a', 'bold 88px Arial', s > 0 ? 0 : Math.PI); }
    for (const x of [-5.2, -4, -2.8]) for (const s of [-1, 1]) rueda(t, ruedaCam, x, .52, s * 1.05);
    bx(t, 5.5, 0, 0, .2, .85, 1.6, '#3a3a3a');
    addCol(71, -620.9, 84, -618.3); }
  // acoplado con lona gris
  { const t = group(78, -614);
    bx(t, 0, .85, 0, 11, .3, 2.5, '#2b2d30'); bx(t, 0, 1.15, 0, 11, .9, 2.5, '#d9d6cc');
    bx(t, 0, 2.05, 0, 10.8, 1.1, 2.45, '#8d9296'); bx(t, 0, 3.15, 0, 10.6, .25, 2.2, '#848a8e');
    for (const x of [-4, -2.9, 2.9, 4]) for (const s of [-1, 1]) rueda(t, ruedaCam, x, .52, s * 1.05);
    addCol(72.5, -615.4, 83.5, -612.6); }
  // casilla de chapa (huella del satelital) y tractor rojo
  bx(g, 74.1, 0, -606.5, 6.8, 2.6, 3, '#9aa1a6'); bx(g, 74.1, 2.6, -606.5, 7.1, .12, 3.3, '#7f878d'); bx(g, 72, 0, -608.03, .9, 2, .05, '#5b6168');
  addCol(70.7, -608, 77.5, -605);
  { const t = group(86.5, -609, Math.PI / 2);
    bx(t, 0, .55, 0, 6, .4, 2.3, '#2b2b2b'); bx(t, 1.8, .9, 0, 2.2, 2.4, 2.4, '#b3261e'); bx(t, 1.85, 2.2, 0, 2.25, .7, 2.3, '#253039'); bx(t, 3.0, .6, 0, .2, 1.0, 2.3, '#9a9a9a');
    for (const x of [-2, -.8, 2.1]) for (const s of [-1, 1]) rueda(t, ruedaCam, x, .52, s * 1.05);
    addCol(85.2, -612.5, 87.8, -605.5); }
  mapRects.push([67, -624.5, 89.5, -587, '#a59e90'], [71, -620.9, 84, -618.3, '#f2f2ee']);
  // cortina de árboles oscuros del otro lado de Iriondo
  for (let k = 0; k < 18; k++){ const x = 16 + k * 4.6 + (hsh(k) - .5) * 1.5, z = -642.5 - hsh(k + 40) * 3; arbol(x, z, 1.15 + hsh(k + 80) * .45, ['#2f4f2a', '#3a5b30', '#2c4627'], k + 10); }

  mapLabels.push([30, -610, 'Shell']);
}
// Av. Centenario lado este, de la Shell a la esquina de Bolívar (fotos de Street View del usuario, en orden; huellas de edificios):
// subestación aérea sobre la vereda y cartel "Entrada" de la Shell · portón y cerco de chapa con el galpón de ladrillo atrás ·
// casa vieja revocada gris (ventana azul y ventana con reja) · casa blanca con frente de cerámica ocre y cenefa roja, murito con reja,
// puertas de madera y aire acondicionado · tapial blanco con la rueda de carreta · casa blanca de la esquina con tanques, jardín con
// agaves y arbustos · bloque gris y cerco de madera sobre Bolívar. Vereda de pasto con caminitos de cemento.
{
  const g = group(0, 0);
  const hsh = k => { const s = Math.sin(k * 91.7 + 17.3) * 43758.5453; return s - Math.floor(s); };
  const arbol = (x, z, s, cols, k) => {
    const th = 2.4 * s, cr = 2.4 * s * (.88 + hsh(k) * .25);
    trunks.add(x, 0, z, .45 * s, th, .45 * s, 0, '#5b4330');
    crowns.add(x, th + cr * .7, z, cr, cr * (.88 + hsh(k + 7) * .2), cr, hsh(k + 3) * 6, cols[k % cols.length]);
    crowns.add(x + (hsh(k + 5) - .5) * 1.6 * s, th + cr * 1.2, z + (hsh(k + 9) - .5) * 1.6 * s, cr * .7, cr * .7, cr * .7, hsh(k + 11) * 6, cols[(k + 1) % cols.length]);
    addCol(x - .3 * s, z - .3 * s, x + .3 * s, z + .3 * s);
  };
  const agave = (x, z, s) => { for (let k = 0; k < 6; k++){ const a = k * Math.PI / 3 + hsh(x + k) * .5; crowns.add(x + Math.cos(a) * .35 * s, .35 * s, z + Math.sin(a) * .35 * s, .55 * s, .14 * s, .16 * s, -a, '#6f9a5a'); } crowns.add(x, .5 * s, z, .18 * s, .45 * s, .18 * s, 0, '#5f8a4c'); };
  const reja = (x, z0, z1, y0, h) => { for (let z = z0 + .12; z < z1; z += .16) bx(g, x, y0, z, .03, h, .03, '#2a2626'); bx(g, x, y0 + h - .04, (z0 + z1) / 2, .05, .05, z1 - z0, '#2a2626'); };

  // vereda de pasto (como en las fotos) con caminitos de cemento hasta cada puerta
  flat.rect(9.2, -582, 13.5, -543.5, .2065, '#6f9a47');
  for (const [z0, z1] of [[-583.5, -579.5], [-576.2, -575], [-567.7, -566.3], [-554.4, -553.2]]) flat.rect(9.2, z0, 13.5, z1, .2075, '#c2bdb2');
  flat.rect(13.5, -582, 47, -543, .07, '#78a050');   // fondos de pasto

  // ---- subestación aérea: plataforma con el transformador entre dos postes de hormigón, crucetas con aisladores ----
  { const sx = 10.6, za = -581.3, zb = -578.4;
    for (const z of [za, zb]) poles.add(sx, 0, z, .38, 10, .38, 0, '#a9a69e');
    poles.add(sx + .9, 0, -575.4, .3, 9, .3, 0, '#a9a69e');
    bx(g, sx, 3.1, (za + zb) / 2, 1.4, .2, 4.4, '#7e786c');                 // plataforma
    for (const s of [-1, 1]) bx(g, sx + s * .65, 3.3, (za + zb) / 2, .08, .08, 4.2, '#6d675c');
    bx(g, sx, 3.3, (za + zb) / 2, 1.1, 1.5, 1.4, '#b8653e');                // transformador
    for (const k of [-1, 0, 1]) bx(g, sx - .58, 3.4, (za + zb) / 2 + k * .4, .12, 1.2, .3, '#a55a37');   // aletas
    for (const k of [-1, 0, 1]) cylIn(g, sx, 5.05, (za + zb) / 2 + k * .38, .07, .35, '#5a3a2a');
    for (const [y, w] of [[6.2, 4.6], [7.4, 3.8], [8.9, 2.6]]){
      bx(g, sx, y, (za + zb) / 2, .16, .16, w, '#8a7a62');
      for (let k = 0; k < 3; k++) cylIn(g, sx, y + .22, (za + zb) / 2 + (k - 1) * w * .4, .08, .28, '#3a2c26');
    }
    addCol(sx - .3, za - .3, sx + .3, za + .3); addCol(sx - .3, zb - .3, sx + .3, zb + .3); addCol(sx + .65, -575.7, sx + 1.15, -575.1); }
  // cartel "Entrada" de la Shell sobre una base de cemento
  { bx(g, 11.2, 0, -584.3, 1.3, .6, .9, '#d8d6d0'); poles.add(11.2, .6, -584.3, .08, 1.1, .08, 0, '#9a9a9a');
    for (const s of [-1, 1]) signIn(g, 'Entrada  →', 11.2, 1.3, -584.3 + s * .05, 1.0, .55, '#f3b21c', '#c8201c', s > 0 ? 0 : Math.PI);
    addCol(10.55, -584.75, 11.85, -583.85); }

  // ---- 1) portón y cerco de chapa acanalada con pilar, galpón de ladrillo atrás ----
  bx(g, 13.75, 0, -582, .08, 2.4, 5.4, '#c9ced2');
  for (let z = -584.55; z < -579.4; z += .3) bx(g, 13.7, 0, z, .04, 2.4, .05, '#aeb4b8');
  bx(g, 13.8, 0, -579.1, .45, 2.6, .45, '#e6e2d8'); bx(g, 13.8, 0, -584.9, .45, 2.6, .45, '#e6e2d8');
  bx(g, 21, 0, -582, 12, 4.6, 5.4, '#8f5a42'); bx(g, 21, 4.6, -582, 12.2, .2, 5.6, '#7a7671');
  addCol(13.5, -584.9, 27, -579.3);

  // ---- 2) casa vieja revocada gris, ventana de marco azul y ventana con reja ----
  bx(g, 17.7, 0, -576.05, 8.4, 3.1, 5.9, '#a39d90'); bx(g, 17.7, 3.1, -576.05, 8.6, .25, 6.1, '#9a9488');
  for (const [z, h, w] of [[-578.4, .5, 1.4], [-575.1, .4, .9], [-573.7, .35, 1.1]]) bx(g, 13.47, .3, z, .04, h, w, '#8b5b45');   // revoque caído con ladrillo
  bx(g, 13.46, 1.2, -577, .05, 1.0, .9, '#2b5fa8'); bx(g, 13.44, 1.28, -577, .03, .84, .74, '#7aa0c8');
  bx(g, 13.46, 1.0, -574.3, .05, 1.2, 1.6, '#3a3d3e'); reja(13.4, -575.1, -573.5, 1.0, 1.2);
  bx(g, 13.46, 0, -575.6, .05, 2.1, .9, '#6b5a48');
  bx(g, 25, 0, -574.1, 5.2, 2.6, 8, '#9c9890'); bx(g, 25, 2.6, -574.1, 5.4, .15, 8.2, '#8a8781');   // galponcito del fondo
  addCol(13.5, -579, 22, -573.1); addCol(22.4, -578.1, 27.6, -570.1);

  // ---- 3) casa blanca con frente de cerámica ocre y cenefa roja, patio de baldosas rojas, murito con reja ----
  { const fx = 16.6, z0 = -572.7, z1 = -561.9, zc = (z0 + z1) / 2;
    flat.rect(13.5, z0, fx, z1, .08, '#b55a3e');
    bx(g, 20.4, 0, zc, 7.6, 3.0, z1 - z0, '#f1ede4');
    bx(g, fx - .05, 2.25, zc, .1, .85, z1 - z0, '#d9a77a');                          // cerámica ocre arriba
    for (let z = z0 + .3; z < z1; z += .45) bx(g, fx - .11, 2.25, z, .02, .85, .03, '#c4936a');
    bx(g, fx - .2, 2.0, zc, .4, .25, z1 - z0 + .3, '#c8502e');                       // cenefa roja
    bx(g, 20.4, 3.0, zc, 7.8, .45, z1 - z0 + .2, '#d29a6e');
    bx(g, fx - .04, 0, -570.4, .06, 2.0, 1.7, '#6a4128'); reja(fx - .1, -571.3, -569.5, 0, 2.0);   // puerta doble de madera con reja
    bx(g, fx - .04, 0, -567.3, .06, 2.0, 1.0, '#6a4128');                                           // puerta
    bx(g, fx - .04, .9, -563.8, .06, 1.25, 1.5, '#3a2a20'); reja(fx - .1, -564.6, -563, .9, 1.25);  // ventana con reja
    bx(g, fx - .2, 2.05, -565.3, .3, .5, .8, '#f4f4f2');                                            // aire acondicionado
    // murito blanco con reja roja y negra, portoncito frente a la puerta
    for (const [a, b] of [[z0, -568.1], [-566.5, z1]]){
      bx(g, 13.7, 0, (a + b) / 2, .25, .5, b - a, '#f2f0ea'); bx(g, 13.7, .5, (a + b) / 2, .28, .06, b - a, '#b5452e');
      reja(13.7, a, b, .56, .55);
      for (let z = a; z <= b + .01; z += 2.3) bx(g, 13.7, 0, Math.min(z, b), .32, 1.15, .32, '#f2f0ea');
      addCol(13.55, a, 13.85, b);
    }
    bx(g, 13.7, 0, -567.3, .05, 1.0, 1.5, '#2a2626');
    addCol(fx, z0, 24.2, z1); }

  // ---- 4) tapial blanco con la rueda de carreta y una palmerita ----
  bx(g, 14.3, 0, -560.1, .25, 2.2, 3.6, '#f1efe8'); addCol(14.15, -561.9, 14.45, -558.3);
  { const w = new THREE.Mesh(new THREE.TorusGeometry(.55, .05, 6, 20), lam({ color: 0xf6f6f2 })); w.position.set(14.13, 1.3, -560.1); w.rotation.y = Math.PI / 2; scene.add(w);
    for (let k = 0; k < 4; k++) bx(g, 14.13, 1.3, -560.1, .04, 1.05, .04, '#f6f6f2', k * Math.PI / 4); }
  palmTrunks.add(15.8, 0, -559.6, .25, 1.6, .25, 0, '#7a6a4a'); crowns.add(15.8, 1.9, -559.6, 1.0, .35, 1.0, 0, '#5f8a3c');
  bx(g, 26, 0, -560.1, 2.4, 2.2, 1.4, '#e8e6e0');   // piecita del fondo

  // ---- 5) casa blanca de la esquina: techo plano con borde crema, tanques, dos ventanas con reja y puerta; jardín con agaves ----
  { const fx = 15.1, z0 = -558.3, z1 = -548.8, zc = (z0 + z1) / 2;
    bx(g, 21.4, 0, zc, 12.6, 3.0, z1 - z0, '#f3f2ee');
    bx(g, 21.4, 3.0, zc, 12.8, .45, z1 - z0 + .2, '#ddd2a8');
    for (const z of [-556.4, -550.9]){ bx(g, fx - .04, 1.0, z, .06, 1.15, 1.4, '#3a3f44'); reja(fx - .1, z - .75, z + .75, 1.0, 1.15); }
    bx(g, fx - .04, 0, -553.8, .06, 2.05, .9, '#f7f7f4'); bx(g, fx - .07, .25, -553.8, .03, 1.2, .5, '#cfd6dc');
    bx(g, 21.4, 1.0, z1 + .04, 1.4, 1.1, .06, '#3a3f44');   // ventana sobre Bolívar
    for (const [x, z] of [[18.5, -551], [24.5, -556.5]]){ cylIn(g, x, 3.95, z, .5, .95, '#f4f4f2'); }
    addCol(fx, z0, 27.7, z1);
    flat.rect(13.5, z1, 28, -543, .075, '#75a04a'); flat.rect(13.5, -558.3, fx, z1, .075, '#75a04a');
    crowns.add(14.4, 1.2, -557.4, 1.1, 1.25, 1.0, 0, '#3e6a2e'); addCol(13.8, -558, 15, -556.8);   // arbusto grande
    crowns.add(15, .7, -547, .8, .7, .8, 1, '#4b7a33');
    for (const [x, z, s] of [[16.4, -546, 1.1], [19.2, -545.4, 1], [22.6, -546.4, 1.2], [14.3, -549.6, .9], [25.5, -545.2, .9], [17.5, -548.1, .8]]) agave(x, z, s);
    bx(g, 13.9, 0, -545.5, .5, .55, 3, '#8f7d62');   // cantero de troncos
  }
  // ---- Resto de la manzana de la Shell: Bolívar (x = 27.7..89.5) y Entre Ríos (z = -587..-543) + interior ----
  plazaRects.push([13.5, -587, 89.5, -543]);
  flat.rect(47, -587, 89.5, -543, .07, '#759c4c');                        // pasto interior mitad este
  flat.rect(13.5, -543.0, 89.5, -539.5, .2065, '#6f9a47');                // vereda de pasto sobre Bolívar
  flat.rect(89.5, -587.0, 93.2, -543.0, .073, '#729448');                 // vereda de pasto sobre Entre Ríos

  // 6) Bolívar x = 27.7..35.0 (sv_sb9): tapial premoldeado gris + portón oxidado ocre + tapial ladrillo envejecido + piezas traseras
  {
    const zf = -543.2;
    bx(g, 29.0, 0, zf, 2.6, 2.15, .20, '#7c7b75');                        // premoldeado gris oeste
    bx(g, 32.1, 0, zf, 3.6, 2.05, .08, '#b58e44');                        // portón de tablas/chapa ocre oxidado
    for (let x = 30.45; x <= 33.75; x += .28) bx(g, x, 0, zf + .05, .03, 2.02, .03, '#8b6a32');
    bx(g, 34.5, 0, zf, 1.2, 2.15, .22, '#968779');                        // tapial de ladrillo envejecido
    for (const px of [27.7, 30.3, 33.9]) bx(g, px, 0, zf, .22, 2.25, .26, '#75746e');
    // Cierre lateral oeste conectando el tapial con la casa blanca de la esquina (x = 27.7, z = -548.8..-543.2) y división este (x = 35.1)
    bx(g, 27.7, 0, -546.0, .20, 2.15, 5.7, '#7c7b75');
    for (const pz of [-548.6, -545.9]) bx(g, 27.7, 0, pz, .26, 2.25, .22, '#75746e');
    bx(g, 35.1, 0, -546.0, .20, 2.15, 5.7, '#b9b2a4');
    addCol(27.6, -548.8, 27.8, zf + .2); addCol(35.0, -548.8, 35.2, zf + .2);
    addCol(27.7, zf - .2, 35.1, zf + .2);
    // Tinglado/cochera de chapa gris-celeste detrás de la casa blanca de la esquina (sat_shell_z19)
    bx(g, 31.35, 0, -552.7, 6.8, 2.85, 6.4, '#d9d6ce');
    bx(g, 31.35, 2.88, -552.7, 7.1, .16, 6.7, '#8c9ea8', .05);
    bx(g, 31.4, 1.35, -549.47, 1.5, 1.0, .06, '#343b42');
    bx(g, 32.8, 3.05, -551.8, .62, .85, .62, '#b8b4ac');
    addCol(27.95, -555.9, 34.75, -549.5);
    mapRects.push([27.95, -555.9, 34.75, -549.5, '#8c9ea8']);
    // 2 árboles frondosos verdes en la vereda de pasto
    arbol(29.8, -541.2, .95, ['#3d6e2c', '#4c7e34'], 11);
    arbol(33.4, -541.2, .92, ['#356426', '#467630'], 12);
  }

  // 7) Bolívar x = 35.1..46.8 (sv_sb8): tapial blanco-crema de ladrillo visto con zócalo oscuro + portón corredizo chapa gris + entrada cemento + 3 árboles verdes
  {
    const zf = -543.2;
    for (const [xa, xb] of [[35.1, 38.2], [42.6, 46.8]]) {
      const cx = (xa + xb) / 2, w = xb - xa;
      bx(g, cx, 0, zf, w, .32, .22, '#626865');                           // zócalo oscuro
      bx(g, cx, .32, zf, w, 1.92, .20, '#e3dfd0');                        // ladrillo pintado crema/blanco
      for (let y = .52; y < 2.2; y += .26) bx(g, cx, y, zf + .11, w, .02, .02, '#cfc9b8');
      bx(g, cx, 2.24, zf, w + .04, .08, .26, '#d4cfc0');
      addCol(xa, zf - .2, xb, zf + .2);
    }
    for (const px of [35.1, 38.2, 42.6, 46.8]) bx(g, px, 0, zf, .24, 2.34, .28, '#dcd8ca');
    // Portón corredizo ancho de chapa gris claro
    bx(g, 40.4, .04, zf - .02, 4.32, 2.18, .08, '#c2c5c8');
    for (let x = 38.45; x <= 42.35; x += .30) bx(g, x, .06, zf + .03, .03, 2.14, .03, '#a6aaae');
    addCol(38.2, zf - .15, 42.6, zf + .15);
    // Entrada vehicular de hormigón cruzando la vereda de pasto + huella hacia el fondo del patio
    flat.rect(38.1, -543.2, 42.7, -539.5, .2076, '#9c9a92');
    flat.rect(38.4, -562.0, 42.6, -543.4, .074, '#b0a999');
    // Tinglado largo blanco pegado a la medianera este (x = 44.3..46.7, z = -569.5..-544.0) con pieza más ancha al centro (sat_shell_z19)
    bx(g, 45.5, 2.55, -556.8, 2.4, .14, 25.4, '#e4e7e8', 0, -.06);
    for (let z = -569.0; z <= -544.5; z += 4.0) poles.add(44.45, 0, z, .10, 2.55, .10, 0, '#7c8288');
    bx(g, 44.7, 0, -556.2, 4.0, 2.75, 5.4, '#eceae2');                    // casilla/depósito blanco al centro del tinglado
    bx(g, 44.7, 2.75, -556.2, 4.2, .16, 5.6, '#d6dade');
    bx(g, 42.67, 0, -556.2, .06, 2.05, 1.0, '#6a5b4a');
    addCol(44.3, -569.5, 46.7, -544.0); addCol(42.7, -558.9, 46.7, -553.5);
    mapRects.push([44.3, -569.5, 46.7, -544.0, '#e4e7e8'], [42.7, -558.9, 46.7, -553.5, '#eceae2']);
    // 3 árboles frondosos verdes + arbusto en vereda (sv_sb8)
    arbol(36.8, -541.2, 1.05, ['#386b28', '#467a32'], 13);
    arbol(43.2, -541.2, 1.02, ['#2f6123', '#3e722d'], 14);
    arbol(45.9, -541.2, 1.08, ['#3a6e2b', '#4a7f35'], 15);
    crowns.add(44.5, .65, -541.0, .85, .55, .85, .4, '#2d5c22');
  }

  // 8) Bolívar x = 46.8..56.5 (sv_sb7): terreno baldío verde, alambrado caído con chapas en V, arbolito joven y árboles altos al fondo
  {
    const zf = -543.2;
    for (let x = 47.4; x <= 55.8; x += 2.1) poles.add(x, 0, zf, .07, 1.15, .07, 0, '#786854');
    // Dos chapas acanaladas apoyadas en V en el frente del baldío (sv_sb7)
    bx(g, 50.8, .05, zf - .1, 2.4, .48, .04, '#9da4aa', 0, -.12);
    bx(g, 53.3, .05, zf - .1, 2.2, .45, .04, '#949ba1', 0, .10);
    // Medianera lateral oeste del baldío (lado este del lote del tapial blanco)
    bx(g, 46.9, 0, -562.5, .2, 1.95, 38.6, '#b9b2a4');
    addCol(46.8, -582, 47.0, -543);
    // Arbolito verde joven en la vereda (sv_sb7) + cortina de árboles frondosos verdes al fondo del baldío
    arbol(50.2, -541.3, .62, ['#457a31', '#54883c'], 16);
    arbol(51.5, -566.0, 1.25, ['#2e5f24', '#3b6f2d'], 17);
    arbol(56.5, -568.5, 1.32, ['#346628', '#447833'], 18);
    arbol(62.5, -567.5, 1.28, ['#2c5b22', '#3a6e2b'], 19);
    crowns.add(55.4, .95, -544.5, 1.2, .95, 1.2, 1.2, '#3c6e2c');
  }

  // 9) Bolívar x = 56.5..68.8 (sv_sb5 y sv_sb6): casita blanca/crema con zócalo de piedra en V, 2 rombos de piedra flanqueando la puerta,
  //    cuerpo izquierdo adelantado con celosía blanca, caminito de cemento y 3 árboles verdes grandes
  {
    const hx = 63.6, hz = -551.8;
    // Cuerpo principal crema/blanco (x = 59.8..67.8, z = -556.0..-547.2)
    bx(g, hx, 0, hz, 8.2, 3.15, 8.8, '#efeadd');
    bx(g, hx, 3.15, hz, 8.4, .22, 9.0, '#ddd6c5');
    // Zócalo de piedra laja marrón bajo el frente sur (z = -547.37) + corte en V alrededor de la ventana izquierda
    bx(g, 61.9, 0, -547.37, 4.2, .62, .06, '#8b755d');                   // base piedra bajo ventana
    // Dos triángulos laterales de piedra subiendo en diagonal hacia los costados de la ventana (sv_sb5, sv_sb6)
    const triPiedra = (x0, flip) => {
      const sh = new THREE.Shape();
      sh.moveTo(0, 0); sh.lineTo(flip * 1.15, 0); sh.lineTo(0, 1.15); sh.closePath();
      const gm = new THREE.ExtrudeGeometry(sh, { depth: .06, bevelEnabled: false });
      const m = new THREE.Mesh(gm, lam({ color: '#8b755d' }));
      m.position.set(x0, .62, -547.40); g.add(m);
    };
    triPiedra(59.82, 1);
    triPiedra(63.98, -1);
    // Ventana ancha izquierda con reja oscura
    bx(g, 61.9, 1.05, -547.36, 2.05, 1.22, .06, '#2d3740');
    bx(g, 61.9, 1.05, -547.33, 2.12, .05, .04, '#e6e2d8');
    bx(g, 61.9, 2.24, -547.33, 2.12, .05, .04, '#e6e2d8');
    for (let rx = 60.95; rx <= 62.85; rx += .24) bx(g, rx, 1.08, -547.32, .025, 1.18, .025, '#2b2e32');
    for (const ry of [1.45, 1.85]) bx(g, 61.9, ry, -547.32, 2.04, .025, .025, '#2b2e32');
    // Entrada derecha con puerta oscura y DOS ROMBOS GRANDES DE PIEDRA LAJA a los lados (sv_sb5, sv_sb6)
    bx(g, 66.0, 0, -547.36, 1.15, 2.15, .07, '#221d1a');
    bx(g, 66.0, 2.15, -547.34, 1.28, .08, .08, '#e8e4d8');
    for (const rx of [64.75, 67.22]) {
      const dm = new THREE.Mesh(new THREE.BoxGeometry(.78, .78, .06), lam({ color: '#8b755d' }));
      dm.position.set(rx, 1.32, -547.36); dm.rotation.z = Math.PI / 4; dm.scale.set(.78, 1.25, 1);
      g.add(dm);
    }
    // Macetas blancas al frente (sv_sb5)
    for (const [mx, mz] of [[61.6, -546.8], [64.8, -546.7], [66.8, -546.7]]) {
      bx(g, mx, 0, mz, .38, .38, .38, '#f0eee8');
      crowns.add(mx, .48, mz, .28, .22, .28, 0, '#467a32');
    }
    // Cuerpo izquierdo adelantado blanco con zócalo de piedra bajo y ventanita con celosía blanca (sv_sb6, sv_sb7)
    bx(g, 58.1, 0, -550.0, 3.4, 2.95, 7.6, '#f2eee2');
    bx(g, 58.1, 2.95, -550.0, 3.55, .18, 7.8, '#e0dac9');
    bx(g, 58.1, 0, -546.17, 3.44, .36, .05, '#8b755d');
    bx(g, 58.1, 1.25, -546.16, 1.05, .95, .06, '#e5e2d8');
    for (let y = 1.33; y < 2.16; y += .13) bx(g, 58.1, y, -546.13, .98, .025, .03, '#c9c4b8');
    addCol(56.4, -556.2, 67.8, -546.1);
    mapRects.push([56.4, -556.2, 67.8, -546.1, '#efeadd']);
    // Vereda/patio delantero de cemento y caminito diagonal al cordón (sv_sb5, sv_sb6)
    flat.rect(56.5, -547.2, 68.0, -545.6, .08, '#c6c1b6');
    flat.rect(62.0, -545.6, 66.8, -543.0, .08, '#c6c1b6');
    flat.rect(61.5, -543.0, 63.3, -539.5, .2076, '#c6c1b6');
    // 3 árboles verdes frondosos frente a la casa sobre Bolívar (sv_sb5, sv_sb6)
    arbol(56.8, -541.3, 1.02, ['#3b6f2a', '#4b8035'], 20);
    arbol(60.5, -541.3, 1.05, ['#336624', '#437730'], 21);
    arbol(66.5, -541.3, 1.22, ['#2e6122', '#3f732d'], 22);
  }

  // 10) Bolívar x = 68.8..76.8 (sv_sb4, sv_sb5): terreno abierto con rastra de discos agrícola amarilla-oxidada
  {
    flat.rect(68.2, -543.0, 76.8, -539.5, .2068, '#8a7a5c');               // entrada de tierra pisada/pasto
    const rg = group(72.6, -548.5, .12);
    // Bastidor metálico amarillo-ocre de la rastra de discos
    bx(rg, 0, .52, 0, 5.4, .14, .16, '#c2922c');
    bx(rg, 0, .52, -1.6, 5.0, .14, .16, '#b58425');
    for (const sx of [-2.2, 0, 2.2]) bx(rg, sx, .52, -.8, .14, .14, 1.8, '#8f6224');
    for (let x = -2.3; x <= 2.3; x += .55) {
      cylIn(rg, x, .30, .15, .26, .05, '#6e4e38');
      cylIn(rg, x, .30, -1.5, .26, .05, '#6e4e38');
    }
    bx(rg, .2, .68, -2.4, 1.6, .65, .95, '#d6a228');                      // cajón/tolva amarilla atrás
    addCol(69.5, -551.2, 75.8, -547.8);
  }

  // 11) Galpón esquina Entre Ríos × Bolívar (sv_sb3, sv_sb4, sv_sb5):
  //     x = 76.8..89.5, z = -558.5..-543.5 — doble portón blanco sobre Bolívar, ladrillo visto oscuro + chapa oxidada sobre Entre Ríos
  {
    const z0 = -558.5, z1 = -543.5, zc = (z0 + z1) / 2, lenZ = z1 - z0;
    // Cuerpo principal (x = 81.8..89.5, techo a dos aguas asimétrico de chapa oxidada)
    const xA = 81.8, xB = 89.5, wM = xB - xA, cxM = (xA + xB) / 2, H = 3.55, rise = 1.55;
    bx(g, cxM, 0, zc, wM, H, lenZ, '#785240');                            // paredes de ladrillo visto oscuro
    // Pilastras de ladrillo a lo largo de Entre Ríos (x = 89.5, sv_sb3) + ventanita con reja cerca de la esquina
    for (const pz of [-558.2, -553.4, -548.5, -543.7]) bx(g, xB + .04, 0, pz, .18, H, .28, '#664536');
    bx(g, xB + .03, 1.45, -545.2, .06, 1.15, 1.15, '#2b2d30');            // ventanita cuadrada esquina
    for (let vz = -545.65; vz <= -544.75; vz += .28) bx(g, xB + .07, 1.48, vz, .03, 1.10, .03, '#4c433c');
    // Techo de chapa acanalada oxidada a dos aguas sobre el cuerpo principal
    const ang1 = Math.atan2(rise, wM * .62), L1 = Math.hypot(rise, wM * .62);
    const ang2 = Math.atan2(rise, wM * .38), L2 = Math.hypot(rise, wM * .38);
    bx(g, xA + wM * .31, H + rise / 2 - .04, zc, L1 + .3, .12, lenZ + .3, '#9a5432', 0, ang1);
    bx(g, xB - wM * .19, H + rise / 2 - .04, zc, L2 + .3, .12, lenZ + .3, '#a45b36', 0, -ang2);
    // Tímpano triangular frontal de chapa blanca/gris mirando a Bolívar (z = -543.5, sv_sb4)
    {
      const sh = new THREE.Shape();
      sh.moveTo(xA, H); sh.lineTo(xB, H); sh.lineTo(xA + wM * .62, H + rise); sh.closePath();
      const gm = new THREE.ExtrudeGeometry(sh, { depth: .14, bevelEnabled: false });
      const m = new THREE.Mesh(gm, lam({ color: '#cfd3d6' }));
      m.position.set(0, 0, z1 - .07); g.add(m);
      const m2 = m.clone(); m2.position.set(0, 0, z0 - .07); g.add(m2);
    }
    // Gran portón corredizo doble de chapa blanca sobre Bolívar (x = 81.9..87.2) + esquina ladrillo visto (x = 87.2..89.5)
    bx(g, 84.55, .02, z1 + .04, 5.2, 3.45, .08, '#dde0e2');
    for (let x = 82.1; x <= 87.0; x += .32) bx(g, x, .04, z1 + .09, .03, 3.40, .03, '#bfc4c8');
    bx(g, 84.55, .04, z1 + .10, .05, 3.40, .04, '#8b9094');               // unión central dos hojas
    bx(g, 88.2, 1.35, z1 + .05, .36, .52, .08, '#e6e4de');                // cajita medidor sobre ladrillo
    // Extensión baja pegada a la izquierda (x = 76.8..81.8, sv_sb4 y sv_sb5) con segundo portón blanco doble
    bx(g, 79.3, 0, zc, 5.0, 3.25, lenZ, '#8a6856');
    bx(g, 79.3, 3.28, zc, 5.2, .12, lenZ + .2, '#9a5432', 0, .06);
    bx(g, 79.3, .02, z1 + .04, 4.7, 3.18, .08, '#dadde0');
    for (let x = 77.1; x <= 81.5; x += .32) bx(g, x, .04, z1 + .09, .03, 3.12, .03, '#bdc2c6');
    bx(g, 79.3, .04, z1 + .10, .05, 3.12, .04, '#8b9094');
    // Poste de madera esquina Bolívar × Entre Ríos (sv_sb3, sv_sb4)
    poles.add(89.8, 0, -542.6, .16, 7.8, .16, 0, '#6e5e4b');
    addCol(76.8, z0, 89.6, z1 + .1);
    mapRects.push([76.8, z0, 89.5, z1, '#9a5432']);
  }

  // 12) Galpón grande de bloques grises con techo parabólico blanco y portón corredizo blanco sobre Entre Ríos (sv_sb1, sv_sb2)
  //     x = 72.5..89.5, z = -573.5..-558.5
  {
    const x0 = 72.5, x1 = 89.5, z0 = -573.5, z1 = -558.5, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const wX = x1 - x0, lenZ = z1 - z0, H = 4.35, rise = 1.35;
    bx(g, cx, 0, cz, wX, H, lenZ, '#a5a7a4');                             // cuerpo de bloques de hormigón
    // Costado norte revocado blanco hacia el baldío (z = -573.5, sv_sb1)
    bx(g, cx, 0, z0 - .03, wX, H, .06, '#e6e7e4');
    // Textura sutil de hiladas de bloques en la mitad sur de la fachada Entre Ríos (z = -566.5..-558.5, sv_sb2)
    for (let y = .45; y < H; y += .45) bx(g, x1 + .02, y, -562.5, .02, .025, 8.0, '#8d908c');
    bx(g, x1 + .03, 2.25, -562.5, .04, .18, 8.0, '#888a86');              // viga horizontal marcada
    // Ventanita cuadrada oscura en la pared de bloques (sv_sb2)
    bx(g, x1 + .04, 1.35, -562.8, .06, 1.10, 1.35, '#2b2d30');
    bx(g, x1 + .08, 1.88, -562.8, .03, .03, 1.30, '#5a5c5e');
    bx(g, x1 + .08, 1.38, -562.8, .03, 1.04, .03, '#5a5c5e');
    // Gran portón corredizo blanco acanalado en la mitad norte (z = -573.3..-566.4, sv_sb1 y sv_sb2)
    bx(g, x1 + .05, .02, -569.85, .09, 4.18, 6.85, '#e6e8ea');
    for (let z = -573.1; z <= -566.6; z += .32) bx(g, x1 + .10, .04, z, .03, 4.12, .03, '#cbcfd2');
    bx(g, x1 + .11, .04, -569.85, .04, 4.12, .06, '#969b9f');
    // Techo parabólico curvo de chapa blanca/galvanizada (10 paños) + tímpano curvo al frente
    const Rz = lenZ / 2;
    for (let k = 0; k < 10; k++) {
      const t0 = k / 10 * Math.PI, t1 = (k + 1) / 10 * Math.PI;
      const y0 = H + rise * Math.sin(t0), y1 = H + rise * Math.sin(t1);
      const za = cz + Rz * Math.cos(t0), zb = cz + Rz * Math.cos(t1);
      const L = Math.hypot(zb - za, y1 - y0), ang = Math.atan2(y1 - y0, zb - za);
      const m = new THREE.Mesh(new THREE.BoxGeometry(wX + .4, .10, L + .08), lam({ color: '#dde1e4' }));
      m.position.set(cx, (y0 + y1) / 2, (za + zb) / 2); m.rotation.x = -ang;
      m.castShadow = m.receiveShadow = true; g.add(m);
    }
    // Tímpano curvo de chapa blanca en Entre Ríos (x = 89.5) y atrás (x = 72.5)
    {
      const sh = new THREE.Shape();
      sh.moveTo(-Rz, 0);
      for (let k = 0; k <= 12; k++) {
        const a = Math.PI - (k / 12) * Math.PI;
        sh.lineTo(Rz * Math.cos(a), rise * Math.sin(a));
      }
      sh.closePath();
      const gm = new THREE.ExtrudeGeometry(sh, { depth: .14, bevelEnabled: false });
      gm.rotateY(Math.PI / 2);
      const mf = new THREE.Mesh(gm, lam({ color: '#d8dcdf' }));
      mf.position.set(x1 - .07, H, cz); g.add(mf);
      const mb = mf.clone(); mb.position.set(x0 - .07, H, cz); g.add(mb);
    }
    // Acceso de tierra pisada sobre la vereda de Entre Ríos frente al portón
    flat.rect(89.5, -573.5, 93.2, -565.5, .076, '#9e8769');
    // Postes de madera a ambos extremos del galpón (sv_sb2)
    poles.add(89.9, 0, -558.5, .15, 6.8, .15, 0, '#72624e');
    poles.add(89.9, 0, -574.3, .15, 7.0, .15, 0, '#72624e');
    addCol(x0, z0, x1 + .15, z1);
    mapRects.push([x0, z0, x1, z1, '#d8dcdf']);
  }

  // 13) Baldío con arboleda verde entre el galpón gris y el tapial blanco de la Shell (Entre Ríos z = -587.0..-573.5, sv_sb1)
  {
    // Tapial premoldeado cerrando la espalda del patio de camiones hacia el baldío (extiende hasta x = 67)
    bx(g, 72.0, 0, -587.0, 10.2, 2.25, .20, '#bcb9b0');
    for (let x = 67.2; x <= 77.0; x += 2.4) bx(g, x, 0, -587.0, .18, 2.30, .24, '#a6a39a');
    addCol(67.0, -587.2, 77.2, -586.8);
    // Pilar de ladrillo de luz junto al galpón + caño azul grande tirado en la vereda (sv_sb1)
    bx(g, 88.2, 0, -575.5, .42, 1.55, .42, '#9e6b54');
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(.17, .17, 4.4, 12), lam({ color: '#2b58b8' }));
    pipe.rotation.x = Math.PI / 2; pipe.position.set(91.0, .18, -576.8);
    pipe.castShadow = true; g.add(pipe);
    // Arboleda frondosa verde y arbustos en el baldío (sv_sb1)
    arbol(83.5, -578.5, 1.18, ['#326326', '#417530'], 23);
    arbol(79.0, -581.5, 1.25, ['#2b5a22', '#396b2b'], 24);
    arbol(73.5, -579.0, 1.15, ['#3d702c', '#4c8036'], 25);
    crowns.add(85.5, .75, -581.0, 1.5, .75, 1.4, .5, '#467432');
    crowns.add(82.0, .65, -584.2, 1.3, .65, 1.3, 1.1, '#3b682a');
  }

  // 14) INTERIOR COMPLETO DE LA MANZANA DE LA SHELL (satélite zoom 19: patios, galpón gris-celeste, pulmón arbolado, fondo casita y corralón)
  {
    // A) Gran patio verde interior cerrado detrás de la casa de cerámica ocre (x = 24.2..35.0, z = -572.9..-558.3)
    flat.rect(24.3, -572.8, 35.0, -558.4, .074, '#4c7e36');               // césped prolijo verde oscuro
    bx(g, 35.1, 0, -565.6, .20, 2.0, 14.6, '#b9b2a4');                    // medianera este del patio
    addCol(35.0, -572.9, 35.2, -558.3);
    bx(g, 29.6, 2.55, -559.4, 9.6, .14, 2.0, '#6a5542');                  // galería/pérgola oscura en el borde sur
    for (const px of [25.2, 28.2, 31.2, 34.0]) poles.add(px, 0, -560.3, .10, 2.55, .10, 0, '#5a4636');
    crowns.add(26.2, .75, -570.8, 1.1, .75, 1.0, .4, '#366828');
    crowns.add(33.2, .70, -568.5, .95, .70, .95, 1.2, '#417330');

    // B) Patio interno de baldosas claras + anexo en L detrás de la casa vieja gris (x = 22.0..34.8, z = -584.5..-573.0)
    flat.rect(27.6, -584.5, 34.8, -573.0, .074, '#c4bfb4');
    bx(g, 30.8, 0, -579.2, 6.2, 2.85, 3.6, '#eae7de');                    // ala norte del anexo en L
    bx(g, 30.8, 2.85, -579.2, 6.4, .16, 3.8, '#d4d0c5');
    bx(g, 32.8, 0, -575.3, 3.2, 2.65, 4.4, '#e5e2d9');                    // ala este cerrando el patiecito cuadrado
    bx(g, 32.8, 2.65, -575.3, 3.4, .14, 4.6, '#cfcbc0');
    addCol(27.7, -581.0, 34.4, -573.1);
    mapRects.push([27.7, -581.0, 34.4, -573.1, '#e5e2d9']);

    // C) Galpón grande de chapa gris-celeste adosado al sur de los talleres de la Shell (x = 35.0..48.5, z = -585.0..-575.5, sat_shell_z19)
    bx(g, 41.75, 0, -580.25, 13.5, 3.85, 9.5, '#9ea3a7');
    bx(g, 41.75, 3.92, -580.25, 13.9, .18, 9.9, '#8897a1', .05);          // techo chapa gris-celeste a un agua
    bx(g, 34.97, 0, -580.2, .08, 3.1, 3.8, '#666e75');                    // portón lateral mirando al oeste
    addCol(35.0, -585.0, 48.5, -575.5);
    mapRects.push([35.0, -585.0, 48.5, -575.5, '#8897a1']);

    // D) Medianeras internas dividiendo patios y pulmón arbolado
    bx(g, 29.6, 0, -572.9, 11.0, 1.9, .2, '#b9b2a4');
    bx(g, 31.4, 0, -558.3, 7.6, 1.9, .2, '#b9b2a4');
    bx(g, 41.0, 0, -571.5, 11.8, 1.95, .2, '#b9b2a4');                    // fondo del lote del tapial blanco
    bx(g, 51.7, 0, -566.5, 9.6, 1.85, .2, '#a8a296');                     // fondo del baldío
    bx(g, 56.5, 0, -561.2, .2, 1.85, 10.6, '#b9b2a4');                    // medianera oeste patio casita
    bx(g, 62.5, 0, -566.5, 12.0, 1.85, .2, '#b9b2a4');                    // fondo patio casita
    bx(g, 68.5, 0, -561.0, .2, 1.85, 11.2, '#b9b2a4');                    // división casita | corralón rastra
    addCol(24.0, -573.0, 35.1, -572.8); addCol(27.6, -558.4, 35.2, -558.2);
    addCol(35.1, -571.6, 46.9, -571.4); addCol(46.9, -566.6, 68.5, -566.4);
    addCol(56.4, -566.5, 56.6, -556.0); addCol(68.4, -566.6, 68.6, -555.4);

    // E) Fondo de la casita blanca con rombos (x = 56.5..68.5, z = -566.5..-556.0): galería trasera, lavadero blanco y patio
    flat.rect(57.2, -562.5, 67.8, -556.0, .076, '#c8c3b8');               // patio de cemento atrás de la casita
    bx(g, 62.6, 2.68, -558.2, 7.2, .14, 4.2, '#9aa0a6', -.05);            // galería trasera techada
    for (const px of [59.3, 62.6, 65.9]) poles.add(px, 0, -560.1, .09, 2.65, .09, 0, '#e2dfd6');
    bx(g, 67.0, 0, -562.2, 2.8, 2.55, 3.8, '#ece8dc');                    // lavadero/cuartito trasero blanco
    bx(g, 67.0, 2.55, -562.2, 3.0, .14, 4.0, '#c6c9cc');
    bx(g, 65.57, 0, -562.2, .05, 1.95, .85, '#6a533e');
    addCol(65.6, -564.1, 68.4, -560.3);
    mapRects.push([65.6, -564.1, 68.4, -560.3, '#ece8dc'], [59.0, -560.3, 66.2, -556.1, '#9aa0a6']);
    // 2 árboles frutales y arbustos en el fondo de la casita
    arbol(59.4, -563.8, .78, ['#417530', '#4f853b'], 26);
    arbol(63.4, -564.2, .72, ['#376b27', '#467c32'], 27);

    // F) Corralón / patio de trabajo detrás de la rastra de discos (x = 68.5..76.8, z = -573.5..-558.5)
    flat.rect(68.6, -573.2, 76.6, -552.0, .073, '#8d8368');               // suelo de tierra/pasto pisado
    bx(g, 70.7, 0, -561.5, 3.4, 2.65, 5.6, '#969ba0');                    // cobertizo chico de chapa atrás del galpón parabólico
    bx(g, 70.7, 2.68, -561.5, 3.6, .14, 5.9, '#80878d', 0, .06);
    addCol(69.0, -564.3, 72.4, -558.7);
    mapRects.push([69.0, -564.3, 72.4, -558.7, '#969ba0']);
    // Postes/chapas apilados y tambores en el corralón
    bx(g, 74.5, 0, -561.5, 1.4, .55, 3.2, '#7d6850');
    for (const tz of [-565.5, -566.4]) cylIn(g, 70.2, .45, tz, .30, .90, tz < -566 ? '#2d5c9a' : '#8f402e');

    // G) Gran pulmón/bosquecito verde central entre la espalda de la Shell y los patios (x = 47.5..72.5, z = -585.0..-567.0, sat_shell_z19)
    const pulmonTrees = [
      [51.0, -581.5, 1.38], [56.0, -580.0, 1.45], [61.5, -581.0, 1.35], [67.0, -580.5, 1.32],
      [49.8, -574.5, 1.28], [54.8, -573.5, 1.42], [60.2, -574.0, 1.38], [65.8, -573.5, 1.30], [70.2, -572.5, 1.22],
      [55.0, -554.0, 1.18], [39.5, -566.5, 1.05], [38.2, -552.5, .95]
    ];
    pulmonTrees.forEach(([tx, tz, sc], k) => arbol(tx, tz, sc, ['#2a5a22', '#356929', '#3f7631', '#2e6024'], 30 + k));
    for (const [bx2, bz2, sc] of [[52.5, -577.5, 1.4], [58.5, -577.0, 1.5], [64.0, -577.5, 1.3], [68.8, -576.0, 1.2], [49.2, -570.5, 1.2]]) {
      crowns.add(bx2, .85 * sc, bz2, 1.3 * sc, .85 * sc, 1.3 * sc, sc * 2, '#346628');
    }
  }
  // esquina: cartel de calles, poste de luz y poste de cemento
  { const sg = group(12.6, -542.2); poleIn(sg, [0, 0, 0], [0, 2.9, 0], .04, '#1f3a8a');
    signIn(sg, 'Av. Centenario', 0, 2.75, .03, 1.2, .24, '#1f3a8a', '#ffffff', Math.PI / 2); signIn(sg, 'Bolívar', 0, 2.45, 0, 1.0, .24, '#1f3a8a', '#ffffff');
    addCol(12.5, -542.3, 12.7, -542.1); }
  poles.add(16.5, 0, -541.9, .3, 8.5, .3, 0, '#c4c2bb'); addCol(16.3, -542.1, 16.7, -541.7);
  mapRects.push([13.5, -584.9, 27, -579.3, '#8f5a42'], [13.5, -579, 22, -573.1, '#a39d90'], [16.6, -572.7, 24.2, -561.9, '#e8e8e8'], [15.1, -558.3, 27.7, -548.8, '#e8e8e8']);
}

// Av. Centenario lado oeste, entre Monguillot (z = -445.5) y Bolívar (z = -527.0) (10 fotos de Street View del usuario):
//  · esquina Monguillot: baldío cercado con yuyos, tapera vieja con carteles VENDE y gran galpón parabólico de chapa oxidada atrás
//  · baldío de tierra/plásticos con alambrado de postes de madera
//  · casa baja naranja con moldura marrón, dos ventanas con reja romboidal, jardín cercado con tejido, pilar de luz y portón de madera gris
//  · lote baldío verde con ligustros y tapial premoldeado/ladrillo con pilar verde agua
//  · galpón metálico con techo inclinado a un agua, entrada de hormigón, 2 tráilers porta-autos y bicis; casita beige retirada atrás y tapial gris
//  · esquina Bolívar: casa rosada con zócalo ocre, galería abierta en esquina con pilar y farolito, cuerpo principal más alto y garaje blanco sobre Bolívar
{
  const g = group(0, 0), XF = -13.5, ZM = -445.5, ZB = -527.0;
  plazaRects.push([-45, -515, XF, ZM], [-30, -527.5, XF, -515]);
  const hsh = k => { const s = Math.sin(k * 93.7 + 17.3) * 43758.5453; return s - Math.floor(s); };
  const arbol = (x, z, s, cols, k) => {
    const th = 2.4 * s, cr = 2.2 * s * (.9 + hsh(k) * .22);
    trunks.add(x, 0, z, .36 * s, th, .36 * s, 0, '#5a4634');
    crowns.add(x, th + cr * .72, z, cr, cr * .92, cr, hsh(k + 3) * 6, cols[k % cols.length]);
    crowns.add(x + (hsh(k + 5) - .5) * 1.2 * s, th + cr * 1.15, z + (hsh(k + 9) - .5) * 1.2 * s, cr * .68, cr * .65, cr * .68, hsh(k + 11) * 6, cols[(k + 1) % cols.length]);
    addCol(x - .26 * s, z - .26 * s, x + .26 * s, z + .26 * s);
  };
  const rejaX = (x, z0, z1, y0, h, col = '#32363a') => {
    bx(g, x, y0, (z0 + z1) / 2, .03, .035, z1 - z0, col);
    bx(g, x, y0 + h - .035, (z0 + z1) / 2, .03, .035, z1 - z0, col);
    for (let z = z0; z <= z1 + .01; z += .22) bx(g, x, y0, z, .025, h, .025, col);
    for (let y = y0 + .28; y < y0 + h - .08; y += .28) bx(g, x, y, (z0 + z1) / 2, .025, .025, z1 - z0, col);
  };
  const rejaZ = (x0, x1, z, y0, h, col = '#32363a') => {
    bx(g, (x0 + x1) / 2, y0, z, x1 - x0, .035, .03, col);
    bx(g, (x0 + x1) / 2, y0 + h - .035, z, x1 - x0, .035, .03, col);
    for (let x = x0; x <= x1 + .01; x += .22) bx(g, x, y0, z, .025, h, .025, col);
    for (let y = y0 + .28; y < y0 + h - .08; y += .28) bx(g, (x0 + x1) / 2, y, z, x1 - x0, .025, .025, col);
  };

  // ---- Pastos de lote y veredas limpias (sin solapar cordones ni calzadas) ----
  flat.rect(-45, -515, XF, ZM, .065, '#6e9844');
  flat.rect(-30, ZB, XF, -515, .065, '#6e9844');
  // Vereda Av. Centenario oeste (dividida por entradas vehiculares de hormigón)
  flat.rect(XF, -475.8, -9.2, ZM, .2062, '#6f9a47');
  flat.rect(XF, -482.5, -12.1, -475.8, .2072, '#c6c0b4');
  flat.rect(-12.1, -482.5, -9.2, -475.8, .2062, '#6f9a47');
  flat.rect(XF, -486.2, -9.2, -482.5, .2072, '#c8c3b8');   // entrada portón madera casa naranja
  flat.rect(XF, -498.5, -9.2, -486.2, .2062, '#6f9a47');
  flat.rect(XF, -503.0, -9.2, -498.5, .2072, '#cbc6ba');   // entrada de hormigón del galpón
  flat.rect(XF, ZB, -9.2, -503.0, .2062, '#6f9a47');
  // Vereda Monguillot norte (pasto)
  flat.rect(-45, ZM, XF, -442.2, .2062, '#6f9a47');
  // Vereda Bolívar sur (baldosa frente a casa rosada + entrada garaje + franja de pasto)
  flat.rect(-27.2, -528.8, XF, ZB, .2072, '#c8c1b4');
  flat.rect(-26.8, -530.3, -23.4, -528.8, .2072, '#c8c1b4');
  flat.rect(-23.4, -530.3, -9.2, -528.8, .2062, '#6f9a47');
  flat.rect(-30.0, -530.3, -26.8, -528.8, .2062, '#6f9a47');
  flat.rect(XF, -528.8, -9.2, ZB, .2062, '#6f9a47');

  // ---- 1) Esquina Monguillot: tapera vieja en ruinas + carteles VENDE + galpón parabólico oxidado atrás ----
  {
    const a = -21.5, b = -15.9, z0 = -457.3, z1 = -452.4, H = 2.65, cx = (a + b) / 2, cz = (z0 + z1) / 2;
    bx(g, cx, 0, cz, b - a, H, z1 - z0, '#8a877f');
    bx(g, cx, H, cz, b - a + .12, .18, z1 - z0 + .12, '#77746d');   // cornisa/parapeto gastado
    // manchas de humedad y revoque viejo en frente y costado sur (desplazadas 3 cm)
    bx(g, b + .025, 1.5, -454.8, .03, .9, 2.2, '#6d6a63');
    bx(g, b + .025, .15, -453.4, .03, .7, 1.6, '#9b958a');
    bx(g, -18.5, .4, z1 + .025, 3.2, 1.4, .03, '#726f68');
    // ventana sur con cartel inmobiliario blanco
    bx(g, b + .03, .95, -453.7, .05, 1.15, 1.25, '#2b2d2f');
    signIn(g, 'VENDE', b + .09, 1.52, -453.7, 1.05, .82, '#eceee9', '#2b3038', Math.PI / 2);
    // entrada norte con alerito de hormigón, puerta vieja y cartel amarillo VENDE
    bx(g, b + .32, 2.24, -456.0, .68, .12, 2.1, '#7c7972');
    bx(g, b + .03, 0, -455.9, .05, 2.05, .95, '#9d9b95');
    bx(g, b + .06, 1.25, -455.9, .03, .45, .55, '#2b2d2f');
    signIn(g, 'VENDE', b + .45, 1.42, -456.85, 1.15, .75, '#dadf48', '#1e5b3a', Math.PI / 2);
    // chimenea vieja de ladrillo
    bx(g, -19.8, H + .18, -456.9, .85, 1.25, .85, '#7e6c5e');
    bx(g, -19.8, H + 1.43, -456.9, .96, .1, .96, '#6a5b4f');
    addCol(a, z0, b, z1);
    mapRects.push([a, z0, b, z1, '#8a877f']);

    // árbol/arbusto oscuro frondoso detrás de la tapera
    trunks.add(-23.2, 0, -458.4, .55, 2.5, .55, 0, '#4a3b2c');
    crowns.add(-23.2, 4.4, -458.4, 2.6, 2.7, 2.4, 0, '#2e5227');
    crowns.add(-21.6, 3.6, -459.4, 1.8, 2.0, 1.8, 1, '#39612f');
    addCol(-23.6, -458.8, -22.8, -458.0);

    // yuyos secos y alambrado perimetral en la esquina
    for (let k = 0; k < 24; k++) {
      const rx = -14.6 - hsh(k + 1) * 14.5, rz = -448.6 - hsh(k + 31) * 12.5;
      if (rx > a - .6 && rx < b + .5 && rz > z0 - .4 && rz < z1 + .4) continue;
      crowns.add(rx, .55 + hsh(k + 7) * .35, rz, .75 + hsh(k + 2) * .65, .55 + hsh(k + 4) * .55, .75 + hsh(k + 6) * .6, hsh(k) * 6, ['#8c7b4d', '#7a6c44', '#6d7b3d'][k % 3]);
    }
    bx(g, -14.2, 0, -455.0, .35, 1.55, .35, '#9d9a92');   // pilarcito viejo
    for (let z = -462.4; z <= -448.4; z += 2.0) bx(g, -14.2, 0, z, .1, 1.2, .1, '#6c5a46');
    for (let x = -31.0; x <= -14.4; x += 2.2) bx(g, x, 0, -448.4, .1, 1.2, .1, '#6c5a46');
    for (const wy of [.45, .85, 1.1]) {
      poleIn(g, [-14.2, wy, -462.4], [-14.2, wy, -448.4], .012, '#7d8084');
      poleIn(g, [-31.0, wy, -448.4], [-14.2, wy, -448.4], .012, '#7d8084');
    }
    addCol(-14.4, -462.4, -14.0, -448.4);
    addCol(-31.0, -448.6, -14.0, -448.2);
  }

  // ---- Galpón grande de chapa con techo parabólico oxidado (detrás de lotes 1 y 2) ----
  {
    const a = -43.2, b = -31.3, z0 = -477.4, z1 = -449.3, H = 4.6, rise = 2.1;
    const cx = (a + b) / 2, cz = (z0 + z1) / 2, Wg = b - a, Dg = z1 - z0, Rarch = Wg / 2;
    bx(g, cx, 0, cz, Wg, H, Dg, '#8e9399');
    // nervaduras verticales de chapa sobre la pared este (+x) y sur (+z)
    for (let z = z0 + .6; z < z1 - .3; z += 1.0) bx(g, b + .03, 0, z, .03, H, .06, '#797f85');
    for (let x = a + .6; x < b - .3; x += 1.0) bx(g, x, 0, z1 + .03, .06, H, .03, '#797f85');
    // dos ventanitas altas oscuras sobre la pared este (visibles en fotos 3, 4 y 5)
    for (const wz of [-464.5, -469.5]) bx(g, b + .04, 3.45, wz, .05, .85, .95, '#34383c');
    // abertura baja oscura sobre el frente sur (Monguillot)
    bx(g, -33.6, 0, z1 + .04, 4.0, 2.75, .05, '#2b2a28');
    // techo curvo parabólico (14 tramos a lo ancho en x, alternando chapa gris y óxido)
    for (let k = 0; k < 14; k++) {
      const t0 = k / 14 * Math.PI, t1 = (k + 1) / 14 * Math.PI;
      const x0 = cx - Rarch * Math.cos(t0), x1 = cx - Rarch * Math.cos(t1);
      const y0 = H + .05 + rise * Math.sin(t0), y1 = H + .05 + rise * Math.sin(t1);
      const L = Math.hypot(x1 - x0, y1 - y0), ang = Math.atan2(y1 - y0, x1 - x0);
      for (const [za, zb, segIdx] of [[z0, -467, 0], [-467, -458, 1], [-458, z1, 2]]) {
        const rusty = (k + segIdx) % 3 !== 0;
        const m = new THREE.Mesh(new THREE.BoxGeometry(L + .08, .08, zb - za + .04), lam({ color: rusty ? ((k + segIdx) % 2 ? 0x9b6340 : 0x8a5435) : 0x9ea3a8 }));
        m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (za + zb) / 2);
        m.rotation.z = ang;
        m.castShadow = m.receiveShadow = true;
        g.add(m);
      }
    }
    // tímpanos curvos escalonados en las puntas norte y sur (ligeramente remetidos para cero Z-fighting)
    for (let k = 0; k < 7; k++) {
      const f = (k + .5) / 7, th = Math.asin(f), span = Wg * Math.cos(th) - .35;
      const yy = H + .02 + (k / 7) * (rise - .14), hh = (rise - .14) / 7;
      for (const zt of [z0 + .12, z1 - .12]) bx(g, cx, yy, zt, span, hh, .14, '#878d93');
    }
    addCol(a, z0, b, z1);
    mapRects.push([a, z0, b, z1, '#9b6340']);
  }

  // ---- 2) Lote baldío de tierra/plásticos y alambrado entre tapera y casa naranja ----
  {
    flat.rect(-31.2, -475.6, -14.2, -462.5, .072, '#7e796e');
    flat.rect(-29.5, -474.2, -16.5, -465.0, .078, '#535558');
    flat.rect(-25.0, -472.0, -18.0, -467.0, .082, '#3d4043');
    for (let z = -475.2; z <= -462.6; z += 1.9) bx(g, -14.1, 0, z, .11, 1.15 + hsh(z) * .2, .11, '#6a5846');
    for (const wy of [.45, .85, 1.1]) poleIn(g, [-14.1, wy, -475.5], [-14.1, wy, -462.5], .012, '#7d8084');
    for (let k = 0; k < 8; k++) crowns.add(-14.6 - hsh(k + 50) * 1.4, .35, -474.8 + k * 1.6, .65, .38, .65, k, k % 2 ? '#6b7e3c' : '#85774b');
    addCol(-14.3, -475.6, -13.9, -462.5);
  }

  // ---- 3) Casa naranja baja con cerco romboidal, pilar de luz y portón de madera gris ----
  {
    const a = -24.0, b = -16.8, z0 = -482.5, z1 = -475.8, H = 3.25;
    const NAR = '#dc8f27', MARR = '#8c4622', ZOC = '#928e85', BL = '#e7e6e1';
    bx(g, (a + b) / 2, 0, (z0 + z1) / 2, b - a, H, z1 - z0, NAR);
    bx(g, (a + b) / 2, H, (z0 + z1) / 2, b - a + .12, .16, z1 - z0 + .12, '#ce8220');
    // pared sur blanca (visible en foto 4, separada 1.5 cm afuera para cero Z-fighting)
    bx(g, (a + b) / 2, 0, z1 + .035, b - a, H, .04, BL);
    // zócalo de piedra gris (dividido a los costados de la puerta) y faja horizontal marrón al frente (+x)
    bx(g, b + .03, 0, -481.07, .05, .58, 2.86, ZOC);
    bx(g, b + .03, 0, -477.13, .05, .58, 2.66, ZOC);
    bx(g, b + .04, 2.38, (z0 + z1) / 2, .06, .14, z1 - z0 + .04, MARR);
    // puerta central marrón de madera
    bx(g, b + .03, 0, -479.05, .05, 2.15, 1.15, '#59331a');
    bx(g, b + .065, .05, -479.05, .03, 2.05, .96, '#734424');
    // dos ventanas simétricas con persiana clara y reja blanca romboidal
    for (const wz of [-477.2, -481.0]) {
      bx(g, b + .03, .95, wz, .05, 1.15, 1.65, '#8c7e6a');
      bx(g, b + .06, 1.0, wz, .03, 1.05, 1.52, '#dcdad2');
      for (let dz = -.6; dz <= .61; dz += .3) {
        bx(g, b + .085, 1.52, wz + dz, .02, 1.05, .025, '#f0efea', .65, 0);
        bx(g, b + .085, 1.52, wz + dz, .02, 1.05, .025, '#f0efea', -.65, 0);
      }
    }
    // cuerpo trasero y tanque de agua elevado negro en el fondo (fotos 4, 5 y 6)
    bx(g, -26.0, 0, -480.2, 4.0, 2.95, 7.6, '#e2e0da');
    poleIn(g, [-28.5, 0, -484.8], [-28.5, 4.9, -484.8], .055, '#5b5e62');
    bx(g, -28.5, 4.88, -484.8, .95, .08, .95, '#5b5e62');
    cylIn(g, -28.5, 5.52, -484.8, .48, 1.1, '#2f3236');

    // jardín delantero, caminito, murete blanco sur, pilar de luz y cerco romboidal
    flat.rect(b, -479.65, XF, -478.45, .078, '#c8c3b8');
    bx(g, -15.3, 0, -475.85, 3.0, 1.05, .18, BL);   // murete lateral blanco
    bx(g, -13.8, 0, -475.9, .45, 1.85, .45, '#e8e7e2');   // pilar de luz blanco
    bx(g, -13.55, .95, -475.9, .04, .32, .24, '#363a3e');
    poleIn(g, [-13.8, 1.85, -475.9], [-13.8, 4.65, -475.9], .03, '#8d9298');
    // pilares de entrada y murete bajo con tejido
    for (const [za, zb] of [[-482.5, -479.8], [-478.3, -476.1]]) {
      bx(g, -13.8, 0, (za + zb) / 2, .22, .42, zb - za, '#9a968e');
      for (let z = za + .2; z < zb - .1; z += .26) {
        bx(g, -13.8, .72, z, .02, .62, .02, '#b5b4ac', .65, 0);
        bx(g, -13.8, .72, z, .02, .62, .02, '#b5b4ac', -.65, 0);
      }
      bx(g, -13.8, 1.04, (za + zb) / 2, .04, .035, zb - za, '#9d9d96');
      addCol(-14.0, za, -13.6, zb);
    }
    for (const pz of [-479.8, -478.3, -482.45]) bx(g, -13.8, 0, pz, .34, 1.12, .34, '#e9e8e3');

    // patio norte anexo: cerco de placas + portón vehicular de madera grisácea
    bx(g, -15.4, 0, -482.55, 3.2, 1.55, .14, '#9d9a92');
    bx(g, -18.8, 0, -482.55, 3.6, 1.55, .14, '#d08b36');
    bx(g, -13.8, 0, -484.35, .1, 1.65, 3.45, '#7c776e');   // portón madera
    for (let z = -486.0; z <= -482.7; z += .22) bx(g, -13.73, 0, z, .025, 1.65, .035, '#666159');
    bx(g, -13.71, 1.12, -483.6, .03, .28, .22, '#ecece7');   // cartelito blanco
    flat.rect(-18.5, -486.1, -13.8, -482.6, .075, '#9d988c');
    addCol(-28.0, -484.0, b, z1);
    addCol(-14.0, -486.1, -13.6, -482.5);
    mapRects.push([a, z0, b, z1, NAR]);
  }

  // ---- 4) Lote baldío verde con ligustros y tapial divisorio premoldeado/ladrillo ----
  {
    for (let z = -498.2; z <= -486.4; z += 2.0) bx(g, -14.1, 0, z, .1, 1.1, .1, '#6c5a46');
    for (const wy of [.45, .85]) poleIn(g, [-14.1, wy, -498.2], [-14.1, wy, -486.4], .012, '#7d8084');
    // arbustos/ligustros frondosos sobre el borde sur y frente (foto 6)
    for (let k = 0; k < 14; k++) {
      crowns.add(-14.5 - hsh(k + 80) * 1.4, .65 + hsh(k + 81) * .35, -497.5 + k * .82, .85, .65 + hsh(k + 82) * .4, .85, k, k % 2 ? '#4d7731' : '#5e883a');
    }
    for (let k = 0; k < 8; k++) {
      crowns.add(-16.5 - k * 2.1, .95, -486.8, 1.25, .95, 1.15, k, k % 2 ? '#46702d' : '#5b8438');
    }
    // tapial norte divisorio: placas grises atrás + ladrillo vista adelante + pilar verde agua
    bx(g, -26.6, 0, -498.5, 14.8, 2.0, .16, '#9a9891');
    for (let x = -33.6; x <= -19.2; x += 2.0) bx(g, x, 0, -498.5, .22, 2.06, .22, '#8b8982');
    bx(g, -16.7, 0, -498.5, 4.9, 2.05, .22, '#8d6852');
    bx(g, -14.1, 0, -498.5, .44, 2.35, .44, '#b4cbb6');   // pilar verde agua
    addCol(-34.0, -498.65, -13.9, -498.35);
    addCol(-14.3, -498.2, -13.9, -486.4);
  }

  // ---- 5) Galpón metálico techo a un agua + 2 tráilers + bicis + casita beige atrás + tapial gris ----
  {
    const a = -34.5, b = -18.5, z0 = -506.2, z1 = -498.5, Hs = 4.6, Hn = 5.45;
    const Wg = b - a, Dg = z1 - z0, cx = (a + b) / 2, cz = (z0 + z1) / 2;
    // cuerpo principal del galpón (paredes laterales con altura diferenciada + frente corredizo)
    bx(g, cx, 0, z1 - .1, Wg, Hs, .2, '#bcc2c7');                      // pared sur chapa plateada
    for (let x = a + .6; x < b; x += 1.0) bx(g, x, 2.05, z1 + .03, .05, Hs - 2.05, .03, '#9ea5ab');
    bx(g, cx, 0, z0 + .1, Wg, Hn, .2, '#e8e7e2');                      // pared norte revoque blanco
    bx(g, a + .1, 0, cz, .2, Hs, Dg, '#9aa0a6');                       // pared fondo
    // interior oscuro visible en la abertura izquierda del portón
    bx(g, b - .8, 0, cz, 1.2, 4.2, Dg - .4, '#272a2d');
    // portón corredizo alto de chapa clara acanalada
    bx(g, b + .03, 0, -502.75, .08, 4.22, 6.1, '#d8dcde');
    for (let z = -505.6; z <= -499.8; z += .32) bx(g, b + .08, 0, z, .025, 4.22, .04, '#bcc2c6');
    bx(g, b + .10, 2.1, -502.75, .04, .08, 6.1, '#989fa5');
    // pilares de frente del galpón
    bx(g, b + .02, 0, z1 - .22, .35, Hs, .42, '#a3aaa6');
    bx(g, b + .02, 0, z0 + .22, .35, Hn, .42, '#9ca2a8');
    // frente superior trapezoidal (techo inclinado a un agua subiendo hacia el norte)
    const sh = new THREE.Shape();
    sh.moveTo(0, 4.22); sh.lineTo(Dg, 4.22); sh.lineTo(Dg, Hs); sh.lineTo(0, Hn); sh.closePath();
    const fasc = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .26, bevelEnabled: false }), lam({ color: 0x9aa0a4 }));
    fasc.rotation.y = -Math.PI / 2;
    fasc.position.set(b + .18, 0, z0);
    fasc.castShadow = fasc.receiveShadow = true;
    g.add(fasc);
    const fascBack = fasc.clone();
    fascBack.position.set(a + .28, 0, z0);
    g.add(fascBack);
    // cubierta inclinada de chapa (limpiamente por encima del parapeto)
    const slopeAng = Math.atan2(Hn - Hs, Dg), slopeL = Math.hypot(Hn - Hs, Dg);
    const roofM = new THREE.Mesh(new THREE.BoxGeometry(Wg + .5, .1, slopeL + .4), lam({ color: 0xadb3b8 }));
    roofM.position.set(cx, (Hs + Hn) / 2 + .07, cz);
    roofM.rotation.x = slopeAng;
    roofM.castShadow = roofM.receiveShadow = true;
    g.add(roofM);
    // pared blanca adelantada al costado norte del galpón y brazo de luz
    bx(g, -16.9, 0, z0 - .05, 3.2, 2.65, .18, '#e5e5e0');
    bx(g, -16.9, 0, z0 - .16, 3.2, 1.35, .04, '#b8bec2');
    poleIn(g, [b + .08, 4.85, z0 + .05], [b + .65, 4.95, z0 - .15], .025, '#8c9298');

    // entrada de hormigón y portón bajo de reja + cerquito verde
    flat.rect(b, -503.0, XF, -498.5, .078, '#cbc6ba');
    rejaX(-14.2, -502.9, -498.7, 0, 1.15, '#73685e');
    for (let z = -506.4; z <= -503.0; z += 1.1) bx(g, -14.2, 0, z, .12, 1.0, .12, '#9a968e');
    rejaX(-14.2, -506.4, -503.0, 0, .95, '#59745e');

    // 2 tráilers porta-autos estacionados sobre el pasto de la vereda (fotos 7 y 8)
    const addTrailer = (tx, tz, ry, frameCol, deckCol) => {
      const tg = group(tx, tz, ry);
      // dos planchadas longitudinales + travesaños
      for (const s of [-.68, .68]) bx(tg, s, .42, 0, .44, .09, 4.2, deckCol);
      for (const s of [-.92, .92]) bx(tg, s, .40, 0, .06, .14, 4.25, frameCol);
      for (const zz of [-1.95, -.7, .55, 1.85]) bx(tg, 0, .38, zz, 1.82, .07, .08, frameCol);
      // lanza en V hacia adelante (+z)
      poleIn(tg, [-.8, .42, 2.1], [0, .34, 3.15], .04, frameCol);
      poleIn(tg, [.8, .42, 2.1], [0, .34, 3.15], .04, frameCol);
      // eje + 2 ruedas + guardabarros
      poleIn(tg, [-1.05, .33, -.35], [1.05, .33, -.35], .04, '#3a3d40');
      for (const s of [-1.04, 1.04]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, .18, 12), lam({ color: 0x242628 }));
        w.rotation.z = Math.PI / 2; w.position.set(s, .32, -.35); w.castShadow = true; tg.add(w);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, .20, 10), lam({ color: 0xc2c6ca }));
        rim.rotation.z = Math.PI / 2; rim.position.set(s, .32, -.35); tg.add(rim);
        bx(tg, s * .98, .64, -.35, .24, .05, .72, frameCol);
      }
      addCol(tx - 1.1, tz - 2.15, tx + 1.1, tz + 2.95);
    };
    addTrailer(-12.2, -505.4, .10, '#8d9398', '#adb3b8');   // tráiler gris metálico
    addTrailer(-11.7, -509.4, .18, '#588eb6', '#bec4c8');   // tráiler celeste/azul

    // 2 bicicletas apoyadas contra el cerquito del galpón (fotos 7 y 8)
    for (const [bxp, bzp, col] of [[-13.7, -504.1, '#2b4f8c'], [-13.6, -504.55, '#303438']]) {
      const bg = group(bxp, bzp, .25);
      for (const wz of [-.48, .48]) {
        const wh = new THREE.Mesh(new THREE.TorusGeometry(.30, .035, 6, 12), lam({ color: 0x222426 }));
        wh.rotation.y = Math.PI / 2; wh.position.set(0, .32, wz); bg.add(wh);
      }
      poleIn(bg, [0, .32, -.48], [0, .74, .08], .025, col);
      poleIn(bg, [0, .74, .08], [0, .32, .48], .025, col);
      poleIn(bg, [0, .32, .48], [0, .86, .36], .025, col);
      poleIn(bg, [-.22, .86, .36], [.22, .86, .36], .02, '#222426');
    }

    addCol(a, z0, b, z1);
    addCol(-18.5, z0 - .15, -15.3, z0 + .05);
    addCol(-14.4, -506.4, -14.0, -498.6);
    mapRects.push([a, z0, b, z1, '#adb3b8']);
  }

  // ---- Casita baja beige/ladrillo retirada atrás + portón chapa gris + tapial premoldeado ----
  {
    const a = -31.5, b = -24.0, z0 = -513.5, z1 = -507.2, H = 3.0;
    bx(g, (a + b) / 2, 0, (z0 + z1) / 2, b - a, H, z1 - z0, '#c8bfb0');
    bx(g, (a + b) / 2, H, (z0 + z1) / 2, b - a + .35, .18, z1 - z0 + .35, '#b2aca0');
    bx(g, b + .03, 0, -512.14, .05, .88, 2.72, '#9d6a50');            // zócalo ladrillo norte
    bx(g, b + .03, 0, -508.51, .05, .88, 2.62, '#9d6a50');            // zócalo ladrillo sur
    bx(g, b + .035, 0, -510.3, .05, 2.05, .92, '#d8d8d2');            // puerta
    for (const wz of [-508.6, -512.0]) {
      bx(g, b + .035, 1.0, wz, .05, 1.05, 1.35, '#3b4248');
      bx(g, b + .065, 1.0, wz, .025, 1.05, .05, '#d6d6d0');
    }
    addCol(a, z0, b, z1);
    mapRects.push([a, z0, b, z1, '#c8bfb0']);

    // cerco delantero de alambre, pilar, portón de chapa gris y tapial premoldeado hasta casa rosada
    rejaX(-14.2, -510.5, -506.5, 0, 1.05, '#5b725e');
    bx(g, -14.2, 0, -510.65, .36, 2.1, .36, '#9c988f');
    bx(g, -14.2, 0, -511.45, .08, 2.0, 1.5, '#8a9196');   // portón de chapa gris
    for (let z = -512.1; z <= -510.8; z += .22) bx(g, -14.14, 0, z, .025, 2.0, .03, '#72797e');
    bx(g, -14.2, 0, -515.6, .16, 2.05, 6.8, '#969188');   // tapial premoldeado gris
    for (let z = -518.9; z <= -512.3; z += 1.65) bx(g, -14.2, 0, z, .24, 2.12, .22, '#868178');
    addCol(-14.4, -519.0, -14.0, -506.5);
  }

  // ---- 6) Esquina Bolívar: casa rosada con galería abierta, zócalo ocre y garaje blanco ----
  {
    const ROSA = '#cfb8b0', ZOC = '#b59268', BL = '#efefe9', REJA = '#32363a';
    // cuerpo trasero detrás de la galería abierta (x = -18.8 .. -14.2, z = -524.2 .. -519.0)
    bx(g, -16.5, 0, -521.6, 4.6, 3.22, 5.2, ROSA);
    bx(g, -14.17, 1.25, -523.4, .05, .38, .28, '#2c3034');   // caja medidor sobre Av. Centenario
    // galería cubierta abierta en esquina (x = -18.8 .. -14.2, z = -527.0 .. -524.2)
    bx(g, -16.5, 0, -525.6, 4.6, .21, 2.8, '#c8c1b4');       // piso de galería hasta pared trasera
    bx(g, -16.5, 2.66, -525.6, 4.6, .56, 2.8, ROSA);         // losa y viga superior de la galería
    // pilar de esquina NE con zócalo ocre abajo y rosa arriba (tope con tope, cero solape)
    bx(g, -14.45, .21, -526.75, .48, .54, .48, ZOC);
    bx(g, -14.45, .75, -526.75, .48, 1.91, .48, ROSA);
    // pared fondo de la galería mirando a Bolívar (-z): zócalo, ventana con reja y farolito
    bx(g, -16.5, .21, -524.23, 4.56, .54, .05, ZOC);
    bx(g, -16.5, 1.08, -524.24, 2.15, 1.08, .05, '#3b4248');
    bx(g, -16.5, 1.12, -524.27, 2.02, .98, .03, '#d7d5ce');
    rejaZ(-17.55, -15.45, -524.30, 1.08, 1.08, REJA);
    bx(g, -16.5, 2.38, -524.55, .18, .26, .18, '#3a3d40');   // farolito de galería
    bx(g, -16.5, 2.41, -524.55, .12, .16, .12, '#f4e8b8');
    // pared interior oeste de la galería (puerta principal blanca mirando a +x, zócalo a ambos lados)
    bx(g, -18.77, .21, -526.52, .05, .54, .92, ZOC);
    bx(g, -18.77, .21, -524.64, .05, .54, .82, ZOC);
    bx(g, -18.76, .21, -525.55, .06, 2.02, .96, BL);

    // volumen principal más alto sobre Bolívar (x = -23.4 .. -18.8, z = -527.0 .. -519.0, h = 3.55)
    bx(g, -21.1, 0, -523.0, 4.6, 3.55, 8.0, ROSA);
    bx(g, -21.1, 0, -527.03, 4.6, .75, .05, ZOC);
    bx(g, -21.1, 1.05, -527.04, 2.15, 1.1, .05, '#3b4248');
    bx(g, -21.1, 1.1, -527.07, 2.02, 1.0, .03, '#e4e2dc');
    rejaZ(-22.15, -20.05, -527.10, 1.05, 1.1, REJA);

    // cuerpo del garaje al oeste (x = -26.8 .. -23.4, z = -527.0 .. -519.0, h = 3.24)
    bx(g, -25.1, 0, -523.0, 3.4, 3.24, 8.0, ROSA);
    bx(g, -25.1, 0, -527.04, 2.65, 2.35, .06, BL);           // portón blanco de dos hojas
    bx(g, -25.1, 0, -527.08, .04, 2.35, .03, '#c8c8c2');
    bx(g, -25.95, .35, -527.08, .42, 1.75, .03, '#9fb0ba');  // paño vidriado vertical hoja derecha
    for (const zx of [-23.6, -26.6]) bx(g, zx, 0, -527.03, .38, .75, .05, ZOC);

    // cerco vivo tupido a la derecha del garaje (oeste, foto 10)
    for (let k = 0; k < 6; k++) crowns.add(-27.4 - k * .52, 1.15, -525.8 + (k % 2) * .45, 1.05, 1.15, 1.15, k, k % 2 ? '#345c27' : '#406a30');
    addCol(-30.3, -526.8, -26.8, -524.5);

    addCol(-26.8, -527.0, -18.8, -519.0);
    addCol(-18.8, -524.2, -14.2, -519.0);
    addCol(-14.7, -527.0, -14.2, -526.5);
    mapRects.push([-26.8, -527.0, -18.8, -519.0, ROSA], [-18.8, -524.2, -14.2, -519.0, ROSA]);
  }

  // ---- Arbolado real de vereda (fotos 1 a 10), postes y cartel nomenclador de Bolívar ----
  const treeCols = ['#4d7933', '#5c873b', '#416b2b'];
  for (let i = 0; i < 10; i++) {
    const tz = [-451.0, -456.8, -463.0, -472.5, -480.8, -488.2, -497.2, -506.0, -514.8, -523.5][i];
    arbol(-10.5, tz, .92 + hsh(i + 20) * .22, treeCols, i + 1);
  }
  arbol(-23.0, -529.4, .95, treeCols, 15);   // árbol sobre Bolívar frente a la casa rosada (foto 10)
  // postes de luz/servicios de las fotos
  poles.add(-11.3, 0, -444.8, .14, 7.6, .14, 0, '#c85b42'); addCol(-11.45, -444.95, -11.15, -444.65);   // farol rojizo esquina Monguillot
  poles.add(-11.3, 0, -527.6, .14, 7.6, .14, 0, '#c85b42'); addCol(-11.45, -527.75, -11.15, -527.45);   // farol rojizo esquina Bolívar
  for (const [px, pz] of [[-13.1, -447.8], [-12.6, -468.8], [-14.0, -506.0], [-16.6, -528.7]]) {
    poles.add(px, 0, pz, .22, 8.2, .22, 0, '#786855');
    addCol(px - .15, pz - .15, px + .15, pz + .15);
  }
  // cartel nomenclador azul esquina Av. Centenario y Bolívar (foto 9)
  {
    const sg = group(-10.6, -528.8);
    poleIn(sg, [0, 0, 0], [0, 2.9, 0], .04, '#1f3a8a');
    signIn(sg, 'Av. Centenario', 0, 2.75, .03, 1.2, .24, '#1f3a8a', '#ffffff', Math.PI / 2);
    signIn(sg, 'Bolívar', 0, 2.45, 0, 1.0, .24, '#1f3a8a', '#ffffff');
    addCol(-10.7, -528.9, -10.5, -528.7);
  }
}

// Av. Centenario lado este, entre Monguillot (z = -445.5) y Bolívar (z = -527.0) (10 fotos de Street View del usuario):
//  · esquina Monguillot: casa moderna de ladrillo visto con faja/pilastras/zócalo blancos, porche en esquina, portón blanco con vidrios arriba y cerco ladrillo+media sombra verde
//  · chalet de ladrillo visto con techo verde a dos aguas, galería lateral de madera y gran galpón parabólico de chapa gris atrás
//  · casa moderna de 2 plantas blanca con piedra laja y nichos/balcón amarillo-naranja, portón de chapa gris y tapial premoldeado símil ladrillo
//  · casa moderna blanca/gris con cochera cubierta, reja negra con puntas y palmerita cyca en la vereda
//  · casita blanca baja con dos ventanas de postigos blancos abiertos
//  · esquina Bolívar: casa crema/blanca y ladrillo visto con garaje blanco sobre Av. Centenario, canteritos bajos, galería baja y garaje blanco sobre Bolívar
{
  const g = group(0, 0), XF = 13.5, ZM = -445.5, ZB = -527.0;
  plazaRects.push([XF, -528, 33, -518], [XF, -518, 27, -485], [XF, -485, 41, -470], [XF, -470, 33, ZM]);
  const hsh = k => { const s = Math.sin(k * 109.3 + 29.7) * 43758.5453; return s - Math.floor(s); };
  const arbol = (x, z, s, cols, k) => {
    const th = 2.4 * s, cr = 2.2 * s * (.9 + hsh(k) * .22);
    trunks.add(x, 0, z, .36 * s, th, .36 * s, 0, '#5a4634');
    crowns.add(x, th + cr * .72, z, cr, cr * .92, cr, hsh(k + 3) * 6, cols[k % cols.length]);
    crowns.add(x + (hsh(k + 5) - .5) * 1.2 * s, th + cr * 1.15, z + (hsh(k + 9) - .5) * 1.2 * s, cr * .68, cr * .65, cr * .68, hsh(k + 11) * 6, cols[(k + 1) % cols.length]);
    addCol(x - .26 * s, z - .26 * s, x + .26 * s, z + .26 * s);
  };
  const rejaX = (x, z0, z1, y0, h, col = '#2c3034') => {
    bx(g, x, y0, (z0 + z1) / 2, .03, .035, z1 - z0, col);
    bx(g, x, y0 + h - .035, (z0 + z1) / 2, .03, .035, z1 - z0, col);
    for (let z = z0; z <= z1 + .01; z += .22) bx(g, x, y0, z, .025, h, .025, col);
    for (let y = y0 + .28; y < y0 + h - .08; y += .28) bx(g, x, y, (z0 + z1) / 2, .025, .025, z1 - z0, col);
  };
  const rejaZ = (x0, x1, z, y0, h, col = '#2c3034') => {
    bx(g, (x0 + x1) / 2, y0, z, x1 - x0, .035, .03, col);
    bx(g, (x0 + x1) / 2, y0 + h - .035, z, x1 - x0, .035, .03, col);
    for (let x = x0; x <= x1 + .01; x += .22) bx(g, x, y0, z, .025, h, .025, col);
    for (let y = y0 + .28; y < y0 + h - .08; y += .28) bx(g, (x0 + x1) / 2, y, z, x1 - x0, .025, .025, col);
  };

  // ---- Pasto de lotes y veredas limpias (divididas borde con borde alrededor de entradas vehiculares) ----
  flat.rect(XF, -527, 33, -518, .065, '#6e9844');
  flat.rect(XF, -518, 27, -485, .065, '#6e9844');
  flat.rect(XF, -485, 41, -470, .065, '#6e9844');
  flat.rect(XF, -470, 33, ZM, .065, '#6e9844');
  // Vereda Av. Centenario este (x = 9.2 .. 13.5)
  flat.rect(9.2, -454.2, XF, ZM, .2062, '#6f9a47');
  flat.rect(9.2, -457.2, XF, -454.2, .2072, '#c8c2b6');   // entrada garaje esquina Monguillot
  flat.rect(9.2, -480.0, XF, -457.2, .2062, '#6f9a47');
  flat.rect(9.2, -485.0, XF, -480.0, .2072, '#aba292');   // entrada ripio/tierra al galpón parabólico
  flat.rect(9.2, -491.4, XF, -485.0, .2062, '#6f9a47');
  flat.rect(9.2, -502.4, 11.4, -491.4, .2062, '#6f9a47'); // franja pasto casa 2 plantas
  flat.rect(11.4, -502.4, XF, -491.4, .2072, '#cbc6bc');  // playón hormigón casa 2 plantas
  flat.rect(9.2, -505.5, XF, -502.4, .2062, '#6f9a47');   // pasto palmerita cyca
  flat.rect(9.2, -509.2, XF, -505.5, .2072, '#cbc6bc');   // entrada cochera reja negra
  flat.rect(9.2, -517.0, XF, -509.2, .2062, '#6f9a47');   // pasto casita blanca
  flat.rect(9.2, -520.6, XF, -517.0, .2072, '#cac4b8');   // entrada garaje esquina Bolívar
  flat.rect(9.2, ZB, XF, -520.6, .2062, '#6f9a47');
  // Vereda Monguillot norte (x = 13.5 .. 33, z = -445.5 .. -442.2)
  flat.rect(XF, ZM, 33.0, -442.2, .2062, '#6f9a47');
  // Vereda Bolívar sur (x = 9.2 .. 33, z = -530.3 .. -527.0)
  flat.rect(9.2, -530.3, 27.5, ZB, .2062, '#6f9a47');
  flat.rect(27.5, -530.3, 31.8, ZB, .2072, '#cbc5b9');    // entrada garaje sobre Bolívar
  flat.rect(31.8, -530.3, 33.0, ZB, .2062, '#6f9a47');

  // ---- 1) Esquina Monguillot: casa de ladrillo visto con faja blanca, porche y cerco con media sombra verde ----
  {
    const LAD = '#a85a3e', BL = '#f2f1ec', z0 = -457.5, z1 = -449.0, H = 3.26;
    // cuerpo principal detrás del porche en esquina (x = 14.0 .. 31.5, z = -457.5 .. -451.8) + ala este (x = 16.6 .. 31.5, z = -451.8 .. -449.0)
    bx(g, 22.75, 0, -454.65, 17.5, H, 5.7, LAD);
    bx(g, 24.05, 0, -450.4, 14.9, H, 2.8, LAD);
    // porche abierto en esquina SO (x = 14.0 .. 16.6, z = -451.8 .. -449.0): piso, columna blanca y losa superior continua
    bx(g, 15.3, 0, -450.4, 2.6, .18, 2.8, '#c8c2b6');
    bx(g, 15.3, 2.74, -450.365, 2.6, .52, 2.87, BL);
    bx(g, 14.22, .18, -449.22, .42, 2.56, .42, BL);
    // pared fondo del porche mirando a Monguillot (+z = -451.8): revoque blanco + puerta blanca
    bx(g, 15.3, .18, -451.77, 2.56, 2.56, .05, BL);
    bx(g, 15.5, .18, -451.73, .92, 2.08, .04, '#e3e4e0');
    bx(g, 15.5, 1.48, -451.70, .55, .45, .03, '#3b4248');
    // pared interior este del porche (x = 16.6, mirando a -x): revoque blanco
    bx(g, 16.57, .18, -450.4, .05, 2.56, 2.76, BL);
    // faja blanca superior (cornisa) en frente Av. Centenario y Monguillot (borde con borde sin solape)
    bx(g, 13.97, 2.74, -454.65, .08, .52, 5.7, BL);
    bx(g, 24.05, 2.74, -448.97, 14.9, .52, .08, BL);
    // zócalo blanco bajo y pilastras blancas de esquina en Av. Centenario (-x = 14.0)
    bx(g, 13.97, 0, -457.32, .07, 2.74, .36, BL);
    bx(g, 13.97, 0, -451.96, .07, 2.74, .34, BL);
    bx(g, 13.97, 0, -453.15, .06, .38, 2.04, BL);   // zócalo bajo ventana sur
    // ventana sur con marco blanco y reja + aire acondicionado (foto 2)
    bx(g, 13.97, .82, -452.95, .07, 1.48, 2.38, BL);
    bx(g, 13.94, .92, -452.95, .05, 1.28, 2.18, '#dcdad4');
    rejaX(13.90, -454.02, -451.88, .92, 1.28, '#363a3e');
    bx(g, 13.78, 2.28, -454.1, .38, .50, .82, '#ecebe6');   // unidad exterior aire acondicionado
    // portón blanco de garaje con 6 vidrios arriba (z = -455.7, foto 2)
    bx(g, 13.97, 0, -455.7, .07, 2.34, 2.72, BL);
    bx(g, 13.94, 0, -455.7, .05, 2.22, 2.48, '#f5f5f2');
    for (let k = 0; k < 6; k++) bx(g, 13.90, 1.66, -456.72 + k * .41, .03, .36, .30, '#6a747e');
    bx(g, 13.90, 0, -455.7, .03, 2.22, .04, '#d0d0ca');
    // ventanas sobre Monguillot (+z = -449.0, foto 1)
    bx(g, 18.6, .82, -448.97, 2.1, 1.38, .07, BL);
    bx(g, 18.6, .90, -448.94, 1.9, 1.22, .04, '#d8d6cf');
    rejaZ(17.65, 19.55, -448.90, .90, 1.22, '#363a3e');
    bx(g, 24.8, .85, -448.97, 2.2, 1.25, .07, BL);
    bx(g, 24.8, .93, -448.94, 2.0, 1.08, .04, '#3a4148');
    // tanque arriba + patio delantero baldosa sobre Monguillot
    cylIn(g, 19.8, H + .55, -455.8, .48, 1.0, '#c8c8c4');
    flat.rect(XF, -449.0, 31.5, ZM, .078, '#c5bfb3');
    // arbustos redondos de la esquina (4 matas prolijas sobre el pasto, fotos 1 y 2)
    for (const [ax, az] of [[11.0, -446.6], [10.6, -450.2], [11.2, -453.0], [10.8, -458.8]]) {
      crowns.add(ax, .58, az, .88, .62, .88, ax, '#3d6b2d');
      addCol(ax - .6, az - .6, ax + .6, az + .6);
    }
    // cerco de ladrillo con pilares y media sombra verde oscura al norte (z = -465.2 .. -457.5, fotos 2 y 3)
    bx(g, 14.1, 0, -461.35, .24, .68, 7.7, LAD);
    for (const pz of [-457.6, -460.2, -462.7, -465.1]) bx(g, 14.1, 0, pz, .34, 1.85, .34, LAD);
    bx(g, 14.1, .68, -461.35, .05, 1.08, 7.5, '#3b6a44');
    for (let k = 0; k < 5; k++) crowns.add(16.2 + (k % 2) * 1.4, 2.1, -458.6 - k * 1.4, 1.8, 1.7, 1.7, k, k % 2 ? '#3e6a2e' : '#507d36');
    addCol(14.0, -457.5, 31.5, -451.8);
    addCol(16.6, -451.8, 31.5, -449.0);
    addCol(14.0, -449.5, 14.5, -449.0);
    addCol(13.9, -465.2, 14.3, -457.5);
    mapRects.push([14.0, -457.5, 31.5, -451.8, LAD], [16.6, -451.8, 31.5, -449.0, LAD]);
  }

  // ---- 2) Chalet de ladrillo visto con techo verde a dos aguas + galería de madera + galpón parabólico atrás ----
  {
    const a = 17.0, b = 25.5, z0 = -478.0, z1 = -466.0, H = 2.85, rise = 2.35;
    const LAD = '#a84b34', VERDE = '#4b8a42', VERDEO = '#3d7435', BL = '#f2f2ee';
    const cx = (a + b) / 2, cz = (z0 + z1) / 2, Wc = b - a, Dc = z1 - z0;
    bx(g, cx, 0, cz, Wc, H, Dc, LAD);
    // frente sobre Av. Centenario (-x = a): ventanas con postigos blancos y 2 puertas blancas (fotos 3 y 4)
    for (const wz of [-467.8, -471.4, -475.2]) {
      bx(g, a - .04, .92, wz, .05, 1.25, 1.95, BL);
      bx(g, a - .07, .98, wz, .03, 1.12, .92, '#404850');   // vidrio centro
      for (const s of [-.72, .72]) bx(g, a - .07, .98, wz + s, .03, 1.12, .48, '#f7f7f4');   // postigos abiertos
    }
    for (const dz of [-469.7, -473.4]) {
      bx(g, a - .04, 0, dz, .05, 2.08, .92, BL);
      bx(g, a - .07, 1.22, dz, .03, .62, .56, '#404850');
    }
    // techo a dos aguas verde brillante (cumbrera a lo largo de z; faldón hacia -x y +x; arranca 5 cm sobre H)
    const ang = Math.atan2(rise, Wc / 2), Lf = Math.hypot(rise, Wc / 2);
    for (const s of [-1, 1]) {
      bx(g, cx + s * Wc / 4, H + rise / 2, cz, Lf + .7, .12, Dc + .8, VERDE, 0, -s * ang);
      for (let z = z0 - .2; z <= z1 + .2; z += .55) {
        bx(g, cx + s * Wc / 4, H + rise / 2 + .095, z, Lf + .65, .03, .05, VERDEO, 0, -s * ang);
      }
    }
    // tímpanos triangulares de ladrillo en extremos norte y sur (ligeramente remetidos para cero Z-fighting)
    for (let k = 0; k < 8; k++) {
      const ww = (Wc - .35) * (1 - (k + .5) / 8), hh = (rise - .14) / 8;
      for (const zt of [z0 + .12, z1 - .12]) bx(g, cx, H + k * hh, zt, ww, hh, .14, LAD);
    }
    bx(g, 20.8, H + .65, z0 - .02, .75, .85, .06, BL);   // ventanita en el tímpano norte (foto 4)
    bx(g, 19.0, H + .45, z0 - .18, .75, .48, .36, '#ecebe6');   // AC norte

    // galería/cochera lateral de madera al norte del chalet (z = -481.2 .. -478.0, foto 4)
    flat.rect(a, -481.2, b, z0, .078, '#c8c1b5');
    bx(g, cx, 2.48, -479.6, Wc + .4, .10, 3.3, VERDE, -.10, 0);
    bx(g, cx, 2.38, -481.1, Wc + .3, .12, .12, '#784828');
    for (const px of [17.4, 20.6, 23.8]) bx(g, px, 0, -481.1, .16, 2.4, .16, '#784828');
    // pilar de luz gris delante de la galería (foto 4)
    bx(g, 14.5, 0, -479.8, .48, 2.05, .48, '#c6c2b8');
    poleIn(g, [14.5, 2.05, -479.8], [14.5, 4.7, -479.8], .03, '#888d92');
    addCol(14.2, -480.1, 14.8, -479.5);
    addCol(a, z0, b, z1);
    mapRects.push([a, z0, b, z1, VERDE]);

    // camino de ripio/tierra hasta el galpón parabólico de atrás
    flat.rect(XF, -485.0, 27.8, -480.0, .074, '#aba292');

    // ---- Galpón parabólico de chapa gris plateada detrás del chalet (fotos 4 y 5) ----
    const ga = 27.8, gb = 40.2, gz0 = -483.0, gz1 = -471.0, gH = 4.4, gRise = 2.1;
    const gcx = (ga + gb) / 2, gcz = (gz0 + gz1) / 2, gW = gb - ga, gD = gz1 - gz0, gR = gD / 2;
    bx(g, gcx, 0, gcz, gW, gH, gD, '#a5abb0');
    // portón corredizo alto chapa gris + pared ladrillo sur (frente -x = ga)
    bx(g, ga - .04, 0, -479.4, .08, 3.85, 6.8, '#b8bec4');
    for (let z = -482.6; z <= -476.2; z += .35) bx(g, ga - .09, 0, z, .025, 3.85, .04, '#9aa0a6');
    bx(g, ga - .03, 0, -473.5, .06, 2.2, 4.9, '#a55b42');   // sector ladrillo visto bajo
    // techo curvo parabólico (arco a lo largo de z = gz0..gz1)
    for (let k = 0; k < 14; k++) {
      const t0 = k / 14 * Math.PI, t1 = (k + 1) / 14 * Math.PI;
      const za = gcz - gR * Math.cos(t0), zb = gcz - gR * Math.cos(t1);
      const y0 = gH + .05 + gRise * Math.sin(t0), y1 = gH + .05 + gRise * Math.sin(t1);
      const L = Math.hypot(zb - za, y1 - y0), aR = Math.atan2(y1 - y0, zb - za);
      const m = new THREE.Mesh(new THREE.BoxGeometry(gW + .4, .08, L + .06), lam({ color: k % 2 ? 0x9ca2a8 : 0xadb3b8 }));
      m.position.set(gcx, (y0 + y1) / 2, (za + zb) / 2);
      m.rotation.x = -aR;
      m.castShadow = m.receiveShadow = true;
      g.add(m);
    }
    for (let k = 0; k < 7; k++) {
      const f = (k + .5) / 7, th = Math.asin(f), span = gD * Math.cos(th) - .35;
      const yy = gH + .02 + (k / 7) * (gRise - .14), hh = (gRise - .14) / 7;
      for (const xt of [ga + .12, gb - .12]) bx(g, xt, yy, gcz, .14, hh, span, '#9ca2a8');
    }
    // 2 extractores eólicos en la cumbrera
    for (const ex of [31.5, 36.2]) cylIn(g, ex, gH + gRise + .35, gcz, .32, .5, '#8c9298');
    addCol(ga, gz0, gb, gz1);
    mapRects.push([ga, gz0, gb, gz1, '#a5abb0']);
  }

  // ---- Tapial premoldeado símil ladrillo claro entre driveway del galpón y casa de 2 plantas (fotos 4 y 5) ----
  {
    bx(g, 14.5, 0, -488.0, .18, 2.08, 6.8, '#d4d1c8');
    for (let z = -491.3; z <= -484.7; z += 2.2) bx(g, 14.5, 0, z, .26, 2.15, .24, '#b8b5ac');
    for (let y = .25; y < 2.0; y += .25) bx(g, 14.39, y, -488.0, .02, .02, 6.6, '#b6b3aa');
    addCol(14.3, -491.4, 14.7, -484.6);
  }

  // ---- 3) Casa moderna de 2 plantas blanca, amarillo-naranja y piedra laja + portón chapa gris (fotos 5, 6 y 7) ----
  {
    const a = 15.5, b = 25.5, z0 = -498.6, z1 = -491.4, H1 = 2.95, H2 = 5.95;
    const BL = '#f3f3ef', AM = '#e49b24', PIED = '#b5a08a', MAD = '#8a5332';
    // cuerpo trasero completo de 2 plantas (x = 17.5 .. 25.5)
    bx(g, 21.5, 0, -495.0, 8.0, H2, 7.2, BL);
    // planta baja mitad norte al ras (x = 15.5 .. 17.5, z = -498.6 .. -495.2)
    bx(g, 16.5, 0, -496.9, 2.0, H1, 3.4, BL);
    // zócalo de piedra laja abajo en el sector norte (x = 15.5) + columna vertical central de piedra en ambas plantas
    bx(g, a - .03, 0, -496.9, .06, .68, 3.4, PIED);
    bx(g, a + .15, 0, -495.05, .52, H2 - .22, .75, PIED);
    for (let k = 0; k < 15; k++) bx(g, a - .13, .2 + k * .35, -495.05 + ((k % 2) - .5) * .22, .03, .22, .32, k % 2 ? '#c5b29c' : '#96826d');
    // persiana de madera marrón planta baja izquierda/norte
    bx(g, a - .04, .95, -496.9, .06, 1.18, 2.2, MAD);
    for (let y = 1.05; y < 2.08; y += .11) bx(g, a - .08, y, -496.9, .02, .025, 2.1, '#6e3f23');

    // planta baja mitad sur: porche/galería hundida con paredes amarillo-naranja (x = 15.5 .. 17.5, z = -495.2 .. -491.4)
    bx(g, 16.5, 0, -493.3, 2.0, .18, 3.8, '#cbc5b8');                      // piso galería hasta el fondo
    bx(g, 16.5, 2.65, -493.3, 2.0, .32, 3.8, BL);                          // losa divisoria entre plantas
    bx(g, 16.5, 0, z1 - .14, 2.0, H2 - .22, .28, BL);                      // pared marco lateral sur
    bx(g, 17.46, .18, -493.3, .06, 2.47, 3.6, AM);                         // pared fondo galería amarillo-naranja
    bx(g, 17.42, .18, -494.3, .05, 2.12, .94, '#6a3c22');                  // puerta madera marrón
    bx(g, 17.42, .92, -492.6, .05, 1.12, 1.75, '#2f353b');                 // ventana con cortina y persiana arriba
    bx(g, 17.40, 1.62, -492.6, .04, .42, 1.75, MAD);
    bx(g, a + .12, .18, -492.65, .24, .34, 2.2, BL);                       // murete bajo del porche
    for (const mz of [-492.0, -492.6, -493.1]) { bx(g, a + .55, .18, mz, .28, .28, .28, '#c25a34'); crowns.add(a + .55, .56, mz, .22, .22, .22, mz, '#4a7a30'); }

    // planta alta: balcón/loggia hundida en amarillo-naranja con marco blanco y 2 aberturas con persiana marrón
    bx(g, 16.5, H2 - .22, -495.0, 2.0, .28, 7.2, '#e2e4e6');               // losa techo superior
    bx(g, 16.5, H1, z0 + .14, 2.0, H2 - H1 - .22, .28, BL);                // marco lateral norte planta alta
    bx(g, 17.46, H1, -495.0, .06, H2 - H1 - .22, 6.9, AM);                 // pared fondo planta alta amarillo-naranja
    for (const wz of [-496.9, -493.2]) {
      bx(g, 17.42, H1 + .35, wz, .05, 2.15, 1.85, MAD);
      for (let y = H1 + .5; y < H1 + 2.4; y += .13) bx(g, 17.38, y, wz, .02, .025, 1.78, '#6e3f23');
    }
    bx(g, a + .12, H1 + .02, -493.3, .22, .92, 3.4, BL);                   // baranda/parapeto blanco balcón sur
    // portón corredizo de chapa acanalada gris al norte de la casa (z = -502.4 .. -498.6, fotos 5 y 6)
    bx(g, 16.0, 0, -500.5, .10, 2.15, 3.8, '#b4babf');
    for (let z = -502.3; z <= -498.7; z += .26) bx(g, 15.93, 0, z, .025, 2.15, .04, '#92999f');
    bx(g, 15.0, 0, -491.4, .08, 2.05, 1.1, '#a9afb4');                     // puertita chapa lado sur
    // playón de hormigón interior + cesto de basura
    flat.rect(XF, -502.4, 16.0, -491.4, .078, '#cbc6bc');
    bx(g, 12.2, 0, -491.1, .05, 1.0, .05, '#4a4d50'); bx(g, 12.2, .75, -491.1, .55, .42, .45, '#5a5e62');
    addCol(a, z0, b, z1);
    addCol(15.8, -502.4, 16.2, -498.6);
    mapRects.push([a, z0, b, z1, BL]);
  }

  // ---- 4) Casa moderna blanca/gris con cochera abierta, reja negra y palmerita cyca (fotos 6, 7 y 8) ----
  {
    const a = 16.0, b = 25.0, z0 = -509.2, z1 = -502.4, H = 3.15;
    const BL = '#eef0ee', GR = '#d4d7d8';
    // cuerpo trasero de la casa (x = 18.6 .. 25.0, z = -509.2 .. -502.4)
    bx(g, 21.8, 0, -505.8, 6.4, H, 6.8, BL);
    // portal de cochera cubierta norte (x = 16.0 .. 18.6, z = -509.2 .. -505.6)
    bx(g, 17.3, 0, -507.4, 2.6, .14, 3.6, '#cbc6bc');                      // piso cochera
    bx(g, 17.3, 2.70, -507.4, 2.6, .45, 3.6, BL);                          // losa techo cochera
    bx(g, 17.3, 0, z0 + .16, 2.6, 2.70, .32, GR);                          // pared lateral norte cochera (bajo losa)
    bx(g, 16.18, 0, -505.65, .34, 2.70, .34, BL);                          // columna divisoria central
    // patio/galería sur (x = 16.0 .. 18.6, z = -505.6 .. -502.4)
    bx(g, 17.3, 0, -504.0, 2.6, .14, 3.2, '#cbc6bc');
    bx(g, 17.3, 2.70, -504.0, 2.6, .45, 3.2, BL);
    bx(g, 18.56, .14, -504.7, .05, 2.02, .92, '#c8c4b8');                  // puerta
    bx(g, 18.56, .95, -503.4, .05, 1.05, 1.45, '#3b4248');                 // ventana
    // reja negra alta al frente de la cochera y patio (x = 16.2, z = -509.0 .. -502.4)
    rejaX(16.18, -508.9, -502.5, .14, 2.15, '#25292d');
    // tanque de agua en el techo (visible en fotos 6, 7 y 8)
    poleIn(g, [22.0, H, -505.4], [22.0, H + 1.1, -505.4], .05, '#7a7f85');
    cylIn(g, 22.0, H + 1.65, -505.4, .52, 1.05, '#d6d8da');
    // entrada hormigón hasta la cochera + palmerita cyca icónica en la vereda (fotos 6 y 7)
    flat.rect(XF, -509.2, a, -502.4, .078, '#cbc6bc');
    palmTrunks.add(11.4, 0, -502.6, .34, .95, .34, 0, '#6a523b');
    for (let k = 0; k < 10; k++) {
      const angP = k / 10 * Math.PI * 2;
      crowns.add(11.4 + Math.cos(angP) * .85, 1.25 + (k % 2) * .18, -502.6 + Math.sin(angP) * .85, 1.15, .16, .32, -angP, k % 2 ? '#2e632c' : '#3d7735');
    }
    addCol(11.0, -503.0, 11.8, -502.2);
    addCol(a, z0, b, z1);
    mapRects.push([a, z0, b, z1, BL]);
  }

  // ---- 5) Casita blanca baja con dos ventanas de postigos blancos abiertos (fotos 7 y 8) ----
  {
    const a = 16.2, b = 24.5, z0 = -516.8, z1 = -509.6, H = 2.85;
    bx(g, (a + b) / 2, 0, (z0 + z1) / 2, b - a, H, z1 - z0, '#ecebe6');
    bx(g, (a + b) / 2, H, (z0 + z1) / 2, b - a + .14, .18, z1 - z0 + .14, '#c4c0b6');
    // patio de tierra/pasto seco adelante
    flat.rect(XF, z0, a, z1, .072, '#a39780');
    // puerta central blanca con vidrio arriba
    bx(g, a - .03, 0, -513.2, .05, 2.08, .92, '#f5f5f2');
    bx(g, a - .06, 1.48, -513.2, .03, .46, .62, '#3d444b');
    // 2 ventanas simétricas con postigos blancos abiertos a ambos lados
    for (const wz of [-511.1, -515.3]) {
      bx(g, a - .03, .98, wz, .05, 1.05, 1.0, '#444b52');
      for (const s of [-.78, .78]) {
        bx(g, a - .05, .98, wz + s, .04, 1.05, .52, '#f4f4f0');
        for (let y = 1.08; y < 1.98; y += .13) bx(g, a - .08, y, wz + s, .02, .02, .46, '#d2d2cc');
      }
    }
    // chimenea baja de ladrillo
    bx(g, 19.2, H + .18, -514.8, .75, .65, .75, '#8c5e48');
    addCol(a, z0, b, z1);
    mapRects.push([a, z0, b, z1, '#ecebe6']);
  }

  // ---- 6) Esquina Bolívar: casa crema y ladrillo con garaje sobre Av. Centenario, galería y garaje sobre Bolívar (fotos 8, 9 y 10) ----
  {
    const CR = '#eeece4', BL = '#f4f4f0', LAD = '#9e523a', REJA = '#32363a';
    // A) volumen sur de garaje sobre Av. Centenario (x = 14.5 .. 22.0, z = -520.6 .. -516.8, H = 3.30)
    bx(g, 18.25, 0, -518.7, 7.5, 3.30, 3.8, CR);
    bx(g, 18.25, 0, -516.77, 7.5, 3.30, .05, '#8d7564');                  // pared lateral sur sin revocar (foto 8)
    bx(g, 14.47, 0, -518.7, .06, 2.28, 2.85, BL);                          // portón blanco garaje
    for (let k = 0; k < 8; k++) bx(g, 14.43, 1.66, -519.95 + k * .36, .03, .42, .26, '#5c6670');
    bx(g, 14.43, 0, -518.7, .03, 2.28, .04, '#d2d2cc');
    flat.rect(XF, -520.6, 14.5, -517.0, .078, '#cac4b8');
    // B) volumen central remetido crema con puerta bordó, dos ventanas enrejadas y canteritos bajos de ladrillo (z = -523.8 .. -520.6)
    bx(g, 19.5, 0, -522.2, 6.6, 3.05, 3.2, CR);
    bx(g, 16.17, 0, -522.2, .05, 2.10, .86, '#7d3428');                    // puerta bordó/marrón
    for (const wz of [-521.15, -523.25]) {
      bx(g, 16.17, .96, wz, .05, 1.12, 1.05, '#d4d2cb');
      rejaX(16.13, wz - .52, wz + .52, .96, 1.12, REJA);
    }
    // canteritos bajos de ladrillo con plantas (foto 9)
    for (const [za, zb] of [[-523.75, -522.7], [-521.7, -520.65]]) {
      bx(g, 15.3, 0, (za + zb) / 2, 1.6, .32, zb - za, LAD);
      crowns.add(15.35, .55, (za + zb) / 2, .52, .36, (zb - za) / 2 - .12, za, '#5b7d42');
    }
    bx(g, 14.5, 0, -523.8, .44, 2.25, .44, CR);                            // pilar de luz blanco
    poleIn(g, [14.5, 2.25, -523.8], [14.5, 4.8, -523.8], .03, '#888d92');
    // C) cuerpo esquina ladrillo visto + zócalo crema + persiana blanca sobre Av. Centenario (x = 14.8 .. 22.8, z = -525.4 .. -523.8)
    bx(g, 18.8, 0, -524.6, 8.0, 3.12, 1.6, LAD);
    bx(g, 14.77, 0, -524.6, .06, .82, 1.62, CR);                           // zócalo crema
    bx(g, 14.77, 2.82, -524.6, .06, .32, 1.64, CR);                        // cornisa crema
    bx(g, 14.76, .98, -524.6, .06, 1.22, 1.32, BL);                        // ventana persiana blanca
    for (let y = 1.08; y < 2.15; y += .11) bx(g, 14.72, y, -524.6, .02, .02, 1.24, '#d6d6d0');
    // D) galería baja abierta sobre Bolívar dentro de la línea municipal (x = 14.8 .. 22.8, z = -527.0 .. -525.4, foto 10) + ático ladrillo
    bx(g, 18.8, 0, -526.2, 8.0, .14, 1.6, '#c8c2b6');                      // piso galería sobre Bolívar
    bx(g, 18.8, 2.48, -526.2, 8.1, .12, 1.68, '#d6d4cc');                  // techito galería Bolívar
    for (const px of [15.0, 18.8, 22.5]) bx(g, px, .14, -526.92, .10, 2.34, .10, BL);
    bx(g, 18.8, .14, -525.43, 7.96, 2.34, .05, CR);                        // muro fondo galería Bolívar crema
    bx(g, 18.8, .75, -525.47, 2.2, 1.48, .05, BL);                         // gran persiana blanca galería
    bx(g, 18.8, 3.12, -524.6, 6.2, .62, 1.1, LAD);                         // parapeto alto de ladrillo (foto 10)
    bx(g, 18.8, 3.74, -524.6, 6.4, .12, 1.2, CR);
    // canterito bajo de ladrillo rodeando la galería en la línea municipal de Bolívar
    bx(g, 18.8, 0, -527.05, 8.1, .28, .18, LAD);
    for (const [mx, mz] of [[16.2, -526.1], [18.5, -526.1], [21.2, -526.1]]) crowns.add(mx, .52, mz, .38, .42, .38, mx, '#4a7a32');
    // E) ala este blanca sobre Bolívar con garaje blanco de vidrios romboidales (x = 22.8 .. 32.5, z = -527.0 .. -519.0, foto 10)
    bx(g, 27.65, 0, -523.0, 9.7, 3.48, 8.0, BL);
    bx(g, 24.8, 1.12, -527.04, 1.65, 1.12, .05, '#e6e6e2');                // ventana con reja
    rejaZ(24.0, 25.6, -527.08, 1.12, 1.12, REJA);
    bx(g, 29.6, 0, -527.03, 3.24, 2.42, .05, '#d2d2cc');                   // marco garaje Bolívar
    bx(g, 29.6, 0, -527.06, 3.06, 2.34, .05, BL);                          // portón blanco garaje Bolívar
    bx(g, 29.6, 0, -527.09, .04, 2.34, .03, '#c8c8c2');
    for (const gx of [28.45, 29.6, 30.75]) {
      bx(g, gx, 1.66, -527.09, .85, .52, .03, '#525c64');
      bx(g, gx, 1.92, -527.11, .62, .025, .02, '#e8e8e4', 0, .62);
      bx(g, gx, 1.92, -527.11, .62, .025, .02, '#e8e8e4', 0, -.62);
    }
    addCol(14.5, -520.6, 22.0, -516.8);
    addCol(16.2, -524.8, 24.5, -520.6);
    addCol(14.8, -527.0, 22.8, -524.8);
    addCol(22.8, -527.0, 32.5, -519.0);
    mapRects.push([14.5, -520.6, 22.0, -516.8, CR], [16.2, -524.8, 24.5, -520.6, CR], [14.8, -527.0, 22.8, -524.8, LAD], [22.8, -527.0, 32.5, -519.0, BL]);
  }

  // ---- Arbolado real de vereda (fotos 1 a 10), postes y cartel nomenclador de Monguillot ----
  const treeCols = ['#4d7933', '#5c873b', '#416b2b'];
  for (let i = 0; i < 9; i++) {
    const tz = [-451.8, -458.5, -467.8, -477.5, -487.5, -496.2, -504.2, -511.8, -522.8][i];
    arbol(10.5, tz, .92 + hsh(i + 40) * .22, treeCols, i + 1);
  }
  // árboles sobre Monguillot y Bolívar (fotos 1 y 10)
  arbol(18.0, -444.2, .95, treeCols, 14);
  arbol(25.5, -444.2, .92, treeCols, 15);
  arbol(15.2, -529.4, .95, treeCols, 16);
  arbol(25.2, -529.4, 1.0, treeCols, 17);
  // postes rojizos de luz y postes de servicios (fotos 1, 3, 7, 8, 10)
  for (const [lx, lz] of [[11.3, -474.5], [11.3, -513.4], [17.4, -529.4]]) {
    poles.add(lx, 0, lz, .14, 7.6, .14, 0, '#c85b42');
    addCol(lx - .15, lz - .15, lx + .15, lz + .15);
  }
  for (const [px, pz] of [[12.6, -472.6], [13.8, -484.8], [13.8, -509.4], [11.5, -525.8]]) {
    poles.add(px, 0, pz, .22, 8.2, .22, 0, '#786855');
    addCol(px - .15, pz - .15, px + .15, pz + .15);
  }
  // cartel nomenclador azul esquina Av. Centenario y Monguillot (foto 1)
  {
    const sg = group(11.4, -446.2);
    poleIn(sg, [0, 0, 0], [0, 2.9, 0], .04, '#1f3a8a');
    signIn(sg, 'Av. Centenario', 0, 2.75, .03, 1.2, .24, '#1f3a8a', '#ffffff', Math.PI / 2);
    signIn(sg, 'Monguillot', 0, 2.45, 0, 1.0, .24, '#1f3a8a', '#ffffff');
    addCol(11.3, -446.3, 11.5, -446.1);
  }
}
/* ---------- Datos reales de OpenStreetMap (descargados de api.openstreetmap.org, © colaboradores de OSM, ODbL) ----------
   Coordenadas ya convertidas al mundo (x, z) con la calibración del documento. */
}
