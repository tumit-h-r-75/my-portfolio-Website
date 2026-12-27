import { useContext, useEffect, useRef, useState } from "react";
import {
  FaGithub,
  FaLinkedin,
  FaFacebook,
  FaArrowRight,
  FaDownload,
  FaNodeJs,
  FaReact,
  FaBolt,
  FaShieldAlt,
  FaUserAlt,
  FaCloud,
} from "react-icons/fa";
import { SiMongodb, SiExpress, SiTypescript, SiTailwindcss } from "react-icons/si";
import portrait from "../assets/myImg.webp";
import { IntroContext } from "../context/IntroContext";
import { isLiteMode, prefersReducedMotion } from "../lib/perf";
import { clamp01, useScene, useSeen } from "../lib/useScene";
import { RESUME_URL, RESUME_FILENAME } from "../lib/resume";
import "./Banner.css";

const socials = [
  { icon: <FaGithub />, link: "https://github.com/tumit-h-r-75", label: "GitHub" },
  { icon: <FaLinkedin />, link: "https://www.linkedin.com/in/tumit-hasan-rafi/", label: "LinkedIn" },
  { icon: <FaFacebook />, link: "https://www.facebook.com/tumit.hasan.rafi.2025", label: "Facebook" },
];

// y: height on the orbit, in cube sizes
const cubes = [
  { Icon: FaReact, color: "#22d3ee", y: -0.4 },
  { Icon: SiMongodb, color: "#34d399", y: 0.3 },
  { Icon: SiTypescript, color: "#60a5fa", y: -0.2 },
  { Icon: FaNodeJs, color: "#4ade80", y: 0.5 },
  { Icon: SiTailwindcss, color: "#5eead4", y: -0.5 },
  { Icon: SiExpress, color: "#f4f4f5", y: 0 },
];

const features = [
  { icon: <FaBolt />, title: "High Performance", desc: "Optimized, scalable and fast applications" },
  { icon: <FaShieldAlt />, title: "Clean Code", desc: "Maintainable, reusable and modular code" },
  { icon: <FaUserAlt />, title: "User Focused", desc: "Intuitive experiences that users love" },
  { icon: <FaCloud />, title: "Deploy Ready", desc: "Production ready with CI/CD pipelines" },
];

const ROLES = ["MERN Developer", "React Specialist", "Node.js Engineer", "Problem Solver"];

/* types each role, pauses, deletes it, moves on — only while visible */
const RotatingRole = ({ active }) => {
  const [text, setText] = useState(ROLES[0]);
  const [index, setIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!active || prefersReducedMotion) return undefined;
    const word = ROLES[index % ROLES.length];
    let delay = deleting ? 38 : 80;
    if (!deleting && text === word) delay = 1700;
    if (deleting && text === "") delay = 260;

    const timer = setTimeout(() => {
      if (!deleting && text === word) setDeleting(true);
      else if (deleting && text === "") {
        setDeleting(false);
        setIndex((i) => i + 1);
      } else {
        setText(deleting ? word.slice(0, text.length - 1) : word.slice(0, text.length + 1));
      }
    }, delay);
    return () => clearTimeout(timer);
  }, [active, text, deleting, index]);

  return (
    <span className="hx-role">
      <span className="sr-only">{ROLES[0]}</span>
      <span aria-hidden="true">{text}</span>
      <i className="hx-caret" aria-hidden="true" />
    </span>
  );
};

const Banner = () => {
  const introReady = useContext(IntroContext);
  const heroRef = useRef(null);
  const worldRef = useRef(null);
  const featuresRef = useRef(null);
  const featuresSeen = useSeen(featuresRef, 0.15);
  const [visible, setVisible] = useState(true);
  const view = useRef({ scroll: 0, x: 0, y: 0 });

  // scroll tips the whole set backwards, the mouse looks around in it
  const place = () => {
    const { scroll, x, y } = view.current;
    if (!worldRef.current) return;
    worldRef.current.style.transform = `translate3d(0, ${scroll * 60}px, ${scroll * -420}px) rotateX(${-5 - scroll * 22 - y * 5}deg) rotateY(${x * 12}deg)`;
  };

  useScene(heroRef, (rect) => {
    view.current.scroll = clamp01(-rect.top / rect.height);
    place();
  });

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(heroRef.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isLiteMode || !visible) return undefined;
    let raf = 0;
    const onMove = (e) => {
      view.current.x = e.clientX / window.innerWidth - 0.5;
      view.current.y = e.clientY / window.innerHeight - 0.5;
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0;
          place();
        });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
    };
  }, [visible]);

  return (
    <div id="home" className="banner">
      <div ref={heroRef} className={`hx${introReady ? " is-in" : ""}${visible ? "" : " is-paused"}`}>
        <div className="hx-scene">
          <div ref={worldRef} className="hx-world">
            <div className="hx-floor" />
            <div className="hx-pedestal" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </div>

            <h1 className="hx-title">
              <span className="hx-word hx-full">Full</span> <span className="hx-word hx-stack">Stack</span>{" "}
              <span className="hx-word hx-dev">Dev</span>
            </h1>

            <img
              className="hx-person"
              src={portrait}
              alt="Tumit Hasan"
              width="592"
              height="742"
              fetchPriority="high"
              decoding="async"
            />

            {/* real cubes on a real orbit: they pass behind and in front of the portrait */}
            <div className="hx-tilt" aria-hidden="true">
            <div className="hx-orbit">
              {cubes.map(({ Icon, color, y }, i) => (
                <div key={i} className="hx-seat" style={{ "--a": `${i * 60}deg`, "--y": y, color }}>
                  <div className="hx-cube">
                    <b><Icon /></b>
                    <b><Icon /></b>
                    <b><Icon /></b>
                    <b><Icon /></b>
                    <b />
                  </div>
                </div>
              ))}
            </div>
            </div>
          </div>
        </div>

        <div className="hx-copy">
          <div className="hx-intro">
            <p className="hx-name">
              Tumit Hasan, <RotatingRole active={introReady && visible} />
            </p>
            <p className="hx-desc">
              1+ years of hands-on experience transforming complex problems into elegant, high-performance web
              applications with the MERN ecosystem.
            </p>
          </div>
          <div className="hx-side">
            <div className="hx-actions">
              <button
                type="button"
                className="btn-3d"
                onClick={() => document.getElementById("portfolio")?.scrollIntoView({ behavior: "smooth" })}
              >
                View projects <FaArrowRight />
              </button>
              <a href={RESUME_URL} download={RESUME_FILENAME} className="btn-3d btn-3d--dark">
                Resume <FaDownload />
              </a>
            </div>
            <div className="hx-socials">
              {socials.map((s) => (
                <a key={s.label} href={s.link} target="_blank" rel="noreferrer" aria-label={s.label}>
                  {s.icon}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ul ref={featuresRef} className={`hx-features${featuresSeen ? " is-in" : ""}`}>
        {features.map((f, i) => (
          <li key={f.title} style={{ transitionDelay: `${i * 90}ms` }}>
            <div className="feature-card">
              <span className="feature-icon">{f.icon}</span>
              <div>
                <p className="feature-title">{f.title}</p>
                <p className="feature-desc">{f.desc}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Banner;
