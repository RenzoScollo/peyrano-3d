// Mejora visual procedural en GPU (experimental y fácil de revertir):
// añade micro-detalle realista al pavimento (asfalto, hormigón, ripio, tierra), veredas (baldosas/juntas),
// pasto y árboles (corteza orgánica + follaje con profundidad y brisa), respetando colores y ubicaciones.
export function initRealism(ctx, flatMesh) {
  const { THREE, ground, trunks, crowns, palmTrunks, palmCrowns, eucTrunks, eucCrowns, eucLogs, pineCrowns } = ctx;
  const uTime = { value: 0 };

  // Textura tileable 256x256 pre-horneada una sola vez (reemplaza decenas de cálculos de ruido por píxel)
  const noiseTex = (() => {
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
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const k = (y * N + x) * 4;
      const r1 = vn(x, y, 16, 1), r2 = vn(x, y, 32, 2);
      const b1 = vn(x, y, 16, 3), b2 = vn(x, y, 32, 4);
      data[k]     = Math.round(r1 * 255);
      data[k + 1] = Math.round((0.65 * r1 + 0.35 * r2) * 255);
      data[k + 2] = Math.round(b1 * 255);
      data[k + 3] = Math.round((0.65 * b1 + 0.35 * b2) * 255);
    }
    const tex = new THREE.DataTexture(data, N, N, THREE.RGBAFormat);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    return tex;
  })();
  const uRealNoise = { value: noiseTex };

  const GLSL_NOISE = `
    uniform sampler2D uRealNoise;
    float rHash(vec2 p) {
      p = fract(p * vec2(127.1, 311.7));
      p += dot(p, p + 34.23);
      return fract(p.x * p.y);
    }
    float rNoise(vec2 p) { return texture2D(uRealNoise, p * 0.0625).r; }
    float rNoiseB(vec2 p) { return texture2D(uRealNoise, p * 0.0625).b; }
    float rFbm2(vec2 p) { return texture2D(uRealNoise, p * 0.0625).g; }
    float rFbm2B(vec2 p) { return texture2D(uRealNoise, p * 0.0625).a; }
  `;

  // 1) Superficies planas del pueblo (pasto, asfalto, hormigón, tierra, veredas, ripio)
  function enhanceFlatSurface(mesh) {
    if (!mesh || !mesh.material) return;
    const mat = mesh.material;
    mat.customProgramCacheKey = () => 'peyrano-flat-realism-v2';
    mat.onBeforeCompile = shader => {
      shader.uniforms.uRealNoise = uRealNoise;
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          attribute float aSurf;
          varying float vSurf;
          varying vec3 vRealPos;`
        )
        .replace(
          '#include <project_vertex>',
          `vSurf = aSurf;
          vRealPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
          #include <project_vertex>`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          varying float vSurf;
          varying vec3 vRealPos;
          ${GLSL_NOISE}`
        )
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          float sId = floor(vSurf + 0.5);
          if (sId > 0.5) {
            vec2 p = vRealPos.xz;
            float camD = length(cameraPosition - vRealPos);
            float fClose = smoothstep(54.0, 11.0, camD);
            float fMed = smoothstep(140.0, 32.0, camD);
            float fFar = smoothstep(420.0, 80.0, camD);

            if (sId < 1.5) {
              if (fFar > 0.002) {
                float turf = rFbm2(p * 0.14) - 0.5;
                float patch2 = fMed > 0.002 ? (rNoiseB(p * 0.48) - 0.5) : 0.0;
                float blades = 0.0;
                if (fClose > 0.002) {
                  float b1 = rNoise(vec2(p.x * 9.5 + p.y * 2.4, p.y * 3.4));
                  float b2 = rNoiseB(vec2(p.y * 10.5 - p.x * 2.0, p.x * 3.8));
                  blades = b1 * 0.5 + b2 * 0.5 - 0.5;
                }
                diffuseColor.rgb *= 1.0 + turf * 0.18 * fFar + patch2 * 0.09 * fMed + blades * 0.20 * fClose;
                diffuseColor.rgb += vec3(0.018, 0.014, -0.008) * max(0.0, turf) * fFar;
              }
            } else if (sId < 2.5) {
              if (fMed > 0.002) {
                float wear = rFbm2(p * 0.34) - 0.5;
                float grain = 0.0, crack = 0.0;
                if (fClose > 0.002) {
                  grain = (rNoise(p * 17.5) * 0.6 + rNoiseB(p * 42.0) * 0.4) - 0.5;
                  float cr = 1.0 - abs(rFbm2B(p * 0.52) - 0.5) * 2.0;
                  crack = smoothstep(0.950, 0.994, cr);
                }
                diffuseColor.rgb *= 1.0 + wear * 0.13 * fMed + grain * 0.19 * fClose - crack * 0.16 * fClose;
              }
            } else if (sId < 3.5) {
              if (fMed > 0.002) {
                float wear = (rFbm2(p * 0.36) - 0.5) * 0.09 * fMed;
                float grain = fClose > 0.002 ? (((rNoise(p * 15.0) * 0.6 + rNoiseB(p * 36.0) * 0.4) - 0.5) * 0.14 * fClose) : 0.0;
                diffuseColor.rgb *= 1.0 + wear + grain;
              }
            } else if (sId < 4.5) {
              if (fMed > 0.002) {
                float soil = rFbm2(p * 0.52) - 0.5;
                float peb = fClose > 0.002 ? ((rNoise(p * 11.5) * 0.6 + rNoiseB(p * 26.0) * 0.4) - 0.5) : 0.0;
                diffuseColor.rgb *= 1.0 + soil * 0.16 * fMed + peb * 0.16 * fClose;
              }
            } else if (sId < 5.5) {
              if (camD < 86.0) {
                vec2 bf = abs(fract(p / 2.5 + 0.5) - 0.5) * 2.5;
                float bigJoint = (1.0 - smoothstep(0.020, 0.052, min(bf.x, bf.y))) * smoothstep(85.0, 20.0, camD);
                float tileJoint = 0.0, tileVar = 0.0, grain = 0.0;
                if (camD < 52.0) {
                  vec2 tileId = floor(p / 0.50);
                  vec2 tf = abs(fract(p / 0.50 + 0.5) - 0.5) * 0.50;
                  tileJoint = (1.0 - smoothstep(0.012, 0.032, min(tf.x, tf.y))) * smoothstep(48.0, 10.0, camD);
                  tileVar = (rHash(tileId) - 0.5) * 0.095 * smoothstep(50.0, 12.0, camD);
                  if (fClose > 0.002) grain = (rNoise(p * 19.0) - 0.5) * 0.095 * fClose;
                }
                diffuseColor.rgb *= 1.0 + tileVar + grain - tileJoint * 0.23 - bigJoint * 0.22;
              }
            } else {
              if (fMed > 0.002) {
                float med = rFbm2(p * 0.58) - 0.5;
                float st = fClose > 0.002 ? ((rNoise(p * 9.5) * 0.55 + rNoiseB(p * 23.0) * 0.45) - 0.5) : 0.0;
                diffuseColor.rgb *= 1.0 + med * 0.14 * fMed + st * 0.24 * fClose;
              }
            }
          }`
        );
    };
    mat.needsUpdate = true;
  }

  // 2) Suelo rural infinito (mismo lenguaje orgánico de pasto que el pueblo)
  function enhanceGroundGrass(mesh) {
    if (!mesh || !mesh.material) return;
    const mat = mesh.material;
    mat.customProgramCacheKey = () => 'peyrano-ground-grass-v2';
    mat.onBeforeCompile = shader => {
      shader.uniforms.uRealNoise = uRealNoise;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vRealPos;')
        .replace('#include <project_vertex>', 'vRealPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#include <project_vertex>');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying vec3 vRealPos;\n${GLSL_NOISE}`)
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          float camD = length(cameraPosition - vRealPos);
          float fFar = smoothstep(520.0, 90.0, camD);
          if (fFar > 0.002) {
            vec2 p = vRealPos.xz;
            float fClose = smoothstep(56.0, 12.0, camD);
            float turf = rFbm2(p * 0.09) - 0.5;
            float blades = fClose > 0.002 ? (rNoise(vec2(p.x * 9.0 + p.y * 2.2, p.y * 3.2)) - 0.5) : 0.0;
            diffuseColor.rgb *= 1.0 + turf * 0.17 * fFar + blades * 0.14 * fClose;
          }`
        );
    };
    mat.needsUpdate = true;
  }

  // 3) Cortezas y troncos instanciados (madera con surcos verticales o anillos de palmera)
  function enhanceBarkMaterial(mat, opts = {}) {
    if (!mat) return;
    const isPalm = !!opts.palm;
    mat.customProgramCacheKey = () => 'peyrano-bark-v2-' + (isPalm ? 'p' : 'w');
    mat.onBeforeCompile = shader => {
      shader.uniforms.uRealNoise = uRealNoise;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vRealPos;\nvarying float vLocY;')
        .replace(
          '#include <project_vertex>',
          `vec4 rWPos = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            rWPos = instanceMatrix * rWPos;
          #endif
          vRealPos = (modelMatrix * rWPos).xyz;
          vLocY = position.y;
          #include <project_vertex>`
        );
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying vec3 vRealPos;\nvarying float vLocY;\n${GLSL_NOISE}`)
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          float camD = length(cameraPosition - vRealPos);
          float fBark = smoothstep(95.0, 14.0, camD);
          if (fBark > 0.002) {
            ${isPalm
              ? `float rings = sin(vRealPos.y * 14.0 + rNoise(vRealPos.xz * 4.5) * 2.4) * 0.5;
                 float fib = rNoiseB(vec2((vRealPos.x + vRealPos.z) * 10.0, vRealPos.y * 4.0)) - 0.5;
                 diffuseColor.rgb *= 1.0 + (rings * 0.14 + fib * 0.12) * fBark;`
              : `float groove = rFbm2(vec2((vRealPos.x + vRealPos.z) * 5.2, vRealPos.y * 1.15)) - 0.5;
                 float grain = rNoiseB(vec2((vRealPos.x - vRealPos.z) * 15.0, vRealPos.y * 3.0)) - 0.5;
                 diffuseColor.rgb *= 1.0 + (groove * 0.28 + grain * 0.16) * fBark;`}
          }
          float baseAO = mix(0.76, 1.0, smoothstep(0.0, 0.35, vLocY));
          diffuseColor.rgb *= baseAO;`
        );
    };
    mat.needsUpdate = true;
  }

  // 4) Follaje instanciado (micro-hojas, profundidad/AO en la copa y brisa suave en GPU)
  function enhanceFoliageMaterial(mat, opts = {}) {
    if (!mat) return;
    const key = opts.key || 'std';
    const sway = opts.sway ?? 0.055;
    mat.customProgramCacheKey = () => 'peyrano-foliage-v2-' + key;
    mat.onBeforeCompile = shader => {
      shader.uniforms.uTime = uTime;
      shader.uniforms.uRealNoise = uRealNoise;
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nuniform float uTime;\nvarying vec3 vRealPos;\nvarying vec3 vRealNrm;')
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          float rInstPh = 0.0;
          #ifdef USE_INSTANCING
            rInstPh = instanceMatrix[3].x * 0.21 + instanceMatrix[3].z * 0.27;
          #endif
          float swayMask = clamp((position.y + 0.35) * 0.65, 0.0, 1.2);
          float wSway = sin(uTime * 1.55 + rInstPh + position.x * 1.4) * ${sway.toFixed(4)} * swayMask;
          transformed.x += wSway;
          transformed.z += cos(uTime * 1.25 + rInstPh * 1.3 + position.z * 1.4) * ${(sway * 0.65).toFixed(4)} * swayMask;`
        )
        .replace(
          '#include <project_vertex>',
          `vec4 rWPos = vec4(transformed, 1.0);
          vec3 rNrm = objectNormal;
          #ifdef USE_INSTANCING
            rWPos = instanceMatrix * rWPos;
            rNrm = mat3(instanceMatrix) * rNrm;
          #endif
          vRealPos = (modelMatrix * rWPos).xyz;
          vRealNrm = normalize(mat3(modelMatrix) * rNrm);
          #include <project_vertex>`
        );
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying vec3 vRealPos;\nvarying vec3 vRealNrm;\n${GLSL_NOISE}`)
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          float camD = length(cameraPosition - vRealPos);
          float fLeaf = smoothstep(125.0, 16.0, camD);
          float nY = clamp(vRealNrm.y, -1.0, 1.0);
          float crownAO = mix(0.80, 1.12, smoothstep(-0.65, 0.85, nY));
          if (fLeaf > 0.002) {
            vec2 lp = vRealPos.xz + vec2(vRealPos.y * 0.72, -vRealPos.y * 0.58);
            float cl = rNoise(lp * 3.4) - 0.5;
            float micro = rNoiseB(lp * 8.6) - 0.5;
            diffuseColor.rgb *= crownAO * (1.0 + (cl * 0.22 + micro * 0.14) * fLeaf);
            diffuseColor.rgb += vec3(0.022, 0.024, 0.008) * max(0.0, nY) * max(0.0, cl) * fLeaf;
          } else {
            diffuseColor.rgb *= crownAO;
          }`
        );
    };
    mat.needsUpdate = true;
  }

  enhanceFlatSurface(flatMesh);
  enhanceGroundGrass(ground);
  enhanceBarkMaterial(trunks?.mat, { palm: false });
  enhanceBarkMaterial(eucTrunks?.mat, { palm: false });
  enhanceBarkMaterial(eucLogs?.mat, { palm: false });
  enhanceBarkMaterial(palmTrunks?.mat, { palm: true });
  enhanceFoliageMaterial(crowns?.mat, { key: 'crowns', sway: 0.045 });
  enhanceFoliageMaterial(eucCrowns?.mat, { key: 'euc', sway: 0.045 });
  enhanceFoliageMaterial(pineCrowns?.mat, { key: 'pine', sway: 0.032 });
  enhanceFoliageMaterial(palmCrowns?.mat, { key: 'palm', sway: 0.065 });

  return {
    update(dt) {
      if (dt > 0) uTime.value += dt;
    },
  };
}
