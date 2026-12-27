import { Link, useRouteError } from "react-router-dom";
import { FaArrowLeft, FaRedo } from "react-icons/fa";
import "./NotFound.css";

/* Unknown address, or a page that crashed / could not be downloaded (router errorElement) */
const NotFound = () => {
  const error = useRouteError();
  const crashed = Boolean(error) && error.status !== 404;

  return (
    <section className="nf">
      <div className="nf-cubes" aria-hidden="true">
        {(crashed ? "500" : "404").split("").map((digit, i) => (
          <div key={i} className="nf-cube" style={{ "--i": i }}>
            <b>{digit}</b>
            <b />
            <b />
          </div>
        ))}
      </div>
      <h1>{crashed ? "This page did not load" : "This page does not exist"}</h1>
      <p>
        {crashed
          ? "Something went wrong while opening it. Reloading usually fixes it."
          : "The link may be old or mistyped. My work is still one click away."}
      </p>
      <div className="nf-actions">
        {crashed && (
          <button type="button" className="btn-3d" onClick={() => window.location.reload()}>
            <FaRedo /> Reload
          </button>
        )}
        <Link to="/" className={`btn-3d${crashed ? " btn-3d--dark" : ""}`}>
          <FaArrowLeft /> Back to home
        </Link>
        {!crashed && (
          <Link to="/projects" className="btn-3d btn-3d--dark">
            See projects
          </Link>
        )}
      </div>
    </section>
  );
};

export default NotFound;
