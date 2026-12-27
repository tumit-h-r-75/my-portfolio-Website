import { useRef } from "react";
import { FaCode, FaBolt, FaReact, FaLayerGroup, FaRocket, FaCheck } from "react-icons/fa";
import SectionHeading from "../SectionHeading";
import { clamp01, dwell, useScene } from "../../lib/useScene";
import "./TechJourney.css";

const commits = [
  {
    id: 1,
    hash: "e5f0a12",
    branch: "main",
    verb: "init",
    message: "laid the foundations",
    icon: FaCode,
    tagline: "Where curiosity met code",
    description:
      "It started with HTML & CSS — turning blank pages into structured, styled layouts. I learned how the web is built from the ground up, and how good structure makes everything else possible.",
    skills: ["HTML5", "CSS3", "Responsive", "Flexbox & Grid"],
    outcome: "Built my first websites from scratch.",
  },
  {
    id: 2,
    hash: "9c4db83",
    branch: "feat/interactivity",
    verb: "feat",
    message: "brought pages to life",
    icon: FaBolt,
    tagline: "Logic, interactivity, problem-solving",
    description:
      "I dove into JavaScript — variables, loops, functions, the DOM. This is where I learned to think in logic, break problems apart, and make static pages respond, move, and feel alive.",
    skills: ["JavaScript", "DOM", "Async / Await", "Problem Solving"],
    outcome: "Turned flat designs into interactive experiences.",
  },
  {
    id: 3,
    hash: "61bea77",
    branch: "feat/react",
    verb: "refactor",
    message: "adopted component thinking",
    icon: FaReact,
    tagline: "The React mindset",
    description:
      "React changed how I build. I adopted component-driven architecture, learned hooks and state, and started routing between views — building interfaces that scale without turning into a mess.",
    skills: ["React.js", "Hooks", "Router", "Tailwind CSS"],
    outcome: "Built reusable, maintainable UI systems.",
  },
  {
    id: 4,
    hash: "3faed09",
    branch: "feat/mern-stack",
    verb: "feat",
    message: "went full stack",
    icon: FaLayerGroup,
    tagline: "Frontend meets backend",
    description:
      "I connected the dots with Node.js, Express, and MongoDB. Building REST APIs, handling authentication, and managing data completed the picture — the full MERN stack, end to end.",
    skills: ["Node.js", "Express", "MongoDB", "JWT / REST"],
    outcome: "Shipped complete full-stack applications.",
  },
  {
    id: 5,
    hash: "d0c4e75",
    branch: "release/production",
    verb: "release",
    message: "shipped to production",
    icon: FaRocket,
    tagline: "Real products, real users",
    description:
      "Now I focus on shipping. Next.js, performance, and deployment — writing production-ready code with clean architecture, SEO, and the reliability that real-world projects demand.",
    skills: ["Next.js", "Firebase", "Deployment", "Performance"],
    outcome: "Deploying real projects people actually use.",
    head: true,
  },
];

const GAP = 1100; // px of depth between two commits

const TechJourney = () => {
  const sectionRef = useRef(null);
  const floorRef = useRef(null);
  const cardRefs = useRef([]);

  // scrolling flies the camera through the commits
  useScene(sectionRef, (rect, vh) => {
    const at = dwell(-rect.top / Math.max(rect.height - vh, 1), commits.length);
    const side = Math.min(window.innerWidth * 0.3, 420);
    floorRef.current.style.transform = `rotateX(90deg) translateY(${(at * GAP) % 100}px)`;
    cardRefs.current.forEach((card, i) => {
      const d = i - at; // 0 = right in front of us, negative = already behind the camera
      const dir = i % 2 ? 1 : -1;
      // cards stay solid while they fly past, so two texts never show through each other
      const opacity = d < 0 ? clamp01((0.6 + d) * 6) : clamp01(1.75 - d * 0.5);
      const x = d < 0 ? -d * dir * Math.max(side * 4.5, 750) : d * dir * side;
      card.style.visibility = opacity ? "visible" : "hidden";
      card.style.opacity = opacity;
      card.style.transform = `translate3d(${x.toFixed(1)}px, 0, ${(-d * GAP).toFixed(1)}px) rotateY(${(clamp01(Math.abs(d)) * -dir * 24).toFixed(2)}deg)`;
      card.style.zIndex = commits.length - i;
    });
  });

  return (
    <section id="journey">
      <div className="px-6 pt-20 md:pt-28">
        <SectionHeading kicker="The Path" before="Developer " highlight="Journey" align="center" />
      </div>
      <div ref={sectionRef} className="tj" style={{ "--n": commits.length }}>
        <div className="tj-pin">
          <div className="tj-ground" aria-hidden="true">
            <div ref={floorRef} className="tj-floor" />
          </div>
          <ol className="tj-cards">
            {commits.map((c, i) => {
              const Icon = c.icon;
              return (
                <li key={c.id} ref={(el) => (cardRefs.current[i] = el)} className="tj-card">
                  <p className="tj-bar">
                    <span>{c.hash}</span> {c.branch} {c.head && <b>HEAD</b>}
                  </p>
                  <div className="tj-body">
                    <span className="tj-icon"><Icon /></span>
                    <h3>{c.tagline}</h3>
                    <p className="tj-msg">{c.verb}: {c.message}</p>
                    <p className="tj-desc">{c.description}</p>
                    <ul>
                      {c.skills.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                    <p className="tj-outcome">
                      <FaCheck /> {c.outcome}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default TechJourney;
