import { ChevronRightIcon, FileImageIcon, FileTextIcon, FolderIcon } from "lucide-react";
import { useState } from "react";
import { webWindows } from "@/app/web-windows";
import { cn } from "@/lib/utils";

type FileNode =
  | { type: "folder"; name: string; children: FileNode[] }
  | { type: "text"; name: string; content: string }
  | { type: "image"; name: string };

const TREE: FileNode[] = [
  {
    type: "folder",
    name: "Belgeler",
    children: [
      { type: "text", name: "toplanti-notlari.txt", content: "Pazartesi 10:00 — sprint planlama." },
      { type: "text", name: "fikirler.txt", content: "Pencereleri gruplayan bir dock." },
      { type: "folder", name: "Arşiv", children: [{ type: "text", name: "2025.txt", content: "Eski kayıtlar." }] },
    ],
  },
  { type: "folder", name: "Resimler", children: [{ type: "image", name: "manzara.jpg" }, { type: "image", name: "logo.png" }] },
  { type: "text", name: "beni-oku.txt", content: "Dosyaya çift tıklayınca uygun modül açılır." },
];

/** Opens other modules: one window per file (`id` per path, so the same file is focused, not duplicated). */
const openFile = (node: FileNode, path: string) => {
  if (node.type === "text") {
    webWindows.openWindow("notes", { initialText: node.content }, { id: `file:${path}`, title: node.name });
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
            <TreeItem key={child.name} node={child} path={`${path}/${child.name}`} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
};

export const FileExplorer = () => (
  <div className="flex h-full flex-col">
    <p className="border-b px-3 py-2 text-xs text-muted-foreground">Dosyayı açmak için çift tıklayın.</p>
    <ul className="min-h-0 flex-1 overflow-auto p-1">
      {TREE.map((node) => (
        <TreeItem key={node.name} node={node} path={node.name} depth={0} />
      ))}
    </ul>
  </div>
);
