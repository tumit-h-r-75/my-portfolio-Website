/** Smooth scroll to a section of the home page that really ends on it. */
export const scrollToId = (id) => {
  if (id === "home") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  const el = document.getElementById(id);
  if (!el) return;
  const align = () => el.scrollIntoView({ behavior: "smooth", block: "start" });
  // Sections rendered on the way can shift the target: line it up again when the scroll ends,
  // unless the visitor has started scrolling themselves.
  const takeOver = ["wheel", "touchstart", "keydown", "pointerdown"];
  let tries = 0;
  const stop = () => {
    window.removeEventListener("scrollend", onEnd);
    takeOver.forEach((type) => window.removeEventListener(type, stop));
  };
  const onEnd = () => {
    const off = Math.abs(el.getBoundingClientRect().top);
    if (off <= 2 || tries++ >= 2) stop();
    else align();
  };
  window.addEventListener("scrollend", onEnd);
  takeOver.forEach((type) => window.addEventListener(type, stop, { passive: true }));
  align();
};
