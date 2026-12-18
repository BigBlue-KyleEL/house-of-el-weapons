// Draws each weapon's real in-game model (Bedrock block geometry, models/<slug>.json + .png) in 3D on the landing page.
// Hovering a weapon turns it slowly around its upright axis, like a dropped item; leaving eases it back.
// If WebGL or loading fails, the flat picture that is already on the page simply stays.
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js";

const D2R = Math.PI / 180;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Bedrock -> Blockbench/three space: x is mirrored, x and y rotations flip sign, rotation order ZYX.
function rotMatrix(rot, pivot) {
  const m = new THREE.Matrix4();
  if (!rot) return m;
  const p = new THREE.Vector3(-pivot[0], pivot[1], pivot[2]);
  const e = new THREE.Euler(-rot[0] * D2R, -rot[1] * D2R, rot[2] * D2R, "ZYX");
  return m.makeTranslation(p.x, p.y, p.z)
    .multiply(new THREE.Matrix4().makeRotationFromEuler(e))
    .multiply(new THREE.Matrix4().makeTranslation(-p.x, -p.y, -p.z));
}

// Corners of each face as seen from outside: top-left, top-right, bottom-left, bottom-right.
function faceCorners(f, a, b) {
  const [x0, y0, z0] = a, [x1, y1, z1] = b;
  switch (f) {
    case "east":  return [[x1,y1,z1],[x1,y1,z0],[x1,y0,z1],[x1,y0,z0]];
    case "west":  return [[x0,y1,z0],[x0,y1,z1],[x0,y0,z0],[x0,y0,z1]];
    case "south": return [[x0,y1,z1],[x1,y1,z1],[x0,y0,z1],[x1,y0,z1]];
    case "north": return [[x1,y1,z0],[x0,y1,z0],[x1,y0,z0],[x0,y0,z0]];
    case "up":    return [[x0,y1,z0],[x1,y1,z0],[x0,y1,z1],[x1,y1,z1]];
    case "down":  return [[x0,y0,z1],[x1,y0,z1],[x0,y0,z0],[x1,y0,z0]];
  }
}

// Classic "box UV" layout, for cubes that give one uv for the whole box.
function boxUV(uv, s) {
  const [u, v] = uv, [x, y, z] = s.map(Math.floor);
  return {
    up:    { uv: [u + z, v], uv_size: [x, z] },
    down:  { uv: [u + z + x, v + z], uv_size: [x, -z] },
    east:  { uv: [u, v + z], uv_size: [z, y] },
    north: { uv: [u + z, v + z], uv_size: [x, y] },
    west:  { uv: [u + z + x, v + z], uv_size: [z, y] },
    south: { uv: [u + 2 * z + x, v + z], uv_size: [x, y] },
  };
}

