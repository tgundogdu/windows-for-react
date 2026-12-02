import type { ReactNode } from "react";

export const P = ({ children }: { children: ReactNode }) => <p className="leading-relaxed text-muted-foreground">{children}</p>;

export const C = ({ children }: { children: ReactNode }) => (
  <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em] text-foreground">{children}</code>
);

export const Table = ({ head, rows }: { head: [string, string]; rows: [string, string][] }) => (
  <div className="overflow-hidden rounded-md border">
    <table className="w-full text-sm">
      <thead className="bg-muted/60 text-left">
        <tr>
          <th className="w-2/5 px-3 py-2 font-medium">{head[0]}</th>
          <th className="px-3 py-2 font-medium">{head[1]}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([name, description]) => (
          <tr key={name} className="border-t align-top">
            <td className="px-3 py-2">
              <C>{name}</C>
            </td>
            <td className="px-3 py-2 text-muted-foreground">{description}</td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

export const Note = ({ children }: { children: ReactNode }) => (
  <div className="rounded-md border-l-4 border-primary bg-primary/5 px-4 py-3 text-sm">{children}</div>
);
