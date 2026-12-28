import * as THREE from 'three';
import { starfield, boardMesh, boardTex } from './places.js';

export const PROJECTS = [
  {
    id: 'ally', name: 'ALLY NET', label: 'ally net', accent: '#ffb454',
    tagline: 'Neighbourhood help network — main build',
    blurb: 'A real-time, geolocation-based platform that connects people in need with nearby volunteers — emergency alerts, task assistance and a live volunteer network.',
    stack: ['JavaScript', 'Node.js', 'Express', 'MongoDB', 'Geolocation'],
    stats: [['+25%', 'volunteer engagement'], ['live', 'geo requests'], ['24/7', 'emergency alerts']],
    steps: ['Ask — a neighbour posts a request with their location', 'Match — nearby volunteers get an alert instantly', 'Help — a volunteer accepts, travels over and closes the task'],
    link: 'https://github.com/Vejandlachakrish/Alley-Net',
  },
  {
    id: 'surch', name: 'SURCH', label: 'surch', accent: '#4be3ff',
    tagline: 'AI-powered semantic search engine',
    blurb: 'A Google-like search engine built end to end: crawler, hybrid retrieval, learned re-ranking and a polished search UI.',
    stack: ['Python', 'Flask', 'React', 'BERT', 'FAISS', 'XGBoost', 'Scrapy'],
    stats: [['87%', 'top-5 accuracy'], ['<70ms', 'query latency'], ['4', 'ranking signals']],
    steps: ['Crawl — Scrapy spider, dedupe + index', 'Retrieve — BM25 + BERT vectors in FAISS', 'Re-rank — XGBoost + bandit personalisation'],
    link: 'https://github.com/Vejandlachakrish/Surch-Search-Engine-using-BERT',
  },
  {
    id: 'rag', name: 'RAG Reader', label: 'rag reader', accent: '#7cf27c',
    tagline: 'Study assistant over your PDFs',
    blurb: 'Chunking, embeddings and per-user FAISS indexes feed an LLM that explains, summarises, writes notes and builds exam papers.',
    stack: ['Python', 'FAISS', 'Groq', 'Embeddings', 'PDF'],
    stats: [['6', 'study modes'], ['per-user', 'vector index'], ['PDF', 'ingest → notes']],
    steps: ['Chunk — split the PDF into passages', 'Embed — store vectors in FAISS', 'Answer — LLM reads the retrieved context'],
    link: 'https://github.com/Vejandlachakrish/RAG-Reader-Smart-assistant-for-answering-questions-from-PDFs-',
  },
  {
    id: 'agent', name: 'Agent Workflow Engine', label: 'agent engine', accent: '#ffb454',
    tagline: 'LangGraph-style agent runtime',
    blurb: 'Nodes, shared state, edges, conditional branching, bounded loops, a tool registry and run history — plus a code-review mini-agent.',
    stack: ['Python', 'FastAPI', 'Pydantic', 'SQLite', 'Agents'],
    stats: [['bounded', 'loops'], ['typed', 'shared state'], ['SQLite', 'run history']],
    steps: ['Plan — nodes declare inputs and outputs', 'Route — edges choose the next node', 'Execute — tools run, state is recorded'],
    link: 'https://github.com/Vejandlachakrish/Minimal-Agent-Workflow-Engine',
  },
  {
    id: 'email', name: 'Prompt-Driven Email', label: 'prompt email', accent: '#ff6bd6',
    tagline: 'Local-LLM inbox agent',
    blurb: 'A local Mistral 7B agent sorts mail into Important, Newsletter, Spam and To-Do, extracts action items and drafts replies.',
    stack: ['Python', 'Ollama', 'Mistral 7B', 'LLM'],
    stats: [['4', 'inbox buckets'], ['local', 'private by default'], ['prompts', 'editable by you']],
    steps: ['Read — parse the incoming message', 'Classify — sort into the four buckets', 'Draft — action items + reply ready'],
    link: 'https://github.com/Vejandlachakrish/Prompt-Driven-Email',
  },
  {
    id: 'tomato', name: 'Tomato Leaf Diagnostics', label: 'tomato leaf', accent: '#8ef06a',
    tagline: 'CNN image classification',
    blurb: 'A CNN reads tomato leaf images and flags disease early — precision agriculture from a single photo.',
    stack: ['Python', 'TensorFlow', 'Keras', 'OpenCV', 'Flask'],
    stats: [['CNN', 'leaf classifier'], ['early', 'disease detection'], ['Flask', 'demo app']],
    steps: ['Capture — a leaf photo is uploaded', 'Infer — the CNN scores each class', 'Advise — diagnosis returned to the farmer'],
    link: 'https://github.com/Vejandlachakrish/Tomato-Leaf-Diagnostics',
  },
  {
    id: 'thyroid', name: 'Thyroid Disease Classification', label: 'thyroid', accent: '#ff9b7a',
    tagline: 'ML on clinical data',
    blurb: 'Machine-learning models analyse thyroid data to support faster, more accurate diagnosis.',
    stack: ['Python', 'Scikit-learn', 'TensorFlow', 'Flask'],
    stats: [['clinical', 'dataset'], ['ensemble', 'models'], ['web', 'interface']],
    steps: ['Collect — clean the clinical records', 'Train — compare model families', 'Predict — serve the diagnosis in Flask'],
    link: 'https://github.com/Vejandlachakrish/Thyroid-classification',
  },
  {
    id: 'gocycle', name: 'Go-Cycle', label: 'go-cycle', accent: '#4be3a0',
    tagline: 'Eco-friendly bike rental',
    blurb: 'QR-based access, OTP verification and a stand every 5 km — urban commuting without the car.',
    stack: ['HTML', 'CSS', 'JavaScript'],
    stats: [['QR', 'unlock'], ['OTP', 'verify'], ['5 km', 'dock spacing']],
    steps: ['Find — locate the nearest stand', 'Scan — QR unlocks the bike', 'Ride — drop it at any station'],
    link: 'https://github.com/Vejandlachakrish/Go-Cycle',
  },
];

