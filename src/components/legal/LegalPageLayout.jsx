import { useEffect } from "react";
import BackLink from "../BackLink";
import LegalContent from "./LegalContent";

export default function LegalPageLayout({ doc, lang, currentPath }) {
  // Update document title, meta description, and canonical link
  useEffect(() => {
    const prevTitle = document.title;
    if (doc?.metaTitle) {
      document.title = doc.metaTitle;
    }

    // Update meta description
    let descEl = document.querySelector('meta[name="description"]');
    const prevDesc = descEl?.getAttribute("content") || "";
    if (doc?.metaDescription) {
      if (!descEl) {
        descEl = document.createElement("meta");
        descEl.setAttribute("name", "description");
        document.head.appendChild(descEl);
      }
      descEl.setAttribute("content", doc.metaDescription);
    }

    // Update or add canonical link
    let canonicalEl = document.querySelector('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement("link");
      canonicalEl.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalEl);
    }
    const fullCanonical = `https://www.myrsv.com${currentPath}`;
    canonicalEl.setAttribute("href", fullCanonical);

    // Update html lang attribute
    const langCode = lang === "zh" ? "zh-Hans" : lang || "en";
    document.documentElement.lang = langCode;

    return () => {
      document.title = prevTitle;
      if (descEl && prevDesc) {
        descEl.setAttribute("content", prevDesc);
      }
    };
  }, [doc, lang, currentPath]);

  if (!doc) return null;

  return (
    <main className="relative z-[1] min-h-screen bg-white">
      {/* Hero Header Section */}
      <section className="relative overflow-hidden px-gut pb-12 pt-[120px] md:pt-[clamp(130px,18vh,180px)]">
        {/* Soft blue glow backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-[-38vh] z-0 h-[88vh] w-[max(1500px,130vw)] -translate-x-1/2 rounded-b-[50%] bg-[radial-gradient(60%_72%_at_50%_38%,#9ec4f0_0%,rgba(158,196,240,.75)_34%,#dde7fa_62%,rgba(221,231,250,0)_82%)]"
        />

        <div className="relative z-[1] mx-auto max-w-[1280px]">
          {/* Back Link */}
          <div className="mb-6 md:mb-8">
            <BackLink label={doc.backToHome || "Back to home"} href="/" />
          </div>

          {/* Title and Metadata */}
          <p className="flex items-center gap-2.5 text-[clamp(14px,1vw,16px)] font-medium text-ink-2">
            <i className="h-2 w-2 rounded-full bg-dot shadow-[0_0_10px_rgba(254,148,0,.6)]" />
            {doc.eyebrow || "Legal & Compliance"}
          </p>

          <h1 className="mt-4 text-[clamp(34px,4.5vw,56px)] font-medium leading-[1.08] tracking-[-.035em] text-ink">
            {doc.title}
          </h1>

          {/* Effective and Last Updated Badges */}
          <div className="mt-5 flex flex-wrap items-center gap-3 text-[14px] text-[#5d6b80]">
            <span className="inline-flex items-center rounded-full bg-[#f0f4fa] px-4 py-1.5 font-medium text-ink">
              <span className="text-[#7c8ba0]">{doc.effectiveDateLabel}:</span>
              &nbsp;{doc.effectiveDate}
            </span>
            <span className="inline-flex items-center rounded-full bg-[#f0f4fa] px-4 py-1.5 font-medium text-ink">
              <span className="text-[#7c8ba0]">{doc.lastUpdatedLabel}:</span>
              &nbsp;{doc.lastUpdated}
            </span>
          </div>

          {/* Short Introductory Lead */}
          {doc.intro && (
            <p className="mt-6 text-[clamp(17px,1.25vw,20px)] leading-[1.7] text-[#334155]">
              {doc.intro}
            </p>
          )}
        </div>
      </section>

      {/* Main Content Section */}
      <section className="relative px-gut pb-[clamp(90px,14vh,150px)] pt-4">
        <div className="mx-auto max-w-[1280px]">
          <LegalContent doc={doc} />
        </div>
      </section>
    </main>
  );
}
