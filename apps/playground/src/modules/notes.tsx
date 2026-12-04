import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useWebWindowCloseGuard, useWebWindow } from 'react-web-windows';
import { webWindows } from '@/app/web-windows';

type NotesProps = {
  initialText?: string;
  /** Opened for a file (file explorer): the file name is the title instead of the registry title. */
  fileName?: string;
};

/** Marks the title with "•" while there are unsaved changes and asks before closing. */
export const Notes = ({ initialText = '', fileName }: NotesProps) => {
  const [savedText, setSavedText] = useState(initialText);
  const [text, setText] = useState(initialText);
  const { t } = useTranslation('modules');
  const { setTitle } = useWebWindow();
  // Translated registry title: updates when the language changes.
  const registryTitle = webWindows.useManagerState((state) => state.entryTexts.notes?.title);
  const baseTitle = fileName ?? registryTitle ?? t('notes.title');
  const isDirty = text !== savedText;

  useEffect(() => {
    setTitle(isDirty ? `${baseTitle} •` : baseTitle);
  }, [isDirty, baseTitle, setTitle]);

  useWebWindowCloseGuard(() => !isDirty || window.confirm(t('notes.confirmClose')));

  return (
    <div className="flex h-full flex-col gap-2 p-3">
      <textarea
        className="min-h-0 flex-1 resize-none rounded-md border bg-background p-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        placeholder={t('notes.placeholder')}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{isDirty ? t('notes.unsaved') : t('notes.saved')}</span>
        <Button size="sm" disabled={!isDirty} onClick={() => setSavedText(text)}>
          {t('notes.save')}
        </Button>
      </div>
    </div>
  );
};
