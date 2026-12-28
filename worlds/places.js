import * as THREE from 'three';

function mk(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/* ---------------- shared helpers ---------------- */

export function starfield(count = 420, radius = 46, color = 0xa8ccff, size = 0.22) {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = radius * (0.45 + Math.random() * 0.55);
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pos[i * 3 + 1] = Math.abs(r * Math.cos(ph)) * 0.6 - 2;
    pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color, size, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending });
  return new THREE.Points(geo, mat);
}

export function boardTex(makeCanvas, { w = 1024, h = 512, accent = '#4be3ff', eyebrow = '', title = '', lines = [], foot = '', align = 'left' }) {
  return makeCanvas(w, h, (ctx) => {
    ctx.fillStyle = '#05080f';
    ctx.fillRect(0, 0, w, h);
    const grd = ctx.createLinearGradient(0, 0, w, h);
    grd.addColorStop(0, 'rgba(40,70,120,.28)');
    grd.addColorStop(1, 'rgba(4,6,14,.05)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = accent;
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 1;
    for (let x = 38; x < w - 20; x += 48) { ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x, h - 20); ctx.stroke(); }
    for (let y = 38; y < h - 20; y += 48) { ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(w - 20, y); ctx.stroke(); }
    ctx.globalAlpha = 1;
    const ax = align === 'center' ? w / 2 : 64;
    ctx.textAlign = align === 'center' ? 'center' : 'left';
    if (eyebrow) {
      ctx.fillStyle = accent;
      ctx.font = '600 26px ui-monospace, Menlo, monospace';
      ctx.fillText(eyebrow, ax, 88);
    }
    if (title) {
      ctx.fillStyle = '#f3f7ff';
      const size = title.split('\n').length > 1 ? 68 : 78;
      ctx.font = `800 ${size}px -apple-system, Helvetica, sans-serif`;
      title.split('\n').forEach((ln, i) => ctx.fillText(ln, ax, 178 + i * 76));
    }
    let yy = title ? 178 + title.split('\n').length * 76 + 10 : 150;
    ctx.fillStyle = '#b9c8e2';
    ctx.font = '500 27px -apple-system, Helvetica, sans-serif';
    for (const ln of lines) {
      ctx.fillText(ln, ax, yy);
      yy += 42;
    }
    if (foot) {
      ctx.fillStyle = accent;
      ctx.font = '600 24px ui-monospace, Menlo, monospace';
      ctx.fillText(foot, ax, h - 48);
    }
  });
}

export function boardMesh(makeCanvas, opts, { w = 3.2, h = 1.6 } = {}) {
  const tex = boardTex(makeCanvas, opts);
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
}

export function facadeTex(makeCanvas, { wall = '#1c2836', rows = 2, cols = 8, lit = 0.55, accent = '#ffcf8a' } = {}) {
  return makeCanvas(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,.03)';
    for (let y = 0; y < h; y += 22) ctx.fillRect(0, y, w, 2);
    const padX = 46, padY = 40;
    const cw = (w - padX * 2) / cols, ch = (h - padY * 2) / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = padX + c * cw + cw * 0.18, y = padY + r * ch + ch * 0.18;
        const ww = cw * 0.64, wh = ch * 0.6;
        const on = Math.random() < lit;
        ctx.fillStyle = on ? accent : '#0b1220';
        ctx.globalAlpha = on ? 0.9 : 0.55;
        ctx.fillRect(x, y, ww, wh);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(220,235,255,.22)';
        ctx.lineWidth = 3;
        ctx.strokeRect(x, y, ww, wh);
        ctx.beginPath(); ctx.moveTo(x + ww / 2, y); ctx.lineTo(x + ww / 2, y + wh); ctx.stroke();
      }
    }
  });
}

export function bookWallTex(makeCanvas) {
  return makeCanvas(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#120f0c';
    ctx.fillRect(0, 0, w, h);
    const colors = ['#7c3b2e', '#2f4a63', '#3f6b4a', '#7a6632', '#5a3b6b', '#8a4b2a', '#28526b', '#6b2f3f', '#3d5a3a'];
    for (let row = 0; row < 5; row++) {
      const y0 = row * (h / 5) + 12;
      const shelfH = h / 5 - 20;
      ctx.fillStyle = '#241a12';
      ctx.fillRect(0, y0 + shelfH, w, 8);
      let x = 6;
      while (x < w - 8) {
        const bw = 10 + Math.random() * 16;
        const bh = shelfH * (0.62 + Math.random() * 0.34);
        ctx.fillStyle = colors[Math.floor(Math.random() * colors.length)];
        ctx.fillRect(x, y0 + shelfH - bh, bw, bh);
        ctx.fillStyle = 'rgba(255,255,255,.10)';
        ctx.fillRect(x + 2, y0 + shelfH - bh + 6, bw - 4, 3);
        x += bw + 2;
      }
    }
  });
}

/* ---------------- the person ---------------- */

