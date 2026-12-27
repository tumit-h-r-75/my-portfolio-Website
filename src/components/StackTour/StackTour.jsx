import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { can3D } from "../../lib/perf";
import "./StackTour.css";

// top → bottom, same order as the 3D layers
const layers = [
  { name: "React", role: "What people see", text: "Reusable components, state and routing. Every screen starts here." },
  { name: "Express", role: "Where requests go", text: "REST routes and middleware that check each request and send it to the right place." },
  { name: "Node.js", role: "What runs it all", text: "The JavaScript runtime behind the API: authentication, business logic and email." },
  { name: "MongoDB", role: "Where data lives", text: "Flexible documents for projects, users and content, ready for the next request." },
];

const StackTour = () => {
  const ref = useRef(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (p) => setActive(Math.round(p * (layers.length - 1))));

  return (
    <section id="stack-tour" ref={ref} className={`st-tour${can3D ? " is-3d" : ""}`}>
      <div className="st-pin">
        <h2 className="st-heading">
          Inside <span>the stack</span>
        </h2>
        <ol className="st-list">
          {layers.map((layer, i) => (
            <motion.li
              key={layer.name}
              className="st-item"
              initial={false}
              animate={
                can3D
                  ? { opacity: active === i ? 1 : 0, y: (i - active) * 60, rotateX: (active - i) * 50 }
                  : { opacity: 1 }
              }
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              style={can3D ? { transformPerspective: 900 } : undefined}
            >
              <h3 className="st-name">{layer.name}</h3>
              <p className="st-role">{layer.role}</p>
              <p className="st-text">{layer.text}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default StackTour;
