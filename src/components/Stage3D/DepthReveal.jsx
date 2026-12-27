import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { isLowEnd } from "../../lib/perf";

/* Panel lies back in space and stands up as it is scrolled into view */
const DepthReveal = ({ children, className = "" }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.45"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [32, 0]);
  const z = useTransform(scrollYProgress, [0, 1], [-220, 0]);

  return (
    // the ref stays on an untransformed box so the measurement never shifts
    <div ref={ref} className={`relative ${className}`}>
      <motion.div style={isLowEnd ? undefined : { rotateX, z, transformPerspective: 1300, transformOrigin: "50% 100%" }}>
        {children}
      </motion.div>
    </div>
  );
};

export default DepthReveal;