export function makePerson({ hoodie = 0x24324b, pose = 'type', headset = true, skin = 0xb98b6a, rotate = 0, standing = false } = {}) {
  const group = new THREE.Group();
  const fabricMat = new THREE.MeshStandardMaterial({ color: hoodie, roughness: 0.92 });
  const fabricDark = new THREE.MeshStandardMaterial({ color: new THREE.Color(hoodie).multiplyScalar(0.74), roughness: 0.94 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.66 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x100e0e, roughness: 0.5 });
  const bandMat = new THREE.MeshStandardMaterial({ color: 0x161a24, roughness: 0.42, metalness: 0.35 });

  const put = (m) => { m.castShadow = true; m.receiveShadow = true; group.add(m); return m; };
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return put(m); };
  const limb = (a, b, radius, mat) => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
    const d = vb.clone().sub(va);
    const len = Math.max(0.01, d.length() - radius * 2);
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(radius, len, 6, 12), mat);
    m.position.copy(va).add(vb).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    return put(m);
  };

  /* hooded torso */
  const pts = [
    new THREE.Vector2(0.115, 0.60), new THREE.Vector2(0.20, 0.60),
    new THREE.Vector2(0.212, 0.70), new THREE.Vector2(0.216, 0.84),
    new THREE.Vector2(0.205, 0.93), new THREE.Vector2(0.178, 1.0),
    new THREE.Vector2(0.126, 1.05), new THREE.Vector2(0.07, 1.085),
    new THREE.Vector2(0.05, 1.10),
  ];
  const hoodieMesh = add(new THREE.LatheGeometry(pts, 30), fabricMat, 0, 0, 0);
  hoodieMesh.scale.set(1.12, 1, 0.7);
  const hem = add(new THREE.TorusGeometry(0.198, 0.013, 8, 30), fabricDark, 0, 0.605, 0);
  hem.rotation.x = Math.PI / 2; hem.scale.set(1.12, 0.7, 1);
  const collar = add(new THREE.TorusGeometry(0.062, 0.016, 8, 22), fabricDark, 0, 1.095, 0);
  collar.rotation.x = Math.PI / 2; collar.scale.set(1, 0.7, 1);
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.005, 0.005, 0.12, 6), fabricDark, s * 0.028, 1.02, -0.15);
  add(new THREE.SphereGeometry(0.2, 20, 14), fabricDark, 0, 0.63, 0.02).scale.set(1.12, 0.65, 0.85);
  add(new THREE.CylinderGeometry(0.045, 0.052, 0.09, 16), skinMat, 0, 1.09, 0);
  const hoodBack = add(new THREE.SphereGeometry(0.135, 18, 14), fabricDark, 0, 1.03, 0.085);
  hoodBack.scale.set(1.05, 0.62, 0.55);
  const hoodRoll = add(new THREE.TorusGeometry(0.108, 0.028, 12, 24), fabricMat, 0, 1.085, 0);
  hoodRoll.rotation.x = Math.PI / 2 - 0.22;

  /* head */
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.195, 0);
  group.add(headGroup);
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.112, 28, 22), skinMat);
  headMesh.position.set(0, 0.012, -0.005);
  headMesh.scale.set(0.94, 1.07, 0.98);
  headMesh.castShadow = true;
  headGroup.add(headMesh);
  const hairBase = new THREE.Mesh(new THREE.SphereGeometry(0.119, 26, 20), hairMat);
  hairBase.position.set(0, 0.024, 0.012);
  hairBase.scale.set(0.96, 1.04, 0.98);
  hairBase.castShadow = true;
  headGroup.add(hairBase);
  for (let i = 0; i < 40; i++) {
    const a = Math.PI * (0.08 + Math.random() * 0.84);
    const b = 0.15 + Math.random() * 1.15;
    const r = 0.108;
    const clump = new THREE.Mesh(new THREE.SphereGeometry(0.022 + Math.random() * 0.014, 10, 8), hairMat);
    clump.position.set(Math.cos(a) * Math.sin(b) * r, Math.cos(b) * r + 0.02, Math.abs(Math.sin(a) * Math.sin(b)) * r * 0.9 + 0.012);
    clump.scale.set(1.15, 0.7 + Math.random() * 0.45, 1);
    clump.castShadow = true;
    headGroup.add(clump);
  }
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), skinMat);
    ear.position.set(s * 0.103, 0.008, 0.004);
    ear.scale.set(0.45, 1, 0.7);
    headGroup.add(ear);
  }
  /* face: eyes, brows, nose, mouth (the head looks toward -z) */
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.016, 14, 12), new THREE.MeshStandardMaterial({ color: 0xf1f0ec, roughness: 0.35 }));
    eye.position.set(s * 0.038, 0.014, -0.096);
    eye.scale.set(1, 1.05, 0.9);
    headGroup.add(eye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 12, 10), new THREE.MeshBasicMaterial({ color: 0x1a120c }));
    pupil.position.set(s * 0.038, 0.013, -0.109);
    headGroup.add(pupil);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.005, 0.006), hairMat);
    brow.position.set(s * 0.038, 0.046, -0.099);
    brow.rotation.z = s * -0.12;
    headGroup.add(brow);
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 8), skinMat);
  nose.position.set(0, -0.008, -0.108);
  nose.scale.set(0.8, 1.05, 0.9);
  headGroup.add(nose);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.005, 0.005), new THREE.MeshStandardMaterial({ color: 0x6a3a32, roughness: 0.6 }));
  mouth.position.set(0, -0.05, -0.1);
  headGroup.add(mouth);
  for (const f of [[-0.06, 0.08, -0.07], [-0.02, 0.095, -0.085], [0.02, 0.095, -0.085], [0.06, 0.08, -0.07]]) {
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), hairMat);
    tuft.position.set(f[0], f[1], f[2]);
    tuft.scale.set(1.1, 0.8, 0.9);
    headGroup.add(tuft);
  }

  /* headset */
  if (headset) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.018, 10, 26), bandMat);
    band.position.set(0, 0.02, 0.0);
    band.rotation.x = Math.PI / 2 - 0.3;
    headGroup.add(band);
    for (const s of [-1, 1]) {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.035, 18), bandMat);
      cup.position.set(s * 0.128, -0.012, 0.012);
      cup.rotation.z = Math.PI / 2;
      headGroup.add(cup);
    }
  }

  /* arms per pose */
  const poses = {
    type: [[-0.2, 0.97, 0], [-0.27, 0.8, -0.2], [-0.17, 0.78, -0.44]],
    read: [[-0.2, 0.97, 0], [-0.27, 0.82, -0.14], [-0.12, 0.91, -0.28]],
    phone: [[-0.2, 0.97, 0], [-0.27, 0.82, -0.12], [-0.09, 0.87, -0.28]],
    idle: [[-0.2, 0.97, 0], [-0.25, 0.76, -0.08], [-0.2, 0.6, -0.26]],
  };
  const p = poses[pose] || poses.type;
  const hands = [];
  for (const s of [-1, 1]) {
    const sh = [p[0][0] * s, p[0][1], p[0][2]];
    const el = [p[1][0] * s, p[1][1], p[1][2]];
    const hd = [p[2][0] * s, p[2][1], p[2][2]];
    add(new THREE.SphereGeometry(0.078, 14, 12), fabricMat, sh[0], sh[1], sh[2]);
    limb(sh, el, 0.054, fabricMat);
    limb(el, hd, 0.045, fabricMat);
    const cuff = add(new THREE.CylinderGeometry(0.047, 0.047, 0.03, 14), fabricDark, hd[0], hd[1], hd[2] - 0.015);
    cuff.rotation.x = Math.PI / 2 - 0.25;
    const palm = add(new THREE.SphereGeometry(0.038, 12, 10), skinMat, hd[0], hd[1], hd[2] - 0.05);
    palm.scale.set(1.15, 0.62, 1.1);
    const fingers = [];
    for (let f = 0; f < 4; f++) {
      const fg = add(new THREE.CapsuleGeometry(0.0075, 0.02, 4, 6), skinMat, hd[0] + (f - 1.5) * 0.017, hd[1] - 0.004, hd[2] - 0.085);
      fg.rotation.x = Math.PI / 2 - 0.12;
      fg.userData.baseY = fg.position.y;
      fingers.push(fg);
    }
    hands.push({ palm, fingers });
  }

  /* legs */
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x15151a, roughness: 0.8 });
  for (const s of [-1, 1]) {
    if (standing) {
      limb([s * 0.1, 0.6, 0], [s * 0.112, 0.33, -0.02], 0.062, fabricDark);
      limb([s * 0.112, 0.33, -0.02], [s * 0.115, 0.07, 0], 0.05, fabricDark);
      add(new THREE.SphereGeometry(0.052, 12, 10), shoeMat, s * 0.115, 0.035, -0.05).scale.set(1, 0.7, 1.6);
    } else {
      limb([s * 0.1, 0.6, -0.06], [s * 0.11, 0.52, -0.42], 0.06, fabricDark);
      limb([s * 0.11, 0.52, -0.42], [s * 0.11, 0.12, -0.46], 0.05, fabricDark);
      add(new THREE.SphereGeometry(0.052, 12, 10), shoeMat, s * 0.11, 0.06, -0.5).scale.set(1, 0.7, 1.6);
    }
  }

  group.rotation.y = rotate;
  return { group, headGroup, hoodie: hoodieMesh, hands };
}

