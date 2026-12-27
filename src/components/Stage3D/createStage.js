import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/* ============================================================
   One WebGL scene behind the whole site: a physical "MERN stack".
   Hero   → assembled, sits in the [data-stage-slot] element
   Tour   → pulled apart, one layer in focus at a time
   Others → drifts, dimmed, behind the content
   ============================================================ */

const FOV = 32;
const CAM_Z = 14;
const SLAB = 3.2;
const THICK = 0.46;
const BASE_YAW = -0.6;

// top → bottom
const LAYERS = [
  { name: "REACT", color: "#a3e635", ink: "#0a0f02" },
  { name: "EXPRESS", color: "#d7ddd0", ink: "#10130d" },
  { name: "NODE", color: "#3f7a1c", ink: "#f4fbe9" },
  { name: "MONGODB", color: "#2b3227", ink: "#c6f27a" },
];

// x / y: -1…1 of the visible half width / height. gap: distance between layers.
const POSES = [
  { id: "about", x: 0.95, y: 0.5, size: 0.5, gap: 1.5, yaw: 0.8, tilt: 0.4, opacity: 0.14 },
  { id: "stack-tour", x: 0.42, y: 0, size: 0.78, gap: 1.85, yaw: 0, tilt: 0.42, opacity: 1, tour: true },
  { id: "skills", x: -0.95, y: 0.3, size: 0.5, gap: 1.4, yaw: 1.4, tilt: 0.3, opacity: 0.14 },
  { id: "education", x: 0.9, y: -0.55, size: 0.5, gap: 1.2, yaw: 2.2, tilt: 0.5, opacity: 0.2 },
  { id: "journey", x: -0.95, y: 0, size: 0.6, gap: 1.6, yaw: 3.2, tilt: 0.3, opacity: 0.2 },
  { id: "process", x: 0, y: 0, size: 0.6, gap: 1.2, yaw: 4.2, tilt: 0.4, opacity: 0.12 },
  { id: "portfolio", x: 0, y: 0, size: 0.6, gap: 1, yaw: 5.2, tilt: 0.4, opacity: 0 },
  { id: "contact", x: 1, y: 0.5, size: 0.5, gap: 0.62, yaw: Math.PI * 2, tilt: 0.5, opacity: 0.22 },
];

const HIDDEN = { x: 0, y: 0, size: 0.5, gap: 1, yaw: 0, tilt: 0.4, opacity: 0, tour: 0 };

const clamp01 = (v) => Math.min(Math.max(v, 0), 1);
const smooth = (v) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};
const easeOut = (t) => 1 - Math.pow(1 - clamp01(t), 4);

const makeLabel = (text, ink) => {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const draw = () => {
    ctx.clearRect(0, 0, 1024, 128);
    ctx.fillStyle = ink;
    ctx.textBaseline = "middle";
    ctx.font = '118px "Bebas Neue", Impact, sans-serif';
    ctx.fillText(text, 6, 70);
    texture.needsUpdate = true;
  };
  draw();
  return { texture, draw };
};

