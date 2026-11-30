import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

export default function LegalPageNavigation({ doc }) {
  const [activeId, setActiveId] = useState("");
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);

      // Track active section for table of contents
      if (!doc?.sections) return;
      const scrollPos = window.scrollY + 140;
      for (let i = doc.sections.length - 1; i >= 0; i--) {
        const sec = doc.sections[i];
        const el = document.getElementById(sec.id);
        if (el && el.offsetTop <= scrollPos) {
          setActiveId(sec.id);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [doc]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block lg:w-[280px] lg:flex-none">
        <div className="sticky top-28 rounded-2xl border border-ink/[.08] bg-[#f8fafe] p-5 shadow-[0_4px_20px_rgba(10,34,66,.03)]">
          <h3 className="text-[13px] font-semibold uppercase tracking-[.1em] text-[#8a95a8]">
            {doc.tocTitle || "Table of Contents"}
          </h3>
          <nav
            aria-label={doc.tocTitle || "Table of Contents"}
            className="custom-scrollbar mt-4 max-h-[calc(100vh-280px)] overflow-y-auto pr-1"
          >
            <ul className="space-y-1.5 text-[13.5px]">
              {doc.sections?.map((sec) => {
                const isActive = activeId === sec.id;
                return (
                  <li key={sec.id}>
                    <a
                      href={`#${sec.id}`}
                      className={`block rounded-lg px-2.5 py-1.5 transition-all duration-200 ${
                        isActive
                          ? "bg-accent/10 font-medium text-accent"
                          : "text-[#5d6b80] hover:bg-ink/[.04] hover:text-ink"
                      }`}
                    >
                      {sec.title}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Related legal link card */}
          {doc.relatedDocAction && (
            <div className="mt-6 border-t border-ink/[.08] pt-4">
              <p className="text-[12px] leading-tight text-[#8a95a8]">
                {doc.relatedDocPrompt}
              </p>
              <Link
                to={doc.relatedDocHref}
                className="mt-2 inline-flex items-center gap-1.5 text-[13px] font-medium text-accent transition-colors hover:text-ink"
              >
                <span>{doc.relatedDocAction}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          )}
        </div>
      </aside>

      {/* Floating Back-To-Top Button */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label={doc.backToTop || "Back to top"}
        className={`fixed bottom-6 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-ink text-white shadow-[0_8px_24px_rgba(10,34,66,.25)] transition-all duration-300 hover:bg-brand-blue hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-dot ${
          showScrollTop
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="h-5 w-5 fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:2.2]"
        >
          <path d="m18 15-6-6-6 6" />
        </svg>
      </button>
    </>
  );
}