/* ---------------- trees & clouds ---------------- */

export function tree(makeCanvas, x, y, z, s = 1, leafColor = 0x2a6b45) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 1.4, 8), new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 0.9 }));
  trunk.position.y = 0.7;
  g.add(trunk);
  const leafMat = new THREE.MeshStandardMaterial({ color: leafColor, roughness: 0.85, flatShading: true });
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55 + Math.random() * 0.2, 0), leafMat);
    b.position.set((Math.random() - 0.5) * 0.6, 1.5 + Math.random() * 0.5, (Math.random() - 0.5) * 0.6);
    b.castShadow = true;
    g.add(b);
  }
  g.position.set(x, y, z);
  g.scale.setScalar(s);
  return g;
}

export function palm(x, y, z, s = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.13, 3.4, 8), new THREE.MeshStandardMaterial({ color: 0x4a3a26, roughness: 0.9 }));
  trunk.position.y = 1.7;
  g.add(trunk);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x2c7a4b, roughness: 0.8, side: THREE.DoubleSide });
  for (let i = 0; i < 7; i++) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.5, 4), leafMat);
    const a = (i / 7) * Math.PI * 2;
    leaf.position.set(Math.cos(a) * 0.55, 3.4, Math.sin(a) * 0.55);
    leaf.rotation.z = Math.cos(a) * 1.1;
    leaf.rotation.x = -Math.sin(a) * 1.1;
    leaf.scale.set(1, 1, 0.25);
    g.add(leaf);
  }
  g.position.set(x, y, z);
  g.scale.setScalar(s);
  return g;
}

export function cloud(x, y, z, s = 1, color = 0xdfe9ff, opacity = 0.9) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 1, transparent: true, opacity, depthWrite: false });
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.55 + Math.random() * 0.5, 12, 10), mat);
    m.position.set((i - 2.5) * 0.55, Math.random() * 0.25, (Math.random() - 0.5) * 0.5);
    m.scale.y = 0.55;
    g.add(m);
  }
  g.position.set(x, y, z);
  g.scale.setScalar(s);
  return g;
}

/* ---------------- 1. THE SCHOOL ---------------- */

