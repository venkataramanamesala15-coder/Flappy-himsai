"use client";

import { useEffect, useRef } from "react";

/**
 * Runs a callback on every animation frame using requestAnimationFrame.
 * Automatically cleans up when the component unmounts or `active` is false.
 */
export function useGameLoop(
  callback: (deltaTime: number) => void,
  active: boolean
) {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    if (!active) return;

    let rafId: number;
    let lastTime = performance.now();

    function loop(now: number) {
      const dt = now - lastTime;
      lastTime = now;
      callbackRef.current(dt);
      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [active]);
}
