import { useContext, useRef } from "react";
import {
  FaUser,
  FaGlobeAmericas,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaGraduationCap,
  FaReact,
  FaNodeJs,
  FaJs,
  FaCode,
  FaLayerGroup,
} from "react-icons/fa";
import { SiMongodb, SiExpress, SiTailwindcss, SiNextdotjs } from "react-icons/si";
import { NavigateContext } from "../context/NavigateContext";
import aboutImg from "../assets/myImg.webp";
import SectionHeading from "../components/SectionHeading";
import { useScene, useSeen } from "../lib/useScene";
import "./About.css";

const floatingTech = [
  { icon: <FaReact className="text-cyan-400" />, label: "React", cls: "about-hex--react" },
  { icon: <SiMongodb className="text-emerald-400" />, label: "MongoDB", cls: "about-hex--mongo" },
  { icon: <FaNodeJs className="text-green-500" />, label: "Node.js", cls: "about-hex--node" },
  { icon: <SiExpress className="text-zinc-200" />, label: "Express.js", cls: "about-hex--express" },
  { icon: <SiTailwindcss className="text-teal-300" />, label: "Tailwind", cls: "about-hex--tailwind" },
  { icon: <SiNextdotjs className="text-white" />, label: "Next.js", cls: "about-hex--next" },
];

const techBar = [
  { icon: <FaReact className="text-cyan-400" />, label: "React" },
  { icon: <FaNodeJs className="text-green-500" />, label: "Node.js" },
  { icon: <SiMongodb className="text-emerald-400" />, label: "MongoDB" },
  { icon: <SiExpress className="text-zinc-200" />, label: "Express.js" },
  { icon: <SiNextdotjs className="text-white" />, label: "Next.js" },
  { icon: <SiTailwindcss className="text-teal-300" />, label: "Tailwind CSS" },
  { icon: <FaJs className="text-yellow-400" />, label: "JavaScript" },
];

const stats = [
  { icon: <FaCode />, value: "1+", label: "Years experience" },
  { icon: <FaLayerGroup />, value: "MERN", label: "Stack" },
  { icon: <FaUser />, value: "Frontend", label: "Focus" },
  { icon: <FaMapMarkerAlt />, value: "Bangladesh", label: "From" },
];

const About = () => {
  const { aboutRef } = useContext(NavigateContext);
  const stageRef = useRef(null);
  const cardRef = useRef(null);
  const detailRef = useRef(null);
  const seen = useSeen(detailRef, 0.1);

  // the portrait turns as it travels up the screen
  useScene(stageRef, (rect, vh) => {
    const p = (vh / 2 - (rect.top + rect.height / 2)) / vh; // 0 in the middle of the screen
    cardRef.current.style.transform = `rotateX(${(p * -14).toFixed(2)}deg) rotateY(${(-16 + p * 62).toFixed(2)}deg)`;
  });

  const personalInfo = [
    { icon: <FaUser />, label: "Name", value: "Tumit Hasan", link: null },
    { icon: <FaGlobeAmericas />, label: "Nationality", value: "Bangladeshi", link: null },
    { icon: <FaMapMarkerAlt />, label: "Address", value: "Jashore, Bangladesh", link: "https://maps.google.com/?q=Jashore,Bangladesh" },
    { icon: <FaPhoneAlt />, label: "Phone", value: "+8801611960330", link: "tel:+8801611960330" },
    { icon: <FaEnvelope />, label: "E-mail", value: "tumithasan1@gmail.com", link: "mailto:tumithasan1@gmail.com" },
    { icon: <FaGraduationCap />, label: "Education", value: "Diploma in CST", link: null },
  ];

  return (
    <section
      ref={aboutRef}
      id="about"
      className="relative mx-auto max-w-[96rem] overflow-hidden px-4 py-20 sm:px-6 md:px-12 md:py-28"
    >
      <SectionHeading kicker="Who I Am" before="ABOUT " highlight="ME" align="center" />

      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
        <div ref={stageRef} className="ab-stage lg:col-span-5">
          <div ref={cardRef} className="ab-card">
            <i className="ab-plate" />
            <i className="ab-plate" />
            <i className="ab-plate" />
            <div className="ab-plate ab-plate--face" />
            {/* cut-out portrait stands out of its frame */}
            <img src={aboutImg} alt="Tumit Hasan" width="592" height="742" loading="lazy" decoding="async" />
            {floatingTech.map((t, i) => (
              <span key={t.label} className={`ab-badge ab-badge--${i + 1}`}>
                {t.icon} {t.label}
              </span>
            ))}
            <p className="ab-tag">
              Open to work <span>Let&apos;s build something amazing together!</span>
            </p>
          </div>
        </div>

        <div ref={detailRef} className={`ab-detail lg:col-span-7${seen ? " is-in" : ""}`}>
          {/* bio */}
          <div className="about-bio">
            <h3 className="about-bio-title">
              MERN Stack <span>Developer</span>
            </h3>
            <div className="about-bio-body">
              <p>
                Hello! I&apos;m <span className="name">Tumit Hasan</span>, a dedicated and
                results-driven MERN Stack Developer with 1+ years of hands-on experience.
                I specialize in{" "}
                <b>React.js</b>, <b>Node.js</b>, <b>MongoDB</b>, <b>Express.js</b>, and{" "}
                <b>Tailwind CSS</b>.
              </p>
              <p>
                I love turning ideas into responsive, functional digital products. I focus
                on clean, maintainable code, and real-world solutions.
              </p>
            </div>
          </div>

          {/* each block rolls from its icon side to its value side */}
          <ul className="ab-stats">
            {stats.map((s, i) => (
              <li key={s.label} className="ab-roll" style={{ transitionDelay: `${200 + i * 130}ms` }}>
                <div className="ab-side ab-side--front">
                  <b>{s.value}</b>
                  {s.label}
                </div>
                <div className="ab-side ab-side--icon" aria-hidden="true">{s.icon}</div>
              </li>
            ))}
          </ul>

          {/* info tiles */}
          <div className="about-info">
            {personalInfo.map((info, i) => {
              const style = { transitionDelay: `${350 + i * 80}ms` };
              const inner = (
                <>
                  <span className="about-info-icon">{info.icon}</span>
                  <div className="min-w-0">
                    <p className="about-info-label">{info.label}</p>
                    <p className="about-info-value truncate">{info.value}</p>
                  </div>
                </>
              );
              return info.link ? (
                <a
                  key={info.label}
                  href={info.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="about-info-tile"
                  style={style}
                >
                  {inner}
                </a>
              ) : (
                <div key={info.label} className="about-info-tile" style={style}>
                  {inner}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ---------- keyboard ---------- */}
      <div className="ab-keys">
        <p>Technologies I work with</p>
        <ul>
          {techBar.map((t) => (
            <li key={t.label}>
              {t.icon} {t.label}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default About;
