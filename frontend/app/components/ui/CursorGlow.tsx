"use client";

import { useEffect, useRef } from "react";

const SIZE = 560;
// Time in ms to cover about two thirds of the gap to the cursor. Higher trails more
const FOLLOW_MS = 110;

// Soft light that trails the mouse. Never shown for touch or reduced motion
const CursorGlow = () => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const glow = ref.current;
    if (!glow) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;
    let visible = false;
    let frame = 0;
    let last = 0;

    const place = () => {
      glow.style.transform = `translate3d(${x - SIZE / 2}px, ${y - SIZE / 2}px, 0)`;
    };

    const step = (now: number) => {
      const ease = 1 - Math.exp(-Math.max(now - last, 0) / FOLLOW_MS);
      last = now;
      x += (targetX - x) * ease;
      y += (targetY - y) * ease;

      // Stop once it has caught up, so a still mouse costs nothing
      if (Math.hypot(targetX - x, targetY - y) < 0.5) {
        x = targetX;
        y = targetY;
        frame = 0;
      } else {
        frame = requestAnimationFrame(step);
      }
      place();
    };

    const hide = () => {
      visible = false;
      glow.style.opacity = "0";
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || reducedMotion.matches) {
        if (visible) hide();
        return;
      }

      targetX = event.clientX;
      targetY = event.clientY;

      if (!visible) {
        // Fade in at the cursor instead of flying in from the last position
        visible = true;
        x = targetX;
        y = targetY;
        place();
        glow.style.opacity = "1";
      } else if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    };

    const root = document.documentElement;
    window.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerleave", hide);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", hide);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-cursor-glow
      style={{ width: SIZE, height: SIZE, opacity: 0 }}
      className="pointer-events-none fixed left-0 top-0 z-[9998] rounded-full transition-opacity duration-500
        bg-[radial-gradient(circle_closest-side,rgb(16_185_129/0.14),rgb(16_185_129/0.05)_50%,transparent)]
        dark:bg-[radial-gradient(circle_closest-side,rgb(52_211_153/0.13),rgb(52_211_153/0.045)_50%,transparent)]"
    />
  );
};

export default CursorGlow;
