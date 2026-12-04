import { useEffect, useRef, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { webWindows } from "@/app/web-windows";

type Line = { kind: "input" | "output" | "error"; text: string };
type RegistryKey = Parameters<typeof webWindows.openByKey>[0];

/** Command syntax (not translated) and the key of its description. */
const HELP = [
  ["help", "help"],
  ["ls", "ls"],
  ["ps", "ps"],
  ["open <key> [id]", "open"],
  ["close <id>", "close"],
  ["focus|min|max <id>", "focus"],
  ["tile | cascade", "arrange"],
  ["clear", "clear"],
] as const;

/** Drives the manager from plain text commands: the API works outside React event flows too. */
export const Terminal = () => {
  const { t } = useTranslation("modules");
  const [lines, setLines] = useState<Line[]>([]);
  // The welcome line is rendered from `t` (so it follows the language) until the first `clear`.
  const [showWelcome, setShowWelcome] = useState(true);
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
        return HELP.map(([syntax, key]) => ({
          kind: "output",
          text: `${syntax.padEnd(19)}${t(`terminal.help.${key}`)}`,
        }));
      case "ls":
        return reply(Object.keys(webWindows.registry).join("  "));
      case "ps": {
        const windows = webWindows.store.getState();
        const rows = windows.order.map((windowId) => {
          const window = windows.windows[windowId];
          return `${windowId.padEnd(28)} ${window.view.padEnd(10)} ${window.key}`;
        });
        return reply(rows.length ? rows.join("\n") : t("terminal.noOpenWindows"));
      }
      case "open": {
        if (!id || !webWindows.getEntry(id)) return reply(t("terminal.unknownModule", { key: id ?? "" }), "error");
        const opened = webWindows.openByKey(id as RegistryKey, {}, args[1] ? { id: args[1] } : {});
        return reply(t("terminal.opened", { id: opened.id }));
      }
      case "close":
      case "focus":
      case "min":
      case "max": {
        if (!id || !webWindows.isOpen(id)) return reply(t("terminal.windowNotOpen", { id: id ?? "" }), "error");
        if (name === "close") void webWindows.closeWindow(id);
        if (name === "focus") webWindows.focusWindow(id);
        if (name === "min") webWindows.minimizeWindow(id);
        if (name === "max") webWindows.maximizeWindow(id);
        return reply(t("terminal.ok"));
      }
      case "tile":
      case "cascade":
        webWindows.arrange(name);
        return reply(t("terminal.ok"));
      default:
        return reply(t("terminal.commandNotFound", { name }), "error");
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!command.trim()) return;
    if (command.trim() === "clear") {
      setLines([]);
      setShowWelcome(false);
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
        {showWelcome && <pre className="whitespace-pre-wrap">{t("terminal.welcome")}</pre>}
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