/* ---------------- hero object builders ---------------- */

function heroSurch(a) {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.055, 14, 48), new THREE.MeshStandardMaterial({ color: a, emissive: a, emissiveIntensity: 0.9, metalness: 0.5, roughness: 0.3 }));
  g.add(ring);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.38, 40), new THREE.MeshBasicMaterial({ color: a, transparent: true, opacity: 0.18, side: THREE.DoubleSide }));
  g.add(glass);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.5, 14), new THREE.MeshStandardMaterial({ color: 0x9aa8c0, metalness: 0.7, roughness: 0.3 }));
  handle.position.set(0.42, -0.5, 0);
  handle.rotation.z = -0.75;
  g.add(handle);
  const globe = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 1), new THREE.MeshBasicMaterial({ color: a, wireframe: true, transparent: true, opacity: 0.55 }));
  globe.position.set(-0.05, 0.05, -0.35);
  g.add(globe);
  return g;
}

function heroRag(a) {
  const g = new THREE.Group();
  const cover = new THREE.MeshStandardMaterial({ color: 0x1c3a5c, roughness: 0.6 });
  const pages = new THREE.MeshStandardMaterial({ color: 0xe8e2d2, roughness: 0.85 });
  const left = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.05), cover);
  left.position.set(-0.24, 0, 0);
  left.rotation.y = 0.28;
  g.add(left);
  const right = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.05), cover);
  right.position.set(0.24, 0, 0);
  right.rotation.y = -0.28;
  g.add(right);
  for (const s of [-1, 1]) {
    const pg = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.03), pages);
    pg.position.set(s * 0.22, 0, 0.03);
    pg.rotation.y = -s * 0.28;
    g.add(pg);
  }
  for (let i = 0; i < 3; i++) {
    const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), new THREE.MeshStandardMaterial({ color: a, emissive: a, emissiveIntensity: 0.5, roughness: 0.4 }));
    bubble.position.set(0.5 - i * 0.11, 0.55 + i * 0.06, -0.2 + i * 0.1);
    bubble.scale.set(1.4, 0.95, 1);
    g.add(bubble);
  }
  return g;
}

