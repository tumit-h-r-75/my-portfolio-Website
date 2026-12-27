import { useContext, useRef } from "react";
import { FaUniversity, FaMapMarkerAlt, FaBookOpen, FaCheckCircle } from "react-icons/fa";
import { NavigateContext } from "../context/NavigateContext";
import { smooth, useScene } from "../lib/useScene";
import SectionHeading from "./SectionHeading";
import "./Education.css";

const coreSkills = [
  "Python", "Java", "DSA", "DBMS", "Networking",
  "Computer Architecture", "Business Communication", "JavaScript",
];

const facts = [
  { icon: <FaUniversity />, label: "Institute", value: "Satkhira Govt Polytechnic Institute" },
  { icon: <FaMapMarkerAlt />, label: "Location", value: "Satkhira, Khulna, Bangladesh" },
  { icon: <FaBookOpen />, label: "Department", value: "Computer Science & Tech" },
  { icon: <FaCheckCircle />, label: "EIIN", value: "132265" },
];

const Education = () => {
  const { educationRef } = useContext(NavigateContext);
  const stageRef = useRef(null);
  const bookRef = useRef(null);

  // the book opens while it scrolls into view
  useScene(stageRef, (rect, vh) => {
    const open = smooth((vh * 0.92 - rect.top) / (vh * 0.62));
    bookRef.current.style.setProperty("--fold", `${(70 - open * 62).toFixed(2)}deg`);
    bookRef.current.style.transform = `translate3d(0, ${((1 - open) * 90).toFixed(1)}px, ${((open - 1) * 900).toFixed(1)}px) rotateX(${(34 - open * 26).toFixed(2)}deg)`;
  });

  return (
    <section ref={educationRef} id="education" className="px-4 py-20 sm:px-6 md:px-12 md:py-28">
      <SectionHeading kicker="Qualifications" before="Education" highlight="." align="center" />

      <div ref={stageRef} className="bk-stage">
        <div ref={bookRef} className="bk">
          <article className="bk-page bk-page--left">
            <p className="bk-years">2022 — 2025</p>
            <h3>Diploma in Computer Science &amp; Technology</h3>
            <p>
              My diploma gave me a strong foundation in <b>computer science</b>, covering subjects like
              programming, data structures, algorithms, networking, and software development.
            </p>
            <p>
              Throughout my studies, I gained both theoretical knowledge and practical experience in various
              technologies, working on projects that sharpened my problem-solving and critical thinking skills. This
              program helped me understand the fundamentals of system design, database management, and modern web
              technologies.
            </p>
          </article>

          <div className="bk-page bk-page--right">
            <dl>
              {facts.map((f) => (
                <div key={f.label}>
                  <span>{f.icon}</span>
                  <dt>{f.label}</dt>
                  <dd>{f.value}</dd>
                </div>
              ))}
            </dl>
            <h4>Core competencies</h4>
            <ul>
              {coreSkills.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
            <p className="bk-status">Graduated</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Education;
