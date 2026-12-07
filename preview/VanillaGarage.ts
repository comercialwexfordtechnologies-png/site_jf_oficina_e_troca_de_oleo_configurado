/**
 * Versão "vanilla" (Three.js puro) da cena da oficina, usada apenas na
 * pré-visualização estática (sem npm). O projeto oficial usa React Three Fiber
 * em src/three/. Mesma composição, mesmos carros, mesmas texturas.
 */
import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { drive, MAX_SPEED } from '@/state/driveStore';
import { intro, playIntro } from '@/three/intro';
import { buildShape, extrude, polyShape, type CarSpec } from '@/three/cars/geometry';
import { HB20, HRV } from '@/three/cars/specs';
import { concreteTexture, glowTexture, pillarsTexture, plateTexture } from '@/three/textures';
import { asset } from '@/lib/asset';

const ORANGE = 0xff7a00;
type Tick = (dt: number, t: number) => void;

const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);
function box(w: number, h: number, d: number, mat: THREE.Material, pos: [number, number, number], parent: THREE.Object3D) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(...pos);
  parent.add(m);
  return m;
}

/* ---------------- carros ---------------- */
function buildCar(spec: CarSpec, headlightBoost: number, ticks: Tick[]) {
  const g = new THREE.Group();
  const paint = new THREE.MeshPhysicalMaterial({
    color: spec.paint,
    metalness: spec.paintMetalness,
    roughness: spec.paintRoughness,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.4,
  });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x05070a, metalness: 0.9, roughness: 0.04, clearcoat: 1, envMapIntensity: 2 });
  g.add(new THREE.Mesh(extrude(buildShape(spec), spec.width, 0.07), paint));
  g.add(new THREE.Mesh(extrude(polyShape(spec.cabin), spec.width * spec.cabinInset, 0.06), glass));
  g.add(new THREE.Mesh(extrude(polyShape(spec.roof), spec.width * (spec.cabinInset + 0.03), 0.03), paint));
  const half = spec.width / 2;

  if (spec.roofRails) {
    const railMat = std({ color: 0x1b1c1f, metalness: 0.8, roughness: 0.3 });
    for (const s of [-1, 1]) {
      box(Math.abs(spec.roof[0][0] - spec.roof[2][0]) * 0.92, 0.035, 0.04, railMat, [(spec.roof[0][0] + spec.roof[2][0]) / 2, spec.roof[2][1] + 0.05, s * half * 0.78], g);
    }
  }

  const hl = spec.headlight;
  const headMat = std({ color: 0xffffff, emissive: hl.color, emissiveIntensity: 3.2 });
  headMat.toneMapped = false;
  const drlMat = std({ color: 0xffffff, emissive: 0xdff1ff, emissiveIntensity: 4 });
  drlMat.toneMapped = false;
  for (const s of [-1, 1]) {
    box(...hl.size, headMat, [hl.x, hl.y, s * hl.z], g);
    box(hl.size[0] * 0.9, 0.018, hl.size[2] * 0.95, drlMat, [hl.x, hl.y - hl.size[1] * 0.9, s * hl.z], g);
  }
  const tl = spec.taillight;
  const tailMat = std({ color: 0x330000, emissive: 0xff1a10, emissiveIntensity: 2.2 });
  tailMat.toneMapped = false;
  for (const s of [-1, 1]) box(...tl.size, tailMat, [tl.x, tl.y, s * tl.z], g);
  if (tl.bar) box(tl.size[0], 0.025, tl.z * 2, tailMat, [tl.x - 0.01, tl.y + 0.02, 0], g);

  box(0.06, spec.grille.h, spec.grille.w, std({ color: 0x060607, metalness: 0.6, roughness: 0.35 }), [spec.grille.x, spec.grille.y, 0], g);

  const plate = plateTexture();
  const plateMat = std({ map: plate, emissive: 0xffffff, emissiveMap: plate, emissiveIntensity: 0.35, roughness: 0.4 });
  const pf = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.17), plateMat);
  pf.position.set(spec.plateFront.x, spec.plateFront.y, 0);
  pf.rotation.y = Math.PI / 2;
  g.add(pf);
  const pr = pf.clone();
  pr.position.set(spec.plateRear.x, spec.plateRear.y, 0);
  pr.rotation.y = -Math.PI / 2;
  g.add(pr);

  for (const s of [-1, 1]) box(0.16, 0.1, 0.14, paint, [spec.mirrorX, spec.mirrorY, s * (half + 0.07)], g);

  const [fx, rx] = spec.wheelsX;
  if (spec.cladding) {
    const clad = std({ color: 0x111214, roughness: 0.75 });
    for (const x of [fx, rx])
      for (const s of [-1, 1]) {
        const m = new THREE.Mesh(new THREE.TorusGeometry(spec.archRadius + 0.02, 0.045, 8, 32, Math.PI), clad);
        m.position.set(x, spec.wheelY, s * (half + 0.02));
        g.add(m);
      }
  }
  const wellMat = std({ color: 0x050505, roughness: 1, side: THREE.DoubleSide });
  for (const x of [fx, rx]) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(spec.archRadius - 0.01, spec.archRadius - 0.01, spec.width - 0.1, 24, 1, true, Math.PI / 2, Math.PI), wellMat);
    m.position.set(x, spec.wheelY + 0.04, 0);
    m.rotation.x = Math.PI / 2;
    g.add(m);
  }

  // rodas
  const r = spec.wheelRadius;
  const w = spec.wheelWidth;
  const tireMat = std({ color: 0x0d0d0e, roughness: 0.92 });
  const sideMat = std({ color: 0x141416, roughness: 0.85 });
  const rimMat = std({ color: 0x25262a, metalness: 0.9, roughness: 0.35 });
  const spokeMat = std({ color: 0xd9dbe0, metalness: 1, roughness: 0.18 });
  const discMat = std({ color: 0x5b5d62, metalness: 0.9, roughness: 0.5 });
  const spokes = spec.rimStyle === 'split5' ? 10 : 14;
  const spinners: THREE.Group[] = [];
  const wz = half - w / 2 + 0.02;
  for (const x of [fx, rx])
    for (const s of [-1, 1] as const) {
      const wheel = new THREE.Group();
      wheel.position.set(x, spec.wheelY, s * wz);
      const spin = new THREE.Group();
      wheel.add(spin);
      const add = (geo: THREE.BufferGeometry, mat: THREE.Material, z: number, rotX = true) => {
        const m = new THREE.Mesh(geo, mat);
        m.position.z = z;
        if (rotX) m.rotation.x = Math.PI / 2;
        spin.add(m);
        return m;
      };
      add(new THREE.CylinderGeometry(r, r, w, 40), tireMat, 0);
      add(new THREE.TorusGeometry(r * 0.86, r * 0.12, 12, 40), sideMat, (w / 2) * s, false);
      add(new THREE.CylinderGeometry(r * 0.7, r * 0.7, 0.04, 40), rimMat, (w / 2 - 0.01) * s);
      add(new THREE.CylinderGeometry(r * 0.58, r * 0.58, 0.02, 32), discMat, (w / 2 - 0.05) * s);
      add(new THREE.CylinderGeometry(r * 0.14, r * 0.14, 0.03, 20), spokeMat, (w / 2 + 0.02) * s);
      for (let i = 0; i < spokes; i++) {
        const a = (i / spokes) * Math.PI * 2 + (spec.rimStyle === 'split5' && i % 2 ? 0.12 : 0);
        const m = new THREE.Mesh(new THREE.BoxGeometry(r * 0.66, spec.rimStyle === 'split5' ? 0.032 : 0.05, 0.03), spokeMat);
        m.position.set(Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36, (w / 2 + 0.012) * s);
        m.rotation.z = a;
        spin.add(m);
      }
      if (spec.caliperColor) {
        const c = box(r * 0.22, r * 0.42, 0.05, std({ color: spec.caliperColor, roughness: 0.35, metalness: 0.3 }), [r * 0.32, r * 0.22, (w / 2 - 0.035) * s], wheel);
        c.rotation.z = 0.6;
      }
      spinners.push(spin);
      g.add(wheel);
    }

  ticks.push((dt) => {
    const v = drive.speed / 3.6;
    for (const s of spinners) s.rotation.z -= Math.min(v / r, 38) * dt;
    const t = drive.throttleSmoothed;
    headMat.emissiveIntensity = (3.2 + t * 2.5) * headlightBoost;
    tailMat.emissiveIntensity = 2.2 + (1 - t) * (drive.speed > 2 ? 3 : 0.6);
  });
  return g;
}

