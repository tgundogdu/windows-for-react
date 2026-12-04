import { Trans, useTranslation } from "react-i18next";
import { useWebWindow } from "react-web-windows";

type AnchoredNoticeProps = { anchor?: string };

/** Pinned with `anchor`: stays at its position when the workspace resizes; dragging releases it. */
export const AnchoredNotice = ({ anchor = "bottom-right" }: AnchoredNoticeProps) => {
  const { close } = useWebWindow();
  const { t } = useTranslation("modules");
  return (
    <div className="flex h-full flex-col justify-between gap-2 p-3 text-sm">
      <p>
        <Trans
          t={t}
          i18nKey="anchoredNotice.message"
          values={{ anchor }}
          components={{ code: <code className="rounded bg-muted px-1" /> }}
        />
      </p>
      <button type="button" className="self-end text-xs text-muted-foreground underline" onClick={() => close()}>
        {t("anchoredNotice.close")}
      </button>
    </div>
  );
};
