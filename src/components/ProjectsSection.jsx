import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { FaArrowRight, FaThLarge } from "react-icons/fa";
import CoverFlow from "./CoverFlow/CoverFlow";
import "./ProjectStack/ProjectStack.css";
import SiteLoader from "./SiteLoader/SiteLoader";
import { NavigateContext } from "../context/NavigateContext";
import { publicApi } from "../lib/publicApi";

const HOME_PREVIEW_COUNT = 5;

const ProjectsSection = () => {
  const { portfolioRef } = useContext(NavigateContext);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let mounted = true;

    publicApi
      .getProjects()
      .then((data) => {
        if (mounted) setProjects(data);
      })
      .catch(() => {
        if (mounted) setError("The projects could not be loaded. Check your connection and try again.");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, [attempt]);

  const retry = () => {
    setError("");
    setLoading(true);
    setAttempt((n) => n + 1);
  };

  // the list is taller than the loader: let the page store the new height
  const headRef = useRef(null);
  useEffect(() => {
    if (!loading) headRef.current.dispatchEvent(new Event("contentloaded", { bubbles: true }));
  }, [loading]);

  const previewProjects = useMemo(() => projects.slice(0, HOME_PREVIEW_COUNT), [projects]);
  const remaining = Math.max(projects.length - HOME_PREVIEW_COUNT, 0);

  return (
    <section
      id="portfolio"
      ref={portfolioRef}
      className="psc-section py-20 md:py-28 px-4 sm:px-6 md:px-10 max-w-[96rem] mx-auto"
    >
      {/* cinematic heading */}
      <motion.div
        ref={headRef}
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        className="psc-head"
      >
        <div>
          <p className="psc-kicker">Featured Work</p>
          <h2 className="psc-heading">
            <span className="light">Selected Works.</span>
            <span className="accent">Built to Perform.</span>
          </h2>
        </div>
        <p className="psc-head-copy">
          Swipe through the case files — each project is shipped with clean architecture, fast
          performance and real features people actually use.
        </p>
      </motion.div>

      {loading && <SiteLoader messages={["Connecting to server", "Fetching projects", "Building case files"]} />}
      {!loading && error && (
        <div className="grid justify-items-center gap-5 text-center text-zinc-300">
          <p>{error}</p>
          <button type="button" className="btn-3d" onClick={retry}>
            Try again
          </button>
        </div>
      )}
      {!loading && !error && previewProjects.length === 0 && (
        <p className="text-center text-zinc-400">No projects found in database.</p>
      )}
      {!loading && !error && previewProjects.length > 0 && <CoverFlow projects={previewProjects} />}

      {/* View all */}
      <div className="mt-14 flex flex-col items-center gap-3">
        <Link
          to="/projects"
          className="group inline-flex items-center gap-3 rounded-full border border-lime-400/40 bg-lime-400/5 px-7 py-3.5 text-sm font-black uppercase tracking-[0.15em] text-lime-300 transition hover:bg-lime-400/10"
        >
          <FaThLarge className="text-lime-400" />
          View All Projects
          <FaArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
        {!loading && !error && remaining > 0 && (
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-zinc-500">
            +{remaining} more project{remaining > 1 ? "s" : ""} in the full portfolio
          </p>
        )}
      </div>
    </section>
  );
};

export default ProjectsSection;
