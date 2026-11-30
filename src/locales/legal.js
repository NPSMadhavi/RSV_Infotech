import { LANG } from "../i18n";
import en from "./en/legal.json";
import zh from "./zh/legal.json";
import ms from "./ms/legal.json";
import ta from "./ta/legal.json";

const LEGAL_BUNDLES = { en, zh, ms, ta };

export function getLegalDocument(docKey) {
  const activeLang = LEGAL_BUNDLES[LANG] ? LANG : "en";
  const bundle = LEGAL_BUNDLES[activeLang] || LEGAL_BUNDLES.en;
  const doc = bundle[docKey] || LEGAL_BUNDLES.en[docKey];
  return {
    doc,
    lang: activeLang,
  };
}
