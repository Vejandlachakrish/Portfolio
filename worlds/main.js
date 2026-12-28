import * as THREE from 'three';
import { GLTFLoader } from './jsm/loaders/GLTFLoader.js';
import { RGBELoader } from './jsm/loaders/RGBELoader.js';
import { EffectComposer } from './jsm/postprocessing/EffectComposer.js';
import { RenderPass } from './jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from './jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from './jsm/postprocessing/OutputPass.js';
import { makePerson, buildSchool, buildUniversity, buildCompany, buildLibrary, buildBalcony, buildCourt, buildSky } from './places.js';
import { buildProjectWorlds, buildShelfObjects, PROJECTS } from './projectworlds.js';

const params = new URLSearchParams(location.search);
if (params.has('z')) document.getElementById('intro')?.classList.add('hidden');

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05070d);
const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.05, 120);
camera.position.set(0, 1.5, 3.0);

const maxAniso = renderer.capabilities.getMaxAnisotropy();
const texLoader = new THREE.TextureLoader();

function makeCanvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  return t;
}

async function pbrSet(id, repeatX, repeatY) {
  const [map, nor, rough] = await Promise.all([
    texLoader.loadAsync(`./tex/${id}_diff.jpg`),
    texLoader.loadAsync(`./tex/${id}_nor.jpg`),
    texLoader.loadAsync(`./tex/${id}_rough.jpg`),
  ]);
  map.colorSpace = THREE.SRGBColorSpace;
  for (const t of [map, nor, rough]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
    t.anisotropy = maxAniso;
  }
  return { map, nor, rough };
}

function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function screenTex() {
  return makeCanvas(1600, 900, (ctx, w, h) => {
    ctx.fillStyle = '#1b1d24'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#24262f'; ctx.fillRect(0, 0, w, 44);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(26 + i * 24, 22, 7, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = '#9aa4bf'; ctx.font = '500 17px ui-monospace, Menlo, monospace';
    ctx.fillText('agent_runtime.py — workspace', 120, 28);
    ctx.fillStyle = '#181a21'; ctx.fillRect(0, 44, 52, h - 70);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = i === 1 ? '#6ea8ff' : 'rgba(160,175,205,.32)'; ctx.fillRect(16, 76 + i * 46, 20, 20); }
    ctx.fillStyle = '#1d1f28'; ctx.fillRect(52, 44, 262, h - 70);
    ctx.fillStyle = '#7d8aa8'; ctx.font = '600 15px ui-monospace, Menlo, monospace';
    ctx.fillText('EXPLORER', 76, 82);
    const files = ['agent_runtime.py', 'tools.py', 'retriever.py', 'memory.py', 'evals.py', 'config.yaml', 'README.md'];
    files.forEach((f, i) => {
      ctx.fillStyle = i === 0 ? 'rgba(110,168,255,.18)' : 'transparent';
      ctx.fillRect(60, 104 + i * 37, 246, 32);
      ctx.fillStyle = i === 0 ? '#cfe2ff' : '#93a0bd';
      ctx.font = '500 17px ui-monospace, Menlo, monospace';
      ctx.fillText((i === 0 ? '▾ ' : '  ') + f, 72, 126 + i * 37);
    });
    ctx.fillStyle = '#1f212a'; ctx.fillRect(314, 44, w - 314, 42);
    ctx.fillStyle = '#272a34'; ctx.fillRect(314, 44, 190, 42);
    ctx.fillStyle = '#cfe0ff'; ctx.font = '500 16px ui-monospace, Menlo, monospace';
    ctx.fillText('agent_runtime.py', 332, 71);
    const palette = { kw: '#c586c0', fn: '#dcdcaa', str: '#ce9178', cm: '#6a8f5f', num: '#b5cea8', tx: '#c7d1e8', ty: '#4ec9b0' };
    const lines = [
      ['# agent loop with tools, memory and evals', 'cm'],
      ['import', 'kw'], [' asyncio', 'tx'], [', json', 'tx'],
      ['from', 'kw'], [' toolkit', 'ty'], [' import', 'kw'], [' Retriever', 'ty'], [', Memory', 'ty'],
      ['', 'tx'],
      ['class', 'kw'], [' AgentRuntime', 'ty'], [':', 'tx'],
      ['    def', 'kw'], [' __init__', 'fn'], ['(self, retriever: ', 'tx'], ['Retriever', 'ty'], [', memory: ', 'tx'], ['Memory', 'ty'], ['):', 'tx'],
      ['        self.retriever = retriever', 'tx'],
      ['        self.memory = memory', 'tx'],
      ['        self.max_steps = ', 'tx'], ['8', 'num'],
      ['', 'tx'],
      ['    async def', 'kw'], [' run', 'fn'], ['(self, goal: ', 'tx'], ['str', 'ty'], [') -> ', 'tx'], ['str', 'ty'], [':', 'tx'],
      ['        plan = ', 'tx'], ['await', 'kw'], [' self.plan(goal)', 'tx'],
      ['        for', 'kw'], [' step in ', 'tx'], ['range', 'fn'], ['(self.max_steps):', 'tx'],
      ['            docs = ', 'tx'], ['await', 'kw'], [' self.retriever.search(goal)', 'tx'],
      ['            action = ', 'tx'], ['await', 'kw'], [' self.act(plan, docs)', 'tx'],
      ['            # keep every step traceable in the audit log', 'cm'],
      ['            self.memory.record(step, action)', 'tx'],
    ];
    ctx.font = '500 19px ui-monospace, Menlo, monospace';
    lines.forEach((ln, i) => {
      const y = 122 + i * 27;
      ctx.fillStyle = 'rgba(140,155,190,.4)'; ctx.font = '500 15px ui-monospace, Menlo, monospace';
      ctx.fillText(String(i + 1).padStart(2, ' '), 330, y);
      let x = 386;
      ctx.font = '500 19px ui-monospace, Menlo, monospace';
      for (let k = 0; k < ln.length; k += 2) { ctx.fillStyle = palette[ln[k + 1]]; ctx.fillText(ln[k], x, y); x += ctx.measureText(ln[k]).width; }
    });
    ctx.fillStyle = '#171920'; ctx.fillRect(314, h - 236, w - 314, 210);
    ctx.fillStyle = '#2b2e39'; ctx.fillRect(314, h - 236, w - 314, 2);
    const term = ['$ python -m agent_runtime --goal "summarise Q3 usage"', '› plan: 4 steps · retriever: bm25 + dense', '› step 1  search(knowledge_base)      ok   142ms', '› step 2  call(tool:analytics.query)   ok   318ms', '› step 3  verify(citations: 3/3)       ok    96ms', '✓ answer ready in 1.42s · tokens 1,284 · cost $0.0031'];
    term.forEach((t, i) => { ctx.fillStyle = i === 0 ? '#9fd8ff' : (i === 5 ? '#7ee2a8' : '#8e9ab5'); ctx.font = '500 17px ui-monospace, Menlo, monospace'; ctx.fillText(t, 338, h - 204 + i * 29); });
    ctx.fillStyle = '#101218'; ctx.fillRect(0, h - 26, w, 26);
    ctx.fillStyle = '#8ea4c6'; ctx.font = '500 14px ui-monospace, Menlo, monospace';
    ctx.fillText('main*   python 3.12   utf-8   Ln 24, Col 18   spaces: 4', 16, h - 8);
    ctx.fillStyle = '#7ee2a8'; ctx.fillText('● evals passing', w - 190, h - 8);
  });
}