export function buildSchool({ scene, make, makeCanvas, makePerson }, origin) {
  const g = new THREE.Group();
  g.position.set(...origin);
  scene.add(g);
  g.add(starfield(260, 60, 0x9fc3ff, 0.2));

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshStandardMaterial({ color: 0x0b1a12, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  g.add(ground);

  const path = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 22), new THREE.MeshStandardMaterial({ color: 0x2a2d33, roughness: 0.95 }));
  path.rotation.x = -Math.PI / 2;
  path.position.set(0, 0.01, -2);
  g.add(path);

  /* school block */
  const block = new THREE.Mesh(new THREE.BoxGeometry(10.5, 3.6, 2.6), new THREE.MeshStandardMaterial({ color: 0x1c2836, roughness: 0.85 }));
  block.position.set(0, 1.8, -10);
  g.add(block);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 3.6), new THREE.MeshBasicMaterial({ map: facadeTex(makeCanvas, { wall: '#1d2a3c', rows: 2, cols: 9, lit: 0.6 }) }));
  face.position.set(0, 1.8, -8.69);
  g.add(face);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(11.1, 0.28, 3.0), new THREE.MeshStandardMaterial({ color: 0x0f1622, roughness: 0.8 }));
  roof.position.set(0, 3.74, -10);
  g.add(roof);

  const sign = boardMesh(makeCanvas, { w: 1024, h: 256, eyebrow: '2019 — 2022', title: 'SCHOOL', foot: 'where it started' }, { w: 4.2, h: 1.05 });
  sign.position.set(0, 4.6, -8.66);
  g.add(sign);

  /* flagpole */
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 3.6, 8), new THREE.MeshStandardMaterial({ color: 0x9aa4b2, metalness: 0.7, roughness: 0.4 }));
  pole.position.set(3.4, 1.8, -6.6);
  g.add(pole);
  const flagMat = new THREE.MeshBasicMaterial({ color: 0xff8a3d, side: THREE.DoubleSide });
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.66, 10, 1), flagMat);
  flag.position.set(3.95, 3.2, -6.6);
  g.add(flag);

  /* trees + benches */
  for (const [x, z, s] of [[-4.6, -6.4, 1.25], [4.8, -7.2, 1.0], [-5.4, -3.6, 0.9], [5.4, -4.2, 0.8]]) g.add(tree(makeCanvas, x, 0, z, s));
  const benchMat = new THREE.MeshStandardMaterial({ color: 0x4a3a2a, roughness: 0.8 });
  for (const [x, z] of [[-2.6, -5.6], [2.6, -5.6]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.42), benchMat);
    b.position.set(x, 0.45, z);
    g.add(b);
    for (const lx of [-0.6, 0.6]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.42), benchMat);
      leg.position.set(x + lx, 0.225, z);
      g.add(leg);
    }
  }

  /* result holograms */
  const cardA = boardMesh(makeCanvas, { w: 1024, h: 512, eyebrow: 'CLASS 10', title: '597 / 600', lines: ['Narayana E.M. High School', '2019 — 2020'] }, { w: 3.0, h: 1.5 });
  cardA.position.set(-2.9, 2.7, -2.0);
  cardA.rotation.y = 0.26;
  g.add(cardA);
  const cardB = boardMesh(makeCanvas, { w: 1024, h: 512, eyebrow: 'INTERMEDIATE · 11 & 12', title: '954 / 1000', lines: ['Dr. Zakir Hussain College', '2020 — 2022'] }, { w: 3.0, h: 1.5 });
  cardB.position.set(2.3, 2.7, -2.0);
  cardB.rotation.y = -0.26;
  g.add(cardB);

  const l1 = new THREE.PointLight(0xffc98a, 14, 26, 2); l1.position.set(0, 2.5, -7); g.add(l1);
  const l2 = new THREE.HemisphereLight(0x8899cc, 0x0a1018, 0.5); g.add(l2);

  return {
    group: g,
    origin,
    update: (t) => {
      flag.rotation.y = Math.sin(t * 2.2) * 0.18;
      flag.position.y = 3.2 + Math.sin(t * 2.6) * 0.02;
      cardA.position.y = 2.7 + Math.sin(t * 0.9) * 0.08;
      cardB.position.y = 2.7 + Math.sin(t * 0.9 + 1.7) * 0.08;
    },
  };
}

/* ---------------- 2. THE UNIVERSITY ---------------- */

export function buildUniversity({ scene, make, makeCanvas }, origin) {
  const g = new THREE.Group();
  g.position.set(...origin);
  scene.add(g);
  g.add(starfield(240, 60, 0xa8ccff, 0.2));

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshStandardMaterial({ color: 0x102014, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  g.add(ground);

  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), new THREE.MeshStandardMaterial({ color: 0x1c3826, roughness: 1 }));
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.set(0, 0.01, -3.4);
  g.add(lawn);

  /* campus block */
  const main = new THREE.Mesh(new THREE.BoxGeometry(13, 4.2, 3.4), new THREE.MeshStandardMaterial({ color: 0x6b3038, roughness: 0.85 }));
  main.position.set(0, 2.1, -12);
  g.add(main);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(13, 4.2), new THREE.MeshBasicMaterial({ map: facadeTex(makeCanvas, { wall: '#6b3038', rows: 2, cols: 10, lit: 0.45, accent: '#ffe4b0' }) }));
  face.position.set(0, 2.1, -10.29);
  g.add(face);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.3, 3.8), new THREE.MeshStandardMaterial({ color: 0x3a1c22, roughness: 0.8 }));
  roof.position.set(0, 4.32, -12);
  g.add(roof);

  /* portico columns */
  const colMat = new THREE.MeshStandardMaterial({ color: 0xd8d2c4, roughness: 0.7 });
  for (let i = 0; i < 6; i++) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 3.8, 12), colMat);
    c.position.set(-2.5 + i * 1.0, 1.9, -9.3);
    g.add(c);
  }
  const arch = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.36, 0.7), colMat);
  arch.position.set(0, 3.86, -9.3);
  g.add(arch);

  const sign = boardMesh(makeCanvas, { w: 1024, h: 256, eyebrow: 'B.TECH · CSE (AI & ML) · 2022 — 2026', title: 'VIT-AP', foot: 'CGPA 9.1 / 10' }, { w: 4.6, h: 1.15 });
  sign.position.set(0, 5.2, -10.2);
  g.add(sign);

  /* fountain */
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.6, 0.35, 28), new THREE.MeshStandardMaterial({ color: 0x8b8f98, roughness: 0.7 }));
  basin.position.set(0, 0.175, -5.2);
  g.add(basin);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.32, 0.06, 28), new THREE.MeshStandardMaterial({ color: 0x3fa9e0, roughness: 0.15, metalness: 0.3, emissive: 0x1e7fb0, emissiveIntensity: 0.6 }));
  water.position.set(0, 0.37, -5.2);
  g.add(water);

  /* palms + trees */
  for (const [x, z, s] of [[-5.6, -6.6, 1.0], [5.6, -6.6, 1.0], [-4.4, -8.2, 0.8], [4.4, -8.2, 0.8]]) g.add(palm(x, 0, z, s));
  g.add(tree(makeCanvas, -7.2, 0, -3.2, 1.1));
  g.add(tree(makeCanvas, 7.2, 0, -3.2, 1.1));

  /* floating cards */
  const cardA = boardMesh(makeCanvas, { w: 1024, h: 512, eyebrow: 'DEGREE', title: 'B.Tech CSE', lines: ['AI & Machine Learning', 'VIT-AP · 2022 — 2026'] }, { w: 3.0, h: 1.5 });
  cardA.position.set(-3.0, 2.7, -1.4);
  cardA.rotation.y = 0.26;
  g.add(cardA);
  const cardB = boardMesh(makeCanvas, { w: 1024, h: 512, eyebrow: 'RESULT', title: 'CGPA 9.1', lines: ['consistency across 8 semesters', 'computer vision · NLP · RL'] }, { w: 3.0, h: 1.5 });
  cardB.position.set(2.5, 2.7, -1.4);
  cardB.rotation.y = -0.26;
  g.add(cardB);

  const l1 = new THREE.PointLight(0xffc48a, 16, 30, 2); l1.position.set(0, 3.0, -8.5); g.add(l1);
  const l2 = new THREE.HemisphereLight(0x8ea4cc, 0x0a1018, 0.5); g.add(l2);

  return {
    group: g,
    origin,
    update: (t) => {
      cardA.position.y = 2.7 + Math.sin(t * 0.8) * 0.09;
      cardB.position.y = 2.7 + Math.sin(t * 0.8 + 1.5) * 0.09;
      water.rotation.y = t * 0.4;
    },
  };
}

