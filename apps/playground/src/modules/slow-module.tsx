import { useTranslation } from "react-i18next";

/** Loaded through a lazy import with an artificial delay (see registry). */
const SlowModule = () => {
  const { t } = useTranslation("modules");
  return (
    <div className="flex h-full items-center justify-center p-6 text-sm text-muted-foreground">
      {t("slowModule.message")}
    </div>
  );
};

export default SlowModule;
