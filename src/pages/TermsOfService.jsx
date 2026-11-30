import LegalPageLayout from "../components/legal/LegalPageLayout";
import { getLegalDocument } from "../locales/legal";

export default function TermsOfService() {
  const { doc, lang } = getLegalDocument("termsOfService");
  return (
    <LegalPageLayout
      doc={doc}
      lang={lang}
      currentPath="/terms-of-service"
    />
  );
}
