import { useEffect, useRef } from "react";

const CLICKABLE = "a, button, [role=button], label";
const TEXT_FIELD = "input, textarea";
const MINT_SURFACE = ".button-primary, .nav-cta";
const LIGHT_SURFACE = ".intro, .experience, .work";

/** Mint dot that tracks the pointer exactly, with a ring that glides after it. */
export default function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const root = document.documentElement;
    const glide = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = 0;
    let y = 0;
    let ringX = 0;
    let ringY = 0;
    let frame = 0;
    let last = 0;

    const place = (el: HTMLElement, left: number, top: number) => {
      el.style.translate = `${left}px ${top}px`;
    };

    const follow = (now: number) => {
      const ease = glide ? 1 - Math.exp(-(now - last) / 70) : 1;
      last = now;
      ringX += (x - ringX) * ease;
      ringY += (y - ringY) * ease;
      const settled = Math.hypot(x - ringX, y - ringY) < 0.1;
      place(ring, settled ? x : ringX, settled ? y : ringY);
      frame = settled ? 0 : requestAnimationFrame(follow);
    };

    const inspect = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return;
      const inHeader = target.closest(".site-header");
      root.classList.toggle("cursor-text", Boolean(target.closest(TEXT_FIELD)));
      root.classList.toggle("cursor-link", Boolean(target.closest(CLICKABLE)));
      root.classList.toggle("cursor-on-mint", Boolean(target.closest(MINT_SURFACE)));
      root.classList.toggle("cursor-on-light", !inHeader && Boolean(target.closest(LIGHT_SURFACE)));
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return hide();
      x = event.clientX;
      y = event.clientY;
      place(dot, x, y);
      if (!root.classList.contains("has-cursor")) {
        ringX = x;
        ringY = y;
        root.classList.add("has-cursor");
        inspect(event.target);
      }
      if (!frame) {
        last = performance.now() - 16;
        frame = requestAnimationFrame(follow);
      }
    };
    const onOver = (event: PointerEvent) => inspect(event.target);
    const onDown = () => root.classList.add("cursor-down");
    const onUp = () => root.classList.remove("cursor-down");
    const hide = () => root.classList.remove("has-cursor", "cursor-down");

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerover", onOver, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("blur", hide);
    root.addEventListener("pointerleave", hide);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerover", onOver);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("blur", hide);
      root.removeEventListener("pointerleave", hide);
      root.classList.remove("has-cursor", "cursor-down", "cursor-text", "cursor-link", "cursor-on-mint", "cursor-on-light");
    };
  }, []);

  return (
    <>
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
    </>
  );
}
