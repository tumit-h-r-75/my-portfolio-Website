import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";
import { sizedImage } from "../../lib/image";
import { prefersReducedMotion } from "../../lib/perf";
import "./CoverFlow.css";

const splitTitle = (name = "") => {
  const [title, ...rest] = name.split(/\s+[–—-]\s+/);
  return { title: title.trim(), category: rest.join(" ") };
};

/* 3D cover flow on top of a normal scroll-snap list: swipe, trackpad, keyboard and buttons all work */
const CoverFlow = ({ projects: list }) => {
  // the first project sits in the middle, the next ones fan out on both sides
  const projects = useMemo(
    () => list.reduce((row, project, i) => (i % 2 ? [project, ...row] : [...row, project]), []),
    [list]
  );
  const centre = projects.indexOf(list[0]);
  const railRef = useRef(null);
  const [active, setActive] = useState(centre);

  const draw = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    const middle = rail.scrollLeft + rail.clientWidth / 2;
    const items = [...rail.children].map((li) => [li, (li.offsetLeft + li.offsetWidth / 2 - middle) / li.offsetWidth]);
    let nearest = 0;
    items.forEach(([li, d], i) => {
      if (Math.abs(d) < Math.abs(items[nearest][1])) nearest = i;
      const far = Math.min(Math.abs(d), 2.5);
      const turn = Math.max(Math.min(d, 1), -1);
      li.style.zIndex = 10 - Math.round(far * 3);
      if (!prefersReducedMotion) {
        li.firstElementChild.style.transform = `perspective(1300px) translate3d(${(-d * 24).toFixed(2)}%, 0, ${(-far * 210).toFixed(1)}px) rotateY(${(-turn * 48).toFixed(2)}deg)`;
      }
      li.firstElementChild.style.setProperty("--shade", (Math.min(far, 1) * 0.6).toFixed(3));
    });
    setActive(nearest);
  }, []);

  useLayoutEffect(() => {
    const rail = railRef.current;
    const li = rail.children[centre];
    if (li) rail.scrollLeft = li.offsetLeft + li.offsetWidth / 2 - rail.clientWidth / 2;
  }, [centre, projects]);

  useEffect(() => {
    const rail = railRef.current;
    let raf = 0;
    const request = () => {
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0;
          draw();
        });
    };
    draw();
    rail.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(raf);
      rail.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, [draw, projects.length]);

  const go = (i) => {
    const li = railRef.current.children[i];
    if (!li) return;
    railRef.current.scrollTo({
      left: li.offsetLeft + li.offsetWidth / 2 - railRef.current.clientWidth / 2,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <div className="cf">
      <ul ref={railRef} className="cf-rail">
        {projects.map((project, i) => {
          const { title, category } = splitTitle(project.name);
          const url = `/projects/${project.id}`;
          return (
            <li key={project.id} onFocus={() => i !== active && go(i)}>
              <article className="cf-card">
                <Link to={url} className="cf-shot" aria-label={`Open ${title} case study`}>
                  <img src={sizedImage(project.image, 900)} alt="" loading="lazy" decoding="async" />
                </Link>
                <div className="cf-body">
                  <h3>{title}</h3>
                  {category && <p className="cf-cat">{category}</p>}
                  <p className="cf-desc">{project.description}</p>
                  <p className="cf-tags">{project.techStack.slice(0, 4).join(", ")}</p>
                  <div className="cf-actions">
                    <Link to={url} className="btn-3d">Case study</Link>
                    {project.liveLink && (
                      <a href={project.liveLink} target="_blank" rel="noreferrer" className="btn-3d btn-3d--dark">Live site</a>
                    )}
                    {project.githubClient && (
                      <a href={project.githubClient} target="_blank" rel="noreferrer" className="cf-code">Source</a>
                    )}
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ul>
      <div className="cf-nav">
        <button type="button" onClick={() => go(active - 1)} disabled={active === 0} aria-label="Previous project">
          <FaArrowLeft />
        </button>
        <span aria-live="polite" className="sr-only">{splitTitle(projects[active]?.name).title}</span>
        <span className="cf-dots" aria-hidden="true">
          {projects.map((p, i) => (
            <i key={p.id} className={i === active ? "is-on" : ""} />
          ))}
        </span>
        <button type="button" onClick={() => go(active + 1)} disabled={active === projects.length - 1} aria-label="Next project">
          <FaArrowRight />
        </button>
      </div>
    </div>
  );
};

export default CoverFlow;
