import { useLocale } from "@/hooks/useLocale";
import type { SupportedLanguage } from "@/i18n/types";
import { useTranslation } from "react-i18next";
import { LanguageSelect } from "@kairo/ui";

export function LanguageSwitcher({ collapsed = false, plain = false }: { collapsed?: boolean; plain?: boolean }) {
  const { t } = useTranslation("common");
  const { language, setLanguage, supportedLanguages, languageMeta } = useLocale();

  return (
    <LanguageSelect
      label={t("language")}
      value={language}
      options={supportedLanguages.map((lang: SupportedLanguage) => ({ value: lang, label: languageMeta[lang].nativeLabel }))}
      onChange={(value) => setLanguage(value as SupportedLanguage)}
      collapsed={collapsed}
      plain={plain}
    />
  );
}
