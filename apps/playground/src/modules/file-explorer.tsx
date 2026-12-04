import { ChevronRightIcon, FileImageIcon, FileTextIcon, FolderIcon } from "lucide-react";
import { useState } from "react";
import type { TFunction } from "i18next";
import { useTranslation } from "react-i18next";
import { webWindows } from "@/app/web-windows";
import { cn } from "@/lib/utils";

/** `key` is stable across languages (used for window ids); `name` is the translated label. */
type FileNode =
  | { type: "folder"; key: string; name: string; children: FileNode[] }
  | { type: "text"; key: string; name: string; content: string }
  | { type: "image"; key: string; name: string };

type ModulesT = TFunction<"modules">;

const buildTree = (t: ModulesT): FileNode[] => [
  {
    type: "folder",
    key: "documents",
    name: t("fileExplorer.files.documents"),
    children: [
      {
        type: "text",
        key: "meeting-notes",
        name: t("fileExplorer.files.meetingNotes"),
        content: t("fileExplorer.files.meetingNotesContent"),
      },
      { type: "text", key: "ideas", name: t("fileExplorer.files.ideas"), content: t("fileExplorer.files.ideasContent") },
      {
        type: "folder",
        key: "archive",
        name: t("fileExplorer.files.archive"),
        children: [{ type: "text", key: "2025", name: "2025.txt", content: t("fileExplorer.files.archiveContent") }],
      },
    ],
  },
  {
    type: "folder",
    key: "pictures",
    name: t("fileExplorer.files.pictures"),
    children: [
      { type: "image", key: "landscape", name: t("fileExplorer.files.landscape") },
      { type: "image", key: "logo", name: "logo.png" },
    ],
  },
  { type: "text", key: "readme", name: t("fileExplorer.files.readme"), content: t("fileExplorer.files.readmeContent") },
];

/** Opens other modules: one window per file (`id` per path, so the same file is focused, not duplicated). */
const openFile = (node: FileNode, path: string) => {
  if (node.type === "text") {
    // `title` covers the first render; `fileName` keeps the title (with the notes "•" marker) afterwards.
    webWindows.openWindow("notes", { initialText: node.content, fileName: node.name }, { id: `file:${path}`, title: node.name });
  }
  if (node.type === "image") {
    webWindows.openWindow("image-viewer", {}, { id: `file:${path}`, title: node.name, aspectRatio: 16 / 9, width: 480 });
  }
};

const TreeItem = ({ node, path, depth }: { node: FileNode; path: string; depth: number }) => {
  const [isOpen, setIsOpen] = useState(depth === 0);
  const Icon = node.type === "folder" ? FolderIcon : node.type === "image" ? FileImageIcon : FileTextIcon;

  return (
    <li>
      <button
        type="button"
        className="flex w-full items-center gap-1.5 rounded px-2 py-1 text-left text-sm hover:bg-accent"
        style={{ paddingLeft: depth * 16 + 8 }}
        onClick={() => node.type === "folder" && setIsOpen(!isOpen)}
        onDoubleClick={() => openFile(node, path)}
      >
        <ChevronRightIcon
          className={cn("size-3.5 shrink-0 transition-transform", node.type !== "folder" && "invisible", isOpen && "rotate-90")}
        />
        <Icon className="size-4 shrink-0 text-muted-foreground" />
        {node.name}
      </button>
      {node.type === "folder" && isOpen && (
        <ul>
          {node.children.map((child) => (
            <TreeItem key={child.key} node={child} path={`${path}/${child.key}`} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
};

export const FileExplorer = () => {
  const { t } = useTranslation("modules");
  const tree = buildTree(t);

  return (
    <div className="flex h-full flex-col">
      <p className="border-b px-3 py-2 text-xs text-muted-foreground">{t("fileExplorer.hint")}</p>
      <ul className="min-h-0 flex-1 overflow-auto p-1">
        {tree.map((node) => (
          <TreeItem key={node.key} node={node} path={node.key} depth={0} />
        ))}
      </ul>
    </div>
  );
};
