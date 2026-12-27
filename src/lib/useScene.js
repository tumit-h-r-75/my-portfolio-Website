import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "./perf";

export const clamp01 = (v) => Math.min(Math.max(v, 0), 1);
export const smooth = (v) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};

// Walks through n stops but lingers on each one, so every card can be read
export const dwell = (progress, stops) => {
  const at = clamp01(progress) * (stops - 1);
  const i = Math.floor(at);
  return i + smooth((at - i - 0.22) / 0.56);
};

/* One scroll listener for the whole site. Only scenes near the screen are updated;
   all measuring happens before any writing, so scrolling never forces extra layout. */
const scenes = new Set();
let raf = 0;

const flush = () => {
  raf = 0;
  const vh = window.innerHeight;
  const work = [];
  for (const scene of scenes) if (scene.near) work.push([scene, scene.el.getBoundingClientRect()]);
  for (const [scene, rect] of work) scene.draw(rect, vh);
};
const request = () => {
  if (!raf) raf = requestAnimationFrame(flush);
};

/** draw(rect, viewportHeight) runs on scroll while the element is near the screen. */
export const useScene = (ref, draw) => {
  const latest = useRef(draw);

  useLayoutEffect(() => {
    latest.current = draw;
    request();
  });

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion) return undefined;
    const scene = { el, near: false, draw: (rect, vh) => latest.current(rect, vh) };
    const observer = new IntersectionObserver(
      ([entry]) => {
        scene.near = entry.isIntersecting;
        request();
      },
      { rootMargin: "25% 0px" }
    );
    observer.observe(el);
    if (!scenes.size) {
      window.addEventListener("scroll", request, { passive: true });
      window.addEventListener("resize", request);
    }
    scenes.add(scene);
    return () => {
      observer.disconnect();
      scenes.delete(scene);
      if (!scenes.size) {
        window.removeEventListener("scroll", request);
        window.removeEventListener("resize", request);
      }
    };
  }, [ref]);
};

/** true from the first time the element is properly on screen */
export const useSeen = (ref, threshold = 0.25) => {
  const [seen, setSeen] = useState(prefersReducedMotion);
  useEffect(() => {
    if (seen || !ref.current) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setSeen(true);
      },
      { threshold }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, seen, threshold]);
  return seen;
};
