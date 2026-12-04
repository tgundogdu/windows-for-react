import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useWebWindow } from "react-web-windows";
import type { WindowTitleKey } from "@/i18n/locales/en/common";

type WelcomeProps = {
  message?: string;
  /** Window title from `common.windowTitles`; re-applied when the language changes. */
  titleKey?: WindowTitleKey;
  titleValues?: Record<string, string>;
};

/** Generic content used by the chrome, opacity and animation examples. */
export const Welcome = ({ message, titleKey, titleValues }: WelcomeProps) => {
  const { id, view, isActive, setTitle } = useWebWindow();
  const { t } = useTranslation("modules");
  // `tCommon` changes with the language, so the effect re-applies the translated title.
  const { t: tCommon } = useTranslation("common");

  useEffect(() => {
    if (titleKey) setTitle(tCommon(`windowTitles.${titleKey}`, { replace: titleValues }));
  }, [titleKey, titleValues, tCommon, setTitle]);

  return (
    <div className="flex h-full flex-col justify-center gap-3 p-5 text-sm">
      <p>{message ?? t("welcome.defaultMessage")}</p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 font-mono text-xs text-muted-foreground">
        <dt>id</dt>
        <dd className="truncate">{id}</dd>
        <dt>view</dt>
        <dd>{view}</dd>
        <dt>{t("welcome.active")}</dt>
        <dd>{isActive ? t("welcome.yes") : t("welcome.no")}</dd>
      </dl>
    </div>
  );
};
