import { useEffect, useRef, useState, type FormEvent } from "react";
import { webWindows } from "@/app/web-windows";

type Line = { kind: "input" | "output" | "error"; text: string };
type RegistryKey = Parameters<typeof webWindows.openByKey>[0];

const HELP = [
  "help               komutları listeler",
  "ls                 registry'deki modül anahtarları",
  "ps                 açık pencereler",
  "open <key> [id]    modül açar",
  "close <id>         pencereyi kapatır",
  "focus|min|max <id> pencereyi öne alır / küçültür / büyütür",
  "tile | cascade     pencereleri düzenler",
  "clear              ekranı temizler",
];

/** Drives the manager from plain text commands: the API works outside React event flows too. */
export const Terminal = () => {
  const [lines, setLines] = useState<Line[]>([{ kind: "output", text: "react-web-windows terminal — 'help' yazın." }]);
  const [command, setCommand] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [lines]);

  const run = (input: string): Line[] => {
    const [name, ...args] = input.trim().split(/\s+/);
    const reply = (text: string, kind: Line["kind"] = "output"): Line[] => [{ kind, text }];
    const id = args[0];

    switch (name) {
      case "help":
        return HELP.map((text) => ({ kind: "output", text }));
      case "ls":
        return reply(Object.keys(webWindows.registry).join("  "));
      case "ps": {
        const windows = webWindows.store.getState();
        const rows = windows.order.map((windowId) => {
          const window = windows.windows[windowId];
          return `${windowId.padEnd(28)} ${window.view.padEnd(10)} ${window.key}`;
        });
        return reply(rows.length ? rows.join("\n") : "açık pencere yok");
      }
      case "open":
        if (!id || !webWindows.getEntry(id)) return reply(`bilinmeyen modül: ${id ?? ""}`, "error");
        return reply(`açıldı: ${webWindows.openByKey(id as RegistryKey, {}, args[1] ? { id: args[1] } : {}).id}`);
      case "close":
      case "focus":
      case "min":
      case "max": {
        if (!id || !webWindows.isOpen(id)) return reply(`açık pencere yok: ${id ?? ""}`, "error");
        if (name === "close") void webWindows.closeWindow(id);
        if (name === "focus") webWindows.focusWindow(id);
        if (name === "min") webWindows.minimizeWindow(id);
        if (name === "max") webWindows.maximizeWindow(id);
        return reply("tamam");
      }
      case "tile":
      case "cascade":
        webWindows.arrange(name);
        return reply("tamam");
      default:
        return reply(`komut bulunamadı: ${name}`, "error");
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!command.trim()) return;
    if (command.trim() === "clear") {
      setLines([]);
    } else {
      // Run the side effect here, not inside the updater: updaters may run during render.
      const output = run(command);
      setLines((current) => [...current, { kind: "input", text: command }, ...output]);
    }
    setCommand("");
  };

  return (
    <div className="flex h-full flex-col bg-zinc-950 font-mono text-[13px] text-zinc-100">
      <div className="min-h-0 flex-1 overflow-auto p-3">
        {lines.map((line, index) => (
          <pre
            key={index}
            className={
              line.kind === "error" ? "whitespace-pre-wrap text-red-400" : line.kind === "input" ? "text-emerald-400" : "whitespace-pre-wrap"
            }
          >
            {line.kind === "input" ? `$ ${line.text}` : line.text}
          </pre>
        ))}
        <div ref={endRef} />
      </div>
      <form onSubmit={submit} className="flex items-center gap-2 border-t border-zinc-800 px-3 py-2">
        <span className="text-emerald-400">$</span>
        <input
          autoFocus
          value={command}
          onChange={(event) => setCommand(event.target.value)}
          className="flex-1 bg-transparent outline-none"
          spellCheck={false}
        />
      </form>
    </div>
  );
};