export const createStage = (host, { photoUrl, lite }) => {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.shadowMap.enabled = !lite;
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.z = CAM_Z;

  // plain lights instead of an environment map: less setup work on the first visit
  const sky = new THREE.HemisphereLight("#f4fbe9", "#1a2410", 1.5);

  const key = new THREE.DirectionalLight("#ffffff", 2.4);
  key.position.set(-4, 9, 7);
  key.castShadow = !lite;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 8, bottom: -8, near: 1, far: 30 });
  key.shadow.normalBias = 0.03;
  const rim = new THREE.DirectionalLight("#bef264", 2.2);
  rim.position.set(7, 2, -6);
  const fill = new THREE.DirectionalLight("#e8f5d0", 0.9);
  fill.position.set(5, 1, 8);
  scene.add(sky, key, rim, fill);

  /* ---------- the stack ---------- */
  const stack = new THREE.Group();
  stack.rotation.order = "XYZ";
  scene.add(stack);

  const slabGeo = new RoundedBoxGeometry(SLAB, THICK, SLAB, 4, 0.12);
  const labelGeo = new THREE.PlaneGeometry(2.72, 0.34);
  const std = (color, roughness = 0.42, metalness = 0.1) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const lime = std("#a3e635", 0.35);
  const bone = std("#e6eadf", 0.5);
  const dark = std("#161a13", 0.4, 0.3);

  const add = (parent, geometry, material, x, y, z) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const block = (w, h, d) => new RoundedBoxGeometry(w, h, d, 2, Math.min(w, h, d) * 0.24);

  const labels = [];
  const slabs = LAYERS.map((layer) => {
    const group = new THREE.Group();
    const body = add(group, slabGeo, std(layer.color), 0, 0, 0);
    const label = makeLabel(layer.name, layer.ink);
    labels.push(label);
    const labelMat = new THREE.MeshBasicMaterial({ map: label.texture, transparent: true, toneMapped: false });
    const front = new THREE.Mesh(labelGeo, labelMat);
    front.position.set(0, 0, SLAB / 2 + 0.004);
    const side = new THREE.Mesh(labelGeo, labelMat);
    side.position.set(SLAB / 2 + 0.004, 0, 0);
    side.rotation.y = Math.PI / 2;
    group.add(front, side);
    stack.add(group);
    return { group, body, slide: 0 };
  });
  const top = THICK / 2;

  // React: a browser window with the portrait, plus a few UI controls
  const screen = new THREE.Group();
  screen.position.set(-0.05, top + 1.22, -0.3);
  screen.rotation.set(-0.3, 0.5, 0);
  slabs[0].group.add(screen);
  add(screen, new RoundedBoxGeometry(1.94, 2.44, 0.12, 3, 0.055), dark, 0, 0, 0);
  const dotGeo = new THREE.SphereGeometry(0.04, 12, 12);
  [lime, bone, bone].forEach((m, i) => add(screen, dotGeo, m, -0.82 + i * 0.13, 1.1, 0.065));
  const photo = new THREE.TextureLoader().load(photoUrl, (t) => {
    // object-fit: cover, aligned to the top
    const target = 1.8 / 2.1;
    const aspect = t.image.width / t.image.height;
    if (aspect > target) {
      t.repeat.set(target / aspect, 1);
      t.offset.set((1 - target / aspect) / 2, 0);
    } else {
      t.repeat.set(1, aspect / target);
      t.offset.set(0, 1 - aspect / target);
    }
  });
  photo.colorSpace = THREE.SRGBColorSpace;
  photo.anisotropy = 8;
  const picture = new THREE.Mesh(
    new THREE.PlaneGeometry(1.8, 2.1),
    new THREE.MeshBasicMaterial({ map: photo, toneMapped: false })
  );
  picture.position.set(0, -0.1, 0.064);
  screen.add(picture);
  add(slabs[0].group, block(0.95, 0.12, 0.26), dark, -0.85, top + 0.05, 1.2);
  add(slabs[0].group, block(0.4, 0.12, 0.26), bone, 0, top + 0.05, 1.2);
  add(slabs[0].group, block(0.26, 0.12, 0.26), dark, 1.2, top + 0.05, 1.2);

  // Express: three routes, each carrying a request
  const railGeo = block(2.6, 0.07, 0.16);
  const requests = [-0.85, 0, 0.85].map((z, i) => {
    add(slabs[1].group, railGeo, dark, 0, top + 0.03, z);
    return add(slabs[1].group, block(0.42, 0.24, 0.42), i === 1 ? lime : slabs[2].body.material, 0, top + 0.18, z);
  });

  // Node: hexagonal core with a turning ring
  add(slabs[2].group, new THREE.CylinderGeometry(0.85, 0.95, 0.3, 6), dark, 0, top + 0.14, 0);
  add(slabs[2].group, new THREE.CylinderGeometry(0.46, 0.5, 0.2, 6), lime, 0, top + 0.36, 0);
  const pinGeo = block(0.26, 0.14, 0.26);
  const pins = new THREE.Group();
  slabs[2].group.add(pins);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    add(pins, pinGeo, bone, Math.cos(a) * 1.28, top + 0.06, Math.sin(a) * 1.28);
  }

  // MongoDB: collections as stacks of discs
  const discGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.13, 32);
  [[-0.95, -0.95, 3], [0, -0.95, 2], [0.95, -0.95, 3], [-0.95, 0, 1], [0, 0, 3], [0.95, 0, 2], [-0.95, 0.95, 2], [0, 0.95, 1], [0.95, 0.95, 1]].forEach(
    ([x, z, n]) => {
      for (let i = 0; i < n; i++) add(slabs[3].group, discGeo, i === n - 1 ? lime : bone, x, top + 0.07 + i * 0.16, z);
    }
  );

  // data travelling between the layers along the corner posts
  const postGeo = new THREE.CylinderGeometry(0.022, 0.022, 1, 8);
  const postMat = new THREE.MeshBasicMaterial({ color: "#a3e635", transparent: true, opacity: 0.45 });
  const packetGeo = new THREE.SphereGeometry(0.085, 16, 16);
  const packetMat = new THREE.MeshBasicMaterial({ color: "#ecfccb", toneMapped: false });
  const lanes = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([sx, sz], i) => {
    const x = sx * 1.4;
    const z = sz * 1.4;
    const post = new THREE.Mesh(postGeo, postMat);
    post.position.set(x, 0, z);
    const packet = new THREE.Mesh(packetGeo, packetMat);
    packet.position.set(x, 0, z);
    stack.add(post, packet);
    return { post, packet, phase: i * 0.27, dir: i % 2 ? 1 : -1 };
  });

  document.fonts?.load('118px "Bebas Neue"').then(() => labels.forEach((l) => l.draw())).catch(() => {});

  /* ---------- sizing ---------- */
  let width = 1;
  let height = 1;
  let dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 1.75);
  const resize = () => {
    width = host.clientWidth || 1;
    height = host.clientHeight || 1;
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(host);

  /* ---------- pointer ---------- */
  const pointer = new THREE.Vector2(0, 0);
  const lean = new THREE.Vector2(0, 0);
  let pointerActive = false;
  const onPointer = (e) => {
    if (e.pointerType === "touch") return;
    pointerActive = true;
    pointer.set((e.clientX / width) * 2 - 1, 1 - (e.clientY / height) * 2);
  };
  window.addEventListener("pointermove", onPointer, { passive: true });
  const raycaster = new THREE.Raycaster();
  const bodies = slabs.map((s) => s.body);

  /* ---------- where should the stack be for this scroll position? ---------- */
  const viewH = 2 * CAM_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const readPose = () => {
    const viewW = viewH * camera.aspect;
    const narrow = width < 1024;
    let pose = { ...HIDDEN };
    let focus = 0;

    const slot = document.querySelector("[data-stage-slot]");
    if (slot) {
      const r = slot.getBoundingClientRect();
      const h = (r.height / height) * viewH;
      const w = (r.width / width) * viewW;
      pose = {
        x: ((r.left + r.width / 2) / width) * 2 - 1,
        y: 1 - ((r.top + r.height / 2) / height) * 2,
        size: Math.min(h / 7.2, w / 5),
        gap: 0.95,
        yaw: 0,
        tilt: 0.42,
        opacity: 1,
        tour: 0,
      };
    }

    for (const p of POSES) {
      const el = document.getElementById(p.id);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const k = slot || p !== POSES[0] ? smooth((height * 0.9 - r.top) / (height * 0.7)) : 1;
      if (k === 0) continue;
      const target = { ...p, tour: p.tour ? 1 : 0 };
      if (p.tour) {
        focus = clamp01(-r.top / Math.max(r.height - height, 1)) * (LAYERS.length - 1);
        if (narrow) Object.assign(target, { x: 0, y: 0.34, gap: 1.6, size: Math.min(0.52, viewW / 5.8) });
      } else if (narrow) {
        target.opacity = 0; // no free space beside the text on phones
      }
      for (const prop of Object.keys(HIDDEN)) pose[prop] += (target[prop] - pose[prop]) * k;
    }
    pose.focus = focus;
    return pose;
  };

  /* ---------- loop ---------- */
  let raf = 0;
  let last = performance.now();
  let time = 0;
  let intro = 0;
  let introOn = false;
  let ready = false;
  let gap = 0.95;
  let slow = 0;
  let shownOpacity = -1;

  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const raw = (now - last) / 1000;
    const dt = Math.min(raw, 0.05);
    last = now;
    time += dt;
    if (introOn && ready) intro = Math.min(intro + Math.min(raw, 0.1) / 1.5, 1);

    const pose = readPose();
    const opacity = introOn && ready ? pose.opacity : 0;
    if (Math.abs(opacity - shownOpacity) > 0.004) {
      shownOpacity = opacity;
      host.style.opacity = opacity.toFixed(3);
    }
    if (opacity < 0.01) return; // nothing visible: no GPU work

    // sustained slow frames → lower the resolution instead of stuttering
    slow = time > 6 && raw > 0.026 && raw < 0.3 ? slow + 1 : Math.max(slow - 2, 0);
    if (slow > 40 && dpr > 1) {
      dpr = Math.max(dpr * 0.8, 1);
      slow = 0;
      resize();
    }

    const damp = 1 - Math.exp(-dt * 6);
    lean.x += (pointer.x - lean.x) * damp;
    lean.y += (pointer.y - lean.y) * damp;
    gap += (pose.gap - gap) * damp;

    let hovered = -1;
    if (pointerActive && !lite && intro === 1 && opacity > 0.9) {
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObjects(bodies, false)[0];
      if (hit) hovered = bodies.indexOf(hit.object);
    }

    const viewW = viewH * camera.aspect;
    stack.position.set(pose.x * viewW * 0.5, pose.y * viewH * 0.5, 0);
    stack.scale.setScalar(pose.size);
    stack.rotation.x = pose.tilt - lean.y * 0.12;
    stack.rotation.y =
      BASE_YAW + pose.yaw + Math.sin(time * 0.35) * 0.14 + lean.x * 0.3 + (1 - easeOut(intro)) * -2.2;

    // centre the assembled stack in the hero, the focused layer in the tour
    const centre = (LAYERS.length - 1) / 2;
    const anchor = -0.95 * (1 - pose.tour) + (pose.focus - centre) * gap * pose.tour * 0.85;
    const y = (i) => (centre - i) * gap + anchor;

    slabs.forEach((slab, i) => {
      const near = pose.tour * clamp01(1 - Math.abs(pose.focus - i) * 1.6);
      const out = Math.max(near * 0.75, hovered === i ? 0.45 : 0);
      slab.slide += (out - slab.slide) * damp;
      // bottom layer lands first, the portrait last
      const land = easeOut(intro * 1.9 - (LAYERS.length - 1 - i) * 0.3);
      slab.group.position.set(0, y(i) + (1 - land) * 9 + Math.sin(time * 0.9 + i * 0.7) * 0.035, slab.slide);
    });

    requests.forEach((r, i) => {
      r.position.x = Math.sin(time * (0.7 + i * 0.22) + i * 2) * 1.05;
    });
    pins.rotation.y = time * 0.4;

    const yTop = y(0);
    const yBottom = y(LAYERS.length - 1);
    const wire = smooth((intro - 0.75) * 4);
    lanes.forEach(({ post, packet, phase, dir }) => {
      post.position.y = (yTop + yBottom) / 2;
      post.scale.y = Math.max((yTop - yBottom) * wire, 0.001);
      const t = (time * 0.22 + phase) % 1;
      packet.position.y = yBottom + (yTop - yBottom) * (dir > 0 ? t : 1 - t);
      packet.scale.setScalar(Math.max(Math.sin(t * Math.PI) * wire, 0.001));
    });

    renderer.render(scene, camera);
  };

  const onVisibility = () => {
    cancelAnimationFrame(raf);
    if (!document.hidden) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };
  document.addEventListener("visibilitychange", onVisibility);
  onVisibility();

  // shaders compile in the background, so the page's own intro never stutters
  renderer.compileAsync(scene, camera).finally(() => {
    ready = true;
  });

  return {
    start: () => {
      introOn = true;
    },
    dispose: () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.map?.dispose();
        o.material?.dispose();
      });
      key.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
};
