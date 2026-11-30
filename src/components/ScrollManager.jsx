import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/* On route change: jump to the #hash target if there is one, otherwise to the top. */
export default function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      return;
    }
    // wait a frame so the new page has rendered
    const id = requestAnimationFrame(() => {
      document
        .getElementById(decodeURIComponent(hash.slice(1)))
        ?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(id);
  }, [pathname, hash]);
  return null;
}