function heroAgent(a) {
  const g = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x2a3140, metalness: 0.7, roughness: 0.35 });
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.44, 0.44), metal);
  head.position.y = 0.18;
  g.add(head);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 12), new THREE.MeshBasicMaterial({ color: a }));
    eye.position.set(s * 0.14, 0.22, 0.22);
    g.add(eye);
  }
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.3, 8), metal);
  antenna.position.set(0, 0.56, 0);
  g.add(antenna);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), new THREE.MeshBasicMaterial({ color: a }));
  bulb.position.set(0, 0.74, 0);
  g.add(bulb);
  for (const [r, x] of [[0.34, -0.62], [0.26, 0.68]]) {
    const gear = new THREE.Mesh(new THREE.TorusGeometry(r, 0.05, 8, 10), new THREE.MeshStandardMaterial({ color: a, emissive: a, emissiveIntensity: 0.5, roughness: 0.35 }));
    gear.position.set(x, 0.05, -0.15);
    gear.userData.spin = true;
    g.add(gear);
  }
  return g;
}

function heroEmail(a) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.56, 0.12), new THREE.MeshStandardMaterial({ color: 0x2a1e38, roughness: 0.55 }));
  g.add(body);
  const flap = new THREE.Mesh(new THREE.ConeGeometry(0.44, 0.34, 4), new THREE.MeshStandardMaterial({ color: a, emissive: a, emissiveIntensity: 0.45, roughness: 0.45 }));
  flap.rotation.set(Math.PI / 2, Math.PI / 4, 0);
  flap.position.set(0, 0.16, 0.09);
  flap.scale.set(1, 1, 0.26);
  g.add(flap);
  for (let i = 0; i < 2; i++) {
    const plane = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.34, 4), new THREE.MeshBasicMaterial({ color: a }));
    plane.position.set(0.42 + i * 0.2, 0.34 + i * 0.16, -0.2);
    plane.rotation.set(0.6, 0.4, -0.7);
    g.add(plane);
  }
  return g;
}

function heroTomato(a) {
  const g = new THREE.Group();
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.3, 18), new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 0.85 }));
  pot.position.y = -0.42;
  g.add(pot);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.86, 8), new THREE.MeshStandardMaterial({ color: 0x2f6b3a, roughness: 0.8 }));
  stem.position.y = 0.16;
  g.add(stem);
  const leafMat = new THREE.MeshStandardMaterial({ color: a, emissive: a, emissiveIntensity: 0.2, roughness: 0.7, side: THREE.DoubleSide });
  for (let i = 0; i < 6; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), leafMat);
    const ang = (i / 6) * Math.PI * 2;
    leaf.position.set(Math.cos(ang) * 0.26, 0.12 + (i % 3) * 0.2, Math.sin(ang) * 0.2);
    leaf.scale.set(1.3, 0.25, 0.7);
    leaf.rotation.y = ang;
    g.add(leaf);
  }
  for (const [x, y] of [[0.2, -0.02], [-0.24, 0.18], [0.05, -0.2]]) {
    const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12), new THREE.MeshStandardMaterial({ color: 0xe8452f, roughness: 0.4, emissive: 0x3a0a04, emissiveIntensity: 0.5 }));
    fruit.position.set(x, y, 0.14);
    g.add(fruit);
  }
  return g;
}

