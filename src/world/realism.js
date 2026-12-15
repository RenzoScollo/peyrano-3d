// Mejora visual procedural en GPU (experimental y fácil de revertir):
// añade micro-detalle realista al pavimento (asfalto, hormigón, ripio, tierra), veredas (baldosas/juntas),
// pasto y árboles (corteza orgánica + follaje con profundidad y brisa), respetando colores y ubicaciones.
export function initRealism(ctx, flatMesh) {
  const { ground, trunks, crowns, palmTrunks, palmCrowns, eucTrunks, eucCrowns, eucLogs, pineCrowns } = ctx;
  const uTime = { value: 0 };

  const GLSL_NOISE = `
    float rHash(vec2 p) {
      p = fract(p * vec2(127.1, 311.7));
      p += dot(p, p + 34.23);
      return fract(p.x * p.y);
    }
    float rNoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(rHash(i), rHash(i + vec2(1.0, 0.0)), u.x),
        mix(rHash(i + vec2(0.0, 1.0)), rHash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }
    float rFbm2(vec2 p) {
      return 0.65 * rNoise(p) + 0.35 * rNoise(p * 2.13 + vec2(17.1, 31.7));
    }
  `;

  // 1) Superficies planas del pueblo (pasto, asfalto, hormigón, tierra, veredas, ripio)
  function enhanceFlatSurface(mesh) {
    if (!mesh || !mesh.material) return;
    const mat = mesh.material;
    mat.customProgramCacheKey = () => 'peyrano-flat-realism-v1';
    mat.onBeforeCompile = shader => {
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
              // Pasto: parches orgánicos de tono cálido/sombra + micro-briznas cercanas
              float turf = rFbm2(p * 0.14) - 0.5;
              float patch2 = rNoise(p * 0.48) - 0.5;
              float b1 = rNoise(vec2(p.x * 9.5 + p.y * 2.4, p.y * 3.4));
              float b2 = rNoise(vec2(p.y * 10.5 - p.x * 2.0, p.x * 3.8));
              float blades = (b1 * 0.5 + b2 * 0.5 - 0.5);
              diffuseColor.rgb *= 1.0 + turf * 0.18 * fFar + patch2 * 0.09 * fMed + blades * 0.20 * fClose;
              diffuseColor.rgb += vec3(0.018, 0.014, -0.008) * max(0.0, turf) * fFar;
            } else if (sId < 2.5) {
              // Asfalto: grano fino mineral + desgaste de rodamiento + grietas sutiles
              float wear = rFbm2(p * 0.34) - 0.5;
              float grain = (rNoise(p * 17.5) * 0.6 + rNoise(p * 42.0) * 0.4) - 0.5;
              float cr = 1.0 - abs(rFbm2(p * 0.52) - 0.5) * 2.0;
              float crack = smoothstep(0.950, 0.994, cr);
              diffuseColor.rgb *= 1.0 + wear * 0.13 * fMed + grain * 0.19 * fClose - crack * 0.16 * fClose;
            } else if (sId < 3.5) {
              // Hormigón claro liso y continuo: textura mineral cepillada y desgaste suave sin líneas
              float wear = (rFbm2(p * 0.36) - 0.5) * 0.09 * fMed;
              float grain = ((rNoise(p * 15.0) * 0.6 + rNoise(p * 36.0) * 0.4) - 0.5) * 0.14 * fClose;
              diffuseColor.rgb *= 1.0 + wear + grain;
            } else if (sId < 4.5) {
              // Tierra: textura compactada, huellas suaves y piedritas
              float soil = rFbm2(p * 0.52) - 0.5;
              float peb = (rNoise(p * 11.5) * 0.6 + rNoise(p * 26.0) * 0.4) - 0.5;
              diffuseColor.rgb *= 1.0 + soil * 0.16 * fMed + peb * 0.16 * fClose;
            } else if (sId < 5.5) {
              // Veredas: baldosas de 50 cm con juntas nítidas + paños de 2.5 m + grano de cemento
              vec2 tileId = floor(p / 0.50);
              vec2 tf = abs(fract(p / 0.50 + 0.5) - 0.5) * 0.50;
              float tileJoint = (1.0 - smoothstep(0.012, 0.032, min(tf.x, tf.y))) * smoothstep(48.0, 10.0, camD);
              float tileVar = (rHash(tileId) - 0.5) * 0.095 * smoothstep(50.0, 12.0, camD);
              vec2 bf = abs(fract(p / 2.5 + 0.5) - 0.5) * 2.5;
              float bigJoint = (1.0 - smoothstep(0.020, 0.052, min(bf.x, bf.y))) * smoothstep(85.0, 20.0, camD);
              float grain = (rNoise(p * 19.0) - 0.5) * 0.095 * fClose;
              diffuseColor.rgb *= 1.0 + tileVar + grain - tileJoint * 0.23 - bigJoint * 0.22;
            } else {
              // Ripio / Escoria: piedra partida gruesa multi-escala
              float med = rFbm2(p * 0.58) - 0.5;
              float st = (rNoise(p * 9.5) * 0.55 + rNoise(p * 23.0) * 0.45) - 0.5;
              diffuseColor.rgb *= 1.0 + med * 0.14 * fMed + st * 0.24 * fClose;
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
    mat.customProgramCacheKey = () => 'peyrano-ground-grass-v1';
    mat.onBeforeCompile = shader => {
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vRealPos;')
        .replace('#include <project_vertex>', 'vRealPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#include <project_vertex>');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying vec3 vRealPos;\n${GLSL_NOISE}`)
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          vec2 p = vRealPos.xz;
          float camD = length(cameraPosition - vRealPos);
          float fClose = smoothstep(56.0, 12.0, camD);
          float fFar = smoothstep(520.0, 90.0, camD);
          float turf = rFbm2(p * 0.09) - 0.5;
          float b1 = rNoise(vec2(p.x * 9.0 + p.y * 2.2, p.y * 3.2));
          float blades = b1 - 0.5;
          diffuseColor.rgb *= 1.0 + turf * 0.17 * fFar + blades * 0.14 * fClose;`
        );
    };
    mat.needsUpdate = true;
  }

  // 3) Cortezas y troncos instanciados (madera con surcos verticales o anillos de palmera)
  function enhanceBarkMaterial(mat, opts = {}) {
    if (!mat) return;
    const isPalm = !!opts.palm;
    mat.customProgramCacheKey = () => 'peyrano-bark-v1-' + (isPalm ? 'p' : 'w');
    mat.onBeforeCompile = shader => {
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
          ${isPalm
            ? `float rings = sin(vRealPos.y * 14.0 + rNoise(vRealPos.xz * 4.5) * 2.4) * 0.5;
               float fib = rNoise(vec2((vRealPos.x + vRealPos.z) * 10.0, vRealPos.y * 4.0)) - 0.5;
               diffuseColor.rgb *= 1.0 + (rings * 0.14 + fib * 0.12) * fBark;`
            : `float groove = rFbm2(vec2((vRealPos.x + vRealPos.z) * 5.2, vRealPos.y * 1.15)) - 0.5;
               float grain = rNoise(vec2((vRealPos.x - vRealPos.z) * 15.0, vRealPos.y * 3.0)) - 0.5;
               diffuseColor.rgb *= 1.0 + (groove * 0.28 + grain * 0.16) * fBark;`}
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
    mat.customProgramCacheKey = () => 'peyrano-foliage-v1-' + key;
    mat.onBeforeCompile = shader => {
      shader.uniforms.uTime = uTime;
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
          vec2 lp = vRealPos.xz + vec2(vRealPos.y * 0.72, -vRealPos.y * 0.58);
          float cl = rNoise(lp * 3.4) - 0.5;
          float micro = rNoise(lp * 8.6) - 0.5;
          float nY = clamp(vRealNrm.y, -1.0, 1.0);
          float crownAO = mix(0.80, 1.12, smoothstep(-0.65, 0.85, nY));
          diffuseColor.rgb *= crownAO * (1.0 + (cl * 0.22 + micro * 0.14) * fLeaf);
          diffuseColor.rgb += vec3(0.022, 0.024, 0.008) * max(0.0, nY) * max(0.0, cl) * fLeaf;`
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
