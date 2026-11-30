import LegalPageLayout from "../components/legal/LegalPageLayout";
import { getLegalDocument } from "../locales/legal";

export default function PrivacyPolicy() {
  const { doc, lang } = getLegalDocument("privacyPolicy");
  return (
    <LegalPageLayout
      doc={doc}
      lang={lang}
      currentPath="/privacy-policy"
    />
  );
}
