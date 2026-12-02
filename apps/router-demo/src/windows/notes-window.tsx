import { useState } from "react";

/** Plain local state: it survives page changes because the host never unmounts. */
export const NotesWindow = () => {
  const [text, setText] = useState("");

  return (
    <div className="flex h-full flex-col gap-2 p-3">
      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Bir şey yazın, sonra soldan başka sayfaya geçin: metin kaybolmaz."
        className="flex-1 resize-none rounded-md border bg-background p-2 text-sm outline-none focus:ring-2 focus:ring-ring"
      />
      <p className="text-xs text-muted-foreground">{text.length} karakter</p>
    </div>
  );
};
