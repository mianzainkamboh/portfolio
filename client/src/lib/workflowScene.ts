import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { MINT, canvasTexture, createCore, createStage, easeInOut, easeOut, glowTexture, type CreateScene } from "./sceneKit";

const MINT_BRIGHT = new THREE.Color("#73f2cf");

// `along` is the direction of flow, `across` is the lane. Icons are 24x24 stroke paths.
const NODES = [
  { along: -6.6, across: 0, size: 1.7, icon: "M13 2 4 14h7l-1 8 9-12h-7z" },
  { along: -2.3, across: 0, size: 2.3, icon: "" },
  { along: 2.3, across: -2.9, size: 1.7, icon: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7zM14 2v6h6M8 13h8M8 17h5" },
  { along: 2.3, across: 0, size: 1.7, icon: "M20 6 9 17l-5-5" },
  { along: 2.3, across: 2.9, size: 1.7, icon: "M5 20v-7M12 20V4M19 20V10" },
  { along: 6.6, across: 0, size: 1.7, icon: "M22 2 11 13M22 2l-7 20-4-9-9-4z" },
];
const AGENT = 1;

// One run of the workflow, in seconds. A second run follows half a cycle behind.
const CYCLE = 8;
const EDGES = [
  { from: 0, to: 1, start: 0.4, duration: 1.3 },
  { from: 1, to: 2, start: 2.1, duration: 1.4 },
  { from: 1, to: 3, start: 2.3, duration: 1.4 },
  { from: 1, to: 4, start: 2.5, duration: 1.4 },
  { from: 2, to: 5, start: 4.1, duration: 1.4 },
  { from: 3, to: 5, start: 4.3, duration: 1.4 },
  { from: 4, to: 5, start: 4.5, duration: 1.4 },
];
const NODE_TIMES = [0.25, 1.6, 3.4, 3.6, 3.8, 5.6];
const INTRO = 1.8;

const { smoothstep, clamp, damp } = THREE.MathUtils;

/** Position inside run 0 or 1, or -1 before that run has started. */
const runTime = (flow: number, run: number) => {
  const t = flow - (run * CYCLE) / 2;
  return t < 0 ? -1 : t % CYCLE;
};

const iconTexture = (path: string) =>
  canvasTexture(256, (ctx) => {
    ctx.scale(256 / 24, 256 / 24);
    ctx.translate(2.4, 2.4);
    ctx.scale(0.8, 0.8);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1.7;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.stroke(new Path2D(path));
  });

/** Thin rounded outline that sits on top of a tile. */
function outlineGeometry(size: number) {
  const rounded = (path: THREE.Path, half: number, r: number) => {
    path.moveTo(-half + r, -half);
    path.lineTo(half - r, -half).absarc(half - r, -half + r, r, -Math.PI / 2, 0, false);
    path.lineTo(half, half - r).absarc(half - r, half - r, r, 0, Math.PI / 2, false);
    path.lineTo(-half + r, half).absarc(-half + r, half - r, r, Math.PI / 2, Math.PI, false);
    path.lineTo(-half, -half + r).absarc(-half + r, -half + r, r, Math.PI, Math.PI * 1.5, false);
    return path;
  };
  const half = size / 2 - 0.13;
  const shape = rounded(new THREE.Shape(), half, 0.24) as THREE.Shape;
  shape.holes.push(rounded(new THREE.Path(), half - 0.028, 0.212));
  return new THREE.ShapeGeometry(shape, 10);
}

const edgeMaterial = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: MINT },
      uHead: { value: new THREE.Vector2() },
      uGate: { value: new THREE.Vector2() },
      uDraw: { value: 0 },
    },
    vertexShader: "varying float vT; void main() { vT = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `
      uniform vec3 uColor; uniform vec2 uHead; uniform vec2 uGate; uniform float uDraw; varying float vT;
      float trail(float head) { float d = head - vT; return d > 0.0 ? exp(-d * 6.0) : exp(d * 70.0); }
      void main() {
        float glow = trail(uHead.x) * uGate.x + trail(uHead.y) * uGate.y;
        float drawn = 1.0 - smoothstep(uDraw - 0.02, uDraw, vT);
        gl_FragColor = vec4(uColor * (1.0 + glow * 0.5), (0.24 + glow) * drawn);
        #include <colorspace_fragment>
      }`,
  });

export const createWorkflowScene: CreateScene = (container, canvas, reducedMotion) => {
  const { scene, camera, pointer, run } = createStage(container, canvas, reducedMotion, 26);
  const world = new THREE.Group();
  scene.add(world);

  const glow = glowTexture();
  const glowMaterial = () =>
    new THREE.MeshBasicMaterial({ map: glow, color: MINT, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });

  const nodes = NODES.map(({ size, icon }) => {
    const group = new THREE.Group();
    const tile = new THREE.Group();
    const body = new THREE.Mesh(
      new RoundedBoxGeometry(size, 0.36, size, 6, 0.16),
      new THREE.MeshStandardMaterial({ color: "#15463c", metalness: 0.45, roughness: 0.34, emissive: MINT, emissiveIntensity: 0 }),
    );
    const outline = new THREE.Mesh(
      outlineGeometry(size),
      new THREE.MeshBasicMaterial({ color: MINT, transparent: true, depthWrite: false, toneMapped: false }),
    );
    outline.rotation.x = -Math.PI / 2;
    outline.position.y = 0.186;
    tile.add(body, outline);

    let iconMaterial: THREE.MeshBasicMaterial | undefined;
    if (icon) {
      iconMaterial = new THREE.MeshBasicMaterial({ map: iconTexture(icon), color: MINT_BRIGHT, transparent: true, depthWrite: false, toneMapped: false });
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), iconMaterial);
      plane.rotation.x = -Math.PI / 2;
      plane.position.y = 0.19;
      tile.add(plane);
    }

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(size * 2.7, size * 2.7), glowMaterial());
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.55;
    group.add(tile, floor);
    world.add(group);
    return { group, tile, body, outline, iconMaterial, floor };
  });

  // The agent carries a floating core instead of an icon.
  const { crystal: core, halo: coreGlow } = createCore(0.56, glow);
  nodes[AGENT].tile.add(core, coreGlow);

  const packetGeometry = new THREE.SphereGeometry(0.075, 16, 12);
  const packetMaterial = new THREE.MeshBasicMaterial({ color: "#d9fff3", toneMapped: false });
  const edges = EDGES.map(() => {
    const line = new THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>(new THREE.BufferGeometry(), edgeMaterial());
    const packets = [0, 1].map(() => {
      const packet = new THREE.Mesh(packetGeometry, packetMaterial);
      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: glow, color: MINT, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
      );
      halo.scale.setScalar(0.85);
      packet.add(halo);
      world.add(packet);
      return packet;
    });
    world.add(line);
    return { line, packets, curve: null as unknown as THREE.CubicBezierCurve3 };
  });

  // Wide stages flow left to right; tall stages flow back to front.
  let vertical = false;
  let laneScale = 0;
  let alongScale = 1;
  const place = (along: number, across: number) =>
    vertical ? new THREE.Vector3(across * laneScale, 0, along) : new THREE.Vector3(along, 0, across * laneScale);

  function layout() {
    const nextVertical = width < height * 1.15;
    // Compact stages are shorter with wider lanes.
    const compact = !nextVertical && width < 1000;
    const nextScale = nextVertical ? 1 : compact ? 1.3 : 1.12;
    if (nextVertical === vertical && nextScale === laneScale) return;
    vertical = nextVertical;
    laneScale = nextScale;
    alongScale = compact ? 0.9 : 1;
    NODES.forEach(({ along, across }, i) => nodes[i].group.position.copy(place(along * alongScale, across)));
    EDGES.forEach(({ from, to }, i) => {
      const a = NODES[from];
      const b = NODES[to];
      const start = a.along * alongScale + a.size / 2 - 0.08;
      const end = b.along * alongScale - b.size / 2 + 0.08;
      const bend = (end - start) * 0.5;
      edges[i].curve = new THREE.CubicBezierCurve3(
        place(start, a.across),
        place(start + bend, a.across),
        place(end - bend, b.across),
        place(end, b.across),
      );
      edges[i].line.geometry.dispose();
      edges[i].line.geometry = new THREE.TubeGeometry(edges[i].curve, 72, 0.026, 8);
    });
  }

  let width = 0;
  let height = 0;
  const point = new THREE.Vector3();

  /** Pull the camera back just far enough for every tile to fit. */
  function fitCamera() {
    const direction = new THREE.Vector3(0, vertical ? 1.15 : 0.72, 1).normalize();
    const fits = (distance: number) => {
      camera.position.copy(direction).multiplyScalar(distance);
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld();
      return NODES.every(({ along, across, size }) =>
        [-1, 1].every((sx) =>
          [-1, 1].every((sz) => {
            point.copy(place(along * alongScale, across)).add(new THREE.Vector3((sx * size) / 2, 0, sz * (size / 2 + 0.55))).project(camera);
            return Math.abs(point.x) < 0.88 && Math.abs(point.y) < 0.82;
          }),
        ),
      );
    };
    let near = 8;
    let far = 90;
    for (let i = 0; i < 16; i++) {
      const middle = (near + far) / 2;
      if (fits(middle)) far = middle;
      else near = middle;
    }
    fits(far);
  }

  function resize(nextWidth: number, nextHeight: number) {
    width = nextWidth;
    height = nextHeight;
    layout();
    fitCamera();
  }

  const activity = new Float32Array(NODES.length);

  function draw(time: number, delta: number) {
    const flow = time - INTRO;
    const runs = [runTime(flow, 0), runTime(flow, 1)];

    nodes.forEach(({ tile, body, outline, iconMaterial, floor }, i) => {
      const at = NODE_TIMES[i];
      activity[i] = Math.max(...runs.map((t) => (t < 0 ? 0 : smoothstep(t, at - 0.15, at + 0.4) * (1 - smoothstep(t, at + 0.7, at + 2.1)))));
      const active = activity[i];
      const shown = easeOut(clamp((time - i * 0.13) / 1.1, 0, 1));
      const idle = reducedMotion ? 0 : Math.sin(time * 0.9 + i * 1.3) * 0.035;
      tile.position.y = (shown - 1) * 1.5 + idle + active * 0.17;
      tile.scale.setScalar(Math.max(0.001, shown));
      body.material.emissiveIntensity = active * 0.16;
      outline.material.opacity = 0.32 + active * 0.68;
      if (iconMaterial) iconMaterial.opacity = 0.72 + active * 0.28;
      floor.material.opacity = shown * (0.07 + active * 0.3);
    });

    const thinking = activity[AGENT];
    core.position.y = 0.98 + (reducedMotion ? 0 : Math.sin(time * 1.3) * 0.06);
    core.rotation.y += delta * (0.35 + thinking * 1.5);
    core.material.emissiveIntensity = 0.12 + thinking * 0.5;
    coreGlow.position.y = core.position.y;
    coreGlow.scale.setScalar(2.3 + thinking * 0.9);
    coreGlow.material.opacity = 0.22 + thinking * 0.3;

    edges.forEach(({ line, packets, curve }, i) => {
      const { start, duration } = EDGES[i];
      const { uHead, uGate, uDraw } = line.material.uniforms;
      uDraw.value = easeInOut(clamp((time - 0.5 - i * 0.08) / 0.9, 0, 1)) * 1.03;
      packets.forEach((packet, lane) => {
        const t = runs[lane];
        const progress = t < 0 ? 0 : easeInOut(clamp((t - start) / duration, 0, 1));
        const lit = t < 0 ? 0 : smoothstep(t, start, start + 0.25);
        const end = start + duration;
        uHead.value.setComponent(lane, progress);
        uGate.value.setComponent(lane, lit * (1 - smoothstep(t, end - 0.1, end + 0.6)));
        const scale = lit * (1 - smoothstep(t, end - 0.2, end));
        packet.visible = scale > 0.001;
        if (packet.visible) {
          curve.getPointAt(progress, packet.position);
          packet.scale.setScalar(scale);
        }
      });
    });

    if (!reducedMotion) {
      world.rotation.y = damp(world.rotation.y, pointer.x * 0.13 + Math.sin(time * 0.22) * 0.03, 2.5, delta);
      world.rotation.x = damp(world.rotation.x, pointer.y * 0.06, 2.5, delta);
    }
  }

  // Reduced motion shows one settled frame, mid-run.
  return run(resize, draw, INTRO + 3);
};
