import { CheckIcon, CopyIcon } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { getLanguage } from "@/i18n";

const COPY_LABEL = { en: "Copy", es: "Copiar", tr: "Kopyala" } as const;

type CodeBlockProps = { children: string; language?: "tsx" | "bash" | "css" };

export const CodeBlock = ({ children, language = "tsx" }: CodeBlockProps) => {
  useTranslation(); // re-render on language change
  const [isCopied, setCopied] = useState(false);

  const copy = () => {
    void navigator.clipboard.writeText(children);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="group relative overflow-hidden rounded-md border bg-zinc-950 text-zinc-100">
      <div className="flex items-center justify-between border-b border-zinc-800 px-3 py-1 text-[11px] text-zinc-400">
        <span>{language}</span>
        <Button
          variant="ghost"
          size="icon"
          className="size-6 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
          onClick={copy}
          aria-label={COPY_LABEL[getLanguage()]}
        >
          {isCopied ? <CheckIcon /> : <CopyIcon />}
        </Button>
      </div>
      <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed">{children}</pre>
    </div>
  );
};