/* ================= main ================= */
async function init() {
  const [hdr, mountainHdr, floorPbr, wallPbr, rugPbr] = await Promise.all([
    new RGBELoader().loadAsync('./hdri/hotel_room_2k.hdr'),
    new RGBELoader().loadAsync('./hdri/champagne_castle_1_2k.hdr'),
    pbrSet('wooden_floor_01', 2.2, 1.7),
    pbrSet('plastered_wall_04', 1.6, 0.9),
    pbrSet('wool_boucle', 2.0, 1.4),
  ]);
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromEquirectangular(hdr).texture;
  scene.environmentIntensity = 0.32;
  mountainHdr.mapping = THREE.EquirectangularReflectionMapping;
  scene.background = mountainHdr;
  scene.backgroundIntensity = parseFloat(params.get('bgi') ?? '1.05');
  scene.backgroundRotation = new THREE.Euler(
    parseFloat(params.get('bgx') ?? '0'),
    parseFloat(params.get('bgy') ?? '0'),
    parseFloat(params.get('bgz') ?? '0'));
  const bgDrift = !params.has('bgy');

  /* ================= THE ROOM (half scale) ================= */
  const W = 5.6, D = 4.2, H = 2.55;
  const halfW = W / 2, backZ = -D / 2;

  const wallMat = new THREE.MeshStandardMaterial({
    map: wallPbr.map, normalMap: wallPbr.nor, roughnessMap: wallPbr.rough,
    color: 0x79808f, roughness: 1, metalness: 0,
  });
  const ceilMat = new THREE.MeshStandardMaterial({ map: wallPbr.map, color: 0x5a5f6e, roughness: 1 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x15171d, roughness: 0.42, metalness: 0.7 });
  const darkWood = new THREE.MeshStandardMaterial({ color: 0x2a211b, roughness: 0.62 });

  const floorMat = new THREE.MeshStandardMaterial({ map: floorPbr.map, normalMap: floorPbr.nor, roughnessMap: floorPbr.rough, roughness: 1, metalness: 0 });
  const floor = mesh(new THREE.PlaneGeometry(W, D), floorMat, 0, 0, 0);
  floor.rotation.x = -Math.PI / 2;
  floor.castShadow = false;
  scene.add(floor);

  /* back wall with a window hole (x -0.65..0.85, y 0.9..2.25) */
  const bx0 = -0.65, bx1 = 0.85, by0 = 0.9, by1 = 2.25;
  scene.add(
    mesh(new THREE.BoxGeometry(bx0 + halfW, H, 0.12), wallMat, (-halfW + bx0) / 2, H / 2, backZ),
    mesh(new THREE.BoxGeometry(halfW - bx1, H, 0.12), wallMat, (bx1 + halfW) / 2, H / 2, backZ),
    mesh(new THREE.BoxGeometry(bx1 - bx0, by0, 0.12), wallMat, (bx0 + bx1) / 2, by0 / 2, backZ),
    mesh(new THREE.BoxGeometry(bx1 - bx0, H - by1, 0.12), wallMat, (bx0 + bx1) / 2, (by1 + H) / 2, backZ),
    mesh(new THREE.BoxGeometry(0.12, H, D), wallMat, -halfW, H / 2, 0),
    mesh(new THREE.BoxGeometry(0.12, H, D), wallMat, halfW, H / 2, 0)
  );
  const ceiling = mesh(new THREE.PlaneGeometry(W, D), ceilMat, 0, H, 0);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.castShadow = false;
  scene.add(ceiling);

  scene.add(
    mesh(new THREE.BoxGeometry(W, 0.12, 0.03), darkWood, 0, 0.06, backZ + 0.075),
    mesh(new THREE.BoxGeometry(0.03, 0.12, D), darkWood, -halfW + 0.075, 0.06, 0),
    mesh(new THREE.BoxGeometry(0.03, 0.12, D), darkWood, halfW - 0.075, 0.06, 0)
  );

  /* window frame + sill + glass (mountain view comes from the HDRI background) */
  const wf = backZ + 0.08;
  const wcx = (bx0 + bx1) / 2, wcy = (by0 + by1) / 2, ww = bx1 - bx0, wh = by1 - by0;
  scene.add(
    mesh(new THREE.BoxGeometry(ww + 0.16, 0.08, 0.1), darkMetal, wcx, by1, wf),
    mesh(new THREE.BoxGeometry(ww + 0.16, 0.08, 0.1), darkMetal, wcx, by0, wf),
    mesh(new THREE.BoxGeometry(0.08, wh, 0.1), darkMetal, bx0, wcy, wf),
    mesh(new THREE.BoxGeometry(0.08, wh, 0.1), darkMetal, bx1, wcy, wf),
    mesh(new THREE.BoxGeometry(0.05, wh, 0.07), darkMetal, bx0 + ww / 3, wcy, wf),
    mesh(new THREE.BoxGeometry(0.05, wh, 0.07), darkMetal, bx0 + (ww * 2) / 3, wcy, wf),
    mesh(new THREE.BoxGeometry(ww, 0.05, 0.07), darkMetal, wcx, wcy, wf),
    mesh(new THREE.BoxGeometry(ww + 0.32, 0.06, 0.32), darkWood, wcx, by0 - 0.03, backZ + 0.22)
  );
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(ww, wh),
    new THREE.MeshPhysicalMaterial({ color: 0x9fc2ff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.08, envMapIntensity: 1.5, side: THREE.DoubleSide })
  );
  glass.position.set(wcx, wcy, backZ + 0.05);
  scene.add(glass);

  /* rug */
  const rug = mesh(
    new THREE.PlaneGeometry(2.6, 1.7),
    new THREE.MeshStandardMaterial({ map: rugPbr.map, normalMap: rugPbr.nor, roughnessMap: rugPbr.rough, roughness: 1 }),
    0.15, 0.006, -0.55
  );
  rug.rotation.x = -Math.PI / 2;
  rug.castShadow = false;
  scene.add(rug);

  /* ---------------- lights ---------------- */
  scene.add(new THREE.HemisphereLight(0x2a3a5c, 0x0b0a10, 0.3));

  const pendantLight = new THREE.PointLight(0xffc48a, 8, 9, 2);
  pendantLight.position.set(2.3, 2.1, -1.1);
  pendantLight.castShadow = true;
  pendantLight.shadow.mapSize.set(1024, 1024);
  pendantLight.shadow.bias = -0.0015;
  pendantLight.shadow.normalBias = 0.02;
  scene.add(pendantLight);

  const windowLight = new THREE.DirectionalLight(0xffd6b0, 2.0);
  windowLight.position.set(0.1, 2.5, -4.2);
  windowLight.target.position.set(-0.6, 0.5, 1.4);
  windowLight.castShadow = true;
  windowLight.shadow.mapSize.set(2048, 2048);
  windowLight.shadow.camera.left = -3.2;
  windowLight.shadow.camera.right = 3.2;
  windowLight.shadow.camera.top = 3;
  windowLight.shadow.camera.bottom = -2;
  windowLight.shadow.camera.near = 0.5;
  windowLight.shadow.camera.far = 12;
  windowLight.shadow.bias = -0.0012;
  windowLight.shadow.normalBias = 0.02;
  scene.add(windowLight, windowLight.target);

  const fillLight = new THREE.PointLight(0xffd2a6, 2.4, 7, 2);
  fillLight.position.set(-1.2, 2.0, 1.2);
  scene.add(fillLight);

  const shelfLight = new THREE.PointLight(0xffc48a, 3.2, 4.5, 2);
  shelfLight.position.set(-1.8, 1.9, -1.1);
  scene.add(shelfLight);

  /* pendant */
  {
    const g = new THREE.Group();
    g.add(
      mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.36, 6), darkMetal, 0, 2.37, 0),
      mesh(new THREE.CylinderGeometry(0.13, 0.27, 0.2, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x22252d, roughness: 0.42, metalness: 0.6, side: THREE.DoubleSide }), 0, 2.17, 0)
    );
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffd9a8 }));
    bulb.position.set(0, 2.11, 0);
    g.add(bulb);
    g.position.set(2.55, 0, -1.15);
    scene.add(g);
  }

  /* ---------------- scanned CC0 models ---------------- */
  const gltfLoader = new GLTFLoader();
  const modelIds = [
    'metal_office_desk', 'modern_arm_chair_01', 'desk_lamp_arm_01', 'potted_plant_01', 'potted_plant_02',
    'potted_plant_04', 'gaming_console', 'gamepad', 'circuit_board', 'book_encyclopedia_set_01',
    'wall_clock', 'fancy_picture_frame_01', 'office_notepads',
    'side_table_01', 'mid_century_lounge_chair', 'hanging_picture_frame_02', 'hanging_picture_frame_03',
    'dartboard', 'wicker_basket_01', 'cardboard_box_01', 'tea_set_01', 'Camera_01',
    'Ukulele_01', 'vintage_suitcase', 'stationery_supplies', 'binder_notebook', 'classic_laptop',
  ];
  const loaded = {};
  const results = await Promise.allSettled(modelIds.map(async (id) => {
    const g = await gltfLoader.loadAsync(`./assets/${id}/${id}_1k.gltf`);
    g.scene.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true;
      o.receiveShadow = true;
      if (o.material && o.material.map) o.material.map.anisotropy = maxAniso;
    });
    loaded[id] = g.scene;
  }));
  results.forEach((r, i) => { if (r.status === 'rejected') console.warn('model failed', modelIds[i], r.reason); });
  modelIds.forEach((id) => { if (!loaded[id]) loaded[id] = new THREE.Group(); });

  function make(id, o = {}) {
    const { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1 } = o;
    const obj = loaded[id].clone(true);
    obj.position.set(x, y, z);
    obj.rotation.set(rx, ry, rz);
    obj.scale.setScalar(s);
    return obj;
  }

  function place(id, o = {}) {
    const obj = make(id, o);
    scene.add(obj);
    return obj;
  }

  /* ---------------- workstation: desk beside the window ---------------- */
  const deskX = 1.85;
  const deskGroup = new THREE.Group();
  deskGroup.position.set(deskX, 0, 0.95);
  scene.add(deskGroup);
  const deskAdd = (id, o) => { const m = make(id, o); deskGroup.add(m); return m; };

  deskAdd('metal_office_desk', { x: 0, y: 0, z: -2.55 });
  deskAdd('modern_arm_chair_01', { x: 0.02, y: 0, z: -1.8, ry: Math.PI });
  deskAdd('desk_lamp_arm_01', { x: -0.74, y: 0.88, z: -2.68, ry: 2.15 });
  const lampLight = new THREE.SpotLight(0xffb478, 12, 5, 0.95, 0.75, 2);
  lampLight.position.set(deskX - 0.42, 1.56, -2.42 + 0.95);
  lampLight.target.position.set(deskX - 0.05, 0.8, -2.2 + 0.95);
  lampLight.castShadow = true;
  lampLight.shadow.mapSize.set(1024, 1024);
  lampLight.shadow.bias = -0.002;
  scene.add(lampLight, lampLight.target);

  const monitorMat = new THREE.MeshStandardMaterial({ color: 0x101216, roughness: 0.42, metalness: 0.35 });
  const monitor = new THREE.Group();
  monitor.add(
    mesh(new THREE.BoxGeometry(0.62, 0.37, 0.022), monitorMat, 0, 0, 0),
    mesh(new THREE.BoxGeometry(0.045, 0.19, 0.03), monitorMat, 0, -0.25, -0.02),
    mesh(new THREE.BoxGeometry(0.24, 0.014, 0.17), monitorMat, 0, -0.32, -0.01)
  );
  const screenFace = new THREE.Mesh(new THREE.PlaneGeometry(0.594, 0.344), new THREE.MeshBasicMaterial({ map: screenTex() }));
  screenFace.position.set(0, 0, 0.0125);
  screenFace.material.color.setScalar(1.35);
  monitor.add(screenFace);
  monitor.position.set(0.1, 1.117, -2.74);
  monitor.rotation.set(-0.02, 0.02, 0);
  deskGroup.add(monitor);

  const monitorLight = new THREE.PointLight(0x9fc6ff, 1.6, 3.2, 2);
  monitorLight.position.set(0.1, 1.12, -2.38);
  deskGroup.add(monitorLight);

  const kbMat = new THREE.MeshStandardMaterial({ color: 0x1a1c22, roughness: 0.55, metalness: 0.3 });
  const keyMat = new THREE.MeshStandardMaterial({ color: 0x2c303a, roughness: 0.62, metalness: 0.1 });
  const keyboard = new THREE.Group();
  keyboard.add(mesh(new THREE.BoxGeometry(0.44, 0.016, 0.145), kbMat, 0, 0.008, 0));
  const keyGeo = new THREE.BoxGeometry(0.0235, 0.007, 0.0235);
  const keys = new THREE.InstancedMesh(keyGeo, keyMat, 14 * 5);
  const dummy = new THREE.Object3D();
  let ki = 0;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 14; c++) {
      dummy.position.set(-0.195 + c * 0.03, 0.0195, -0.052 + r * 0.026);
      dummy.updateMatrix();
      keys.setMatrixAt(ki++, dummy.matrix);
    }
  }
  keys.castShadow = true;
  keyboard.add(keys);
  keyboard.position.set(0.0, 0.79, -2.28);
  keyboard.rotation.y = 0.03;
  deskGroup.add(keyboard);

  const mouse = mesh(new THREE.SphereGeometry(0.05, 18, 14), kbMat, 0.4, 0.815, -2.28);
  mouse.scale.set(0.78, 0.52, 1.28);
  deskGroup.add(mouse);

  const ceramic = new THREE.MeshStandardMaterial({ color: 0xd8d4cc, roughness: 0.28, metalness: 0.02 });
  const mug = new THREE.Group();
  mug.add(mesh(new THREE.CylinderGeometry(0.04, 0.034, 0.095, 28), ceramic, 0, 0.0475, 0));
  mug.add(mesh(new THREE.TorusGeometry(0.026, 0.007, 8, 16), ceramic, 0.043, 0.05, 0));
  mug.position.set(0.86, 0.792, -2.6);
  deskGroup.add(mug);

  deskAdd('circuit_board', { x: -0.56, y: 0.79, z: -2.36, ry: 0.4, s: 0.85 });
  deskAdd('gamepad', { x: 0.76, y: 0.79, z: -2.25, ry: -0.5, s: 0.9 });
  deskAdd('office_notepads', { x: -0.86, y: 0.79, z: -2.52, ry: 0.35, s: 0.85 });
  deskAdd('binder_notebook', { x: -0.45, y: 0.8, z: -2.3, ry: 0.35 });
  deskAdd('stationery_supplies', { x: 0.42, y: 0.8, z: -2.25, ry: 0.6, s: 1.1 });
  deskAdd('potted_plant_04', { x: 0.88, y: 0.79, z: -2.78, s: 1.2 });

  /* the person, seated at the desk, back to the camera */
  const person = makePerson({ pose: 'type', headset: true, hoodie: 0x24324b });
  person.group.position.set(0.02, 0, -1.84);
  deskGroup.add(person.group);

  /* ---------------- project shelf (left rack on the back wall) ---------------- */
  const shelfG = new THREE.Group();
  shelfG.position.set(-1.82, 0, backZ + 0.2);
  scene.add(shelfG);
  const shelfBoardMat = new THREE.MeshStandardMaterial({ color: 0x3a2e24, roughness: 0.8 });
  const shelfFrameMat = new THREE.MeshStandardMaterial({ color: 0x15171d, roughness: 0.45, metalness: 0.7 });
  const SH_W = 1.86, SH_D = 0.34, SH_H = 1.95;
  shelfG.add(mesh(new THREE.BoxGeometry(SH_W, SH_H, 0.04), new THREE.MeshStandardMaterial({ color: 0x0e1219, roughness: 0.9 }), 0, SH_H / 2 + 0.05, -SH_D / 2));
  for (const s of [-1, 1]) shelfG.add(mesh(new THREE.BoxGeometry(0.05, SH_H, SH_D), shelfFrameMat, s * SH_W / 2, SH_H / 2 + 0.05, 0));
  for (const y of [0.16, 0.85, 1.5]) shelfG.add(mesh(new THREE.BoxGeometry(SH_W, 0.045, SH_D), shelfBoardMat, 0, y, 0));
  shelfG.add(mesh(new THREE.BoxGeometry(SH_W + 0.06, 0.05, SH_D + 0.02), shelfFrameMat, 0, SH_H + 0.05, 0));

  const clickTargets = [];
  function registerPlace(object, key) {
    object.userData.place = key;
    clickTargets.push(object);
  }

  const shelfObjects = buildShelfObjects();
  const shelfCols = [-0.68, -0.225, 0.225, 0.68];
  const shelfRows = [1.18, 1.84];
  shelfObjects.forEach((so, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = shelfCols[col], y = shelfRows[row];
    so.object.position.set(x, y, 0.02);
    shelfG.add(so.object);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.012, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(so.project.accent), transparent: true, opacity: 0.35 }));
    pad.position.set(x, row === 0 ? 0.88 : 1.53, 0.02);
    shelfG.add(pad);
    const labelTex = makeCanvas(256, 56, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#dcecff';
      ctx.font = '600 22px ui-monospace, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(so.project.label.toUpperCase(), w / 2, 34);
    });
    const label = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.088), new THREE.MeshBasicMaterial({ map: labelTex, transparent: true, depthWrite: false }));
    label.position.set(x, y - 0.19, 0.12);
    shelfG.add(label);
    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    hit.position.set(x, y, 0.05);
    registerPlace(hit, so.key);
    shelfG.add(hit);
  });

  /* shelf top decor */
  const shelfTop = (id, o) => { const m = make(id, o); shelfG.add(m); return m; };
  shelfTop('book_encyclopedia_set_01', { x: -0.5, y: 0.52, z: 0, ry: 0.05, s: 0.72 });
  shelfTop('book_encyclopedia_set_01', { x: 0.14, y: 0.52, z: 0, ry: -0.04, s: 0.72 });
  shelfTop('cardboard_box_01', { x: 0.62, y: 0.5, z: 0, ry: 0.3, s: 0.4 });
  shelfTop('potted_plant_02', { x: -0.78, y: 2.0, z: 0, ry: 0.8, s: 0.5 });
  shelfTop('gaming_console', { x: 0.72, y: 2.0, z: 0, ry: 0.18, s: 0.62 });
  shelfTop('book_encyclopedia_set_01', { x: 0.16, y: 2.02, z: 0, ry: 0.02, s: 0.62 });

  /* ---------------- the timeline board: a real cork pinboard above the desk ---------------- */
  const boardG = new THREE.Group();
  boardG.position.set(1.85, 1.97, backZ + 0.1);
  scene.add(boardG);
  const boardW = 1.36, boardH = 0.86;
  const corkTex = makeCanvas(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#946135';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 12000; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      ctx.fillStyle = Math.random() < 0.5 ? 'rgba(70,40,18,.22)' : 'rgba(214,166,104,.16)';
      ctx.fillRect(x, y, 1 + Math.random() * 2, 1 + Math.random() * 2);
    }
    const vg = ctx.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.7);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,.4)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, w, h);
  });
  const cork = new THREE.Mesh(new THREE.PlaneGeometry(boardW, boardH), new THREE.MeshStandardMaterial({ map: corkTex, roughness: 0.95 }));
  cork.position.z = 0.012;
  boardG.add(cork);
  const frameMatB = new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 0.6, metalness: 0.1 });
  boardG.add(
    mesh(new THREE.BoxGeometry(boardW + 0.06, 0.045, 0.05), frameMatB, 0, boardH / 2 + 0.02, 0.02),
    mesh(new THREE.BoxGeometry(boardW + 0.06, 0.045, 0.05), frameMatB, 0, -boardH / 2 - 0.02, 0.02),
    mesh(new THREE.BoxGeometry(0.045, boardH, 0.05), frameMatB, -boardW / 2 - 0.02, 0, 0.02),
    mesh(new THREE.BoxGeometry(0.045, boardH, 0.05), frameMatB, boardW / 2 + 0.02, 0, 0.02)
  );
  /* a small chalk/label plate */
  const plateTex = makeCanvas(512, 96, (ctx, w, h) => {
    ctx.fillStyle = '#20140c';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e8c98a';
    ctx.font = '600 34px ui-monospace, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('THE PATH SO FAR', w / 2, 60);
  });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.13), new THREE.MeshBasicMaterial({ map: plateTex }));
  plate.position.set(0, boardH / 2 + 0.14, 0.03);
  boardG.add(plate);

  const cardsDef = [
    { key: 'school', years: '2019 — 2022', title: 'School', sub: 'Narayana · Zakir Hussain', accent: '#4b9fd4' },
    { key: 'university', years: '2022 — 2026', title: 'VIT-AP', sub: 'B.Tech CSE · AI & ML', accent: '#c9803a' },
    { key: 'company', years: '2026 — NOW', title: 'Company', sub: 'Product Engineer · AI', accent: '#8a62c9' },
  ];
  const cardTexes = cardsDef.map((c) => makeCanvas(384, 480, (ctx, w, h) => {
    ctx.fillStyle = '#efe6d4';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(120,90,50,.08)';
    for (let i = 0; i < 260; i++) ctx.fillRect(Math.random() * w, Math.random() * h, 2, 1);
    ctx.fillStyle = c.accent;
    ctx.fillRect(0, 0, w, 150);
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.font = '700 46px ui-monospace, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(c.years, w / 2, 96);
    ctx.fillStyle = '#241a10';
    ctx.font = '800 62px -apple-system, Helvetica, sans-serif';
    ctx.fillText(c.title, w / 2, 268);
    ctx.fillStyle = 'rgba(60,42,24,.72)';
    ctx.font = '500 26px -apple-system, Helvetica, sans-serif';
    ctx.fillText(c.sub, w / 2, 322);
    ctx.strokeStyle = 'rgba(70,50,28,.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = c.accent;
    ctx.beginPath(); ctx.arc(w / 2, 420, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#efe6d4';
    ctx.font = '700 28px -apple-system, Helvetica, sans-serif';
    ctx.fillText('→', w / 2, 430);
  }));
  const pinMat = new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: 0.85, roughness: 0.3 });
  const pinPositions = [];
  cardsDef.forEach((c, i) => {
    const cardW = 0.36, cardH = 0.45;
    const x = -0.42 + i * 0.42, y = -0.06 + (i === 1 ? 0.04 : 0);
    const card = new THREE.Mesh(new THREE.PlaneGeometry(cardW, cardH), new THREE.MeshBasicMaterial({ map: cardTexes[i] }));
    card.position.set(x, y, 0.022 + i * 0.001);
    card.rotation.z = (i - 1) * 0.035;
    boardG.add(card);
    const hit = new THREE.Mesh(new THREE.PlaneGeometry(cardW, cardH), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    hit.position.copy(card.position);
    hit.rotation.z = card.rotation.z;
    registerPlace(hit, c.key);
    boardG.add(hit);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), pinMat);
    pin.position.set(x, y + cardH / 2 - 0.03, 0.04);
    boardG.add(pin);
    pinPositions.push(pin.position.clone());
  });
  /* a thin thread linking the tacks, like a real pinboard */
  for (let i = 0; i < 2; i++) {
    const p0 = pinPositions[i], p1 = pinPositions[i + 1];
    const mid = new THREE.Vector3((p0.x + p1.x) / 2, Math.min(p0.y, p1.y) - 0.06, 0.07);
    const curve = new THREE.CatmullRomCurve3([p0.clone(), mid, p1.clone()]);
    const thread = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.004, 5, false), new THREE.MeshStandardMaterial({ color: 0xd8c9a8, roughness: 0.9 }));
    boardG.add(thread);
  }
  /* two small notes for lived-in feel */
  const noteTex = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#f2d27a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#3a2c14';
    ctx.font = '500 30px -apple-system, Helvetica, sans-serif';
    ctx.fillText('keep', 26, 80); ctx.fillText('building', 26, 124); ctx.fillText('→', 26, 190);
  });
  const note = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.18), new THREE.MeshStandardMaterial({ map: noteTex, roughness: 0.9 }));
  note.position.set(0.63, 0.27, 0.02);
  note.rotation.z = 0.12;
  boardG.add(note);
  const note2 = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.15), new THREE.MeshStandardMaterial({ color: 0xd9e4c8, roughness: 0.9 }));
  note2.position.set(-0.64, 0.3, 0.02);
  note2.rotation.z = -0.1;
  boardG.add(note2);

  const boardLight = new THREE.PointLight(0xffd2a0, 0.3, 1.6, 2);
  boardLight.position.set(1.85, 2.3, backZ + 0.55);
  scene.add(boardLight);

  /* ---------------- room decor ---------------- */
  place('potted_plant_01', { x: 2.5, y: 0, z: 1.72, ry: 0.6, s: 0.9 });
  place('potted_plant_02', { x: -2.5, y: 0.05, z: 1.6, ry: 1.2, s: 1.0 });
  place('potted_plant_04', { x: -2.48, y: 0, z: -0.15, s: 1.05 });
  place('potted_plant_02', { x: 0.68, y: 0.94, z: backZ + 0.25, ry: 0.5, s: 0.42 });
  place('wall_clock', { x: -1.82, y: 2.28, z: backZ + 0.08, s: 0.9 });
  place('hanging_picture_frame_02', { x: -halfW + 0.08, y: 1.6, z: 0.5, ry: Math.PI / 2 });
  place('hanging_picture_frame_03', { x: halfW - 0.08, y: 1.6, z: 1.1, ry: -Math.PI / 2 });
  place('dartboard', { x: halfW - 0.08, y: 1.65, z: 0.15, ry: -Math.PI / 2, s: 0.9 });
  place('mid_century_lounge_chair', { x: -1.9, y: 0, z: 1.1, ry: 2.3, s: 0.9 });
  place('side_table_01', { x: -2.45, y: 0, z: 0.65, s: 0.85 });
  place('tea_set_01', { x: -2.45, y: 0.47, z: 0.65, ry: 0.4, s: 0.45 });
  place('vintage_suitcase', { x: -2.4, y: 0, z: 1.95, ry: 0.25, s: 0.85 });
  place('wicker_basket_01', { x: -0.92, y: 0, z: -1.35, s: 1.0 });
  place('Ukulele_01', { x: -1.2, y: 0.02, z: -1.55, rz: -0.14, s: 0.85 });
  place('cardboard_box_01', { x: 2.42, y: 0, z: 0.5, ry: 0.3, s: 0.95 });
  place('classic_laptop', { x: -2.45, y: 0.47, z: 0.75, ry: 2.1, s: 0.55 });
  place('Camera_01', { x: -2.45, y: 0.5, z: 0.55, ry: -0.6, s: 0.7 });

  /* ---------------- dust motes in the window light ---------------- */
  const dustCount = 280;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3] = -2.5 + Math.random() * 5;
    dustPos[i * 3 + 1] = 0.5 + Math.random() * 1.9;
    dustPos[i * 3 + 2] = -2 + Math.random() * 3.2;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({ color: 0xffe2b8, size: 0.0045, transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  /* ---------------- post-processing ---------------- */
  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  composer.setSize(window.innerWidth, window.innerHeight);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.3, 0.6, 0.82);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  /* ================= WORLDS ================= */
  const worldCtx = { scene, make, makeCanvas, makePerson, screenTex };
  const tourWorlds = {
    school: buildSchool(worldCtx, [0, 0, -70]),
    university: buildUniversity(worldCtx, [0, 0, -140]),
    company: buildCompany(worldCtx, [0, 0, -210]),
    library: buildLibrary(worldCtx, [0, 0, -280]),
    balcony: buildBalcony(worldCtx, [0, 0, -350]),
    court: buildCourt(worldCtx, [0, 0, -420]),
    sky: buildSky(worldCtx, [0, 0, -490]),
  };
  const projectWorlds = buildProjectWorlds({ scene, makeCanvas, makePerson }, -560);
  const worldByKey = { room: { origin: [0, 0, 0] }, ...tourWorlds };
  projectWorlds.forEach((w) => { worldByKey[w.key] = w; });

  const TOUR = [
    { key: 'room', name: 'The room', panel: 'about', cam: { pos: [1.33, 1.5, 4.9], look: [1.33, 1.05, -1.6], fov: 44 }, hdr: true },
    { key: 'school', name: 'The school', panel: 'school', cam: { pos: [0, 1.8, 8.6], look: [0, 2.2, -6], fov: 50 } },
    { key: 'university', name: 'The university', panel: 'university', cam: { pos: [0, 1.8, 9.4], look: [0, 2.1, -6], fov: 50 } },
    { key: 'company', name: 'The company', panel: 'company', cam: { pos: [0, 1.75, 7.4], look: [0, 1.6, -3.4], fov: 54 } },
    { key: 'library', name: 'The library', panel: 'library', cam: { pos: [0, 1.55, 4.4], look: [0, 1.3, -1.9], fov: 50 }, hdr: true },
    { key: 'balcony', name: 'The balcony', panel: 'balcony', cam: { pos: [0, 1.55, 4.8], look: [0.2, 1.15, -0.8], fov: 54 }, hdr: true },
    { key: 'court', name: 'The court', panel: 'court', cam: { pos: [0, 2.2, 7.2], look: [0, 1.2, -0.6], fov: 52 }, hdr: true },
    { key: 'sky', name: 'The sky', panel: 'contact', cam: { pos: [0, 1.7, 6.0], look: [0, 1.7, -0.8], fov: 50 }, hdr: true },
  ];
  const PROJECT_CAM = { pos: [-5.5, 1.55, 5.6], look: [-5.5, 1.5, -0.5], fov: 50 };

  const ALL = [
    ...TOUR,
    ...projectWorlds.map((w, i) => ({ key: w.key, name: w.project.name, panel: 'project', cam: w.cam || PROJECT_CAM, project: w.project, pindex: i })),
  ];
  const ALL_INDEX = {};
  ALL.forEach((p, i) => { ALL_INDEX[p.key] = i; });
  const TOUR_KEYS = TOUR.map((t) => t.key);

  /* ---------------- state & transitions ---------------- */
  const forced = params.has('z') ? clamp(parseInt(params.get('z'), 10) || 0, 0, ALL.length - 1) : null;
  let curKey = forced !== null ? ALL[forced].key : 'room';
  let pendingKey = curKey;
  let fading = false;
  let trans = 1;
  const fadeEl = document.getElementById('fade');

  function goto(key) {
    if (fading || key === pendingKey || !(key in worldByKey)) return;
    pendingKey = key;
    fading = true;
  }

  /* on-screen tour navigation */
  const nav = document.createElement('div');
  nav.id = 'nav';
  nav.innerHTML = TOUR.map((st, i) => `<button data-key="${st.key}"><b>0${i + 1}</b>${st.name}</button>`).join('');
  document.body.appendChild(nav);
  const navButtons = [...nav.querySelectorAll('button')];
  navButtons.forEach((b) => b.addEventListener('click', () => goto(b.dataset.key)));

  const introEl = document.getElementById('intro');
  if (forced !== null) {
    document.body.style.overflow = 'hidden';
  } else {
    document.getElementById('enter').addEventListener('click', () => {
      introEl.classList.add('hidden');
    });
    let wheelAcc = 0;
    function step(dir) {
      if (curKey.startsWith('project:')) { goto('room'); return; }
      const i = TOUR_KEYS.indexOf(curKey);
      const j = clamp(i + dir, 0, TOUR_KEYS.length - 1);
      if (j !== i) goto(TOUR_KEYS[j]);
    }
    window.addEventListener('wheel', (e) => {
      if (!introEl.classList.contains('hidden')) return;
      e.preventDefault();
      if (fading) return;
      wheelAcc += e.deltaY;
      if (Math.abs(wheelAcc) > 60) {
        step(Math.sign(wheelAcc));
        wheelAcc = 0;
      }
    }, { passive: false });
    let touchY = 0;
    window.addEventListener('touchstart', (e) => { touchY = e.touches[0].clientY; }, { passive: true });
    window.addEventListener('touchmove', (e) => {
      if (!introEl.classList.contains('hidden') || fading) return;
      const dy = touchY - e.touches[0].clientY;
      touchY = e.touches[0].clientY;
      if (Math.abs(dy) > 40) step(Math.sign(dy));
    }, { passive: true });
  }

  const panelEl = document.getElementById('panel');
  const panes = [...document.querySelectorAll('.pane')];
  const ticks = [...document.querySelectorAll('.tick')];
  const stopName = document.getElementById('stop-name');
  const barEl = document.getElementById('bar');
  const toastEl = document.getElementById('toast');
  const backEl = document.getElementById('back');
  const projectPane = document.querySelector('[data-pane="project"]');
  let lastKey = null, toastTimer = 0;

  if (backEl) backEl.addEventListener('click', () => goto('room'));
  panelEl.addEventListener('click', (e) => {
    const demo = e.target.closest('[data-demo]');
    if (demo && worldByKey['project:ally']?.play) { worldByKey['project:ally'].play(); return; }
    const b = e.target.closest('[data-goto]');
    if (!b) return;
    if (b.dataset.goto === 'next') {
      const i = projectWorlds.findIndex((w) => w.key === curKey);
      goto(projectWorlds[(i + 1) % projectWorlds.length].key);
    } else goto(b.dataset.goto);
  });

  function fillProjectPane(place) {
    const p = place.project;
    projectPane.innerHTML = `
      <span class="p-eyebrow">Project 0${place.pindex + 1} — ${p.tagline}</span>
      <h2 class="p-title">${p.name}</h2>
      <p class="p-lede">${p.blurb}</p>
      <div class="p-grid">${p.stats.map(([v, l]) => `<div class="p-cell"><span>${l}</span><strong>${v}</strong></div>`).join('')}</div>
      <div class="p-chips">${p.stack.map((s) => `<span>${s}</span>`).join('')}</div>
      <details class="item" open><summary>How it works</summary><p>${p.steps.join('<br>')}</p></details>
      <div class="p-links">
        ${p.id === 'ally' ? '<button class="p-btn" data-demo="ally">▶ Play demo</button>' : ''}
        <a href="${p.link}" target="_blank" rel="noopener">GitHub →</a>
        <button class="p-btn" data-goto="room">← Room</button>
        <button class="p-btn" data-goto="next">Next project →</button>
      </div>`;
  }

  function applyPlace(key) {
    if (key === lastKey) return;
    const first = lastKey === null;
    lastKey = key;
    const place = ALL[ALL_INDEX[key]];
    const wld = worldByKey[key];
    const hi = TOUR_KEYS.indexOf(key);
    scene.background = place.hdr ? mountainHdr : new THREE.Color(0x05070d);
    panes.forEach((pn) => { pn.hidden = pn.dataset.pane !== place.panel; });
    if (place.panel === 'project') fillProjectPane(place);
    panelEl.classList.add('show');
    ticks.forEach((tk, i) => tk.classList.toggle('on', i === hi));
    navButtons.forEach((b) => b.classList.toggle('on', b.dataset.key === key));
    if (backEl) backEl.classList.toggle('show', key.startsWith('project:'));
    if (hi >= 0) stopName.textContent = `Stop 0${hi + 1} / 0${TOUR.length} — ${place.name}`;
    else stopName.textContent = `Project 0${place.pindex + 1} / 0${projectWorlds.length} — ${place.name}`;
    if (!first && forced === null) {
      toastEl.textContent = `✓ ${place.name}`;
      toastEl.classList.add('on');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove('on'), 1800);
    }
  }

  /* ---------------- input ---------------- */
  let mtx = 0, mty = 0, mx = 0, my = 0;
  let dragging = false, moved = 0, lastX = 0, lastY = 0;
  let yaw = 0, pitch = 0;
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  window.addEventListener('pointermove', (e) => {
    mtx = (e.clientX / window.innerWidth) * 2 - 1;
    mty = (e.clientY / window.innerHeight) * 2 - 1;
    if (dragging) {
      const dx = e.clientX - lastX, dy = e.clientY - lastY;
      moved += Math.abs(dx) + Math.abs(dy);
      yaw = clamp(yaw - dx * 0.0018, -0.45, 0.45);
      pitch = clamp(pitch - dy * 0.0014, -0.2, 0.2);
      lastX = e.clientX; lastY = e.clientY;
    }
  });
  window.addEventListener('pointerdown', (e) => {
    dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY;
    canvas.classList.add('grabbing');
  });
  window.addEventListener('pointerup', (e) => {
    dragging = false;
    canvas.classList.remove('grabbing');
    if (moved < 6 && e.target === canvas) {
      ndc.x = (e.clientX / window.innerWidth) * 2 - 1;
      ndc.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(clickTargets, true)[0];
      if (hit && hit.object.userData.place) goto(hit.object.userData.place);
    }
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') goto('room');
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      const i = TOUR_KEYS.indexOf(curKey);
      if (i >= 0) goto(TOUR_KEYS[clamp(i + 1, 0, TOUR_KEYS.length - 1)]);
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      const i = TOUR_KEYS.indexOf(curKey);
      if (i >= 0) goto(TOUR_KEYS[clamp(i - 1, 0, TOUR_KEYS.length - 1)]);
    }
  });

  /* ---------------- loop ---------------- */
  const clock = new THREE.Clock();
  const look = new THREE.Vector3();

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    if (fading) {
      trans -= dt * 3.4;
      if (trans <= 0) {
        trans = 0;
        curKey = pendingKey;
        fading = false;
        applyPlace(curKey);
      }
    } else if (trans < 1) {
      trans = Math.min(1, trans + dt * 2.8);
    }
    if (fadeEl) fadeEl.style.opacity = (1 - trans).toFixed(3);

    const mk = Math.min(1, dt * 3);
    mx += (mtx - mx) * mk;
    my += (mty - my) * mk;

    const place = ALL[ALL_INDEX[curKey]];
    const cam = place.cam;
    const off = worldByKey[curKey].origin || [0, 0, 0];
    camera.fov = cam.fov;
    camera.updateProjectionMatrix();
    camera.position.set(
      off[0] + cam.pos[0] + Math.sin(t * 0.45) * 0.006,
      off[1] + cam.pos[1] + Math.sin(t * 0.62) * 0.005,
      off[2] + cam.pos[2]
    );
    look.set(off[0] + cam.look[0], off[1] + cam.look[1], off[2] + cam.look[2]);
    look.x += mx * 0.16 + yaw;
    look.y += -my * 0.1 + pitch;
    camera.lookAt(look);

    applyPlace(curKey);

    /* only the active world renders */
    for (const k in worldByKey) {
      const w = worldByKey[k];
      if (w && w.group) w.group.visible = (k === curKey);
    }
    if (worldByKey[curKey].update) worldByKey[curKey].update(t);
    if (curKey === 'room') {
      monitorLight.intensity = 1.45 + Math.sin(t * 2.7) * 0.12;
      pendantLight.intensity = 8 + Math.sin(t * 1.1) * 0.15;
      person.headGroup.rotation.y = Math.sin(t * 0.45) * 0.05 + mx * 0.18;
      person.headGroup.rotation.x = Math.sin(t * 0.8) * 0.02;
      person.hands.forEach((h, hi) => {
        const ph = t * 9 + hi * 1.7;
        h.fingers.forEach((f, fi) => {
          f.position.y = f.userData.baseY + Math.max(0, Math.sin(ph + fi * 0.9)) * 0.012;
        });
        h.palm.position.y = 0.78 + Math.sin(t * 1.2 + hi) * 0.004;
      });
      dust.rotation.y = Math.sin(t * 0.08) * 0.06;
      dust.position.y = Math.sin(t * 0.22) * 0.03;
      shelfObjects.forEach((so, i) => {
        so.object.position.y = shelfRows[Math.floor(i / 4)] + Math.sin(t * 1.2 + i) * 0.012;
      });
    }
    if (bgDrift) scene.backgroundRotation.y += dt * 0.004;

    barEl.style.width = `${(((ALL_INDEX[pendingKey]) / (ALL.length - 1)) * 100).toFixed(1)}%`;
    composer.render();
    requestAnimationFrame(frame);
  }

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    composer.setSize(window.innerWidth, window.innerHeight);
  });

  applyPlace(curKey);
  requestAnimationFrame(frame);
}

init().catch((err) => {
  console.error(err);
  const intro = document.getElementById('intro');
  if (intro) intro.querySelector('p').textContent = 'Failed to load scene — ' + err.message;
});