/* ---------------- app ---------------- */
export function createGarage(container: HTMLElement, opts: { reduced: boolean; quality: 'high' | 'low' }) {
  const ticks: Tick[] = [];
  const leds: { mat: THREE.MeshStandardMaterial; intensity: number; delay: number }[] = [];
  const high = opts.quality === 'high';

  const renderer = new THREE.WebGLRenderer({ antialias: high, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, high ? 1.6 : 1.2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060607);
  scene.fog = new THREE.Fog(0x060607, 16, 42);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 90);

  // ambiente de reflexos (equivalente aos Lightformers)
  {
    const env = new THREE.Scene();
    env.background = new THREE.Color(0x050505);
    const strip = (w: number, h: number, color: THREE.ColorRepresentation, k: number, pos: [number, number, number], rot: [number, number, number]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
      m.position.set(...pos);
      m.rotation.set(...rot);
      env.add(m);
    };
    strip(12, 1.2, 0xffffff, 3, [0, 6, 0], [Math.PI / 2, 0, 0]);
    strip(12, 0.6, 0xffffff, 2, [0, 6, -4], [Math.PI / 2, 0, 0]);
    strip(14, 1.4, 0xff7a00, 2.5, [-8, 2, 0], [0, Math.PI / 2, 0]);
    strip(14, 1, 0xff7a00, 2.5, [8, 2, -2], [0, -Math.PI / 2, 0]);
    strip(6, 0.8, 0x4aa3ff, 1.6, [4, 1, 8], [0, Math.PI, 0]);
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(env, 0.04).texture;
    pm.dispose();
  }

  // luzes
  scene.add(new THREE.AmbientLight(0xffffff, 0.12));
  scene.add(new THREE.HemisphereLight(0x3a4250, 0x140a02, 0.35));
  const pl = (c: number, i: number, d: number, decay: number, p: [number, number, number], parent: THREE.Object3D = scene) => {
    const l = new THREE.PointLight(c, i, d, decay);
    l.position.set(...p);
    parent.add(l);
    return l;
  };
  pl(ORANGE, 18, 14, 1.6, [-6, 3, 2]);
  pl(ORANGE, 14, 12, 1.6, [8, 2.5, -2]);
  pl(0x3d8bff, 10, 9, 1.7, [5.5, 1.2, 2.5]);
  const dl = new THREE.DirectionalLight(0xfff4e6, 0.6);
  dl.position.set(4, 8, 6);
  scene.add(dl);

  const led = (pos: [number, number, number], size: [number, number, number], delay: number, intensity = 4, parent: THREE.Object3D = scene) => {
    const mat = std({ color: 0x1a0d00, emissive: ORANGE, emissiveIntensity: 0 });
    mat.toneMapped = false;
    box(...size, mat, pos, parent);
    leds.push({ mat, intensity, delay });
  };

  // piso com reflexo
  const floorGeo = new THREE.PlaneGeometry(60, 40);
  let reflector: Reflector | null = null;
  if (high) {
    reflector = new Reflector(floorGeo, { textureWidth: 1024, textureHeight: 1024, color: 0x8a8a8a, clipBias: 0.003 });
    reflector.rotation.x = -Math.PI / 2;
    reflector.position.set(0, 0, -2);
    scene.add(reflector);
  }
  const floor = new THREE.Mesh(floorGeo, std({ color: 0x0c0c0e, metalness: 0.6, roughness: 0.55, transparent: high, opacity: high ? 0.8 : 1 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0.003, -2);
  scene.add(floor);
  const stripeMat = std({ color: 0xff8a1a, emissive: ORANGE, emissiveIntensity: 0.5 });
  for (const [x, z, w, d] of [[-4.4, -2, 0.12, 22], [5.6, -2, 0.12, 22], [0.6, 4.6, 10.1, 0.12]] as const) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), stripeMat);
    m.rotation.x = -Math.PI / 2;
    m.position.set(x, 0.006, z);
    scene.add(m);
  }

  // paredes e teto
  const concrete = concreteTexture().clone();
  concrete.repeat.set(8, 3);
  concrete.needsUpdate = true;
  box(40, 10, 0.4, std({ map: concrete, color: 0x3a3a40, roughness: 0.9 }), [0, 5, -9.5], scene);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), std({ color: 0x070708, roughness: 1 }));
  ceil.rotation.x = Math.PI / 2;
  ceil.position.set(0, 10, -2);
  scene.add(ceil);
  const beamMat = std({ color: 0x141416, metalness: 0.6, roughness: 0.5 });
  for (let i = 0; i < 7; i++) box(40, 0.25, 0.12, beamMat, [0, 9.6, -9 + i * 2.6], scene);
  led([0, 8.2, -9.25], [40, 0.06, 0.06], 0.1);
  led([2.5, 1.2, -9.25], [13, 0.05, 0.05], 0.25, 3);
  const colMat = std({ color: 0x121214, metalness: 0.5, roughness: 0.5 });
  [-4.6, 9.6].forEach((x, i) => {
    box(0.6, 10, 0.6, colMat, [x, 5, -9], scene);
    led([x + 0.31, 5, -8.95], [0.04, 10, 0.04], 0.2 + i * 0.1);
  });

  // mezanino
  {
    const mz = new THREE.Group();
    mz.position.set(-9.2, 0, -3);
    scene.add(mz);
    box(6, 9, 12, std({ color: 0x0f0f11, roughness: 0.8 }), [0, 4.5, 0], mz);
    const winMat = std({ color: 0x2a1505, emissive: 0xff9a3c, emissiveIntensity: 0.9 });
    for (const y of [2.9, 6.2])
      for (let i = 0; i < 4; i++) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2), winMat);
        m.position.set(3.02, y, -4.5 + i * 2.6);
        m.rotation.y = Math.PI / 2;
        mz.add(m);
      }
    for (const y of [4.6, 8.0]) led([3.05, y, 0], [0.05, 0.06, 12], 0.35, 4, mz);
    const pillars = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2), new THREE.MeshBasicMaterial({ map: pillarsTexture(), transparent: true, toneMapped: false }));
    pillars.position.set(3.06, 1.35, 3.6);
    pillars.rotation.y = Math.PI / 2;
    mz.add(pillars);
  }

  // logotipo
  const logoGroup = new THREE.Group();
  logoGroup.position.set(2.6, 5.1, -9.22);
  scene.add(logoGroup);
  const glowMat = new THREE.MeshBasicMaterial({ map: glowTexture('#ff7a00'), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(7.6 * 1.5, 3.8 * 1.9), glowMat);
  glow.position.z = -0.01;
  logoGroup.add(glow);
  const logoMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, toneMapped: false });
  new THREE.TextureLoader().load(asset('/brand/jf-logo-1024.webp'), (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    logoMat.map = t;
    logoMat.needsUpdate = true;
  });
  logoGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(7.6, 3.8), logoMat));
  pl(0xff8a2a, 12, 9, 1.6, [0, 0, 1.5], logoGroup);
  ticks.push((_, t) => {
    const p = THREE.MathUtils.clamp(intro.logo, 0, 1);
    logoMat.opacity = p;
    logoMat.color.setScalar(1 + drive.throttleSmoothed * 0.25);
    glowMat.opacity = p * (0.55 + Math.sin(t * 1.4) * 0.05 + drive.throttleSmoothed * 0.3);
  });

  // luminárias
  {
    const glowW = glowTexture('#fff3df');
    const shadeMat = std({ color: 0x2b2c30, metalness: 0.9, roughness: 0.3, side: THREE.DoubleSide });
    const bulbMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 3.6, 3.2), toneMapped: false });
    for (const [x, z] of [[-2.5, -4.5], [1.8, -0.8], [4.8, -5.5], [-0.6, 2.4]]) {
      const g = new THREE.Group();
      g.position.set(x, 6.4, z);
      scene.add(g);
      box(0.02, 3.6, 0.02, std({ color: 0x222222 }), [0, 1.8, 0], g);
      g.add(new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.5, 32, 1, true), shadeMat));
      const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.5, 32), bulbMat);
      bulb.position.y = -0.24;
      bulb.rotation.x = Math.PI / 2;
      g.add(bulb);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowW, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false }));
      sp.position.y = -0.3;
      sp.scale.set(2.4, 2.4, 1);
      g.add(sp);
      const spot = new THREE.SpotLight(0xfff1dc, 55, 14, 0.75, 0.7, 1.5);
      spot.position.y = -0.2;
      spot.target.position.set(0, -6, 0);
      g.add(spot, spot.target);
    }
  }

  // armários, ferramentas, pneus, carrinho
  {
    const dark = std({ color: 0x141416, metalness: 0.6, roughness: 0.35 });
    const orangeCab = std({ color: 0xc2410c, metalness: 0.6, roughness: 0.35 });
    const chrome = std({ color: 0xc9ccd2, metalness: 1, roughness: 0.2 });
    for (let i = 0; i < 6; i++) {
      box(1.15, 1.9, 0.7, i % 3 === 1 ? orangeCab : dark, [-2.6 + i * 1.25, 0.95, -8.7], scene);
      for (let j = 0; j < 5; j++) box(0.9, 0.02, 0.02, chrome, [-2.6 + i * 1.25, 0.35 + j * 0.3, -8.34], scene);
    }
    box(3.2, 1.6, 0.05, std({ color: 0x1c1c20, metalness: 0.4, roughness: 0.6 }), [-1.4, 3.1, -9.27], scene);
    for (let i = 0; i < 12; i++) {
      const m = box(0.06, 0.5, 0.03, chrome, [-2.75 + (i % 6) * 0.54, 3.5 - Math.floor(i / 6) * 0.7, -9.2], scene);
      m.rotation.z = 0.1 * (i % 3);
    }
    const tire = std({ color: 0x0c0c0d, roughness: 0.9 });
    const tg = new THREE.TorusGeometry(0.34, 0.15, 14, 36);
    for (const stack of [0, 1])
      for (let i = 0; i < 5; i++) {
        const m = new THREE.Mesh(tg, tire);
        m.position.set(7.2 + stack, 0.16 + i * 0.3, -4.5 - stack * 0.9);
        m.rotation.x = Math.PI / 2;
        scene.add(m);
      }
    const cart = new THREE.Group();
    cart.position.set(6.2, 0, 2.2);
    cart.rotation.y = -0.5;
    scene.add(cart);
    box(1.4, 0.9, 0.6, dark, [0, 0.55, 0], cart);
    box(1.45, 0.04, 0.65, orangeCab, [0, 1.02, 0], cart);
    for (let i = 0; i < 6; i++) {
      const m = box(0.05, 0.45, 0.02, chrome, [-0.5 + i * 0.2, 1.06, 0], cart);
      m.rotation.set(Math.PI / 2, 0, 0.2);
    }
    led([0, 0.12, 0.31], [1.3, 0.03, 0.02], 0.5, 3, cart);
  }

  // HR-V no elevador
  const LIFT_H = 1.55;
  const hrvRoot = new THREE.Group();
  hrvRoot.position.set(-2.7, 0, -4.8);
  hrvRoot.rotation.y = -Math.PI / 2 - 0.35;
  scene.add(hrvRoot);
  {
    const post = std({ color: 0x1a1a1d, metalness: 0.6, roughness: 0.4 });
    const accent = std({ color: 0xc2410c, metalness: 0.4, roughness: 0.4 });
    const arm = std({ color: 0x2a2b2f, metalness: 0.7, roughness: 0.35 });
    for (const z of [-1.45, 1.45]) {
      box(0.32, 4, 0.32, post, [0, 2, z], hrvRoot);
      box(0.18, 3.6, 0.02, accent, [0, 2, z + (z > 0 ? -0.17 : 0.17)], hrvRoot);
      box(0.7, 0.06, 0.7, std({ color: 0x111111 }), [0, 0.03, z], hrvRoot);
      for (const x of [-0.7, 0.7]) {
        const a = box(1.3, 0.1, 0.14, arm, [x, LIFT_H - 0.06, z + (z > 0 ? -0.55 : 0.55)], hrvRoot);
        a.rotation.y = x > 0 ? 0.5 : -0.5;
      }
    }
    box(0.25, 0.2, 3.2, post, [0, 4.05, 0], hrvRoot);
  }
  const hrv = buildCar(HRV, 0.8, ticks);
  hrv.position.x = -0.07;
  hrvRoot.add(hrv);
  ticks.push(() => (hrv.position.y = THREE.MathUtils.smoothstep(intro.camera, 0.15, 0.95) * LIFT_H));

  // HB20 em destaque
  const hbRoot = new THREE.Group();
  hbRoot.position.set(2.4, 0, -0.4);
  hbRoot.rotation.y = -Math.PI / 2 - 0.55;
  scene.add(hbRoot);
  const hb = buildCar(HB20, 1.2, ticks);
  hbRoot.add(hb);
  pl(0x4aa3ff, 6, 6, 1.8, [2.6, 0.4, 0], hbRoot);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 2.6),
    new THREE.MeshBasicMaterial({ map: glowTexture('#000000'), transparent: true, opacity: 0.9, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.01;
  hbRoot.add(shadow);
  ticks.push((_, t) => {
    const amp = 0.0015 + drive.throttleSmoothed * 0.004;
    hb.position.y = Math.sin(t * (drive.rpm / 60) * 0.5) * amp;
    hb.rotation.z = THREE.MathUtils.lerp(hb.rotation.z, drive.throttleSmoothed * 0.012 - drive.shiftKick * 0.006, 0.1);
  });

  // riscos de velocidade
  if (!opts.reduced) {
    const COUNT = 150;
    const lineMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const lines = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.012, 1), lineMat, COUNT);
    lines.frustumCulled = false;
    const cols = [new THREE.Color('#ff8a1a'), new THREE.Color('#ffe7c4'), new THREE.Color('#5aa8ff')];
    const ps = Array.from({ length: COUNT }, (_, i) => {
      lines.setColorAt(i, i % 7 === 0 ? cols[2] : i % 3 === 0 ? cols[1] : cols[0]);
      const side = Math.random() < 0.5 ? -1 : 1;
      return { x: side * (1.5 + Math.random() * 8), y: 0.05 + Math.random() * 6, z: -22 + Math.random() * 32, s: 0.6 + Math.random() * 0.8 };
    });
    scene.add(lines);
    const d = new THREE.Object3D();
    ticks.push((dt) => {
      const sp = drive.speed / MAX_SPEED;
      lineMat.opacity = Math.max(0, sp - 0.12) * 1.1;
      lines.visible = sp > 0.12;
      if (!lines.visible) return;
      const len = 0.4 + sp * 6;
      ps.forEach((p, i) => {
        p.z += drive.speed * 0.12 * p.s * dt;
        if (p.z > 12) p.z = -22;
        d.position.set(p.x, p.y, p.z);
        d.scale.set(1, 1, len * p.s);
        d.updateMatrix();
        lines.setMatrixAt(i, d.matrix);
      });
      lines.instanceMatrix.needsUpdate = true;
    });
  }

  // LEDs acendendo
  ticks.push((_, t) => {
    for (const l of leds) {
      const p = THREE.MathUtils.clamp((intro.lights - l.delay) * 3, 0, 1);
      const flick = p < 1 ? (Math.sin(t * 60 + l.delay * 10) > 0 ? 1 : 0.2) : 1;
      l.mat.emissiveIntensity = l.intensity * p * flick * (1 + drive.throttleSmoothed * 0.35);
    }
  });

  // câmera
  const START = new THREE.Vector3(-7, 7.5, 19);
  const START_LOOK = new THREE.Vector3(1, 3.2, -5);
  const END_WIDE = new THREE.Vector3(0.4, 2.15, 9.4);
  const END_TALL = new THREE.Vector3(0.9, 3.0, 15.5);
  const LOOK = new THREE.Vector3(0.7, 1.7, -2.8);
  const pos = new THREE.Vector3();
  const look = new THREE.Vector3();
  const pointer = new THREE.Vector2();
  const par = new THREE.Vector2();
  const onPointer = (e: PointerEvent) => pointer.set((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
  window.addEventListener('pointermove', onPointer);
  let aspect = 1;
  ticks.push((dt, t) => {
    const portrait = aspect < 1;
    const end = portrait ? END_TALL : END_WIDE;
    const p = intro.camera;
    const sp = drive.speed / MAX_SPEED;
    pos.lerpVectors(START, end, p);
    pos.y += Math.sin(p * Math.PI) * 1.2;
    look.lerpVectors(START_LOOK, LOOK, p);
    if (!opts.reduced) {
      par.lerp(pointer, Math.min(1, dt * 2.5));
      pos.x += par.x * 0.7 * p;
      pos.y += par.y * 0.35 * p;
      pos.z -= sp * 1.4;
      const shake = sp * sp * 0.045 + drive.shiftKick * 0.03;
      pos.x += Math.sin(t * 41) * shake;
      pos.y += Math.sin(t * 57 + 1.3) * shake;
    }
    camera.position.copy(pos);
    camera.lookAt(look);
    const fov = (portrait ? 56 : 38) + (opts.reduced ? 0 : sp * 14);
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  });

  // pós-processamento
  let composer: EffectComposer | null = null;
  let bloom: UnrealBloomPass | null = null;
  if (high) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.9, 0.6, 0.85);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }

  const resize = () => {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    aspect = w / h;
    renderer.setSize(w, h, false);
    composer?.setSize(w, h);
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  const stopIntro = playIntro(opts.reduced);
  const clock = new THREE.Clock();
  let raf = 0;
  let running = false;
  const frame = () => {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    for (const f of ticks) f(dt, t);
    if (composer) composer.render();
    else renderer.render(scene, camera);
  };
  const setActive = (on: boolean) => {
    if (on === running) return;
    running = on;
    if (on) {
      clock.getDelta();
      frame();
    } else cancelAnimationFrame(raf);
  };
  setActive(true);

  return {
    setActive,
    dispose() {
      setActive(false);
      stopIntro();
      ro.disconnect();
      window.removeEventListener('pointermove', onPointer);
      reflector?.dispose();
      composer?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