function heroThyroid(a) {
  const g = new THREE.Group();
  const glassMat = new THREE.MeshPhysicalMaterial({ color: a, transparent: true, opacity: 0.35, roughness: 0.1, metalness: 0.1 });
  const flaskBase = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.32, 24), glassMat);
  flaskBase.position.y = -0.22;
  g.add(flaskBase);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.34, 18, 1, true), glassMat);
  neck.position.y = 0.12;
  g.add(neck);
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.24, 0.16, 24), new THREE.MeshBasicMaterial({ color: a, transparent: true, opacity: 0.7 }));
  liquid.position.y = -0.3;
  g.add(liquid);
  for (const [x, y, s] of [[0.05, 0.15, 0.06], [-0.06, 0.3, 0.045], [0.02, 0.45, 0.035]]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(s, 10, 8), new THREE.MeshBasicMaterial({ color: a }));
    b.position.set(x, y, 0);
    g.add(b);
  }
  const crossMat = new THREE.MeshBasicMaterial({ color: 0xff5a5a });
  const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.05), crossMat);
  c1.position.set(0, 0.9, 0);
  g.add(c1);
  const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.3, 0.05), crossMat);
  c2.position.set(0, 0.9, 0);
  g.add(c2);
  return g;
}

function heroDance(a) {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: a, emissive: a, emissiveIntensity: 0.45, roughness: 0.5 });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 14), new THREE.MeshStandardMaterial({ color: 0xd9b08c, roughness: 0.7 }));
  head.position.y = 0.42;
  g.add(head);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.3, 6, 12), bodyMat);
  torso.position.y = 0.14;
  g.add(torso);
  const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.36, 18, 1, true), new THREE.MeshStandardMaterial({ color: a, side: THREE.DoubleSide, emissive: a, emissiveIntensity: 0.3, roughness: 0.6 }));
  skirt.position.y = -0.14;
  g.add(skirt);
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.34, 4, 8), bodyMat);
    arm.position.set(s * 0.24, 0.34, 0);
    arm.rotation.z = s * 0.9;
    g.add(arm);
  }
  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.26, 4, 8), bodyMat);
    leg.position.set(s * 0.09, -0.36, 0);
    leg.rotation.z = s * 0.2;
    g.add(leg);
  }
  return g;
}

function heroCycle(a) {
  const g = new THREE.Group();
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1a1e26, metalness: 0.6, roughness: 0.4 });
  for (const s of [-1, 1]) {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 10, 32), wheelMat);
    wheel.position.set(s * 0.42, -0.2, 0);
    g.add(wheel);
    for (let i = 0; i < 4; i++) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.56, 6), wheelMat);
      spoke.position.set(s * 0.42, -0.2, 0);
      spoke.rotation.z = (i / 4) * Math.PI;
      g.add(spoke);
    }
  }
  const frameMat = new THREE.MeshStandardMaterial({ color: a, emissive: a, emissiveIntensity: 0.35, roughness: 0.4, metalness: 0.4 });
  const bars = [
    [[-0.42, -0.2], [-0.08, 0.2]], [[-0.08, 0.2], [0.3, 0.2]], [[0.3, 0.2], [0.42, -0.2]],
    [[-0.08, 0.2], [0.08, -0.2]], [[0.08, -0.2], [0.3, 0.2]], [[-0.08, 0.2], [-0.18, 0.42]],
  ];
  for (const [[x1, y1], [x2, y2]] of bars) {
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, len, 8), frameMat);
    b.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0);
    b.rotation.z = -Math.atan2(dx, dy);
    g.add(b);
  }
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.1), frameMat);
  seat.position.set(-0.16, 0.45, 0);
  g.add(seat);
  return g;
}


