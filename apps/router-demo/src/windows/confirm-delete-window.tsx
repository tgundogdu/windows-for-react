import { TriangleAlertIcon } from "lucide-react";
import { useWebWindow } from "react-web-windows";
import { Button } from "@/components/ui/button";

/**
 * Modal confirmation: the backdrop (overlay) blocks the page and other windows.
 * `close(true | false)` resolves the opener's `handle.result`; Esc / X / backdrop resolve `undefined`.
 */
export const ConfirmDeleteWindow = ({ name }: { name: string }) => {
  const { close } = useWebWindow<boolean>();

  return (
    <div className="flex h-full flex-col gap-4 p-5 text-sm">
      <div className="flex gap-3">
        <div className="h-fit rounded-full bg-destructive/15 p-2">
          <TriangleAlertIcon className="size-5 text-destructive" />
        </div>
        <div>
          <p className="font-semibold">{name} silinsin mi?</p>
          <p className="text-muted-foreground">Müşteri listeden kaldırılacak. Silindikten sonra geri alabilirsiniz.</p>
        </div>
      </div>
      <div className="mt-auto flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={() => close(false)}>
          Vazgeç
        </Button>
        <Button variant="destructive" size="sm" autoFocus onClick={() => close(true)}>
          Sil
        </Button>
      </div>
    </div>
  );
};
