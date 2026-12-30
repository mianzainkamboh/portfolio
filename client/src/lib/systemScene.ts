import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { MINT, createCore, createStage, easeInOut, glowTexture, type CreateScene } from "./sceneKit";

// The "system": a 7x7x7 block of small parts with a hollow centre that holds the core.
const SIDE = 7;
const EDGE = (SIDE - 1) / 2;
const ASSEMBLE = 2.6;
const STAGGER = 1.1;
const FIRST_MOVE = ASSEMBLE + STAGGER + 0.3;
const MOVE = 1.5;
const MOVE_GAP = 0.45;

// Quarter turns of one layer at a time. All parts are identical, so each turn ends where it began.
const MOVES = [
  { axis: 1, layers: [2, 3], turn: 1 },
  { axis: 0, layers: [-3], turn: -1 },
  { axis: 2, layers: [3], turn: 1 },
  { axis: 1, layers: [-3, -2], turn: -1 },
  { axis: 0, layers: [2, 3], turn: 1 },
  { axis: 2, layers: [-1, 0, 1], turn: -1 },
];
const AXES = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];

const { clamp, damp, lerp } = THREE.MathUtils;

export const createSystemScene: CreateScene = (container, canvas, reducedMotion) => {
  const { scene, camera, pointer, run } = createStage(container, canvas, reducedMotion, 24);
  const world = new THREE.Group();
  scene.add(world);

  // Seeded, so the opening looks the same on every visit.
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const spread = (range: number) => (random() - 0.5) * 2 * range;

  const parts: { home: THREE.Vector3; out: THREE.Vector3; loose: THREE.Vector3; spin: THREE.Quaternion; delay: number; drift: number; push: number }[] = [];
  for (let x = -EDGE; x <= EDGE; x++) {
    for (let y = -EDGE; y <= EDGE; y++) {
      for (let z = -EDGE; z <= EDGE; z++) {
        if (Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) <= 1) continue;
        const home = new THREE.Vector3(x, y, z);
        const loose = new THREE.Vector3(spread(1), spread(1), spread(1)).normalize().multiplyScalar(7 + random() * 8);
        parts.push({
          home,
          out: home.clone().normalize(),
          loose,
          spin: new THREE.Quaternion().setFromEuler(new THREE.Euler(spread(3), spread(3), spread(3))),
          delay: (home.length() / (EDGE * 1.74)) * 0.75 + random() * 0.25,
          drift: 0.5 + random(),
          push: 0,
        });
      }
    }
  }

  const geometry = new RoundedBoxGeometry(0.88, 0.88, 0.88, 2, 0.12);
  const lights = new THREE.InstancedBufferAttribute(new Float32Array(parts.length), 1).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute("aLight", lights);
  const material = new THREE.MeshStandardMaterial({ color: "#14443a", metalness: 0.5, roughness: 0.3 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uMint = { value: MINT };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aLight;\nvarying float vLight;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvLight = aLight;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec3 uMint;\nvarying float vLight;")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += uMint * vLight;");
  };
  const block = new THREE.InstancedMesh(geometry, material, parts.length);
  block.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  block.frustumCulled = false;
  world.add(block);

  const { crystal, halo } = createCore(1.25, glowTexture());
  halo.renderOrder = -1;
  world.add(crystal, halo);
  const coreLight = new THREE.PointLight(MINT, 40, 9, 1.6);
  world.add(coreLight);

  let width = 1;
  let height = 1;

  /** Keep the block at a set pixel size and place: right of the text, or above it on small screens. */
  function frame(nextWidth: number, nextHeight: number) {
    width = nextWidth;
    height = nextHeight;
    const stacked = width <= 900;
    const size = stacked ? Math.min(width * 0.7, height * 0.34) : Math.min(width * 0.38, height * 0.64);
    const centreX = width * (stacked ? 0.5 : 0.765);
    const centreY = height * (stacked ? 0.27 : 0.5);
    const worldHeight = (11.2 * height) / size;
    camera.position.set(0, 0, worldHeight / 2 / Math.tan((camera.fov * Math.PI) / 360));
    camera.setViewOffset(width, height, width / 2 - centreX, height / 2 - centreY, width, height);
    camera.updateMatrixWorld();
  }

  const position = new THREE.Vector3();
  const quaternion = new THREE.Quaternion();
  const turn = new THREE.Quaternion();
  const scale = new THREE.Vector3();
  const matrix = new THREE.Matrix4();
  const identity = new THREE.Quaternion();
  const raycaster = new THREE.Raycaster();
  const cursor = new THREE.Vector2();
  const inverse = new THREE.Matrix4();
  let scrolled = 0;

  function draw(time: number, delta: number) {
    const bounds = container.getBoundingClientRect();
    scrolled = reducedMotion ? 0 : damp(scrolled, clamp(-bounds.top / bounds.height, 0, 1), 9, delta);

    world.rotation.x = damp(world.rotation.x, 0.56 + pointer.y * 0.1, 3, delta);
    world.rotation.y = damp(world.rotation.y, 0.72 + time * 0.07 + pointer.x * 0.22 + scrolled * 0.9, 3, delta);
    if (delta === 0 && time < 0.1 || reducedMotion) world.rotation.set(0.56, 0.72, 0);
    world.position.y = reducedMotion ? 0 : Math.sin(time * 0.7) * 0.12;
    world.updateMatrixWorld();

    let reach = false;
    if (pointer.seen) {
      cursor.set(
        ((((pointer.x + 1) / 2) * window.innerWidth - bounds.left) / width) * 2 - 1,
        1 - ((((pointer.y + 1) / 2) * window.innerHeight - bounds.top) / height) * 2,
      );
      raycaster.setFromCamera(cursor, camera);
      raycaster.ray.applyMatrix4(inverse.copy(world.matrixWorld).invert());
      reach = true;
    }

    const elapsed = time - FIRST_MOVE;
    const step = Math.floor(elapsed / (MOVE + MOVE_GAP));
    const phase = clamp((elapsed - step * (MOVE + MOVE_GAP)) / MOVE, 0, 1);
    const move = elapsed > 0 && !reducedMotion ? MOVES[step % MOVES.length] : undefined;
    const working = move ? Math.sin(phase * Math.PI) : 0;
    if (move) turn.setFromAxisAngle(AXES[move.axis], (easeInOut(phase) * move.turn * Math.PI) / 2);

    parts.forEach((part, i) => {
      const settled = easeInOut(clamp((time - part.delay * STAGGER) / ASSEMBLE, 0, 1));
      const moving = move?.layers.includes(part.home.getComponent(move.axis)) ?? false;

      position.copy(part.home);
      quaternion.copy(identity);
      if (moving) {
        position.applyQuaternion(turn);
        quaternion.copy(turn);
      }

      // Parts near the pointer ease outwards and light up.
      const near = reach ? Math.exp(-raycaster.ray.distanceSqToPoint(position) / 2.2) : 0;
      part.push = damp(part.push, near, 6, delta);

      // Scrolling away gently takes the system apart again.
      const apart = scrolled * scrolled * 9 * part.drift;
      position.addScaledVector(part.out, part.push * 0.75 + apart);
      if (apart > 0.001) quaternion.slerp(part.spin, Math.min(scrolled * 0.6, 1));

      if (settled < 1) {
        position.lerp(part.loose, 1 - settled);
        quaternion.slerp(part.spin, 1 - settled);
      }
      scale.setScalar(lerp(0.45, 1, settled));
      block.setMatrixAt(i, matrix.compose(position, quaternion, scale));
      lights.setX(i, (moving ? working * 0.34 : 0) + part.push * 0.5 + (1 - settled) * 0.12);
    });
    block.instanceMatrix.needsUpdate = true;
    lights.needsUpdate = true;

    crystal.rotation.y += delta * (0.4 + working * 1.4);
    crystal.material.emissiveIntensity = 0.35 + working * 0.35;
    halo.scale.setScalar(19 + working * 2);
    halo.material.opacity = (0.2 + working * 0.09) * clamp(time / 1.5, 0, 1);
    coreLight.intensity = 40 + working * 45;
  }

  return run(frame, draw, FIRST_MOVE);
};
