import { useEffect } from "react";
import { isLiteMode } from "../../lib/perf";

const TILT = ".feature-card, .about-info-tile, .about-photo-wrap, .pc-card, .psc-shot";
const MAX_DEG = 9;

/* One delegated listener tilts whichever card is under the mouse */
const useCardTilt = () => {
  useEffect(() => {
    if (isLiteMode) return undefined;
    let active = null;
    let raf = 0;
    let event = null;

    const release = () => {
      if (active) active.style.transform = "";
      active = null;
    };

    const apply = () => {
      raf = 0;
      const card = event.target instanceof Element ? event.target.closest(TILT) : null;
      if (card !== active) release();
      if (!card) return;
      active = card;
      const r = card.getBoundingClientRect();
      const x = Math.min(Math.max((event.clientX - r.left) / r.width, 0), 1) - 0.5;
      const y = Math.min(Math.max((event.clientY - r.top) / r.height, 0), 1) - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * MAX_DEG * 2).toFixed(2)}deg) rotateY(${(x * MAX_DEG * 2).toFixed(2)}deg)`;
    };

    const onMove = (e) => {
      event = e;
      if (!raf) raf = requestAnimationFrame(apply);
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", release);
    return () => {
      cancelAnimationFrame(raf);
      release();
      document.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", release);
    };
  }, []);
};

export default useCardTilt;