function heroAlly(a) {
  const g = new THREE.Group();
  const map = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.62), new THREE.MeshStandardMaterial({ color: 0xe9e1cc, roughness: 0.85 }));
  map.position.y = -0.3;
  g.add(map);
  const streetMat = new THREE.MeshBasicMaterial({ color: 0x9fb3c8 });
  for (const z of [-0.16, 0.04, 0.2]) {
    const st = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.035), streetMat);
    st.rotation.x = -Math.PI / 2;
    st.position.set(0, -0.268, z);
    g.add(st);
  }
  const pinMat = new THREE.MeshStandardMaterial({ color: a, emissive: a, emissiveIntensity: 0.5, metalness: 0.5, roughness: 0.3 });
  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 14), pinMat);
  pin.position.set(0, 0.18, 0);
  pin.scale.set(1, 1.1, 1);
  g.add(pin);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.24, 18), pinMat);
  tip.position.set(0, 0.0, 0);
  tip.rotation.x = Math.PI;
  g.add(tip);
  const hole = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), new THREE.MeshBasicMaterial({ color: 0x1a1208 }));
  hole.position.set(0, 0.21, 0.135);
  g.add(hole);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.018, 8, 40), new THREE.MeshBasicMaterial({ color: a, transparent: true, opacity: 0.65 }));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.26;
  g.add(ring);
  return g;
}

const HEROES = { ally: heroAlly, surch: heroSurch, rag: heroRag, agent: heroAgent, email: heroEmail, tomato: heroTomato, thyroid: heroThyroid, gocycle: heroCycle };


/* ---------------- ALLY NET town ---------------- */
function buildTown(g, accent) {
  const town = new THREE.Group();
  town.position.set(-5.5, 0.02, -1.7);
  g.add(town);

  const base = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.1, 3.2), new THREE.MeshStandardMaterial({ color: 0x16301f, roughness: 1 }));
  base.position.y = -0.05;
  town.add(base);
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x20242e, roughness: 0.9 });
  const r1 = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 3.2), roadMat);
  r1.rotation.x = -Math.PI / 2; r1.position.set(-0.3, 0.006, 0); town.add(r1);
  const r2 = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.5), roadMat);
  r2.rotation.x = -Math.PI / 2; r2.position.set(0, 0.006, 0.05); town.add(r2);

  const housePos = [[-1.9, -1.0], [-1.9, 0.85], [-1.0, -1.05], [-1.0, 1.05], [0.55, -1.0], [0.6, 0.95], [1.55, -0.95], [1.55, 0.9], [2.1, 0.0], [-2.4, -0.1]];
  const wallCols = [0x8a97a8, 0xb8a58a, 0x7d8ea3, 0xa08d7a, 0x9aa8b8];
  housePos.forEach(([x, z], i) => {
    const w = 0.34 + (i % 3) * 0.05, h = 0.24 + (i % 2) * 0.08;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, w * 0.8), new THREE.MeshStandardMaterial({ color: wallCols[i % wallCols.length], roughness: 0.85 }));
    body.position.set(x, h / 2, z);
    body.castShadow = true;
    town.add(body);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, 0.2, 4), new THREE.MeshStandardMaterial({ color: 0x5a3a2a, roughness: 0.8 }));
    roof.position.set(x, h + 0.1, z);
    roof.rotation.y = Math.PI / 4;
    town.add(roof);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.35, h * 0.32), new THREE.MeshBasicMaterial({ color: 0xffcf8a }));
    win.position.set(x, h * 0.58, z + w * 0.4 + 0.002);
    town.add(win);
  });

  /* request pin */
  const reqGroup = new THREE.Group();
  reqGroup.position.set(-1.15, 0, -0.75);
  const reqMat = new THREE.MeshBasicMaterial({ color: 0xff5a5a });
  const reqPin = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 12), reqMat);
  reqPin.position.y = 0.30; reqGroup.add(reqPin);
  const reqTip = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 12), reqMat);
  reqTip.position.y = 0.20; reqTip.rotation.x = Math.PI; reqGroup.add(reqTip);
  const reqRing = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.012, 8, 30), new THREE.MeshBasicMaterial({ color: 0xff8a8a, transparent: true, opacity: 0.8 }));
  reqRing.rotation.x = Math.PI / 2; reqRing.position.y = 0.03; reqGroup.add(reqRing);
  town.add(reqGroup);

  /* volunteers */
  const vols = [];
  const starts = [[1.4, 0.2], [0.35, -0.35], [-2.0, 0.15]];
  starts.forEach(([x, z], i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 12), new THREE.MeshBasicMaterial({ color: i === 0 ? 0x6ff0b0 : 0x6fb8ff }));
    m.position.set(x, 0.12, z);
    town.add(m);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.01, 8, 24), new THREE.MeshBasicMaterial({ color: i === 0 ? 0x6ff0b0 : 0x6fb8ff, transparent: true, opacity: 0.5 }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.01;
    m.add(ring);
    vols.push({ m, start: new THREE.Vector3(x, 0.12, z), target: new THREE.Vector3(-1.15, 0.12, -0.75) });
  });

  let lastT = 0, demoStart = 0;
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const ease = (v) => v * v * (3 - 2 * v);

  return {
    update(t) {
      lastT = t;
      const ph = ((t - demoStart) % 18) / 18;
      const active = ph > 0.04 && ph < 0.86;
      reqGroup.visible = active;
      const pop = active ? clamp01((ph - 0.04) / 0.06) : 0;
      reqGroup.scale.setScalar(active ? 0.6 + pop * 0.4 : 0.001);
      reqPin.position.y = 0.30 + Math.sin(t * 3.2) * 0.03;
      const ps = 1 + Math.sin(t * 4.5) * 0.25;
      reqRing.scale.setScalar(ps);
      reqRing.material.opacity = 0.35 + (1 - ps * 0.5) * 0.4;

      vols.forEach((v, i) => {
        const k = clamp01((ph - 0.14 - i * 0.05) / 0.42);
        const e = ease(k);
        v.m.position.lerpVectors(v.start, v.target, e);
        v.m.position.y = 0.12 + (i === 0 ? Math.abs(Math.sin(t * 8)) * 0.02 : 0);
      });
    },
    play() { demoStart = lastT; },
  };
}

