import {
  AppWindowIcon,
  LayoutDashboardIcon,
  PackageIcon,
  SettingsIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";
import { NavLink, Outlet, useLocation } from "react-router";
import {
  defaultWebWindowDockActions,
  WebWindowDock,
  WebWindowHost,
  type WebWindowDockLabels,
  type WebWindowLabels,
} from "react-web-windows";
import { cn } from "@/lib/utils";
import { webWindows } from "@/web-windows";

const NAV_ITEMS: { to: string; label: string; icon: LucideIcon }[] = [
  { to: "/", label: "Gösterge Paneli", icon: LayoutDashboardIcon },
  { to: "/customers", label: "Müşteriler", icon: UsersIcon },
  { to: "/orders", label: "Siparişler", icon: PackageIcon },
  { to: "/settings", label: "Ayarlar", icon: SettingsIcon },
];

const WINDOW_LABELS: WebWindowLabels = {
  minimize: "Küçült",
  maximize: "Büyüt",
  restore: "Önceki boyut",
  close: "Kapat",
  addFavorite: "Favorilere ekle",
  removeFavorite: "Favorilerden çıkar",
};

const DOCK_LABELS: WebWindowDockLabels = {
  windowActions: "Pencere işlemleri",
  cascade: "Basamakla",
  tile: "Döşe",
  closeAll: "Tümünü kapat",
  closeWindow: "Kapat",
  closeGroup: "Gruptakileri kapat",
};

const DOCK_ACTIONS = defaultWebWindowDockActions(webWindows, DOCK_LABELS);

/**
 * Route layout that never unmounts while navigating:
 * pages change in <Outlet />, the window host and dock stay mounted, so windows (and their state) persist.
 * The host is inside the router, so windows can use useNavigate / useLocation.
 */
export const RootLayout = () => {
  const { pathname } = useLocation();

  return (
    <div className="flex h-dvh bg-background text-foreground">
      <aside className="flex w-56 shrink-0 flex-col border-r bg-muted/30">
        <div className="flex h-14 items-center gap-2 border-b px-4 font-semibold">
          <AppWindowIcon className="size-5 text-primary" />
          Router Demo
        </div>
        <nav className="flex flex-col gap-0.5 p-2">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground",
                  isActive && "bg-muted font-medium text-foreground",
                )
              }
            >
              <Icon className="size-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <p className="mt-auto p-4 text-xs text-muted-foreground">
          Pencere açıp sayfa değiştirin: pencereler ve içerikleri korunur.
        </p>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center border-b px-6 font-mono text-xs text-muted-foreground">
          {pathname}
        </header>

        <main className="relative min-h-0 flex-1">
          {/* Pages scroll behind the window layer. */}
          <div className="absolute inset-0 overflow-auto p-6">
            <Outlet />
          </div>
        </main>

        <footer className="flex h-11 shrink-0 items-center border-t bg-muted/30 px-2">
          <WebWindowDock
            manager={webWindows}
            actions={DOCK_ACTIONS}
            labels={DOCK_LABELS}
            className="size-full"
          />
        </footer>
      </div>
      {/*
        Not contained: windows use the whole browser viewport (portaled to <body>).
        The portal keeps React context, so windows can still use router hooks.
        The layer lets clicks through everywhere except on windows (and modal backdrops).
      */}
      <WebWindowHost manager={webWindows} labels={WINDOW_LABELS} />
    </div>
  );
};
