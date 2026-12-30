import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export type StageScene = { setRunning(running: boolean): void; dispose(): void };
export type CreateScene = (container: HTMLElement, canvas: HTMLCanvasElement, reducedMotion: boolean) => StageScene;

export const MINT = new THREE.Color("#40e0b7");
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
export const easeOut = (t: number) => 1 - (1 - t) ** 4;

export function canvasTexture(size: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  draw(canvas.getContext("2d")!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export const glowTexture = () =>
  canvasTexture(128, (ctx) => {
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "rgba(255,255,255,1)");
    gradient.addColorStop(0.35, "rgba(255,255,255,.32)");
    gradient.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
  });

/** The glowing crystal that stands for the AI agent, shared by the hero and the workflow. */
export function createCore(radius: number, glow: THREE.Texture) {
  const crystal = new THREE.Mesh(
    new THREE.IcosahedronGeometry(radius, 0),
    new THREE.MeshStandardMaterial({ color: MINT, metalness: 0.25, roughness: 0.22, flatShading: true, emissive: MINT, emissiveIntensity: 0.12 }),
  );
  crystal.rotation.x = 0.35;
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glow, color: MINT, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
  );
  return { crystal, halo };
}

/** Renderer, studio lighting, render loop and clean-up shared by every 3D scene on the page. */
export function createStage(container: HTMLElement, canvas: HTMLCanvasElement, reducedMotion: boolean, fov: number) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 200);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  room.dispose();
  pmrem.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.5;
  const key = new THREE.DirectionalLight("#dffff5", 1.7);
  key.position.set(-5, 9, 5);
  const rim = new THREE.DirectionalLight(MINT, 1.4);
  rim.position.set(6, 3, -8);
  scene.add(key, rim);

  // Pointer position across the window, from -1 to 1.
  const pointer = { x: 0, y: 0, seen: false };

  /** `stillTime` is the moment shown to visitors who prefer reduced motion. */
  function run(onResize: (width: number, height: number) => void, draw: (time: number, delta: number) => void, stillTime: number): StageScene {
    let time = reducedMotion ? stillTime : 0;
    let pixelRatio = Math.min(window.devicePixelRatio, 2);
    let frame = 0;
    let last = 0;
    let slowFrames = 0;

    const render = (delta: number) => {
      draw(time, delta);
      renderer.render(scene, camera);
    };

    const resize = () => {
      const { clientWidth: width, clientHeight: height } = container;
      if (!width || !height) return;
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      onResize(width, height);
      // Resizing clears the canvas, so repaint now rather than flash empty.
      render(0);
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const raw = (now - last) / 1000;
      last = now;
      // Drop to a lighter resolution once if the device cannot keep up.
      slowFrames = raw > 0.026 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames > 45 && pixelRatio > 1) {
        pixelRatio = 1;
        slowFrames = 0;
        resize();
      }
      const delta = Math.min(raw, 0.05);
      time += delta;
      render(delta);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
      pointer.seen = true;
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      window.removeEventListener("pointermove", onPointerMove);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();

    return {
      setRunning(running) {
        if (reducedMotion || running === frame > 0) return;
        if (!running) return stop();
        last = performance.now();
        window.addEventListener("pointermove", onPointerMove, { passive: true });
        frame = requestAnimationFrame(tick);
      },
      dispose() {
        stop();
        observer.disconnect();
        scene.traverse((object) => {
          const { geometry, material } = object as THREE.Mesh<THREE.BufferGeometry, THREE.Material & { map?: THREE.Texture | null }>;
          geometry?.dispose();
          material?.map?.dispose();
          material?.dispose();
        });
        environment.dispose();
        renderer.dispose();
      },
    };
  }

  return { scene, camera, pointer, run };
}
