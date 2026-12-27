import { useRef } from "react";
import { FaCheck } from "react-icons/fa";
import { smooth, useScene } from "../lib/useScene";
import SectionHeading from "./SectionHeading";
import "./Experience.css";

// Keep in step with resume/Tumit-Hasan-Resume.html
const work = [
  {
    title: "Firmivra",
    about: "Multi-tenant business platform",
    dates: "Oct 2026 – Present",
    figure: "161",
    label: "pull requests merged",
    points: [
      "Built the firm calendar and client booking, with time zone handling.",
      "Built staff roles and permissions, firm settings and the intake form builder.",
      "Delivered package checkout, tax plan PDFs, automation triggers and the audit log from database to UI.",
      "Wrote migrations, API tests and browser tests for the features I shipped.",
    ],
    stack: ["Next.js", "NestJS", "TypeScript", "Prisma", "PostgreSQL", "Playwright"],
  },
  {
    title: "Client websites",
    about: "Business sites and booking tools",
    dates: "Aug 2025 – Present",
    figure: "1+",
    label: "year shipping client work",
    points: [
      "Built and maintained responsive sites for clients in several industries.",
      "Customised WordPress themes and plugins and connected third-party APIs.",
    ],
    stack: ["React", "Next.js", "WordPress", "PHP"],
  },
];

const Slab = ({ item }) => {
  const rowRef = useRef(null);
  const slabRef = useRef(null);

  // the slab lies on the floor and stands up as it scrolls in
  useScene(rowRef, (rect, vh) => {
    const up = smooth((vh - rect.top) / (vh * 0.55));
    slabRef.current.style.transform = `translate3d(0, 0, ${((up - 1) * 260).toFixed(1)}px) rotateX(${((1 - up) * 62).toFixed(2)}deg)`;
  });

  return (
    <li ref={rowRef} className="xp-row">
      <article ref={slabRef} className="xp-slab">
        <div className="xp-figure">
          <strong>{item.figure}</strong>
          <span>{item.label}</span>
        </div>
        <div className="xp-body">
          <p className="xp-dates">{item.dates}</p>
          <h3>{item.title}</h3>
          <p className="xp-about">{item.about}</p>
          <ul className="xp-points">
            {item.points.map((p) => (
              <li key={p}><FaCheck aria-hidden="true" /> {p}</li>
            ))}
          </ul>
          <ul className="xp-stack">
            {item.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </article>
    </li>
  );
};

const Experience = () => (
  <section id="experience" className="px-4 py-20 sm:px-6 md:px-12 md:py-28">
    <SectionHeading kicker="Where I work" before="Web Developer at " highlight="Exprovia" align="center" />
    <ol className="xp">
      {work.map((item) => (
        <Slab key={item.title} item={item} />
      ))}
    </ol>
  </section>
);

export default Experience;
