import { LanguagesIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getLanguage, LANGUAGES } from "@/i18n";

/** Switches the whole demo: i18next re-renders the app, and the manager follows through its `languageChanged` handler. */
export const LanguageSelect = () => {
  const { t, i18n } = useTranslation();

  return (
    <Select value={getLanguage()} onValueChange={(language) => void i18n.changeLanguage(language)}>
      <SelectTrigger size="sm" aria-label={t("header.language")} className="w-32">
        <LanguagesIcon />
        <SelectValue />
      </SelectTrigger>
      {/* `popper` opens below the trigger. The default `item-aligned` puts the selected item over the trigger,
          which leaves no room at the top of the page and shows scroll buttons. */}
      <SelectContent position="popper" align="end">
        {LANGUAGES.map(({ code, label }) => (
          <SelectItem key={code} value={code} lang={code}>
            {label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
