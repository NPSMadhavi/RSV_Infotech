export default function LegalContent({ doc }) {
  if (!doc || !doc.sections) return null;

  return (
    <article className="prose-custom max-w-none text-[#2c3e50]">
      {doc.sections.map((sec) => (
        <section
          key={sec.id}
          id={sec.id}
          className="scroll-mt-28 border-b border-ink/[.08] pb-12 pt-12 first:pt-0 last:border-b-0"
        >
          {/* Main Section Heading */}
          <h2 className="text-[clamp(24px,2.4vw,32px)] font-bold tracking-[-.025em] text-ink">
            {sec.title}
          </h2>

          {/* Lead text if present */}
          {sec.lead && (
            <p className="mt-5 text-[17px] leading-[1.75] text-[#334155] md:text-[18.5px]">
              {sec.lead}
            </p>
          )}

          {/* Direct section paragraphs */}
          {sec.paragraphs?.map((p, idx) => (
            <p
              key={idx}
              className="mt-4 text-[16.5px] leading-[1.8] text-[#334155] first:mt-5 md:text-[17.5px]"
            >
              {p}
            </p>
          ))}

          {/* Bullet points */}
          {sec.bullets && sec.bullets.length > 0 && (
            <ul className="mt-5 space-y-3 pl-2 text-[16px] leading-[1.75] text-[#334155] md:text-[17px]">
              {sec.bullets.map((b, idx) => (
                <li key={idx} className="flex items-start gap-3.5">
                  <span className="mt-2.5 h-2 w-2 flex-none rounded-full bg-accent" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          )}

          {/* Subsections if present */}
          {sec.subsections && (
            <div className="mt-8 space-y-8 pl-1 sm:pl-3">
              {sec.subsections.map((sub) => (
                <div key={sub.id} id={sub.id} className="scroll-mt-28">
                  <h3 className="text-[clamp(19px,1.6vw,23px)] font-semibold tracking-[-.015em] text-ink">
                    {sub.title}
                  </h3>
                  {sub.lead && (
                    <p className="mt-3 text-[16.5px] leading-[1.75] text-[#334155] md:text-[17.5px]">
                      {sub.lead}
                    </p>
                  )}
                  {sub.paragraphs?.map((sp, idx) => (
                    <p
                      key={idx}
                      className="mt-3 text-[16px] leading-[1.8] text-[#334155] md:text-[17px]"
                    >
                      {sp}
                    </p>
                  ))}
                  {sub.bullets && (
                    <ul className="mt-3.5 space-y-2.5 pl-2 text-[15.5px] leading-[1.75] text-[#334155] md:text-[16.5px]">
                      {sub.bullets.map((sb, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <span className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-accent/70" />
                          <span>{sb}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Closing paragraphs or notes */}
          {sec.closingParagraphs?.map((cp, idx) => (
            <p
              key={idx}
              className="mt-5 text-[16.5px] leading-[1.8] text-[#334155] md:text-[17.5px]"
            >
              {cp}
            </p>
          ))}

          {sec.closing && (
            <p className="mt-5 text-[16.5px] leading-[1.8] text-[#334155] md:text-[17.5px]">
              {sec.closing}
            </p>
          )}

          {/* Contact Card for Contact Sections - Non-clickable phone numbers */}
          {sec.contactCard && (
            <div className="mt-8 rounded-2xl border border-ink/[.08] bg-[#f7f9fd] p-7 shadow-sm md:p-8">
              <h4 className="text-[19px] font-semibold text-ink">
                {sec.contactCard.company}
              </h4>
              <div className="mt-5 grid gap-3.5 text-[16px] leading-[1.65] text-[#334155]">
                <div>
                  <span className="font-semibold text-ink">
                    {sec.contactCard.addressLabel}:
                  </span>{" "}
                  {sec.contactCard.address}
                </div>
                <div>
                  <span className="font-semibold text-ink">
                    {sec.contactCard.phoneLabel}:
                  </span>{" "}
                  <span className="text-[#334155]">
                    {sec.contactCard.phones.join(" / ")}
                  </span>
                </div>
                <div>
                  <span className="font-semibold text-ink">
                    {sec.contactCard.websiteLabel}:
                  </span>{" "}
                  <a
                    href={sec.contactCard.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-accent underline decoration-accent/40 underline-offset-2 transition-colors hover:text-ink hover:decoration-ink"
                  >
                    {sec.contactCard.website}
                  </a>
                </div>
              </div>
            </div>
          )}
        </section>
      ))}
    </article>
  );
}
