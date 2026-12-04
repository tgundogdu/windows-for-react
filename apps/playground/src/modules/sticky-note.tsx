import { XIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useWebWindow, WebWindowDragHandle } from 'react-web-windows';

type StickyNoteProps = {
  text?: string;
};

/** Opened with `chrome: 'none'`: draws its own drag area and close button. */
export const StickyNote = ({ text }: StickyNoteProps) => {
  const { close } = useWebWindow();
  const { t } = useTranslation('modules');

  return (
    <div className="flex h-full flex-col bg-amber-100 text-amber-950">
      <WebWindowDragHandle className="flex h-7 shrink-0 items-center justify-end bg-amber-200/80 px-1">
        <button
          type="button"
          className="rww-no-drag rounded p-0.5 hover:bg-amber-300"
          aria-label={t('stickyNote.close')}
          onClick={() => close()}
        >
          <XIcon className="size-3.5" />
        </button>
      </WebWindowDragHandle>
      <div
        className="flex-1 p-3 text-sm outline-none"
        contentEditable
        suppressContentEditableWarning
      >
        {text ?? t('stickyNote.defaultText')}
      </div>
    </div>
  );
};
