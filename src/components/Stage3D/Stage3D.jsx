import { useContext, useEffect, useRef, useState } from "react";
import { IntroContext } from "../../context/IntroContext";
import { can3D, disable3D, isLiteMode } from "../../lib/perf";
import photoUrl from "../../assets/myImg.webp";
import "./Stage3D.css";

// Three.js is a separate chunk: devices that get the flat version never download it
const Stage3D = () => {
  const introReady = useContext(IntroContext);
  const hostRef = useRef(null);
  const [stage, setStage] = useState(null);

  useEffect(() => {
    if (!can3D) return undefined;
    let instance;
    let cancelled = false;
    import("./createStage")
      .then(({ createStage }) => {
        if (cancelled) return;
        instance = createStage(hostRef.current, { photoUrl, lite: isLiteMode });
        setStage(instance);
      })
      .catch((error) => {
        console.error("3D stage could not start, using the flat version:", error);
        if (!cancelled) disable3D();
      });
    return () => {
      cancelled = true;
      instance?.dispose();
    };
  }, []);

  useEffect(() => {
    if (introReady) stage?.start();
  }, [introReady, stage]);

  return can3D ? <div ref={hostRef} className="stage-3d" aria-hidden="true" /> : null;
};

export default Stage3D;
