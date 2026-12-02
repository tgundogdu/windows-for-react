import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useWebWindowCloseGuard, useWebWindow } from 'react-web-windows';
import { webWindows } from '@/app/web-windows';

type NotesProps = {
  initialText?: string;
};

/** Marks the title with "•" while there are unsaved changes and asks before closing. */
export const Notes = ({ initialText = '' }: NotesProps) => {
  const [savedText, setSavedText] = useState(initialText);
  const [text, setText] = useState(initialText);
  const { setTitle, id } = useWebWindow();
  const [baseTitle] = useState(() => String(webWindows.getWindow(id)?.config.title ?? 'Not Defteri'));
  const isDirty = text !== savedText;

  useEffect(() => {
    setTitle(isDirty ? `${baseTitle} •` : baseTitle);
  }, [isDirty, baseTitle, setTitle]);

  useWebWindowCloseGuard(() => !isDirty || window.confirm('Kaydedilmemiş değişiklikler var. Yine de kapatılsın mı?'));

  return (
    <div className="flex h-full flex-col gap-2 p-3">
      <textarea
        className="min-h-0 flex-1 resize-none rounded-md border bg-background p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        placeholder="Bir şeyler yazın, kaydetmeden kapatmayı deneyin…"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{isDirty ? 'Kaydedilmedi' : 'Kaydedildi'}</span>
        <Button size="sm" disabled={!isDirty} onClick={() => setSavedText(text)}>
          Kaydet
        </Button>
      </div>
    </div>
  );
};