function buildGeometry(model) {
  const W = model.texture_width, H = model.texture_height;
  const byName = {}, world = {};
  model.bones.forEach(b => (byName[b.name] = b));
  const boneMatrix = b => {
    if (world[b.name]) return world[b.name];
    const parent = b.parent && byName[b.parent] ? boneMatrix(byName[b.parent]) : new THREE.Matrix4();
    return (world[b.name] = parent.clone().multiply(rotMatrix(b.rotation, b.pivot || [0, 0, 0])));
  };
  const pos = [], uvs = [], v = new THREE.Vector3();
  for (const b of model.bones) {
    if (!b.cubes) continue;
    const bm = boneMatrix(b);
    for (const c of b.cubes) {
      const inf = c.inflate || 0, o = c.origin, s = c.size;
      const a = [-(o[0] + s[0]) - inf, o[1] - inf, o[2] - inf];
      const z = [a[0] + s[0] + 2 * inf, a[1] + s[1] + 2 * inf, a[2] + s[2] + 2 * inf];
      const m = bm.clone().multiply(rotMatrix(c.rotation, c.pivot || [0, 0, 0]));
      const faces = Array.isArray(c.uv) ? boxUV(c.uv, s) : (c.uv || {});
      for (const f in faces) {
        const fu = faces[f];
        if (!fu || !fu.uv) continue;
        const [u1, v1] = fu.uv, [uw, vh] = fu.uv_size || [0, 0];
        const u2 = u1 + uw, v2 = v1 + vh;
        const cs = faceCorners(f, a, z).map(p => v.set(p[0], p[1], p[2]).applyMatrix4(m).toArray());
        const tc = [[u1, v1], [u2, v1], [u1, v2], [u2, v2]].map(([u, w]) => [u / W, 1 - w / H]);
        for (const i of [0, 2, 1, 1, 2, 3]) { pos.push(...cs[i]); uvs.push(...tc[i]); }
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.computeVertexNormals();
  return g;
}

async function show(el) {
  const slug = el.dataset.model, box = el.querySelector(".bob");
  const [model, tex] = await Promise.all([
    fetch(`models/${slug}.json`).then(r => { if (!r.ok) throw r.status; return r.json(); }),
    new THREE.TextureLoader().loadAsync(`models/${slug}.png`),
  ]);
  tex.magFilter = tex.minFilter = THREE.NearestFilter;
  tex.colorSpace = THREE.SRGBColorSpace;

  const mesh = new THREE.Mesh(buildGeometry(model),
    new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide }));
  // Centre the model and face its broad side to the viewer.
  mesh.geometry.computeBoundingBox();
  const bb = mesh.geometry.boundingBox, size = bb.getSize(new THREE.Vector3()), mid = bb.getCenter(new THREE.Vector3());
  mesh.position.copy(mid).negate();
  const holder = new THREE.Group(); holder.add(mesh);
  const turn = new THREE.Group(); turn.add(holder);
  if (size.x < size.z) holder.rotation.y = Math.PI / 2;
  const tilt = parseFloat(el.dataset.tilt || "0");
  holder.rotation.z += tilt * D2R;

  const scene = new THREE.Scene();
  scene.add(turn, new THREE.AmbientLight(0xffffff, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 1.9); sun.position.set(0.5, 1, 0.9); scene.add(sun);
  const back = new THREE.DirectionalLight(0xffffff, 0.7); back.position.set(-0.6, -0.3, -0.8); scene.add(back);

  const radius = size.length() / 2;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, radius * 20);
  camera.position.set(0, 0, (radius / Math.sin(15 * D2R)) * 0.92);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const canvas = renderer.domElement; canvas.className = "spin model3d";
  canvas.setAttribute("aria-hidden", "true");
  box.appendChild(canvas);
  const fit = () => { const w = box.clientWidth || 200; renderer.setSize(w, w, false); renderer.render(scene, camera); };
  new ResizeObserver(fit).observe(box); fit();
  el.classList.add("is3d");

  // Hover: speed up to a slow turn; leave: ease back to the front, the shortest way.
  let on = false, ang = 0, vel = 0, last = 0, running = false;
  if (el.tagName === "A" && !reduced) {
    const start = () => { if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); } };
    el.addEventListener("pointerenter", () => { on = true; start(); });
    el.addEventListener("pointerleave", () => { on = false; start(); });
    el.addEventListener("focus", () => { on = true; start(); });
    el.addEventListener("blur", () => { on = false; start(); });
  }
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (on) { vel += (60 - vel) * Math.min(1, dt * 2.5); ang += vel * dt; }
    else {
      vel = 0;
      let backAng = ((ang % 360) + 540) % 360 - 180;
      backAng += -backAng * Math.min(1, dt * 3);
      ang = Math.abs(backAng) < 0.05 ? 0 : backAng;
    }
    turn.rotation.y = ang * D2R;
    renderer.render(scene, camera);
    if (on || ang !== 0) requestAnimationFrame(tick); else running = false;
  }
}

document.querySelectorAll(".float[data-model]").forEach(el => show(el).catch(e => console.warn("3D model fell back to picture:", el.dataset.model, e)));
