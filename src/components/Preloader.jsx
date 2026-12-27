import { useEffect, useRef, useState } from "react";
import { FaNodeJs, FaReact } from "react-icons/fa";
import { SiExpress, SiMongodb } from "react-icons/si";
import { prefersReducedMotion } from "../lib/perf";
import "./Preloader.css";

// Short on purpose: the site mounts behind the doors meanwhile
const LOAD_DURATION = prefersReducedMotion ? 200 : 950;
const OPEN_DURATION = prefersReducedMotion ? 200 : 1000;

/* Entry animation: a cube tumbles in while the seam between two doors lights up,
   then the cube bursts and the doors swing open onto the hero. CSS transforms only, so it keeps
   moving while React is busy mounting the page. */
const Preloader = ({ onReveal, onFinish }) => {
  const [open, setOpen] = useState(false);

  // Latest callbacks in a ref: the parent re-renders when the reveal starts,
  // and that must not restart the timers below.
  const callbacksRef = useRef({ onReveal, onFinish });
  callbacksRef.current = { onReveal, onFinish };

  useEffect(() => {
    const openTimer = setTimeout(() => {
      setOpen(true);
      callbacksRef.current.onReveal?.();
    }, LOAD_DURATION + 50);
    const finishTimer = setTimeout(() => callbacksRef.current.onFinish?.(), LOAD_DURATION + 50 + OPEN_DURATION);

    return () => {
      clearTimeout(openTimer);
      clearTimeout(finishTimer);
    };
  }, []);

  return (
    <div
      className={`pl${open ? " is-open" : ""}`}
      style={{ "--load": `${LOAD_DURATION}ms` }}
      role="status"
      aria-label="Loading portfolio"
    >
      <div className="pl-door pl-door--left" aria-hidden="true"><span>Tumit</span></div>
      <div className="pl-door pl-door--right" aria-hidden="true"><span>Hasan</span></div>
      <i className="pl-seam" aria-hidden="true" />
      <div className="pl-cube-spot" aria-hidden="true">
        <div className="pl-cube">
          <b><FaReact color="#22d3ee" /></b>
          <b><FaNodeJs color="#4ade80" /></b>
          <b><SiMongodb color="#34d399" /></b>
          <b><SiExpress color="#f4f7ee" /></b>
          <b />
          <b />
        </div>
      </div>
    </div>
  );
};

export default Preloader;
