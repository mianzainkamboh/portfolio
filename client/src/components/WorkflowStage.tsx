import { useEffect, useRef, useState } from "react";
import type { WorkflowScene } from "@/lib/workflowScene";

export default function WorkflowStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<"idle" | "ready" | "failed">("idle");

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    let scene: WorkflowScene | undefined;
    let cancelled = false;
    let visible = false;

    // Fetch the 3D code only when the visitor gets close to it.
    const loader = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      loader.disconnect();
      try {
        const { createWorkflowScene } = await import("@/lib/workflowScene");
        if (cancelled) return;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        scene = createWorkflowScene(stage, canvas, reduced);
        scene.setRunning(visible);
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("failed");
      }
    }, { rootMargin: "900px 0px" });

    const player = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      scene?.setRunning(visible);
    }, { threshold: 0.12 });

    loader.observe(stage);
    player.observe(stage);
    return () => {
      cancelled = true;
      loader.disconnect();
      player.disconnect();
      scene?.dispose();
    };
  }, []);

  // Without WebGL the contact section simply shows its text and form.
  if (status === "failed") return null;

  return (
    <div
      ref={stageRef}
      className={`workflow-stage ${status === "ready" ? "is-ready" : ""}`}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} />
    </div>
  );
}
