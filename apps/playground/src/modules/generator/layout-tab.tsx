import { useState } from "react";
import type { WebWindowLayoutSnapshot } from "react-web-windows";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { restoreLayout, restoreSavedLayout, saveLayout } from "@/app/layout-storage";
import { showToast } from "@/app/toast";
import { webWindows } from "@/app/web-windows";
import { Field, Section } from "./fields";

/** Arrangement, bulk closing and layout snapshots. */
export const LayoutTab = () => {
  const snapshot = webWindows.useLayoutSnapshot();
  const [snapshotInput, setSnapshotInput] = useState("");

  const restoreFromInput = () => {
    try {
      restoreLayout(JSON.parse(snapshotInput) as WebWindowLayoutSnapshot);
    } catch {
      showToast({ tone: "error", message: "Snapshot geçerli bir JSON değil." });
    }
  };

  return (
    <div className="grid gap-4">
      <Section title="Düzenle ve kapat">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={() => webWindows.arrange("cascade")}>arrange("cascade")</Button>
          <Button size="sm" variant="outline" onClick={() => webWindows.arrange("tile")}>arrange("tile")</Button>
          <Button size="sm" variant="outline" onClick={() => void webWindows.closeAll()}>closeAll()</Button>
          <Button size="sm" variant="destructive" onClick={() => void webWindows.closeAll({ force: true })}>
            closeAll({"{ force: true }"})
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          closeAll, closable: false pencereleri atlar; force hepsini kapatır. Anchor'lı pencereler düzenlenmez.
        </p>
      </Section>

      <Section title="Layout snapshot">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={saveLayout}>localStorage'a kaydet</Button>
          <Button size="sm" variant="outline" onClick={restoreSavedLayout}>localStorage'dan aç</Button>
          <Button size="sm" variant="outline" onClick={() => setSnapshotInput(JSON.stringify(snapshot, null, 2))}>
            Güncel snapshot'ı aşağı kopyala
          </Button>
        </div>
        <Field label={`useLayoutSnapshot() — canlı (${snapshot.windows.length} pencere)`}>
          <pre className="max-h-48 overflow-auto rounded-md bg-muted p-3 font-mono text-xs">{JSON.stringify(snapshot, null, 2)}</pre>
        </Field>
        <Field label="restoreLayout(snapshot)">
          <Textarea
            className="min-h-28 font-mono text-xs"
            value={snapshotInput}
            placeholder="Snapshot JSON'ı yapıştırın; açık olan id'ler atlanır."
            onChange={(event) => setSnapshotInput(event.target.value)}
          />
        </Field>
        <Button size="sm" className="justify-self-start" disabled={!snapshotInput.trim()} onClick={restoreFromInput}>
          Geri yükle
        </Button>
      </Section>
    </div>
  );
};