/* ---------------- 3. THE COMPANY ---------------- */

export function buildCompany({ scene, make, makeCanvas, screenTex }, origin) {
  const g = new THREE.Group();
  g.position.set(...origin);
  scene.add(g);
  g.add(starfield(300, 60, 0x9fc0ff, 0.2));

  /* office floor + back wall */
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 14), new THREE.MeshStandardMaterial({ color: 0x0b111c, roughness: 0.55, metalness: 0.25 }));
  floor.rotation.x = -Math.PI / 2;
  g.add(floor);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(18, 5.6), new THREE.MeshStandardMaterial({ color: 0x121a28, roughness: 0.9 }));
  wall.position.set(0, 2.8, -6.2);
  g.add(wall);

  /* big wall screen */
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 2.9), new THREE.MeshBasicMaterial({ map: screenTex() }));
  screen.position.set(0, 2.7, -6.15);
  g.add(screen);

  /* floor strip glow */
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(16, 0.06), new THREE.MeshBasicMaterial({ color: 0x2f8fe6 }));
  strip.rotation.x = -Math.PI / 2;
  strip.position.set(0, 0.02, -5.8);
  g.add(strip);

  /* three workbenches */
  const deskMat = new THREE.MeshStandardMaterial({ color: 0x1a2430, roughness: 0.5, metalness: 0.3 });
  const monMat = new THREE.MeshStandardMaterial({ color: 0x0c1018, roughness: 0.4, metalness: 0.4 });
  const screenMats = [
    makeCanvas(512, 288, (ctx, w, h) => { ctx.fillStyle = '#081220'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#3fd0ff'; for (let i = 0; i < 12; i++) ctx.fillRect(24, 26 + i * 20, 80 + Math.random() * 330, 8); }),
    makeCanvas(512, 288, (ctx, w, h) => { ctx.fillStyle = '#0c0a18'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#a46bff'; for (let i = 0; i < 12; i++) ctx.fillRect(24, 26 + i * 20, 60 + Math.random() * 300, 8); }),
    makeCanvas(512, 288, (ctx, w, h) => { ctx.fillStyle = '#06140e'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#4be3a0'; for (let i = 0; i < 12; i++) ctx.fillRect(24, 26 + i * 20, 60 + Math.random() * 350, 8); }),
  ];
  for (let i = 0; i < 3; i++) {
    const x = -3.4 + i * 3.4;
    const top = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 1.1), deskMat);
    top.position.set(x, 0.78, -3.6);
    g.add(top);
    for (const lx of [-1.1, 1.1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.78, 1.0), deskMat);
      leg.position.set(x + lx, 0.39, -3.6);
      g.add(leg);
    }
    const mon = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.52, 0.04), monMat);
    mon.position.set(x, 1.2, -3.9);
    g.add(mon);
    const face2 = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.46), new THREE.MeshBasicMaterial({ map: screenMats[i] }));
    face2.position.set(x, 1.2, -3.875);
    g.add(face2);
    const stand = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.06), monMat);
    stand.position.set(x, 1.0, -3.9);
    g.add(stand);
    const chair2 = make('modern_arm_chair_01', { x, y: 0, z: -2.7, ry: Math.PI, s: 0.9 });
    g.add(chair2);
  }

  /* glass partitions */
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x9fc8ff, transparent: true, opacity: 0.08, roughness: 0.05, metalness: 0, side: THREE.DoubleSide });
  for (const [x, z, w2] of [[-5.6, -2.2, 5.2], [5.6, -2.2, 5.2]]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w2, 3.2), glassMat);
    p.position.set(x, 1.6, z);
    p.rotation.y = Math.PI / 2;
    g.add(p);
  }

  /* floating info cards */
  const cardA = boardMesh(makeCanvas, { w: 1024, h: 512, eyebrow: 'NOW', title: 'Product Engineer', lines: ['AI agent platform · Noida', '2026 — Present'] }, { w: 3.2, h: 1.6 });
  cardA.position.set(-3.6, 2.5, -0.4);
  cardA.rotation.y = 0.36;
  g.add(cardA);
  const cardB = boardMesh(makeCanvas, { w: 1024, h: 512, eyebrow: '2026 · 6 MONTHS', title: 'Product\nEngineering Intern', lines: ['LLM & voice cost pipelines', 'analytics warehouse'] }, { w: 3.2, h: 1.6 });
  cardB.position.set(2.6, 2.5, -0.4);
  cardB.rotation.y = -0.28;
  g.add(cardB);

  const l1 = new THREE.PointLight(0x6fb8ff, 22, 24, 2); l1.position.set(0, 3.0, -4); g.add(l1);
  const l2 = new THREE.HemisphereLight(0x5c7cae, 0x080c14, 0.6); g.add(l2);

  return {
    group: g,
    origin,
    update: (t) => {
      cardA.position.y = 2.5 + Math.sin(t * 0.8) * 0.08;
      cardB.position.y = 2.5 + Math.sin(t * 0.8 + 1.4) * 0.08;
    },
  };
}

/* ---------------- 4. THE LIBRARY ---------------- */

