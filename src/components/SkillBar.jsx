import { useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  FaReact,
  FaNodeJs,
  FaHtml5,
  FaJs,
  FaFireAlt,
  FaLock,
  FaWordpress,
  FaDatabase,
  FaCloudDownloadAlt,
} from "react-icons/fa";
import { SiTailwindcss, SiExpress, SiMongodb, SiTypescript, SiNextdotjs, SiAirtable } from "react-icons/si";
import { NavigateContext } from "../context/NavigateContext";
import { publicApi } from "../lib/publicApi";
import { getTechIcon } from "../lib/techIcons";
import { clamp01, dwell, useScene } from "../lib/useScene";
import "./SkillBar.css";

const frontendSkills = [
  { name: "React.js", icon: FaReact, color: "text-cyan-300" },
  { name: "Next.js", icon: SiNextdotjs, color: "text-white" },
  { name: "TypeScript", icon: SiTypescript, color: "text-blue-400" },
  { name: "JavaScript", icon: FaJs, color: "text-yellow-300" },
  { name: "Tailwind CSS", icon: SiTailwindcss, color: "text-teal-300" },
  { name: "HTML5", icon: FaHtml5, color: "text-orange-400" },
];

const backendSkills = [
  { name: "Node.js", icon: FaNodeJs, color: "text-green-400" },
  { name: "Express.js", icon: SiExpress, color: "text-zinc-200" },
  { name: "MongoDB", icon: SiMongodb, color: "text-emerald-400" },
  { name: "Firebase", icon: FaFireAlt, color: "text-amber-300" },
  { name: "JWT", icon: FaLock, color: "text-purple-300" },
];

const cmsSkills = [
  { name: "WordPress", icon: FaWordpress, color: "text-blue-300" },
  { name: "ACF", icon: SiAirtable, color: "text-cyan-300" },
  { name: "Post Get API", icon: FaCloudDownloadAlt, color: "text-lime-300" },
  { name: "SQL", icon: FaDatabase, color: "text-indigo-300" },
];

const formatCategory = (category = "") => {
  const normalized = category.toLowerCase().trim();
  if (normalized === "frontend") return "Frontend";
  if (normalized === "backend") return "Backend";
  if (normalized === "database" || normalized === "data") return "Database";
  if (normalized === "cms" || normalized === "cms & data") return "CMS";
  if (normalized === "devops") return "DevOps";
  return "Other";
};

// Every skill typed in the admin dashboard is resolved against the shared
// tech-icon registry, so a skill never renders without a matching brand icon.
const iconForSkill = (name = "") => {
  const { Icon, color } = getTechIcon(name);
  return { icon: Icon, color: "", style: { color } };
};

const normalizeSkill = (skill) => {
  const iconMeta = iconForSkill(skill.name);
  return {
    name: skill.name,
    level: skill.level,
    category: formatCategory(skill.category),
    imageUrl: skill.imageUrl || skill.image || "",
    ...iconMeta,
  };
};

const SkillIcon = ({ skill }) =>
  skill.imageUrl ? (
    <img src={skill.imageUrl} alt="" loading="lazy" decoding="async" />
  ) : (
    <skill.icon className={skill.color} style={skill.style} />
  );

const SkillBar = () => {
  const { skillRef } = useContext(NavigateContext);
  const sectionRef = useRef(null);
  const ringRef = useRef(null);
  const wordsRef = useRef(null);
  const [dbSkills, setDbSkills] = useState([]);
  const [loadedFromDb, setLoadedFromDb] = useState(false);

  useEffect(() => {
    let mounted = true;

    publicApi
      .getSkills()
      .then((data) => {
        if (!mounted) return;
        setDbSkills(data.map(normalizeSkill));
        setLoadedFromDb(true);
      })
      .catch(() => {
        if (mounted) setLoadedFromDb(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const categories = useMemo(() => {
    if (!loadedFromDb) {
      return [
        { title: "Frontend", skills: frontendSkills },
        { title: "Backend", skills: backendSkills },
        { title: "CMS & Data", skills: cmsSkills },
      ];
    }

    return ["Frontend", "Backend", "CMS", "Database", "DevOps", "Other"]
      .map((category) => ({
        title: category === "Database" ? "Database & Data" : category === "CMS" ? "CMS & Data" : category,
        skills: dbSkills.filter((skill) => skill.category === category),
      }))
      .filter((category) => category.skills.length > 0);
  }, [dbSkills, loadedFromDb]);

  const count = categories.length;
  const step = 360 / Math.max(count, 3);

  useEffect(() => {
    if (loadedFromDb) sectionRef.current.dispatchEvent(new Event("contentloaded", { bubbles: true }));
  }, [loadedFromDb, count]);

  // scrolling turns the ring one card at a time; the headline slides behind it
  useScene(sectionRef, (rect, vh) => {
    const p = clamp01(-rect.top / Math.max(rect.height - vh, 1));
    const enter = clamp01(1 - rect.top / vh);
    ringRef.current.style.transform = `translateZ(calc(var(--r) * -1)) rotateX(${((1 - enter) * -30).toFixed(2)}deg) rotateY(${(-dwell(p, count) * step + (1 - enter) * 90).toFixed(2)}deg)`;
    wordsRef.current.style.transform = `translate3d(${(12 - p * 62).toFixed(2)}%, 0, 0)`;
  });

  return (
    <section
      id="skills"
      ref={(el) => {
        sectionRef.current = el;
        skillRef.current = el;
      }}
      className="sk"
      style={{ "--n": count, "--k": 0.5 / Math.tan(Math.PI / Math.max(count, 3)) }}
    >
      <div className="sk-pin">
        <h2 ref={wordsRef} className="sk-words">
          Tech <span>skills</span>
          <i aria-hidden="true"> Tech <span>skills</span></i>
        </h2>
        <div className="sk-stage">
          <ul ref={ringRef} className="sk-ring">
            {categories.map((cat, i) => (
              <li key={cat.title} className="sk-card" style={{ "--a": `${i * step}deg` }}>
                <div className={`sk-front${cat.skills.length > 6 ? " is-many" : ""}`}>
                  <h3>{cat.title}</h3>
                  <div className="sk-tiles" aria-hidden="true">
                    <div>
                      {cat.skills.slice(0, 3).map((skill) => (
                        <span key={skill.name}>
                          <SkillIcon skill={skill} />
                        </span>
                      ))}
                    </div>
                  </div>
                  <ul>
                    {cat.skills.map((skill) => (
                      <li key={skill.name} style={{ "--level": `${skill.level || 0}%` }}>
                        <SkillIcon skill={skill} />
                        <span>{skill.name}</span>
                        {skill.level ? <b>{skill.level}%</b> : null}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="sk-back" aria-hidden="true" />
              </li>
            ))}
          </ul>
        </div>
        <p className="sk-note">Modern frontend, backend, and CMS workflow focused on performance and clean architecture.</p>
      </div>
    </section>
  );
};

export default SkillBar;
