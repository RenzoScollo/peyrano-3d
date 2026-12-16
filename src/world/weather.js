// Sistema de clima dinámico, nubes no colisionables y fenómenos atmosféricos optimizados para altos FPS
export function initWeather(ctx) {
  const { THREE, scene, sun, hemi } = ctx;

  const MODES = ['soleado', 'despejado', 'nublado', 'lluvia', 'tormenta', 'nieve'];
  const LABELS = {
    soleado: '☀️ Soleado',
    despejado: '🌤 Despejado',
    nublado: '☁️ Nublado',
    lluvia: '🌧 Lluvia',
    tormenta: '⛈ Tormenta',
    nieve: '❄️ Nieve',
  };

  const PRESETS = {
    soleado:   { zenith: 0x3b8ce2, horizon: 0xa6d4fa, skyBlend: 0.00, cloudCov: 0.56, overcast: 0.00, cloudTop: 0xffffff, cloudBot: 0xcfdceb, sunMul: 1.00, hemiMul: 1.00, fogMul: 1.00, rain: 0.00, snow: 0.00, storm: 0.00 },
    despejado: { zenith: 0x3787de, horizon: 0x9fd0f8, skyBlend: 0.00, cloudCov: 0.00, overcast: 0.00, cloudTop: 0xffffff, cloudBot: 0xc2d4e6, sunMul: 1.02, hemiMul: 1.00, fogMul: 1.00, rain: 0.00, snow: 0.00, storm: 0.00 },
    nublado:   { zenith: 0x76808c, horizon: 0xadb5bd, skyBlend: 0.96, cloudCov: 0.96, overcast: 0.86, cloudTop: 0xcfd5dc, cloudBot: 0x6f7984, sunMul: 0.34, hemiMul: 0.84, fogMul: 0.76, rain: 0.00, snow: 0.00, storm: 0.00 },
    lluvia:    { zenith: 0x4b545f, horizon: 0x7a838d, skyBlend: 0.98, cloudCov: 1.00, overcast: 0.96, cloudTop: 0x89929c, cloudBot: 0x454d57, sunMul: 0.20, hemiMul: 0.64, fogMul: 0.54, rain: 0.72, snow: 0.00, storm: 0.00 },
    tormenta:  { zenith: 0x141921, horizon: 0x2b323d, skyBlend: 1.00, cloudCov: 1.00, overcast: 1.00, cloudTop: 0x444e5c, cloudBot: 0x151a22, sunMul: 0.11, hemiMul: 0.38, fogMul: 0.40, rain: 1.00, snow: 0.00, storm: 1.00 },
    nieve:     { zenith: 0xaab7c5, horizon: 0xd6e0ea, skyBlend: 0.94, cloudCov: 0.92, overcast: 0.82, cloudTop: 0xf2f6fb, cloudBot: 0xb7c3d1, sunMul: 0.42, hemiMul: 1.02, fogMul: 0.56, rain: 0.00, snow: 1.00, storm: 0.00 },
  };

  // Probabilidades naturales del ciclo automático (nieve tiene chance muy baja)
  const AUTO_WEIGHTS = [
    ['soleado', 34],
    ['despejado', 24],
    ['nublado', 20],
    ['lluvia', 12],
    ['tormenta', 7.5],
    ['nieve', 2.5],
  ];

  const state = {
    mode: 'soleado',
    hail: false,
    auto: true,
    label: LABELS.soleado,
    nextChangeT: 240 + Math.random() * 140,
  };

  // Escalares interpolados suavemente (cero saltos bruscos)
  const initP = PRESETS.soleado;
  let kCloudCov = initP.cloudCov;
  let kOvercast = initP.overcast;
  let kSkyBlend = initP.skyBlend;
  let kSunMul = initP.sunMul;
  let kHemiMul = initP.hemiMul;
  let kFogMul = initP.fogMul;
  let kRain = initP.rain;
  let kSnow = initP.snow;
  let kStorm = initP.storm;
  let kHail = 0;

  const curZenith = new THREE.Color(initP.zenith);
  const tgtZenith = new THREE.Color(initP.zenith);
  const curHorizon = new THREE.Color(initP.horizon);
  const tgtHorizon = new THREE.Color(initP.horizon);
  const curCloudTop = new THREE.Color(initP.cloudTop);
  const tgtCloudTop = new THREE.Color(initP.cloudTop);
  const curCloudBot = new THREE.Color(initP.cloudBot);
  const tgtCloudBot = new THREE.Color(initP.cloudBot);

  const clearZen = new THREE.Color();
  const clearHor = new THREE.Color();
  const finalZen = new THREE.Color();
  const finalHor = new THREE.Color();
  const darkZen = new THREE.Color();
  const darkHor = new THREE.Color();
  const deepBlueZen = new THREE.Color(0x3b8ce2);
  const brightHor = new THREE.Color(0xa6d4fa);
  const pureWhite = new THREE.Color(0xffffff);
  const desatSun = new THREE.Color(0xd0d8e0);
  const stormGround = new THREE.Color(0x1b2028);
  const flashCol = new THREE.Color(0xcce2ff);
  const frostyGround = new THREE.Color(0xd2dfe9);
  const darkTint = new THREE.Color();
  const sunWarm = new THREE.Color();
  const sunDirVec = new THREE.Vector3(0.4, 0.8, 0.3).normalize();
  const windVec = new THREE.Vector2(0, 0);

  let lastMonteK = 0;
  let lastViewDist = 550;

  // =========================================================
  // 1. Cúpula celeste procedural + Manto de nubes realista (2 shaders GPU, 0 física)
  // =========================================================
  const domeVert = `
    #include <common>
    #include <logdepthbuf_pars_vertex>
    varying vec3 vSkyDir;
    void main() {
      vSkyDir = position;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      #include <logdepthbuf_vertex>
    }
  `;

  const skyUniforms = {
    uZenith: { value: new THREE.Color(initP.zenith) },
    uHorizon: { value: new THREE.Color(initP.horizon) },
    uSunDir: { value: sunDirVec.clone() },
    uSunCol: { value: new THREE.Color(0xfff4e0) },
    uSunGlow: { value: 1.0 },
    uFlash: { value: 0.0 },
  };
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(1650, 24, 16),
    new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      vertexShader: domeVert,
      fragmentShader: `
        #include <common>
        #include <logdepthbuf_pars_fragment>
        uniform vec3 uZenith;
        uniform vec3 uHorizon;
        uniform vec3 uSunDir;
        uniform vec3 uSunCol;
        uniform float uSunGlow;
        uniform float uFlash;
        varying vec3 vSkyDir;
        void main() {
          vec3 dir = normalize(vSkyDir);
          float h = pow(clamp(dir.y, 0.0, 1.0), 0.55);
          vec3 col = mix(uHorizon, uZenith, h);
          float sunDot = max(dot(dir, uSunDir), 0.0);
          float halo = pow(sunDot, 10.0) * 0.24 + pow(sunDot, 96.0) * 0.42;
          col += uSunCol * halo * uSunGlow;
          col = mix(col, vec3(0.76, 0.86, 1.0), min(0.85, uFlash * 0.65));
          gl_FragColor = vec4(col, 1.0);
          #include <logdepthbuf_fragment>
        }
      `,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    })
  );
  skyDome.castShadow = false;
  skyDome.receiveShadow = false;
  skyDome.frustumCulled = false;
  skyDome.renderOrder = -4;

  const cloudTex = (() => {
    const N = 256, data = new Uint8Array(N * N * 4);
    const ph = (ix, iy, p, s) => {
      let n = Math.imul(((ix % p) + p) % p, 374761393) + Math.imul(((iy % p) + p) % p, 668265263) + Math.imul(s, 1442695041);
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
    };
    const vn = (x, y, p, s) => {
      const fx = (x / N) * p, fy = (y / N) * p;
      const ix = Math.floor(fx), iy = Math.floor(fy);
      const tx = fx - ix, ty = fy - iy;
      const ux = tx * tx * (3 - 2 * tx), uy = ty * ty * (3 - 2 * ty);
      const a = ph(ix, iy, p, s), b = ph(ix + 1, iy, p, s), c = ph(ix, iy + 1, p, s), d = ph(ix + 1, iy + 1, p, s);
      return (a + (b - a) * ux) + ((c + (d - c) * ux) - (a + (b - a) * ux)) * uy;
    };
    const fbm4 = (x, y, s) => 0.50 * vn(x, y, 8, s) + 0.25 * vn(x, y, 16, s + 7) + 0.125 * vn(x, y, 32, s + 13) + 0.0625 * vn(x, y, 64, s + 19);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const k = (y * N + x) * 4;
      data[k]     = Math.round(Math.min(1, fbm4(x, y, 11)) * 255);
      data[k + 1] = Math.round(Math.min(1, fbm4(x, y, 47)) * 255);
      data[k + 2] = Math.round((0.65 * vn(x, y, 8, 11) + 0.35 * vn(x, y, 16, 18)) * 255);
      data[k + 3] = Math.round((0.65 * vn(x, y, 16, 83) + 0.35 * vn(x, y, 32, 91)) * 255);
    }
    const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    return tex;
  })();

  const cloudUniforms = {
    uWind: { value: windVec },
    uCloudTex: { value: cloudTex },
    uCoverage: { value: initP.cloudCov },
    uOvercast: { value: initP.overcast },
    uCloudTop: { value: new THREE.Color(initP.cloudTop) },
    uCloudBot: { value: new THREE.Color(initP.cloudBot) },
    uHorizon: { value: new THREE.Color(initP.horizon) },
    uSunDir: { value: sunDirVec.clone() },
    uSunCol: { value: new THREE.Color(0xfff4e0) },
    uSilver: { value: 1.0 },
    uFlash: { value: 0.0 },
    uStorm: { value: 0.0 },
  };
  const cloudDome = new THREE.Mesh(
    new THREE.SphereGeometry(1280, 28, 16),
    new THREE.ShaderMaterial({
      uniforms: cloudUniforms,
      vertexShader: domeVert,
      fragmentShader: `
        #include <common>
        #include <logdepthbuf_pars_fragment>
        uniform sampler2D uCloudTex;
        uniform vec2 uWind;
        uniform float uCoverage;
        uniform float uOvercast;
        uniform vec3 uCloudTop;
        uniform vec3 uCloudBot;
        uniform vec3 uHorizon;
        uniform vec3 uSunDir;
        uniform vec3 uSunCol;
        uniform float uSilver;
        uniform float uFlash;
        uniform float uStorm;
        varying vec3 vSkyDir;

        void main() {
          vec3 dir = normalize(vSkyDir);
          float hFade = smoothstep(0.005, 0.12, dir.y);
          if (hFade <= 0.001) discard;

          vec2 uv = dir.xz / (max(dir.y, 0.0) + 0.15);
          vec2 wUv = uv * 0.065 + uWind * 0.125;
          float n1 = texture2D(uCloudTex, wUv).r;
          float n2 = texture2D(uCloudTex, uv * 0.144 + uWind * 0.181 + vec2(n1 * 0.056, -n1 * 0.044)).g;
          float n = n1 * 0.58 + n2 * 0.42;
          float d = clamp((n - 0.26) * 2.15, 0.0, 1.0);

          float thresh = mix(0.94, 0.16, uCoverage);
          float puff = smoothstep(thresh - 0.05, thresh + 0.13, d);
          float alpha = clamp(max(puff, uOvercast * (0.90 + 0.10 * d)), 0.0, 1.0);
          if (alpha * hFade < 0.004) discard;

          float d2 = clamp((n2 - 0.25) * 2.15, 0.0, 1.0);
          float lit = 0.62;
          if (uOvercast < 0.94) {
            float nSun = texture2D(uCloudTex, wUv + uSunDir.xz * 0.0045).b;
            float dSun = clamp((nSun - 0.26) * 2.15, 0.0, 1.0);
            lit = clamp((d - dSun) * 1.65 + 0.62, 0.0, 1.0);
          }
          float stormBelly = clamp(0.12 + d2 * 0.82 - uStorm * 0.10, 0.0, 1.0);
          lit = mix(lit, stormBelly, uOvercast * 0.78);

          vec3 col = mix(uCloudBot, uCloudTop, lit);
          float sunDot = max(dot(dir, uSunDir), 0.0);
          col += uSunCol * pow(sunDot, 10.0) * (1.0 - alpha * 0.45) * uSilver * 0.35;
          if (uFlash > 0.005) {
            col = mix(col, vec3(0.84, 0.92, 1.0), min(0.95, uFlash * (0.42 + 0.58 * d2)));
          }
          col = mix(uHorizon, col, smoothstep(0.01, 0.20, dir.y));

          gl_FragColor = vec4(col, alpha * hFade);
          #include <logdepthbuf_fragment>
        }
      `,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
      fog: false,
    })
  );
  cloudDome.castShadow = false;
  cloudDome.receiveShadow = false;
  cloudDome.frustumCulled = false;
  cloudDome.renderOrder = -1;

  if (ctx.dayNight && ctx.dayNight.skyGroup) {
    ctx.dayNight.skyGroup.add(skyDome, cloudDome);
    if (ctx.dayNight.stars) ctx.dayNight.stars.renderOrder = -2;
  }

  const dummy = new THREE.Object3D();

  // =========================================================
  // 2. Grupo de precipitación y tormenta (pre-alocado, 0 GC por frame)
  // =========================================================
  const weatherGroup = new THREE.Group();
  weatherGroup.frustumCulled = false;
  scene.add(weatherGroup);

  // --- Lluvia: 1 draw call (LineSegments) ---
  const N_RAIN = 420;
  const RAIN_W = 44, RAIN_H = 24;
  const rainPos = new Float32Array(N_RAIN * 6);
  const rainX = new Float32Array(N_RAIN);
  const rainY = new Float32Array(N_RAIN);
  const rainZ = new Float32Array(N_RAIN);
  const rainSpd = new Float32Array(N_RAIN);
  for (let i = 0; i < N_RAIN; i++) {
    rainX[i] = (Math.random() - 0.5) * RAIN_W;
    rainY[i] = Math.random() * RAIN_H;
    rainZ[i] = (Math.random() - 0.5) * RAIN_W;
    rainSpd[i] = 22 + Math.random() * 9;
  }
  const rainGeo = new THREE.BufferGeometry();
  const rainAttr = new THREE.BufferAttribute(rainPos, 3);
  rainAttr.setUsage(THREE.DynamicDrawUsage);
  rainGeo.setAttribute('position', rainAttr);
  const rainMat = new THREE.LineBasicMaterial({
    color: 0xc6dcf2,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    fog: true,
  });
  const rainLines = new THREE.LineSegments(rainGeo, rainMat);
  rainLines.frustumCulled = false;
  rainLines.visible = false;
  weatherGroup.add(rainLines);

  // --- Nieve: 1 draw call (Points con textura circular suave) ---
  const N_SNOW = 480;
  const SNOW_W = 48, SNOW_H = 22;
  const snowPos = new Float32Array(N_SNOW * 3);
  const snowX = new Float32Array(N_SNOW);
  const snowY = new Float32Array(N_SNOW);
  const snowZ = new Float32Array(N_SNOW);
  const snowSpd = new Float32Array(N_SNOW);
  const snowPhase = new Float32Array(N_SNOW);
  for (let i = 0; i < N_SNOW; i++) {
    snowX[i] = (Math.random() - 0.5) * SNOW_W;
    snowY[i] = Math.random() * SNOW_H;
    snowZ[i] = (Math.random() - 0.5) * SNOW_W;
    snowSpd[i] = 1.4 + Math.random() * 1.0;
    snowPhase[i] = Math.random() * Math.PI * 2;
  }
  let snowTex = null;
  if (typeof document !== 'undefined') {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 32;
    const g2 = cv.getContext('2d');
    const grd = g2.createRadialGradient(16, 16, 1, 16, 16, 15);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.55, 'rgba(240,248,255,0.8)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g2.fillStyle = grd;
    g2.fillRect(0, 0, 32, 32);
    snowTex = new THREE.CanvasTexture(cv);
  }
  const snowGeo = new THREE.BufferGeometry();
  const snowAttr = new THREE.BufferAttribute(snowPos, 3);
  snowAttr.setUsage(THREE.DynamicDrawUsage);
  snowGeo.setAttribute('position', snowAttr);
  const snowMat = new THREE.PointsMaterial({
    map: snowTex,
    color: 0xffffff,
    size: 0.42,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    fog: true,
  });
  const snowPts = new THREE.Points(snowGeo, snowMat);
  snowPts.frustumCulled = false;
  snowPts.visible = false;
  weatherGroup.add(snowPts);

  // --- Granizo: 1 draw call (InstancedMesh) ---
  const N_HAIL = 38;
  const HAIL_W = 28, HAIL_H = 25;
  const hailGeo = new THREE.IcosahedronGeometry(0.11, 0);
  const hailMat = new THREE.MeshStandardMaterial({
    color: 0xe6f4ff,
    roughness: 0.22,
    metalness: 0.08,
  });
  const hailMesh = new THREE.InstancedMesh(hailGeo, hailMat, N_HAIL);
  hailMesh.castShadow = false;
  hailMesh.receiveShadow = false;
  hailMesh.frustumCulled = false;
  hailMesh.visible = false;
  weatherGroup.add(hailMesh);

  const hailX = new Float32Array(N_HAIL);
  const hailY = new Float32Array(N_HAIL);
  const hailZ = new Float32Array(N_HAIL);
  const hailVy = new Float32Array(N_HAIL);
  const hailVx = new Float32Array(N_HAIL);
  const hailVz = new Float32Array(N_HAIL);
  const hailBounced = new Uint8Array(N_HAIL);
  const hailScale = new Float32Array(N_HAIL);
  const hailGy = new Float32Array(N_HAIL);
  const respawnHail = (i, px, py, pz, rndY = false, groundFn = null) => {
    hailX[i] = px + (Math.random() - 0.5) * HAIL_W;
    hailZ[i] = pz + (Math.random() - 0.5) * HAIL_W;
    hailY[i] = py + (rndY ? Math.random() * HAIL_H : 16 + Math.random() * 9);
    hailVy[i] = -(21 + Math.random() * 6);
    hailVx[i] = (Math.random() - 0.5) * 3.2;
    hailVz[i] = (Math.random() - 0.5) * 3.2;
    hailBounced[i] = 0;
    hailScale[i] = 0.8 + Math.random() * 0.55;
    hailGy[i] = groundFn ? groundFn(hailX[i], hailZ[i]) : 0;
  };
  for (let i = 0; i < N_HAIL; i++) respawnHail(i, 0, 0, 0, true);
  let hailInit = false;
  let hailHitCd = 0;

  // --- Rayos, relámpagos y truenos ---
  const BOLT_VERTS = 14;
  const boltPos = new Float32Array(BOLT_VERTS * 3);
  const boltGeo = new THREE.BufferGeometry();
  const boltAttr = new THREE.BufferAttribute(boltPos, 3);
  boltAttr.setUsage(THREE.DynamicDrawUsage);
  boltGeo.setAttribute('position', boltAttr);
  const boltLine = new THREE.Line(
    boltGeo,
    new THREE.LineBasicMaterial({ color: 0xf0f8ff, fog: false })
  );
  boltLine.frustumCulled = false;
  boltLine.visible = false;
  weatherGroup.add(boltLine);

  const boltLight = new THREE.PointLight(0xd8ecff, 0, 120, 1.4);
  weatherGroup.add(boltLight);

  const warnRing = new THREE.Mesh(
    new THREE.RingGeometry(1.1, 1.75, 20),
    new THREE.MeshBasicMaterial({
      color: 0x9ee0ff,
      transparent: true,
      opacity: 0.7,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  warnRing.rotation.x = -Math.PI / 2;
  warnRing.visible = false;
  weatherGroup.add(warnRing);

  let flashAmt = 0;
  let sheetTimer = 7 + Math.random() * 7;
  let boltTimer = 24 + Math.random() * 18;
  let cloudThunderTimer = 14 + Math.random() * 16;
  let pendingThunderT = -1;
  let pendingThunderClose = false;
  let boltVisT = 0;
  let pendingBolt = null; // { x, y, z, t, nearPlayer }
  let simTime = 0;

  function fireBolt(bx, by, bz) {
    const topY = by + 135;
    for (let i = 0; i < BOLT_VERTS; i++) {
      const u = i / (BOLT_VERTS - 1);
      const jitter = (i === 0 || i === BOLT_VERTS - 1) ? 0 : (1 - u * 0.45) * 6.5;
      boltPos[i * 3] = bx + (Math.random() - 0.5) * jitter;
      boltPos[i * 3 + 1] = topY + (by - topY) * u;
      boltPos[i * 3 + 2] = bz + (Math.random() - 0.5) * jitter;
    }
    boltAttr.needsUpdate = true;
    boltLine.visible = true;
    boltVisT = 0.22;
    boltLight.position.set(bx, by + 10, bz);
    flashAmt = 1.0;
  }

  // =========================================================
  // 3. Atmósfera / Cielo / Niebla / Iluminación
  // =========================================================
  function applyAtmosphere(monteK = lastMonteK, viewDist = lastViewDist) {
    lastMonteK = monteK;
    lastViewDist = viewDist;
    const dn = ctx.dayNight;
    if (!dn || !dn.base) return;
    const { base, sunDisc, moonDisc, stars, starMat } = dn;
    const nf = dn.state.nightFactor;

    // Cielo despejado según hora (de día celeste natural con cenit más azulado; de tarde/noche respeta amanecer/ocaso)
    clearHor.copy(base.sky);
    if (nf < 0.65 && base.sky.b > base.sky.r * 0.95) {
      clearHor.lerp(brightHor, (1 - nf) * 0.25);
      clearZen.copy(base.sky).lerp(deepBlueZen, (1 - nf) * 0.55);
    } else {
      clearZen.copy(base.sky).multiplyScalar(0.68);
    }

    // Oscurecer tinte del clima durante la noche para no clarear el cielo nocturno
    const nightDim = 1 - nf * 0.84;
    darkZen.copy(curZenith).multiplyScalar(nightDim);
    darkHor.copy(curHorizon).multiplyScalar(nightDim);

    finalZen.copy(clearZen).lerp(darkZen, kSkyBlend);
    finalHor.copy(clearHor).lerp(darkHor, kSkyBlend);
    if (flashAmt > 0.005) {
      finalZen.lerp(flashCol, Math.min(0.85, flashAmt * 0.72));
      finalHor.lerp(flashCol, Math.min(0.85, flashAmt * 0.65));
    }

    scene.background.copy(finalHor);
    if (scene.fog) scene.fog.color.copy(finalHor);

    // Sol y luz ambiental según clima (desatura el sol bajo cielo cubierto/tormentoso)
    sun.color.copy(base.sun).lerp(desatSun, kOvercast * 0.85);
    sun.intensity = base.sunInt * kSunMul;

    hemi.color.copy(base.h1).lerp(finalZen, kSkyBlend * 0.88);
    if (kSnow > 0.01) {
      darkTint.copy(frostyGround).multiplyScalar(1 - nf * 0.78);
      hemi.groundColor.copy(base.h2).lerp(darkTint, kSnow * 0.55);
    } else if (kStorm > 0.01) {
      hemi.groundColor.copy(base.h2).lerp(stormGround, kStorm * 0.68);
    } else {
      hemi.groundColor.copy(base.h2);
    }
    hemi.intensity = base.hemiInt * kHemiMul + flashAmt * 1.45;

    if (starMat && stars) {
      starMat.opacity = base.starOp * Math.max(0, 1 - Math.max(kCloudCov * 0.9, kOvercast) * 1.15);
      stars.visible = starMat.opacity > 0.02;
    }
    if (sunDisc) sunDisc.visible = base.sunVis && kOvercast < 0.45 && kCloudCov < 0.78;
    if (moonDisc) moonDisc.visible = base.moonVis && kOvercast < 0.50 && kCloudCov < 0.82;

    // Uniforms de cúpula y nubes
    if (sunDisc && sunDisc.position.lengthSq() > 1) {
      sunDirVec.copy(sunDisc.position).normalize();
    } else {
      sunDirVec.set(0.4, 0.8, 0.3).normalize();
    }
    skyUniforms.uZenith.value.copy(finalZen);
    skyUniforms.uHorizon.value.copy(finalHor);
    skyUniforms.uSunDir.value.copy(sunDirVec);
    skyUniforms.uSunCol.value.copy(sun.color);
    skyUniforms.uSunGlow.value = Math.max(0, (1 - nf * 0.9) * (1 - kOvercast * 0.92));
    skyUniforms.uFlash.value = flashAmt;

    const sunGlowMix = 0.35 + 0.65 * kOvercast;
    sunWarm.copy(base.sun).lerp(pureWhite, 0.45 * (1 - nf)).lerp(flashCol, sunGlowMix * nf + kOvercast * 0.45);
    cloudUniforms.uCloudTop.value.copy(curCloudTop).multiply(sunWarm).multiplyScalar(1 - nf * 0.78);
    cloudUniforms.uCloudBot.value.copy(curCloudBot).multiply(sunWarm).multiplyScalar(1 - nf * 0.82);
    cloudUniforms.uHorizon.value.copy(finalHor);
    cloudUniforms.uSunDir.value.copy(sunDirVec);
    cloudUniforms.uSunCol.value.copy(sun.color);
    cloudUniforms.uCoverage.value = kCloudCov;
    cloudUniforms.uOvercast.value = kOvercast;
    cloudUniforms.uSilver.value = Math.max(0, (1 - nf * 0.8) * (1 - kStorm * 0.85));
    cloudUniforms.uFlash.value = flashAmt;
    cloudUniforms.uStorm.value = kStorm;
    cloudDome.visible = kCloudCov > 0.015 || kOvercast > 0.015;

    // Distancia de niebla: respetar Monte de Eucaliptus cuando esté activo
    if (scene.fog && monteK <= 0.01) {
      const targetFar = Math.max(130, viewDist * kFogMul);
      scene.fog.far = targetFar;
      scene.fog.near = Math.min(250, targetFar * 0.16);
    }
  }

  // =========================================================
  // 4. API de cambio de clima y actualización por frame
  // =========================================================
  function pickAutoMode() {
    let total = 0;
    for (const [m, w] of AUTO_WEIGHTS) if (m !== state.mode) total += w;
    let r = Math.random() * total;
    for (const [m, w] of AUTO_WEIGHTS) {
      if (m === state.mode) continue;
      if ((r -= w) <= 0) return m;
    }
    return 'soleado';
  }

  function setWeather(mode, opts = {}) {
    if (!PRESETS[mode]) return;
    state.mode = mode;
    state.hail = mode === 'tormenta' ? !!opts.hail : false;
    if (typeof opts.auto === 'boolean') state.auto = opts.auto;
    state.label = (mode === 'tormenta' && state.hail) ? '⛈ Tormenta + Granizo' : LABELS[mode];
    if (state.auto) state.nextChangeT = 210 + Math.random() * 150;

    // Reiniciar temporizadores de relámpago si se entra en tormenta
    if (mode === 'tormenta') {
      sheetTimer = Math.min(sheetTimer, 2.5 + Math.random() * 4);
      boltTimer = Math.min(boltTimer, 10 + Math.random() * 14);
    } else {
      pendingBolt = null;
      warnRing.visible = false;
    }
    if (mode === 'nublado') {
      cloudThunderTimer = 3.5 + Math.random() * 4.5;
    }
    applyAtmosphere();
  }

  function update(dt, camPos, playerPos, opts = {}) {
    simTime += dt;
    if (hailHitCd > 0) hailHitCd -= dt;

    // Cambio automático periódico (solo durante el juego o con avance natural)
    if (state.auto && !opts.menu) {
      state.nextChangeT -= dt;
      if (state.nextChangeT <= 0) {
        const nextMode = pickAutoMode();
        const nextHail = nextMode === 'tormenta' && Math.random() < 0.35;
        setWeather(nextMode, { hail: nextHail, auto: true });
      }
    }

    // Interpolar suavemente todos los parámetros hacia el preset actual
    const p = PRESETS[state.mode];
    const tgtHail = (state.mode === 'tormenta' && state.hail) ? 1 : 0;
    const lerpK = 1 - Math.exp(-dt * 0.55);
    kCloudCov += (p.cloudCov - kCloudCov) * lerpK;
    kOvercast += (p.overcast - kOvercast) * lerpK;
    kSkyBlend += (p.skyBlend - kSkyBlend) * lerpK;
    kSunMul += (p.sunMul - kSunMul) * lerpK;
    kHemiMul += (p.hemiMul - kHemiMul) * lerpK;
    kFogMul += (p.fogMul - kFogMul) * lerpK;
    kRain += (p.rain - kRain) * lerpK;
    kSnow += (p.snow - kSnow) * lerpK;
    kStorm += (p.storm - kStorm) * lerpK;
    kHail += (tgtHail - kHail) * lerpK;

    tgtZenith.setHex(p.zenith);
    tgtHorizon.setHex(p.horizon);
    tgtCloudTop.setHex(p.cloudTop);
    tgtCloudBot.setHex(p.cloudBot);
    curZenith.lerp(tgtZenith, lerpK);
    curHorizon.lerp(tgtHorizon, lerpK);
    curCloudTop.lerp(tgtCloudTop, lerpK);
    curCloudBot.lerp(tgtCloudBot, lerpK);

    // Desplazamiento suave del viento en las nubes
    const windSpd = 4.5 + kStorm * 8.5 - kSnow * 1.8;
    windVec.x += windSpd * dt * 0.0045;
    windVec.y += windSpd * dt * 0.0018;

    // Relámpagos y truenos
    if (flashAmt > 0) {
      flashAmt = Math.max(0, flashAmt - dt * 3.8);
    }
    if (boltVisT > 0) {
      boltVisT -= dt;
      if (boltVisT <= 0) boltLine.visible = false;
    }
    boltLight.intensity = flashAmt * 28;

    if (pendingThunderT > 0) {
      pendingThunderT -= dt;
      if (pendingThunderT <= 0) {
        pendingThunderT = -1;
        opts.onThunder?.(pendingThunderClose);
      }
    }

    // Nublado: probabilidad de truenos lejanos de vez en cuando
    if (state.mode === 'nublado' && !opts.menu && kCloudCov > 0.72) {
      cloudThunderTimer -= dt;
      if (cloudThunderTimer <= 0) {
        cloudThunderTimer = 12 + Math.random() * 12;
        if (Math.random() < 0.75) opts.onThunder?.(false);
      }
    }

    // Tormenta: relámpagos ambientales + rayos 3D ocasionales
    if (kStorm > 0.45) {
      sheetTimer -= dt;
      if (sheetTimer <= 0) {
        sheetTimer = 6 + Math.random() * 8;
        flashAmt = Math.max(flashAmt, 0.65 + Math.random() * 0.35);
        if (pendingThunderT < 0) {
          pendingThunderT = 0.5 + Math.random() * 1.0;
          pendingThunderClose = false;
        }
      }

      boltTimer -= dt;
      if (boltTimer <= 0 && !pendingBolt) {
        boltTimer = 22 + Math.random() * 20;
        const canStrikePlayer = !opts.menu && !opts.inside && !opts.inVehicle && !opts.protected && playerPos;
        if (canStrikePlayer && Math.random() < 0.34) {
          const ang = Math.random() * Math.PI * 2;
          const r = 0.5 + Math.random() * 5.0;
          const bx = playerPos.x + Math.cos(ang) * r;
          const bz = playerPos.z + Math.sin(ang) * r;
          const by = opts.groundY ? opts.groundY(bx, bz) : playerPos.y;
          pendingBolt = { x: bx, y: by, z: bz, t: 0.65, nearPlayer: true };
          warnRing.position.set(bx, by + 0.08, bz);
          warnRing.visible = true;
        } else {
          const ang = Math.random() * Math.PI * 2;
          const r = 35 + Math.random() * 105;
          const bx = camPos.x + Math.cos(ang) * r;
          const bz = camPos.z + Math.sin(ang) * r;
          const by = opts.groundY ? opts.groundY(bx, bz) : 0;
          fireBolt(bx, by, bz);
          if (!opts.menu) opts.onThunder?.(true);
        }
      }
    }

    if (pendingBolt) {
      pendingBolt.t -= dt;
      const pulse = 0.75 + 0.35 * Math.sin(simTime * 28);
      warnRing.scale.setScalar(pulse);
      if (pendingBolt.t <= 0) {
        const pb = pendingBolt;
        pendingBolt = null;
        warnRing.visible = false;
        fireBolt(pb.x, pb.y, pb.z);
        opts.onThunder?.(true);
        if (
          pb.nearPlayer && playerPos &&
          !opts.menu && !opts.inside && !opts.inVehicle && !opts.protected
        ) {
          const dx = playerPos.x - pb.x, dz = playerPos.z - pb.z;
          const d = Math.hypot(dx, dz);
          if (d < 2.6) {
            const invD = d > 0.01 ? 1 / d : 1;
            opts.onLightningHit?.(dx * invD, dz * invD);
          }
        }
      }
    }

    // Lluvia (partículas recicladas en volumen alrededor de la cámara)
    if (kRain > 0.02) {
      const active = Math.max(1, Math.min(N_RAIN, Math.floor(N_RAIN * kRain)));
      rainLines.visible = true;
      rainMat.opacity = (0.34 + kStorm * 0.14) * Math.min(1, kRain * 1.4);
      const minX = camPos.x - RAIN_W * 0.5, minY = Math.max(-1, camPos.y - 5), minZ = camPos.z - RAIN_W * 0.5;
      const windX = kStorm > 0.3 ? -2.2 : -0.7;
      const lenScale = 0.036;
      for (let i = 0; i < active; i++) {
        let rx = rainX[i] + windX * dt;
        let ry = rainY[i] - rainSpd[i] * dt;
        let rz = rainZ[i];
        if (ry < 0) ry = RAIN_H + (ry % RAIN_H);
        if (rx < -RAIN_W * 0.5) rx += RAIN_W;
        if (rx > RAIN_W * 0.5) rx -= RAIN_W;
        rainX[i] = rx; rainY[i] = ry; rainZ[i] = rz;
        const wx = camPos.x + rx, wy = minY + ry, wz = camPos.z + rz;
        const k6 = i * 6;
        rainPos[k6] = wx;
        rainPos[k6 + 1] = wy;
        rainPos[k6 + 2] = wz;
        rainPos[k6 + 3] = wx - windX * lenScale;
        rainPos[k6 + 4] = wy + rainSpd[i] * lenScale;
        rainPos[k6 + 5] = wz;
      }
      void minX; void minZ;
      rainGeo.setDrawRange(0, active * 2);
      rainAttr.needsUpdate = true;
    } else {
      rainLines.visible = false;
    }

    // Nieve (partículas suaves con caída tranquila)
    if (kSnow > 0.02) {
      const active = Math.max(1, Math.min(N_SNOW, Math.floor(N_SNOW * Math.min(1, kSnow * 1.15))));
      snowPts.visible = true;
      snowMat.opacity = 0.88 * Math.min(1, kSnow * 1.25);
      const baseY = Math.max(-0.5, camPos.y - 5);
      const halfW = SNOW_W * 0.5;
      for (let i = 0; i < active; i++) {
        let sx = snowX[i] + Math.sin(simTime * 1.3 + snowPhase[i]) * 0.55 * dt;
        let sy = snowY[i] - snowSpd[i] * dt;
        let sz = snowZ[i] + Math.cos(simTime * 1.1 + snowPhase[i]) * 0.45 * dt;
        if (sy < 0) sy = SNOW_H + (sy % SNOW_H);
        if (sx < -halfW) sx += SNOW_W; else if (sx > halfW) sx -= SNOW_W;
        if (sz < -halfW) sz += SNOW_W; else if (sz > halfW) sz -= SNOW_W;
        snowX[i] = sx; snowY[i] = sy; snowZ[i] = sz;
        const k3 = i * 3;
        snowPos[k3] = camPos.x + sx;
        snowPos[k3 + 1] = baseY + sy;
        snowPos[k3 + 2] = camPos.z + sz;
      }
      snowGeo.setDrawRange(0, active);
      snowAttr.needsUpdate = true;
    } else {
      snowPts.visible = false;
    }

    // Granizo (piedras de hielo en tormenta con granizo)
    if (kHail > 0.15 && !opts.menu && playerPos) {
      if (!hailInit) {
        hailInit = true;
        for (let i = 0; i < N_HAIL; i++) respawnHail(i, playerPos.x, playerPos.y, playerPos.z, true, opts.groundY);
      }
      const active = Math.max(1, Math.min(N_HAIL, Math.floor(N_HAIL * kHail)));
      hailMesh.visible = true;
      hailMesh.count = active;
      const canHit = !opts.inside && !opts.inVehicle && !opts.protected && hailHitCd <= 0;
      for (let i = 0; i < active; i++) {
        hailVy[i] -= 18 * dt;
        hailX[i] += hailVx[i] * dt;
        hailY[i] += hailVy[i] * dt;
        hailZ[i] += hailVz[i] * dt;

        // Colisión directa con el jugador a la intemperie
        if (canHit && !hailBounced[i]) {
          const dx = hailX[i] - playerPos.x;
          const dz = hailZ[i] - playerPos.z;
          if (dx * dx + dz * dz < 0.72 && hailY[i] >= playerPos.y && hailY[i] <= playerPos.y + 1.85) {
            hailHitCd = 1.4;
            hailBounced[i] = 1;
            hailVy[i] = 4.5;
            opts.onHailHit?.();
          }
        }

        const gy = hailGy[i];
        if (hailY[i] <= gy + 0.08) {
          if (!hailBounced[i]) {
            hailBounced[i] = 1;
            hailY[i] = gy + 0.09;
            hailVy[i] = 3.2 + Math.random() * 2.5;
          } else {
            respawnHail(i, playerPos.x, playerPos.y, playerPos.z, false, opts.groundY);
          }
        } else if (
          Math.abs(hailX[i] - playerPos.x) > HAIL_W * 0.65 ||
          Math.abs(hailZ[i] - playerPos.z) > HAIL_W * 0.65
        ) {
          respawnHail(i, playerPos.x, playerPos.y, playerPos.z, false, opts.groundY);
        }

        dummy.position.set(hailX[i], hailY[i], hailZ[i]);
        dummy.rotation.set(simTime * 8 + i, simTime * 6 + i, 0);
        dummy.scale.setScalar(hailScale[i]);
        dummy.updateMatrix();
        hailMesh.setMatrixAt(i, dummy.matrix);
      }
      hailMesh.instanceMatrix.needsUpdate = true;
    } else {
      hailMesh.visible = false;
      hailInit = false;
    }

    // Aplicar tinte de cielo, luz y niebla del frame
    applyAtmosphere(opts.monteK || 0, opts.viewDist || 550);
  }

  function getFootSlip() {
    return kSnow > 0.05 ? kSnow : 0;
  }

  function getVehicleGrip() {
    return kSnow > 0.05
      ? { f: 1 - 0.56 * kSnow, r: 1 - 0.64 * kSnow }
      : { f: 1, r: 1 };
  }

  function getAudioState(inside) {
    return { rain: kRain, storm: kStorm, snow: kSnow, hail: kHail, inside: !!inside };
  }

  applyAtmosphere();

  ctx.weather = {
    state,
    MODES,
    LABELS,
    group: weatherGroup,
    setWeather,
    update,
    applyAtmosphere,
    getFootSlip,
    getVehicleGrip,
    getAudioState,
  };
}
