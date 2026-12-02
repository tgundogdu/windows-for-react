import { useWebWindow } from "react-web-windows";

type WelcomeProps = { message?: string };

/** Generic content used by the chrome, opacity and animation examples. */
export const Welcome = ({ message = "Bu pencere bir örnek modüldür." }: WelcomeProps) => {
  const { id, view, isActive } = useWebWindow();
  return (
    <div className="flex h-full flex-col justify-center gap-3 p-5 text-sm">
      <p>{message}</p>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 font-mono text-xs text-muted-foreground">
        <dt>id</dt>
        <dd className="truncate">{id}</dd>
        <dt>view</dt>
        <dd>{view}</dd>
        <dt>aktif</dt>
        <dd>{isActive ? "evet" : "hayır"}</dd>
      </dl>
    </div>
  );
};