export function buildLibrary({ scene, make, makeCanvas, makePerson }, origin) {
  const g = new THREE.Group();
  g.position.set(...origin);
  scene.add(g);

  const W = 8.2, H = 3.1;
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x2a1f16, roughness: 0.8 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, 6.4), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  g.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({ color: 0x2a2536, roughness: 0.95 });
  const lw0 = -1.3, lw1 = 1.3, ly0 = 0.95, ly1 = 2.35;
  g.add(
    mk(new THREE.BoxGeometry(W / 2 + lw0, H, 0.12), wallMat, (-W / 2 + lw0) / 2, H / 2, -3.2),
    mk(new THREE.BoxGeometry(W / 2 - lw1, H, 0.12), wallMat, (lw1 + W / 2) / 2, H / 2, -3.2),
    mk(new THREE.BoxGeometry(lw1 - lw0, ly0, 0.12), wallMat, (lw0 + lw1) / 2, ly0 / 2, -3.2),
    mk(new THREE.BoxGeometry(lw1 - lw0, H - ly1, 0.12), wallMat, (lw0 + lw1) / 2, (ly1 + H) / 2, -3.2)
  );
  /* glass */
  const libGlass = new THREE.Mesh(new THREE.PlaneGeometry(lw1 - lw0, ly1 - ly0), new THREE.MeshPhysicalMaterial({ color: 0x9fc2ff, roughness: 0.05, transparent: true, opacity: 0.07, side: THREE.DoubleSide }));
  libGlass.position.set((lw0 + lw1) / 2, (ly0 + ly1) / 2, -3.14);
  g.add(libGlass);
  const sideMat = new THREE.MeshStandardMaterial({ map: bookWallTex(makeCanvas), roughness: 0.9 });
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.12, H, 6.2), sideMat);
    w.position.set(s * (W / 2), H / 2, 0);
    g.add(w);
  }
  /* bookshelves at back corners */
  const shelfMat = new THREE.MeshStandardMaterial({ map: bookWallTex(makeCanvas), roughness: 0.9 });
  for (const [x, z, ry] of [[-3.0, -2.9, 0], [3.0, -2.9, 0]]) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.4, 0.35), shelfMat);
    sh.position.set(x, 1.2, z);
    sh.rotation.y = ry;
    g.add(sh);
  }

  /* window opening at the centre of the back wall (see the HDRI sky/mountains) */
  const winX = 0;
  const winFrame = new THREE.MeshStandardMaterial({ color: 0x1a1410, roughness: 0.6, metalness: 0.3 });
  // window seat bench
  const seat = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.42, 0.75), new THREE.MeshStandardMaterial({ color: 0x3b2a1c, roughness: 0.85 }));
  seat.position.set(winX, 0.46, -2.88);
  g.add(seat);
  const cushion = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.12, 0.72), new THREE.MeshStandardMaterial({ color: 0x6b4a6a, roughness: 0.9 }));
  cushion.position.set(winX, 0.73, -2.88);
  g.add(cushion);
  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 2.2, 0.07), winFrame);
    post.position.set(winX + s * 1.25, 1.3, -3.13);
    g.add(post);
  }
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(2.57, 0.07, 0.07), winFrame);
  topBar.position.set(winX, 2.35, -3.13);
  g.add(topBar);
  const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.1, 0.05), winFrame);
  mullion.position.set(winX, 1.05, -3.13);
  g.add(mullion);

  /* reading person on the window seat */
  const reader = makePerson({ pose: 'read', subtle: true });
  reader.group.position.set(0, 0.36, -2.82);
  g.add(reader.group);
  const book = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.24), new THREE.MeshStandardMaterial({ color: 0xe8e2d2, roughness: 0.7 }));
  book.position.set(0.0, 0.34 + 0.6, -2.62 - 0.3);
  book.rotation.x = -0.7;
  reader.group.add(book);
  const bookCover = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.015, 0.255), new THREE.MeshStandardMaterial({ color: 0x8f3a3a, roughness: 0.7 }));
  bookCover.position.copy(book.position);
  bookCover.position.y -= 0.01;
  bookCover.rotation.x = -0.7;
  reader.group.add(bookCover);
  /* a page that turns every few seconds */
  const pagePivot = new THREE.Group();
  pagePivot.position.set(0.0, 0.945, -0.30);
  pagePivot.rotation.x = -0.7;
  reader.group.add(pagePivot);
  const pageMat = new THREE.MeshStandardMaterial({ color: 0xf6f0df, roughness: 0.85, side: THREE.DoubleSide });
  const pageSheet = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.21), pageMat);
  pageSheet.position.set(0.075, 0, 0.004);
  pagePivot.add(pageSheet);
  const pageSheet2 = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.21), pageMat);
  pageSheet2.position.set(-0.075, 0, 0.004);
  pagePivot.add(pageSheet2);

  /* rug, side table, tea, lamp, plants */
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.2), new THREE.MeshStandardMaterial({ color: 0x4a2320, roughness: 1 }));
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.01, 0.2);
  g.add(rug);
  g.add(make('side_table_01', { x: -2.0, y: 0, z: -1.9 }));
  g.add(make('tea_set_01', { x: -2.0, y: 0.55, z: -1.9, ry: -0.4, s: 0.55 }));
  g.add(make('desk_lamp_arm_01', { x: -2.0, y: 0.55, z: -2.05, s: 0.7 }));
  g.add(make('potted_plant_01', { x: 3.0, y: 0, z: -0.7, s: 0.9, ry: 0.8 }));
  g.add(make('potted_plant_02', { x: -3.0, y: 0, z: 0.8, s: 1.0, ry: 2.0 }));
  g.add(make('mid_century_lounge_chair', { x: 2.5, y: 0, z: 0.2, ry: 2.2 }));

  const lamp = new THREE.PointLight(0xffb878, 16, 12, 2);
  lamp.position.set(0, 2.4, -1.5);
  g.add(lamp);
  g.add(new THREE.HemisphereLight(0x8fa4cc, 0x1a120c, 0.45));
  const winLight = new THREE.DirectionalLight(0xffe0b8, 1.6);
  winLight.position.set(1.5, 2.6, -4.5);
  winLight.target.position.set(0, 0.6, 0.5);
  g.add(winLight, winLight.target);

  return {
    group: g,
    origin,
    update: (t) => {
      reader.headGroup.rotation.x = 0.18 + Math.sin(t * 0.7) * 0.04;
      reader.headGroup.rotation.y = Math.sin(t * 0.3) * 0.08;
      book.position.y = 0.34 + 0.6 + Math.sin(t * 0.7) * 0.004;
      const flip = (t % 5) / 5;
      pagePivot.rotation.x = -0.7 - Math.max(0, Math.sin(Math.min(1, flip * 4) * Math.PI)) * 1.5;
      reader.hands.forEach((h, hi) => {
        h.palm.position.y = 0.91 + Math.sin(t * 0.7 + hi) * 0.004;
        h.fingers.forEach((f, fi) => { f.position.y = f.userData.baseY + Math.max(0, Math.sin(t * 2 + fi)) * 0.004; });
      });
    },
  };
}

