import { useEffect, useRef, useState } from "react";
import type { WorkflowScene } from "@/lib/workflowScene";

const LABELS = ["Trigger", "AI Agent", "Content", "Review", "Report", "Deliver"];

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

    // Fetch the 3D code only when the visitor gets close to the footer.
    const loader = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      loader.disconnect();
      try {
        const { createWorkflowScene } = await import("@/lib/workflowScene");
        if (cancelled) return;
        const labels = [...stage.querySelectorAll<HTMLElement>(".workflow-label")];
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        scene = createWorkflowScene(stage, canvas, labels, reduced);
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

  // Without WebGL the page simply ends with the regular footer.
  if (status === "failed") return null;

  return (
    <div
      ref={stageRef}
      className={`workflow-stage ${status === "ready" ? "is-ready" : ""}`}
      role="img"
      aria-label="Animated workflow: a trigger starts an AI agent, which produces content, review and report steps that are then delivered."
    >
      <canvas ref={canvasRef} />
      {LABELS.map((label) => <span className="workflow-label" key={label}>{label}</span>)}
    </div>
  );
}
