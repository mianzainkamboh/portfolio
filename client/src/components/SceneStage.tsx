import { useEffect, useRef, useState } from "react";
import type { CreateScene, StageScene } from "@/lib/sceneKit";

type Props = {
  className: string;
  /** Dynamic import of the scene, so 3D code never delays the page itself. */
  load: () => Promise<CreateScene>;
};

/** Decorative 3D canvas: loads when close to the screen, and only runs while visible. */
export default function SceneStage({ className, load }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const loadRef = useRef(load);
  const [status, setStatus] = useState<"idle" | "ready" | "failed">("idle");

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    let scene: StageScene | undefined;
    let cancelled = false;
    let visible = false;

    const loader = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      loader.disconnect();
      try {
        const createScene = await loadRef.current();
        if (cancelled) return;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        scene = createScene(stage, canvas, reduced);
        scene.setRunning(visible);
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("failed");
      }
    }, { rootMargin: "900px 0px" });

    const player = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      scene?.setRunning(visible);
    }, { threshold: 0.05 });

    loader.observe(stage);
    player.observe(stage);
    return () => {
      cancelled = true;
      loader.disconnect();
      player.disconnect();
      scene?.dispose();
    };
  }, []);

  // Without WebGL the section simply shows its text.
  if (status === "failed") return null;

  return (
    <div ref={stageRef} className={`scene-stage ${className} ${status === "ready" ? "is-ready" : ""}`} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