/* ---------------- 5. THE BALCONY ---------------- */

export function buildBalcony({ scene, make, makeCanvas, makePerson }, origin) {
  const g = new THREE.Group();
  g.position.set(...origin);
  scene.add(g);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 4.2), new THREE.MeshStandardMaterial({ color: 0x3a3f48, roughness: 0.85 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  g.add(floor);

  /* wall (house side) */
  const wall = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.8, 0.12), new THREE.MeshStandardMaterial({ color: 0x4a3f36, roughness: 0.9 }));
  wall.position.set(0, 1.4, -2.05);
  g.add(wall);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.0, 0.06), new THREE.MeshStandardMaterial({ color: 0x1c1a17, roughness: 0.7 }));
  door.position.set(-1.5, 1.0, -1.98);
  g.add(door);

  /* railing */
  const railMat = new THREE.MeshStandardMaterial({ color: 0x161a20, roughness: 0.45, metalness: 0.6 });
  const topRail = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.06, 0.06), railMat);
  topRail.position.set(0, 1.05, 2.05);
  g.add(topRail);
  const bottomRail = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.05, 0.05), railMat);
  bottomRail.position.set(0, 0.12, 2.05);
  g.add(bottomRail);
  for (let i = 0; i <= 12; i++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.95, 0.035), railMat);
    bar.position.set(-2.8 + i * (5.6 / 12), 0.58, 2.05);
    g.add(bar);
  }
  for (const s of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.05, 4.1), railMat);
    side.position.set(s * 2.8, 0.55, 0);
    g.add(side);
  }

  /* chair + seated person playing on phone */
  const chair = new THREE.Group();
  const chairMat = new THREE.MeshStandardMaterial({ color: 0x2a2f38, roughness: 0.7 });
  const seat2 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.07, 0.6), chairMat);
  seat2.position.set(0, 0.5, 0);
  chair.add(seat2);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.07), chairMat);
  back.position.set(0, 0.82, 0.31);
  chair.add(back);
  for (const [dx, dz] of [[-0.26, -0.24], [0.26, -0.24], [-0.26, 0.24], [0.26, 0.24]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.05), chairMat);
    leg.position.set(dx, 0.25, dz);
    chair.add(leg);
  }
  chair.position.set(0.7, 0, -0.4);
  chair.rotation.y = Math.PI * 0.82;
  g.add(chair);

  const gamer = makePerson({ pose: 'phone', subtle: true });
  gamer.group.position.set(0.7, 0.03, -0.4);
  gamer.group.rotation.y = Math.PI * 0.82;
  g.add(gamer.group);
  const phone = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.15, 0.012), new THREE.MeshBasicMaterial({ color: 0x7fd8ff }));
  phone.position.set(0.0, 0.9, -0.33);
  phone.rotation.x = -0.55;
  gamer.group.add(phone);

  /* small table + planters */
  g.add(make('side_table_01', { x: -1.0, y: 0, z: 0.1, s: 0.9 }));
  g.add(make('potted_plant_02', { x: -2.2, y: 0, z: 1.4, s: 1.0, ry: 0.4 }));
  g.add(make('potted_plant_01', { x: 2.35, y: 0, z: 1.3, s: 1.05, ry: 1.2 }));
  g.add(make('potted_plant_04', { x: 2.3, y: 0, z: -1.2, s: 1.2 }));

  /* string lights */
  for (let i = 0; i < 7; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd48a }));
    b.position.set(-2.4 + i * 0.8, 2.25 - Math.sin((i / 6) * Math.PI) * 0.25, 1.9);
    g.add(b);
  }

  g.add(new THREE.HemisphereLight(0xa8b8e2, 0x1a1a22, 0.55));
  const warm = new THREE.PointLight(0xffc48a, 8, 9, 2);
  warm.position.set(0, 2.2, 0.4);
  g.add(warm);

  return {
    group: g,
    origin,
    update: (t) => {
      gamer.headGroup.rotation.x = 0.2 + Math.sin(t * 0.8) * 0.03;
      gamer.headGroup.rotation.y = Math.sin(t * 0.5) * 0.1;
      phone.rotation.z = Math.sin(t * 0.9) * 0.05;
    },
  };
}

/* ---------------- 6. THE BADMINTON COURT ---------------- */

