import { useWebWindow } from "react-web-windows";

type AnchoredNoticeProps = { anchor?: string };

/** Pinned with `anchor`: stays at its position when the workspace resizes; dragging releases it. */
export const AnchoredNotice = ({ anchor = "bottom-right" }: AnchoredNoticeProps) => {
  const { close } = useWebWindow();
  return (
    <div className="flex h-full flex-col justify-between gap-2 p-3 text-sm">
      <p>
        Bu pencere <code className="rounded bg-muted px-1">{anchor}</code> noktasına sabitlendi. Tarayıcıyı
        boyutlandırmayı deneyin.
      </p>
      <button type="button" className="self-end text-xs text-muted-foreground underline" onClick={() => close()}>
        Kapat
      </button>
    </div>
  );
};
