import { useLocation } from "react-router";

/** Reads the router location live: proves windows share the router context of the page. */
export const RouteInspector = () => {
  const { pathname, search } = useLocation();

  return (
    <div className="flex h-full flex-col justify-center gap-1 p-3 font-mono text-xs">
      <p>
        <span className="text-muted-foreground">pathname </span>
        {pathname}
      </p>
      <p>
        <span className="text-muted-foreground">search   </span>
        {search || "—"}
      </p>
      <p className="mt-2 font-sans text-muted-foreground">Sayfa değiştikçe güncellenir.</p>
    </div>
  );
};
