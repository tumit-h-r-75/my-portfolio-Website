import { useEffect, useRef } from "react";

/* Page section the browser may skip while it is far off screen: the 3D layers in it then
   cost nothing. Its real height is stored first, so the scrollbar and nav links stay exact. */
const Zone = ({ children, ...props }) => {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const keepSize = () => {
      el.style.contentVisibility = "visible";
      el.style.containIntrinsicSize = `auto ${el.offsetWidth}px auto ${el.offsetHeight}px`;
      el.style.contentVisibility = "auto";
    };
    // after the first data has arrived and the intro has played
    let ready = false;
    const timer = setTimeout(() => {
      ready = true;
      keepSize();
    }, 2500);
    // API data can arrive later than that and change the height
    const onContent = () => ready && keepSize();
    el.addEventListener("contentloaded", onContent);
    let resizeTimer;
    let width = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth === width) return; // phone address bar, not a real resize
      width = window.innerWidth;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(keepSize, 200);
    };
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(timer);
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      el.removeEventListener("contentloaded", onContent);
    };
  }, []);

  return (
    <section ref={ref} {...props}>
      {children}
    </section>
  );
};

export default Zone;
