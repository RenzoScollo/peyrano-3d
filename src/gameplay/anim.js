// Procedural character animations (Idle, Walk, Run, Jump/Fall/Land, Guard, Unarmed/Melee Punch & Kick, Prone)
// Shared by the local player and remote multiplayer avatars.
export const PUNCH_DUR = 0.36;
export const KICK_DUR = 0.44;

export function createAnimState() {
  return {
    phase: 0,
    idleT: Math.random() * 10,
    moveW: 0,
    runW: 0,
    airW: 0,
    guardW: 0,
    tiredW: 0,
    landT: 0,
    landAmp: 0,
    wasGround: true,
    prevVy: 0,
    jumpDir: 1,
    punchSide: 1,
    crawlPhase: 0,
    crawlW: 0,
  };
}

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a, b, k) => a + (b - a) * k;
const expBlend = (cur, target, rate, dt) => cur + (target - cur) * (1 - Math.exp(-rate * dt));

export function animateAvatar(av, st, dt, opts = {}) {
  const stepDt = Math.min(Math.max(dt || 0, 0), 0.05);
  const pos = opts.pos;
  const facing = opts.facing || 0;
  const speed = Math.abs(opts.speed || 0);
  const vy = opts.vy || 0;
  const onGround = opts.onGround !== false;
  const proneK = clamp(opts.proneK || 0, 0, 1);
  const ps = proneK * proneK * (3 - 2 * proneK);
  const rootK = 1 - ps;

  // Touchdown / takeoff edge detection
  if (!st.wasGround && onGround) {
    st.landT = 0.22;
    st.landAmp = clamp(-st.prevVy / 10, 0.35, 1);
  } else if (st.wasGround && !onGround) {
    st.jumpDir = -st.jumpDir;
  }
  st.wasGround = onGround;
  st.prevVy = vy;
  if (st.landT > 0) st.landT = Math.max(0, st.landT - stepDt);

  // Frame-rate independent blend weights
  const targetMove = onGround ? clamp((speed - 0.15) / 3.6, 0, 1) : 0;
  const targetRun = (onGround && (opts.run ? speed > 4.6 : speed > 5.8)) ? clamp((speed - 4.4) / 4.2, 0, 1) : 0;
  st.moveW = expBlend(st.moveW, targetMove, 11, stepDt);
  st.runW = expBlend(st.runW, targetRun, 9, stepDt);
  st.airW = expBlend(st.airW, onGround ? 0 : 1, 15, stepDt);
  st.guardW = expBlend(st.guardW, (opts.guard && onGround && proneK < 0.1) ? 1 : 0, 14, stepDt);
  const tiredTarget = (opts.tired && onGround && proneK < 0.1 && !opts.guard) ? 1 : 0;
  st.tiredW = expBlend(st.tiredW, tiredTarget, tiredTarget ? 7 : 5.5, stepDt);

  const aw = st.airW;
  const idleW = Math.max(0, 1 - st.moveW) * (1 - aw);
  const locoW = st.moveW * (1 - aw);
  const r = st.runW;

  st.idleT += stepDt;
  if (onGround && speed > 0.15) {
    st.phase += stepDt * (speed * (2.15 - 0.80 * r));
  }

  // Ground pose accumulators (Idle + Walk/Run)
  let bodyY = 0, bodyZ = 0, bodyScaleY = 1, bodyYRot = 0;
  let gX = 0, gZ = 0, yOff = 0;
  let headX = 0, headY = 0, headZ = 0;
  let legLX = 0, legLY = 0, legLZ = 0;
  let legRX = 0, legRY = 0, legRZ = 0;
  let kneeLX = 0, kneeRX = 0;
  let armLX = 0, armLZ = 0, elbowLX = 0;
  let armRX = 0, armRZ = 0, elbowRX = 0;

  // 1. Idle (breathing anchored at y=0, natural upper-body sway & arm hang, gentle gaze)
  if (idleW > 0.001) {
    const br = Math.sin(st.idleT * 2.1);
    const sway = Math.sin(st.idleT * 0.72);
    bodyScaleY += br * 0.016 * idleW;
    armLZ += (0.06 + br * 0.022) * idleW;
    armRZ += (-0.06 - br * 0.022) * idleW;
    elbowLX += (-0.16 - br * 0.045) * idleW;
    elbowRX += (-0.16 - br * 0.045) * idleW;
    armLX += sway * 0.04 * idleW;
    armRX -= sway * 0.04 * idleW;
    const lookMul = opts.hasWeapon ? 0.3 : 1;
    headY += (Math.sin(st.idleT * 0.55) * 0.14 + Math.sin(st.idleT * 0.23) * 0.08) * lookMul * idleW;
    headX += (-0.02 + Math.sin(st.idleT * 1.05) * 0.035) * idleW;
    headZ += Math.sin(st.idleT * 0.41) * 0.035 * idleW;
  }

  // 2. Elaborate Walk & Improved Run
  if (locoW > 0.001) {
    const legAmp = 0.62 + 0.24 * r;
    const armAmp = 0.52 + 0.26 * r;

    const aL = st.phase, sL = Math.sin(aL), cL = Math.cos(aL);
    const aR = st.phase + Math.PI, sR = Math.sin(aR), cR = Math.cos(aR);

    legLX += (sL * legAmp - (0.04 + 0.08 * r) * Math.max(0, -sL)) * locoW;
    kneeLX += ((0.08 + 0.06 * r) + Math.max(0, cL) * (0.42 + 0.26 * r) + Math.max(0, sL) * (0.16 + 0.22 * r)) * locoW;

    legRX += (sR * legAmp - (0.04 + 0.08 * r) * Math.max(0, -sR)) * locoW;
    kneeRX += ((0.08 + 0.06 * r) + Math.max(0, cR) * (0.42 + 0.26 * r) + Math.max(0, sR) * (0.16 + 0.22 * r)) * locoW;

    const saL = Math.sin(aR), fwdL = Math.max(0, -saL);
    const saR = Math.sin(aL), fwdR = Math.max(0, -saR);

    armLX += (saL * armAmp - 0.08 * r) * locoW;
    elbowLX += (-(0.16 + 0.44 * r) - fwdL * (0.28 + 0.14 * r)) * locoW;
    armLZ += (0.07 + 0.03 * r - fwdL * (0.02 + 0.03 * r)) * locoW;

    armRX += (saR * armAmp - 0.08 * r) * locoW;
    elbowRX += (-(0.16 + 0.44 * r) - fwdR * (0.28 + 0.14 * r)) * locoW;
    armRZ -= (0.07 + 0.03 * r - fwdR * (0.02 + 0.03 * r)) * locoW;

    yOff += (Math.abs(cL) * (0.045 + 0.03 * r) - (0.01 + 0.015 * r)) * locoW;
    gX += (0.04 + 0.095 * r) * locoW;
    gZ += sL * (0.022 + 0.018 * r) * locoW;

    if (!opts.hasWeapon) {
      const tw = sL * (0.045 + 0.045 * r) * locoW;
      bodyYRot += tw;
      legLY -= tw * 0.85;
      legRY -= tw * 0.85;
      headY -= tw * 0.75;
    }

    headX += (-0.02 - 0.07 * r + Math.abs(cL) * 0.02) * locoW;
    headZ -= sL * (0.018 + 0.014 * r) * locoW;
  }

  // 3. Improved Jump / Apex / Fall
  if (aw > 0.001) {
    const u = clamp(vy / 6.5, -1, 1);
    const asc = Math.max(0, u);
    const desc = Math.max(0, -u);
    const apex = 1 - Math.abs(u);
    const leadIsLeft = st.jumpDir > 0;

    const jLegLead = -0.82 * asc - 0.45 * apex - 0.24 * desc;
    const jKneeLead = 1.05 * asc + 0.72 * apex + 0.36 * desc;
    const jLegTrail = 0.34 * asc - 0.22 * apex + 0.12 * desc;
    const jKneeTrail = 0.34 * asc + 0.62 * apex + 0.30 * desc;

    const jLegL = leadIsLeft ? jLegLead : jLegTrail;
    const jLegR = leadIsLeft ? jLegTrail : jLegLead;
    const jKneeL = leadIsLeft ? jKneeLead : jKneeTrail;
    const jKneeR = leadIsLeft ? jKneeTrail : jKneeLead;

    const jArmL = (leadIsLeft ? -1.25 : -1.65) * asc - 1.15 * apex - 2.15 * desc;
    const jArmR = (leadIsLeft ? -1.65 : -1.25) * asc - 1.15 * apex - 2.15 * desc;
    const jArmZ = 0.24 * asc + 0.46 * apex + 0.42 * desc;
    const jElbow = -(0.65 * asc + 0.55 * apex + 0.35 * desc);

    const jGX = 0.12 * asc - 0.06 * desc;
    const jHeadX = -0.10 * asc + 0.16 * desc;

    legLX = lerp(legLX, jLegL, aw);
    legRX = lerp(legRX, jLegR, aw);
    kneeLX = lerp(kneeLX, jKneeL, aw);
    kneeRX = lerp(kneeRX, jKneeR, aw);
    armLX = lerp(armLX, jArmL, aw);
    armRX = lerp(armRX, jArmR, aw);
    armLZ = lerp(armLZ, jArmZ, aw);
    armRZ = lerp(armRZ, -jArmZ, aw);
    elbowLX = lerp(elbowLX, jElbow, aw);
    elbowRX = lerp(elbowRX, jElbow, aw);
    gX = lerp(gX, jGX, aw);
    gZ = lerp(gZ, 0, aw);
    headX = lerp(headX, jHeadX, aw);
    headY = lerp(headY, 0, aw);
    headZ = lerp(headZ, 0, aw);
    bodyYRot = lerp(bodyYRot, 0, aw);
    legLY = lerp(legLY, 0, aw);
    legRY = lerp(legRY, 0, aw);
    yOff = lerp(yOff, 0, aw);
  }

  // Landing compression impulse
  if (st.landT > 0 && onGround) {
    const lc = Math.sin((st.landT / 0.22) * Math.PI) * st.landAmp;
    kneeLX += 0.58 * lc;
    kneeRX += 0.58 * lc;
    legLX -= 0.32 * lc;
    legRX -= 0.32 * lc;
    yOff -= 0.14 * lc;
    gX += 0.13 * lc;
    armLZ += 0.16 * lc;
    armRZ -= 0.16 * lc;
    elbowLX -= 0.25 * lc;
    elbowRX -= 0.25 * lc;
  }

  // Exhausted / Tired (out of stamina: panting, slouched torso, drooping arms; recovers smoothly)
  const tw = st.tiredW * (1 - aw);
  if (tw > 0.001) {
    const pant = Math.sin(st.idleT * 6.8);
    const ti = idleW * tw;
    if (ti > 0.001) {
      gX = lerp(gX, 0.26 + pant * 0.045, ti);
      bodyScaleY += pant * 0.028 * ti;
      headX = lerp(headX, 0.30 + pant * 0.06, ti);
      headY *= 1 - ti * 0.7;
      headZ = lerp(headZ, Math.sin(st.idleT * 1.7) * 0.045, ti);
      if (!opts.hasWeapon) {
        armLX = lerp(armLX, -0.46 - pant * 0.05, ti);
        armRX = lerp(armRX, -0.46 - pant * 0.05, ti);
        armLZ = lerp(armLZ, 0.16 + pant * 0.02, ti);
        armRZ = lerp(armRZ, -0.16 - pant * 0.02, ti);
        elbowLX = lerp(elbowLX, -0.34 + pant * 0.04, ti);
        elbowRX = lerp(elbowRX, -0.34 + pant * 0.04, ti);
      }
    }
    const tl = locoW * tw;
    if (tl > 0.001) {
      gX += (0.14 + pant * 0.025) * tl;
      gZ += Math.sin(st.phase) * 0.022 * tl;
      bodyScaleY += pant * 0.02 * tl;
      headX += (0.22 + pant * 0.04) * tl;
      if (!opts.hasWeapon) {
        armLX = lerp(armLX, armLX * 0.65 - 0.16, tl);
        armRX = lerp(armRX, armRX * 0.65 - 0.16, tl);
        elbowLX = lerp(elbowLX, -0.22, tl * 0.6);
        elbowRX = lerp(elbowRX, -0.22, tl * 0.6);
      }
    }
  }

  // Fighting guard stance (aiming with fists): raised fists, angled orthodox torso, grounded feet
  const gw = st.guardW * (1 - aw);
  if (gw > 0.001) {
    const gb = Math.sin(st.idleT * 4.4);
    bodyYRot = lerp(bodyYRot, -0.44, gw);
    headY = lerp(headY, 0.38, gw);
    headX = lerp(headX, 0.05, gw);
    bodyScaleY += gb * 0.01 * idleW * gw;

    const gLegSt = idleW * gw;
    if (gLegSt > 0.001) {
      legLY = lerp(legLY, 0.22, gLegSt);
      legRY = lerp(legRY, 0.22, gLegSt);
      legLX = lerp(legLX, -0.08, gLegSt);
      legRX = lerp(legRX, 0.08, gLegSt);
      legLZ = lerp(legLZ, 0.05, gLegSt);
      legRZ = lerp(legRZ, -0.05, gLegSt);
    }

    armLX = lerp(armLX, -1.25 + gb * 0.05, gw);
    armLZ = lerp(armLZ, 0.12, gw);
    elbowLX = lerp(elbowLX, -1.35 - gb * 0.04, gw);

    armRX = lerp(armRX, -1.02 - gb * 0.05, gw);
    armRZ = lerp(armRZ, -0.14, gw);
    elbowRX = lerp(elbowRX, -1.55 + gb * 0.04, gw);
  }

  // 4. Front Snap Kick ("patadita") OR Punch / Melee Attack
  const pt = opts.punchT ?? 9;
  if (opts.punchKind === 'kick' && pt < KICK_DUR) {
    const p = clamp(pt / KICK_DUR, 0, 1);
    let kw = p < 0.12 ? p / 0.12 : p > 0.68 ? Math.max(0, 1 - (p - 0.68) / 0.32) : 1;
    kw = kw * kw * (3 - 2 * kw);

    let kLeg = 0, kKnee = 0, kLean = 0, kTwist = 0, snap = 0;
    if (p < 0.24) {
      const c = Math.sin((p / 0.24) * (Math.PI / 2));
      kLeg = -1.15 * c;
      kKnee = 1.45 * c;
      kLean = -0.08 * c;
      kTwist = 0.10 * c;
      snap = 0;
    } else if (p < 0.52) {
      const e = 1 - Math.pow(1 - (p - 0.24) / 0.28, 3);
      kLeg = lerp(-1.15, -1.34, e);
      kKnee = lerp(1.45, 0.08, e);
      kLean = lerp(-0.08, -0.17, e);
      kTwist = lerp(0.10, 0.26, e);
      snap = e;
    } else {
      const u = (p - 0.52) / 0.48;
      const re = Math.sin(u * Math.PI);
      kLeg = lerp(-1.34, 0, u * u);
      kKnee = lerp(0.08, 0, u) + 0.65 * re * (1 - u);
      kLean = lerp(-0.17, 0, u);
      kTwist = lerp(0.26, 0, u);
      snap = 1 - u;
    }

    legRX = lerp(legRX, kLeg, kw);
    kneeRX = lerp(kneeRX, kKnee, kw);
    legRZ = lerp(legRZ, -0.06, kw);

    legLX = lerp(legLX, 0.04, kw);
    kneeLX = lerp(kneeLX, 0.08, kw);
    legLY = lerp(legLY, -kTwist * 0.9, kw);

    gX = lerp(gX, kLean, kw);
    bodyYRot = lerp(bodyYRot, kTwist, kw);
    headY = lerp(headY, -kTwist * 0.85, kw);
    headX = lerp(headX, 0.08, kw);

    armLX = lerp(armLX, -1.15, kw);
    armLZ = lerp(armLZ, -0.24, kw);
    elbowLX = lerp(elbowLX, -1.35, kw);
    armRX = lerp(armRX, lerp(-0.85, 0.22, snap), kw);
    armRZ = lerp(armRZ, -0.22, kw);
    elbowRX = lerp(elbowRX, lerp(-1.45, -0.65, snap), kw);
  } else if (opts.punchKind !== 'kick' && pt < PUNCH_DUR) {
    const p = clamp(pt / PUNCH_DUR, 0, 1);
    const side = opts.melee ? 1 : (opts.punchSide || 1);
    let pw = p < 0.10 ? p / 0.10 : p > 0.52 ? Math.max(0, 1 - (p - 0.52) / 0.48) : 1;
    pw = pw * pw * (3 - 2 * pw);

    let strike = 0;
    if (p < 0.18) {
      strike = -0.45 * Math.sin((p / 0.18) * (Math.PI / 2));
    } else if (p < 0.46) {
      const k = (p - 0.18) / 0.28;
      const e = 1 - Math.pow(1 - k, 3);
      strike = -0.45 + 1.45 * e;
    } else {
      const k = (p - 0.46) / 0.54;
      strike = Math.cos(k * Math.PI * 0.5);
    }

    const punchTorsoY = (opts.melee ? 0.56 : 0.48) * strike * side;
    bodyYRot += punchTorsoY;
    legLY -= punchTorsoY * 0.85;
    legRY -= punchTorsoY * 0.85;
    headY -= punchTorsoY * 0.75;
    bodyZ += Math.max(0, strike) * 0.08;
    gX += Math.max(0, strike) * 0.12;

    const tStr = clamp((strike + 0.45) / 1.45, 0, 1);
    if (!opts.melee) {
      const sArmX = 0.42 + (-1.68 - 0.42) * tStr;
      const sElbowX = -1.35 + (-0.14 + 1.35) * tStr;
      const sArmZ = 0.20 * side * Math.max(0, strike);
      const gArmX = -1.05;
      const gElbowX = -1.45;
      const gArmZ = -0.28 * side;

      if (side > 0) {
        armRX = lerp(armRX, sArmX, pw);
        armRZ = lerp(armRZ, sArmZ, pw);
        elbowRX = lerp(elbowRX, sElbowX, pw);
        armLX = lerp(armLX, gArmX, pw);
        armLZ = lerp(armLZ, gArmZ, pw);
        elbowLX = lerp(elbowLX, gElbowX, pw);
      } else {
        armLX = lerp(armLX, sArmX, pw);
        armLZ = lerp(armLZ, sArmZ, pw);
        elbowLX = lerp(elbowLX, sElbowX, pw);
        armRX = lerp(armRX, gArmX, pw);
        armRZ = lerp(armRZ, gArmZ, pw);
        elbowRX = lerp(elbowRX, gElbowX, pw);
      }
    } else {
      // Melee weapon is parented to armR, keep elbowR.rotation.x = 0 so the weapon stays aligned with the hand
      const mArmX = -2.25 + (-0.55 + 2.25) * tStr;
      const mArmZ = -0.52 + (0.36 + 0.52) * tStr;
      armRX = lerp(armRX, mArmX, pw);
      armRZ = lerp(armRZ, mArmZ, pw);
      elbowRX = lerp(elbowRX, 0, pw);
      armLX = lerp(armLX, -0.75, pw);
      armLZ = lerp(armLZ, 0.26, pw);
      elbowLX = lerp(elbowLX, -1.15, pw);
    }
  }

  // 5. Prone (cuerpo a tierra): transition arc, floor-safe idle, crawl, air dive & slide
  let backOff = 0;
  if (proneK > 0.005) {
    const crawling = onGround && !opts.diveSlide && speed > 0.12;
    st.crawlW = expBlend(st.crawlW, crawling ? clamp(speed / 1.5, 0, 1) : 0, 10, stepDt);
    if (crawling) st.crawlPhase += stepDt * (3.2 + speed * 2.1);

    let pPitch, pY, pBack, pRoll = 0, pTwist = 0, pBodyScaleY = 1;
    let pArmL, pArmR, pElbowL, pElbowR, pArmLZ, pArmRZ;
    let pLegL, pLegR, pKneeL, pKneeR, pLegLZ, pLegRZ;
    let pHeadX, pHeadY = 0, pHeadZ = 0;

    if (!onGround) {
      pPitch = Math.PI / 2 + clamp(-vy * 0.05, -0.24, 0.18);
      pY = 0.24;
      pBack = 0.62;
      pArmL = -2.95; pArmR = -2.95;
      pElbowL = -0.18; pElbowR = -0.18;
      pArmLZ = 0.20; pArmRZ = -0.20;
      pLegL = 0.12; pLegR = 0.20;
      pKneeL = 0.24; pKneeR = 0.30;
      pLegLZ = 0.08; pLegRZ = -0.08;
      pHeadX = -0.95;
    } else if (opts.diveSlide) {
      pPitch = Math.PI / 2 - 0.06;
      pY = 0.175;
      pBack = 0.62;
      pArmL = -2.46; pArmR = -2.46;
      pElbowL = -0.62; pElbowR = -0.62;
      pArmLZ = 0.26; pArmRZ = -0.26;
      pLegL = 0.10; pLegR = 0.16;
      pKneeL = 0.32; pKneeR = 0.36;
      pLegLZ = 0.10; pLegRZ = -0.10;
      pHeadX = -0.94;
    } else {
      const cw = st.crawlW, ci = 1 - cw;
      const br = Math.sin(st.idleT * 2.0);
      const cp = st.crawlPhase, sc = Math.sin(cp), cc = Math.cos(cp);
      const reachL = Math.max(0, sc), reachR = Math.max(0, -sc);
      const pushL = Math.max(0, -sc), pushR = Math.max(0, sc);

      pPitch = Math.PI / 2 - 0.06 - 0.005 * br * ci - 0.015 * cw;
      pY = 0.162 + 0.018 * cw + 0.008 * Math.abs(cc) * cw;
      pBack = 0.60;
      pRoll = sc * 0.045 * cw;
      pTwist = sc * 0.07 * cw;
      pBodyScaleY = 1 + br * 0.006 * ci;

      const flatArm = -Math.PI / 2 - pPitch;
      pArmL = -2.48 - reachL * 0.34 * cw + pushL * 0.04 * cw;
      pArmR = -2.48 - reachR * 0.34 * cw + pushR * 0.04 * cw;
      pElbowL = flatArm - pArmL - reachL * 0.06 * cw;
      pElbowR = flatArm - pArmR - reachR * 0.06 * cw;
      pArmLZ = 0.24 + 0.12 * cw + pushL * 0.10 * cw - reachL * 0.06 * cw;
      pArmRZ = -(0.24 + 0.12 * cw + pushR * 0.10 * cw - reachR * 0.06 * cw);

      pLegL = 0.07 + pushL * 0.09 * cw;
      pLegR = 0.07 + pushR * 0.09 * cw;
      pKneeL = 0.16 + pushL * 0.42 * cw + Math.max(0, -cc) * 0.10 * cw;
      pKneeR = 0.16 + pushR * 0.42 * cw + Math.max(0, cc) * 0.10 * cw;
      pLegLZ = 0.08 + pushL * 0.16 * cw;
      pLegRZ = -(0.08 + pushR * 0.16 * cw);

      pHeadX = -0.98 + br * 0.025 * ci + Math.abs(sc) * 0.03 * cw;
      pHeadY = (Math.sin(st.idleT * 0.52) * 0.14 * (opts.hasWeapon ? 0.3 : 1)) * ci - pTwist * 0.75;
      pHeadZ = -pRoll * 0.7;
    }

    const mid = Math.sin(proneK * Math.PI);
    yOff = lerp(yOff, pY, ps) + (onGround ? 0.13 * mid : 0);
    gX = lerp(gX, pPitch, ps);
    gZ = lerp(gZ, pRoll, ps);
    bodyYRot = lerp(bodyYRot, pTwist, ps);
    bodyScaleY = lerp(bodyScaleY, pBodyScaleY, ps);
    legLY = lerp(legLY, 0, ps);
    legRY = lerp(legRY, 0, ps);
    legLX = lerp(legLX, pLegL, ps);
    legRX = lerp(legRX, pLegR, ps);
    legLZ = lerp(legLZ, pLegLZ, ps);
    legRZ = lerp(legRZ, pLegRZ, ps);
    kneeLX = lerp(kneeLX, pKneeL, ps) + (onGround ? 0.62 * mid : 0);
    kneeRX = lerp(kneeRX, pKneeR, ps) + (onGround ? 0.62 * mid : 0);
    armLX = lerp(armLX, pArmL, ps);
    armRX = lerp(armRX, pArmR, ps);
    armLZ = lerp(armLZ, pArmLZ, ps);
    armRZ = lerp(armRZ, pArmRZ, ps);
    elbowLX = lerp(elbowLX, pElbowL, ps);
    elbowRX = lerp(elbowRX, pElbowR, ps);
    headX = lerp(headX, pHeadX, ps);
    headY = lerp(headY, pHeadY, ps);
    headZ = lerp(headZ, pHeadZ, ps);
    backOff = pBack * ps;
  } else {
    st.crawlW = 0;
  }

  // Apply finalized joint transforms
  if (av.body) {
    av.body.position.set(0, bodyY * rootK, bodyZ * rootK);
    av.body.rotation.set(0, bodyYRot, 0);
    av.body.scale.set(1, bodyScaleY, 1);
  }
  av.legL.rotation.set(legLX, legLY, legLZ);
  av.legR.rotation.set(legRX, legRY, legRZ);
  if (av.kneeL) av.kneeL.rotation.x = kneeLX;
  if (av.kneeR) av.kneeR.rotation.x = kneeRX;

  av.armL.rotation.set(armLX, 0, armLZ);
  av.armR.rotation.set(opts.hasRpg ? -1.42 : armRX, 0, opts.hasRpg ? 0 : armRZ);
  if (av.elbowL) av.elbowL.rotation.x = elbowLX;
  if (av.elbowR) av.elbowR.rotation.x = opts.hasRpg ? 0 : elbowRX;

  if (av.head) {
    av.head.rotation.set(headX, headY, headZ);
  }

  if (pos) {
    av.g.position.set(pos.x - Math.sin(facing) * backOff, pos.y + yOff, pos.z - Math.cos(facing) * backOff);
  }
  av.g.rotation.set(gX, facing, gZ + (opts.lean || 0));
}
