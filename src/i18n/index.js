import STRINGS from "./strings.json";

/* i18n — the site is written in English (data/content.en.js + a few component strings).
   For 中文 / Melayu / தமிழ் every English string that has an entry in strings.json is swapped:
   - content: data/content.js exports the English content passed through tr()
   - components: wrap literal strings in t('…')
   The language is read once at start-up (localStorage 'rsv-lang'); LanguageSwitcher saves the
   choice and reloads, so animations that split text into letters always see the final text.
   strings.json is a draft — have native speakers review it before launch. */

export const LANGS = ["en", "zh", "ms", "ta"];

export const LANG = (() => {
  try {
    const l = localStorage.getItem("rsv-lang");
    return LANGS.includes(l) ? l : "en";
  } catch {
    return "en";
  }
})();

const norm = (s) => s.replace(/\s+/g, " ").trim();

/* translate one English string (whitespace around it is kept, except in Chinese) */
export function t(s) {
  if (LANG === "en" || typeof s !== "string" || !s.trim()) return s;
  const k = norm(s);
  let r = STRINGS[k]?.[LANG];
  if (!r) {
    const m = k.match(/^(.+?): (.+) Enquire now\.$/); // "<service>: <description> Enquire now."
    if (m && STRINGS[m[1]] && STRINGS[m[2]])
      r = `${STRINGS[m[1]][LANG]}${LANG === "zh" ? "：" : ": "}${STRINGS[m[2]][LANG]} ${STRINGS["Enquire now."][LANG]}`;
  }
  if (!r) return s;
  if (LANG === "zh") return r;
  const [, lead, , trail] = s.match(/^(\s*)([\s\S]*?)(\s*)$/);
  return lead + r + trail;
}

/* translate every string inside a content object (identifiers, URLs etc. have no entry, so they stay) */
export function tr(v) {
  if (LANG === "en") return v;
  if (typeof v === "string") return t(v);
  if (Array.isArray(v)) return v.map(tr);
  if (v && typeof v === "object")
    return Object.fromEntries(
      Object.entries(v).map(([k, x]) => [
        k,
        ["id", "type", "icon", "slug", "code", "href", "autoComplete", "kind"].includes(k)
          ? x
          : tr(x),
      ]),
    );
  return v;
}

/* split text into user-perceived characters (keeps Tamil vowel signs on their consonant) */
const SEG =
  typeof Intl !== "undefined" && Intl.Segmenter
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : null;
export const graphemes = (s) =>
  SEG ? [...SEG.segment(s)].map((x) => x.segment) : [...s];

const CJK = /[　-鿿＀-￯]/;
const CJK_P = /^[、。，：；！？）」]/;
/* break text into the units that may not be split across lines:
   words for spaced scripts; single characters for Chinese (punctuation stays with the character before it) */
export function wordsOf(s) {
  const out = [];
  s.split(/(\s+)/).forEach((part) => {
    if (!part) return;
    if (/^\s+$/.test(part)) return out.push(" ");
    if (!CJK.test(part)) return out.push(part);
    let cur = "";
    graphemes(part).forEach((g) => {
      if (CJK_P.test(g) || (cur && !CJK.test(g) && !CJK.test(cur.slice(-1))))
        cur += g;
      else {
        if (cur) out.push(cur);
        cur = g;
      }
    });
    if (cur) out.push(cur);
  });
  return out;
}

/* <html lang>, and the Noto font for scripts Inter Tight doesn't cover */
export function applyDocumentLanguage() {
  if (LANG === "en") return;
  document.documentElement.lang = LANG === "zh" ? "zh-Hans" : LANG;
  const fam = {
    zh: "Noto+Sans+SC:wght@400;500;600;700",
    ta: "Noto+Sans+Tamil:wght@400;500;600;700",
  }[LANG];
  if (fam) {
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = `https://fonts.googleapis.com/css2?family=${fam}&display=swap`;
    document.head.appendChild(l);
  }
}
