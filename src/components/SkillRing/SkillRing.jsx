import "./SkillRing.css";

const FACE = 196; // px, card width + gap
const MIN_FACES = 28;

/* Skills on a turning 3D cylinder. Short lists repeat so the ring is always closed. */
const SkillRing = ({ skills, playing, reverse = false }) => {
  if (!skills.length) return null;
  const repeat = Math.ceil(MIN_FACES / skills.length);
  const faces = Array.from({ length: repeat }, () => skills).flat();
  const step = 360 / faces.length;
  const radius = Math.round(FACE / 2 / Math.tan(Math.PI / faces.length));

  return (
    <div className={`skill-ring${reverse ? " is-reverse" : ""}${playing ? "" : " is-paused"}`} style={{ "--r": `${radius}px` }}>
      <ul className="skill-ring-spin" style={{ animationDuration: `${faces.length * 3}s` }}>
        {faces.map((skill, i) => (
          <li
            key={`${skill.name}-${i}`}
            className="skill-ring-face"
            aria-hidden={i >= skills.length}
            style={{ transform: `rotateY(${i * step}deg) translateZ(${radius}px)` }}
          >
            {skill.imageUrl ? (
              <img src={skill.imageUrl} alt="" loading="lazy" decoding="async" />
            ) : (
              <skill.icon className={skill.color} style={skill.style} />
            )}
            <span>{skill.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default SkillRing;