export function buildCourt({ scene, make, makeCanvas, makePerson }, origin) {
  const g = new THREE.Group();
  g.position.set(...origin);
  scene.add(g);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: 0x0c1a12, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2;
  g.add(ground);

  const court = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.4), new THREE.MeshStandardMaterial({ color: 0x1c4a34, roughness: 0.95 }));
  court.rotation.x = -Math.PI / 2;
  court.position.set(0, 0.02, -0.4);
  g.add(court);
  const lineMat = new THREE.MeshBasicMaterial({ color: 0xe8f2ff });
  const addLine = (w, d, x, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), lineMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.03, z);
    g.add(m);
  };
  addLine(11, 0.09, 0, -3.1); addLine(11, 0.09, 0, 2.3);
  addLine(0.09, 5.4, -5.5, -0.4); addLine(0.09, 5.4, 5.5, -0.4);
  addLine(0.07, 5.4, -0.9, -0.4); addLine(0.07, 5.4, 0.9, -0.4);

  /* net */
  const netTex = makeCanvas(256, 128, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(220,235,255,.85)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= w; x += 12) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 0; y <= h; y += 12) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, 6);
  });
  const net = new THREE.Mesh(new THREE.PlaneGeometry(11, 1.5), new THREE.MeshBasicMaterial({ map: netTex, transparent: true, side: THREE.DoubleSide, opacity: 0.85 }));
  net.position.set(0, 0.78, -0.4);
  g.add(net);
  const postMat = new THREE.MeshStandardMaterial({ color: 0x1a1e26, metalness: 0.6, roughness: 0.4 });
  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 10), postMat);
    post.position.set(s * 5.5, 0.8, -0.4);
    g.add(post);
  }

  /* player with racket */
  const player = makePerson({ pose: 'idle', standing: true });
  player.group.position.set(0.4, 0.02, 1.4);
  player.group.rotation.y = Math.PI + 0.22;
  g.add(player.group);
  const racket = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.3, 8), new THREE.MeshStandardMaterial({ color: 0x18181c, roughness: 0.6 }));
  racket.add(handle);
  const frame = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.016, 8, 22), new THREE.MeshStandardMaterial({ color: 0xe8e8f2, roughness: 0.4 }));
  frame.position.y = 0.28;
  racket.add(frame);
  const strings = new THREE.Mesh(new THREE.CircleGeometry(0.15, 20), new THREE.MeshBasicMaterial({ color: 0xdfe8ff, transparent: true, opacity: 0.18, side: THREE.DoubleSide }));
  strings.position.y = 0.28;
  racket.add(strings);
  racket.position.set(0.42, 0.85, -0.3);
  racket.rotation.set(0.3, 0, -0.5);
  player.group.add(racket);

  /* shuttlecock */
  const shuttle = new THREE.Group();
  const cork = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshStandardMaterial({ color: 0xfff2d0 }));
  shuttle.add(cork);
  const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.16, 10, 1, true), new THREE.MeshStandardMaterial({ color: 0xf0f4ff, transparent: true, opacity: 0.7, side: THREE.DoubleSide }));
  skirt.position.y = 0.11;
  shuttle.add(skirt);
  g.add(shuttle);

  /* trees + house */
  for (const [x, z, s] of [[-7.5, -3.5, 1.3], [7.5, -4.5, 1.1], [-8.5, 1.5, 1.0], [8.8, 0.2, 1.2]]) g.add(tree(makeCanvas, x, 0, z, s));
  const house = new THREE.Mesh(new THREE.BoxGeometry(7, 4.4, 3), new THREE.MeshStandardMaterial({ color: 0x3a4456, roughness: 0.9 }));
  house.position.set(-11, 2.2, -6.5);
  house.rotation.y = 0.4;
  g.add(house);
  const houseFace = new THREE.Mesh(new THREE.PlaneGeometry(7, 4.4), new THREE.MeshBasicMaterial({ map: facadeTex(makeCanvas, { wall: '#3a4456', rows: 2, cols: 5, lit: 0.5 }) }));
  houseFace.position.set(-11.02, 2.2, -5.02);
  houseFace.rotation.y = 0.42;
  g.add(houseFace);

  /* floodlight */
  g.add(new THREE.HemisphereLight(0x8fa6cc, 0x0a1018, 0.55));
  const flood = new THREE.PointLight(0xffe4b8, 22, 26, 2);
  flood.position.set(0, 5.2, 2.0);
  g.add(flood);

  return {
    group: g,
    origin,
    update: (t) => {
      /* simple rally: shuttle arcs across the net */
      const k = (t * 0.55) % 2;
      const s = k < 1 ? k : 2 - k;
      shuttle.position.set(-2.4 + s * 4.8, 0.8 + Math.sin(s * Math.PI) * 2.1, -0.4);
      shuttle.rotation.z = s < 0.5 ? -0.6 : 0.6;
      const swing = Math.max(0, Math.sin(t * 2.4));
      racket.rotation.z = -0.5 - swing * 1.5;
      racket.rotation.x = 0.3 + swing * 0.5;
      player.group.position.x = 0.4 + Math.sin(t * 2.2) * 0.12;
    },
  };
}

/* ---------------- 7. THE SKY (closing) ---------------- */

export function buildSky({ scene, makeCanvas }, origin) {
  const g = new THREE.Group();
  g.position.set(...origin);
  scene.add(g);
  g.add(starfield(700, 60, 0xbfd8ff, 0.26));

  for (const [x, y, z, s] of [[-4, 1.1, -3, 2.2], [4.5, 1.5, -4.5, 2.6], [0, 3.4, -9, 3.0], [-6, 3.0, -11, 3.2], [6, 3.6, -12, 3.0]]) g.add(cloud(x, y, z, s));

  /* floating platform + light rings */
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.12, 48), new THREE.MeshStandardMaterial({ color: 0x0b1424, roughness: 0.4, metalness: 0.5 }));
  disc.position.set(0, -0.05, -0.4);
  g.add(disc);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x5ad8ff });
  for (const [r, y, col] of [[2.7, 0.02, 0x5ad8ff], [3.4, 0.02, 0xa46bff], [4.2, 0.02, 0xff7ac6]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.018, 8, 90), new THREE.MeshBasicMaterial({ color: col }));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, y, -0.4);
    g.add(ring);
  }
  const halo = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.035, 12, 90), ringMat);
  halo.position.set(0, 1.9, -1.2);
  g.add(halo);

  const centre = boardMesh(makeCanvas, { w: 1024, h: 512, eyebrow: '08 — THE SKY', title: 'Let\'s build\nsomething', lines: ['vejandlachakrish2005@gmail.com', 'linkedin · github · résumé'], align: 'center' }, { w: 4.6, h: 2.3 });
  centre.position.set(0, 1.85, -1.1);
  g.add(centre);

  g.add(new THREE.HemisphereLight(0x9fb8ff, 0x101828, 0.7));
  const l = new THREE.PointLight(0x9fd0ff, 20, 24, 2);
  l.position.set(0, 3, 2);
  g.add(l);

  return {
    group: g,
    origin,
    update: (t) => {
      centre.position.y = 1.85 + Math.sin(t * 0.7) * 0.06;
      halo.rotation.z = t * 0.15;
      halo.rotation.x = Math.sin(t * 0.3) * 0.12;
    },
  };
}