/* ---------------- project world builder ---------------- */

export function buildProjectWorlds({ scene, makeCanvas, makePerson }, startOrigin) {
  const worlds = [];
  PROJECTS.forEach((p, i) => {
    const origin = [0, 0, startOrigin - i * 70];
    const g = new THREE.Group();
    g.position.set(...origin);
    scene.add(g);

    g.add(starfield(300, 50, 0x9fc0ff, 0.2));

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), new THREE.MeshStandardMaterial({ color: 0x050a12, roughness: 0.55, metalness: 0.45 }));
    floor.rotation.x = -Math.PI / 2;
    g.add(floor);
    const grid = new THREE.GridHelper(34, 34, new THREE.Color(p.accent).getHex(), 0x0e1a2a);
    grid.material.transparent = true;
    grid.material.opacity = 0.35;
    grid.position.set(0, 0.01, 0);
    g.add(grid);

    const accent = new THREE.Color(p.accent);
    const hero = HEROES[p.id](p.accent);
    hero.position.set(-5.5, 1.55, 0);
    g.add(hero);
    const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.012, 8, 80), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: 0.7 }));
    haloRing.position.set(-5.5, 1.55, -0.15);
    g.add(haloRing);
    const heroLight = new THREE.PointLight(accent, 26, 14, 2);
    heroLight.position.set(-5.5, 2.2, 1.6);
    g.add(heroLight);

    let town = null;
    if (p.id === 'ally') {
      town = buildTown(g, p.accent);
      hero.position.y = 2.85;
      hero.scale.setScalar(0.72);
      if (makePerson) {
        const me = makePerson({ standing: true, pose: 'idle', headset: false });
        me.group.scale.setScalar(0.55);
        me.group.position.set(-6.5, 0.02, -0.55);
        g.add(me.group);
      }
    }

    /* title board */
    const title = boardMesh(makeCanvas, {
      w: 1024, h: 256, accent: p.accent, eyebrow: `0${i + 1} — PROJECT`, title: p.name, foot: p.tagline,
    }, { w: 4.0, h: 1.0 });
    title.position.set(-5.5, 3.32, -0.9);
    g.add(title);

    /* how-it-works board */
    const steps = boardMesh(makeCanvas, {
      w: 1024, h: 512, accent: p.accent, eyebrow: 'HOW IT WORKS', lines: p.steps,
    }, { w: 2.2, h: 1.4 });
    steps.position.set(-7.6, 1.8, -0.5);
    steps.rotation.y = 0.35;
    g.add(steps);

    /* stats board */
    const statsTex = makeCanvas(1024, 512, (ctx, w, h) => {
      ctx.fillStyle = '#05080f';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = p.accent;
      ctx.lineWidth = 6;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = p.accent;
      ctx.font = '600 26px ui-monospace, Menlo, monospace';
      ctx.fillText('BY THE NUMBERS', 56, 76);
      p.stats.forEach(([v, l], k) => {
        const y = 168 + k * 108;
        ctx.fillStyle = '#f3f7ff';
        ctx.font = '800 56px -apple-system, Helvetica, sans-serif';
        ctx.fillText(v, 56, y);
        ctx.fillStyle = '#a9b8d6';
        ctx.font = '500 24px -apple-system, Helvetica, sans-serif';
        const tw = ctx.measureText(v).width;
        ctx.fillText(l, 56 + Math.max(180, tw + 22), y - 6);
      });
    });
    const stats = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.9), new THREE.MeshBasicMaterial({ map: statsTex, transparent: true }));
    stats.position.set(-4.45, 2.4, -1.0);
    stats.rotation.y = -0.35;
    g.add(stats);

    /* stack chips */
    const stackTex = makeCanvas(1024, 128, (ctx, w, h) => {
      ctx.fillStyle = 'rgba(4,8,16,0.78)';
      ctx.fillRect(0, 0, w, h);
      ctx.font = '600 30px ui-monospace, Menlo, monospace';
      let x = 16;
      for (const s of p.stack) {
        const tw = ctx.measureText(s).width;
        ctx.strokeStyle = p.accent;
        ctx.lineWidth = 3;
        ctx.strokeRect(x, 34, tw + 36, 60);
        ctx.fillStyle = '#dbe6fa';
        ctx.fillText(s, x + 18, 74);
        x += tw + 54;
      }
    });
    const stack = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.375), new THREE.MeshBasicMaterial({ map: stackTex, transparent: true }));
    stack.position.set(-5.7, 0.55, 0.8);
    g.add(stack);

    const ambient = new THREE.HemisphereLight(0x6c84b8, 0x080a10, 0.55);
    g.add(ambient);

    const heroParts = [];
    hero.traverse((o) => { if (o.isMesh) heroParts.push(o); });

    worlds.push({
      key: `project:${p.id}`,
      group: g,
      origin,
      project: p,
      cam: p.id === 'ally' ? { pos: [-5.5, 4.2, 6.0], look: [-5.5, 1.1, -1.0], fov: 50 } : undefined,
      update: (t) => {
        hero.position.y = 1.55 + Math.sin(t * 0.9) * 0.07;
        hero.rotation.y = Math.sin(t * 0.45) * 0.55;
        haloRing.rotation.z = t * 0.25;
        title.position.y = 3.32 + Math.sin(t * 0.7) * 0.03;
        stats.position.y = 2.4 + Math.sin(t * 0.7 + 1.2) * 0.05;
        steps.position.y = 1.8 + Math.sin(t * 0.7 + 2.4) * 0.05;
        stack.position.y = 0.55 + Math.sin(t * 0.8) * 0.03;
        for (const part of heroParts) if (part.userData && part.userData.spin) part.rotation.z = t * 0.8;
        if (town) town.update(t);
      },
      play: () => { if (town) town.play(); },
    });
  });
  return worlds;
}

/* ---------------- mini versions for the room shelf ---------------- */

export function buildShelfObjects() {
  return PROJECTS.map((p) => {
    const object = HEROES[p.id](p.accent);
    object.scale.setScalar(0.4);
    return { key: `project:${p.id}`, object, project: p };
  });
}
