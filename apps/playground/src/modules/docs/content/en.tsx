import { CodeBlock } from "../code-block";
import { C, Note, P, Table } from "../docs-primitives";
import type { DocsContent } from "./types";

export const content: DocsContent = {
  title: "User Guide",
  sections: [
    {
      id: "intro",
      title: "Overview",
      content: (
        <>
          <P>
            <strong className="text-foreground">react-web-windows</strong> lets you open your React components in
            desktop-style windows. You register components once, then open them as draggable, resizable windows from
            anywhere in the app (even outside React).
          </P>
          <P>It has three parts:</P>
          <Table
            head={["Part", "Role"]}
            rows={[
              ["registry", "Which component opens under which key, and with which defaults"],
              ["manager", "The object that opens, closes and arranges windows (createWebWindows)"],
              ["WebWindowHost, WebWindowDock", "Components that render the windows and the taskbar"],
            ]}
          />
        </>
      ),
    },
    {
      id: "install",
      title: "Installation",
      content: (
        <>
          <CodeBlock language="bash">npm install react-web-windows</CodeBlock>
          <P>
            Requires React 18 or later. The package is ESM-only. Import the stylesheet once in your app:
          </P>
          <CodeBlock>{`import "react-web-windows/styles.css";`}</CodeBlock>
        </>
      ),
    },
    {
      id: "quick-start",
      title: "Quick start",
      content: (
        <>
          <P>1. Create the registry and the manager in a single file:</P>
          <CodeBlock>{`// web-windows.ts
import { createWebWindows, defineWebWindowRegistry } from "react-web-windows";
import { Notes } from "./notes";
import { ConfirmDialog } from "./confirm-dialog";

const registry = defineWebWindowRegistry({
  notes: { component: Notes, title: "Notepad", defaults: { width: 520, height: 380 } },
  "confirm-dialog": {
    component: ConfirmDialog,
    title: "Confirm",
    defaults: { modal: true, anchor: "center", width: 380, height: 190, showInDock: false },
  },
});

export const webWindows = createWebWindows({ registry });`}</CodeBlock>
          <P>2. Place the host and the dock in your app:</P>
          <CodeBlock>{`import { WebWindowDock, WebWindowHost } from "react-web-windows";
import { webWindows } from "./web-windows";

export const App = () => (
  <>
    <button onClick={() => webWindows.openWindow("notes")}>Open notes</button>
    <WebWindowHost manager={webWindows} />
    <WebWindowDock manager={webWindows} />
  </>
);`}</CodeBlock>
          <P>
            <C>createWebWindows</C> also accepts <C>layout</C> (placement, gap, cascadeOffset, zIndex, animation),{" "}
            <C>defaults</C> (options shared by all windows) and <C>onLimitExceeded</C>.
          </P>
          <Note>
            By default <C>WebWindowHost</C> uses the whole browser window. To keep windows inside an area, see the next
            section.
          </Note>
        </>
      ),
    },
    {
      id: "host",
      title: "Host placement (contained)",
      content: (
        <>
          <P>
            The host works in two ways. The difference is where the window layer goes in the DOM and which area it
            covers:
          </P>
          <Table
            head={["Usage", "Behavior"]}
            rows={[
              [
                "<WebWindowHost manager={m} />",
                "Default. The layer is portaled to document.body and covers the whole browser window with position: fixed; page scrolling does not affect it.",
              ],
              ["portalContainer={element}", "Makes another element the portal target instead of body."],
              [
                "<WebWindowHost manager={m} contained />",
                "No portal: the layer is created wherever the host is written in JSX and covers the area of the nearest positioned ancestor (relative, absolute, fixed…) with position: absolute.",
              ],
            ]}
          />
          <CodeBlock>{`// Windows stay inside this area: the area is relative, the host is contained
<main className="relative flex-1 overflow-hidden">
  <Outlet />
  <WebWindowHost manager={webWindows} contained />
</main>`}</CodeBlock>
          <Note>
            If you pass <C>contained</C> and no ancestor is positioned, the layer spreads over the page's outermost block;
            it looks full-screen but scrolls with the page. If you want full screen, don't pass <C>contained</C>.
          </Note>
          <P>These apply in both modes:</P>
          <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
            <li>
              <strong className="text-foreground">Context is preserved.</strong> A portal changes the position in the DOM,
              not in the React tree. Providers wrapping the host (router, theme, query client) are available inside the
              windows too.
            </li>
            <li>
              <strong className="text-foreground">The background stays clickable.</strong> The layer uses{" "}
              <C>pointer-events: none</C>; only the windows themselves catch clicks. Modal windows deliberately add a
              backdrop (overlay) that blocks what is behind them.
            </li>
            <li>
              <strong className="text-foreground">Bounds are automatic.</strong> The host tracks the layer's size;
              maximize, anchor and drag bounds are computed from this area.
            </li>
            <li>
              <strong className="text-foreground">The host must live somewhere permanent.</strong> Window records are kept
              in the manager, but if the host unmounts, the internal state of the window components (forms, scroll, typed
              text) is reset. Put the host in a layout, not in a page.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "open",
      title: "Opening windows",
      content: (
        <>
          <CodeBlock>{`webWindows.openWindow(key, props?, options?)`}</CodeBlock>
          <P>
            In TypeScript the <C>props</C> type is inferred from the component in the registry; for a module with required
            props the second argument becomes required.
          </P>
          <Table
            head={["Case", "Behavior"]}
            rows={[
              ["openWindow(\"notes\")", "Every call opens a new window (several of the same module)"],
              [`{ id: "settings" }`, "Single-instance window: brought to the front if already open"],
              [`{ id, ifExists: "update" }`, "If open, brought to the front and its props are updated"],
              ["maxInstances", "Per-module limit in the registry; onLimitExceeded is called when it is exceeded"],
            ]}
          />
          <P>
            <C>openWindow</C> returns a <C>handle</C>. <C>handle.result</C> is a Promise that resolves with the value
            passed to <C>close(value)</C> when the window closes; ideal for dialogs:
          </P>
          <CodeBlock>{`const handle = webWindows.openWindow("confirm-dialog", { message: "Delete it?" });
const confirmed = await handle.result; // true | false | undefined (if closed with X)`}</CodeBlock>
          <P>
            If the key is dynamic (a search result, a route, a saved layout), use the untyped{" "}
            <C>openByKey(key, props, options)</C>.
          </P>
        </>
      ),
    },
    {
      id: "dialogs",
      title: "Dialogs and confirmations",
      content: (
        <>
          <P>
            <C>modal: true</C> puts an overlay behind the window; while it is open, the page and other windows can't be
            used. The keyboard stays inside the modal too: Tab / Shift+Tab cycle within the window, and on close focus
            returns to the element that opened it. Recommended defaults for confirm, form and picker dialogs:
          </P>
          <CodeBlock>{`"confirm-delete": {
  component: ConfirmDelete,
  title: "Confirm deletion",
  defaults: {
    modal: true,                 // overlay + blocks what is behind
    anchor: "center",            // fixed in the center
    width: 400, height: 190,
    resizable: false, maximizable: false,
    showInDock: false,           // hidden from the dock
    closeOnBackdropClick: true,  // closes on overlay click (Esc is already on for modals)
    animation: "pop",
  },
},`}</CodeBlock>
          <P>
            To return the result to the caller, use <C>close(value)</C> inside the window and <C>handle.result</C>{" "}
            outside:
          </P>
          <CodeBlock>{`// Window
const { close } = useWebWindow<boolean>();
<Button onClick={() => close(true)}>Delete</Button>

// Caller
const confirmDelete = async (name: string) => {
  const handle = webWindows.openWindow("confirm-delete", { name }, { id: "confirm-delete" });
  return (await handle.result) === true; // Esc, X, overlay: undefined → false
};

if (await confirmDelete(customer.name)) removeCustomer(customer.id);`}</CodeBlock>
          <P>
            If the user must make a choice, pass <C>closable: false</C>: the window doesn't close with the X button, Esc
            or the overlay; only with <C>close(value)</C>. <C>closeAll()</C> skips these windows too (except with{" "}
            <C>{"{ force: true }"}</C>).
          </P>
        </>
      ),
    },
    {
      id: "inside",
      title: "Controlling from inside a window",
      content: (
        <>
          <P>
            A component inside a window manages its own window with <C>useWebWindow()</C>. It doesn't need to know which
            window it is in.
          </P>
          <CodeBlock>{`import { useWebWindow, useWebWindowCloseGuard } from "react-web-windows";

export const ConfirmDialog = ({ message }: { message: string }) => {
  const { close } = useWebWindow<boolean>();
  return (
    <div>
      <p>{message}</p>
      <button onClick={() => close(true)}>Yes</button>
      <button onClick={() => close(false)}>No</button>
    </div>
  );
};`}</CodeBlock>
          <Table
            head={["useWebWindow()", "Description"]}
            rows={[
              ["id, view, isActive", "The window's id, its view and whether it is active"],
              ["close(result?)", "Closes it; result goes to handle.result"],
              ["focus, minimize, maximize, restore, toggleMaximize", "View commands"],
              ["setTitle(title)", "Changes the title (e.g. an unsaved-changes marker)"],
              ["update(patch)", "Changes position, size, opacity, chrome, etc."],
            ]}
          />
          <P>To prevent closing while there is unsaved data:</P>
          <CodeBlock>{`useWebWindowCloseGuard(() => !isDirty || window.confirm("Discard changes?"));`}</CodeBlock>
          <P>If the guard returns false (or a Promise that resolves to false), the window stays open.</P>
        </>
      ),
    },
    {
      id: "options",
      title: "Window options",
      content: (
        <>
          <P>
            The same options can be used both in the third argument of <C>openWindow</C> and under <C>defaults</C> in the
            registry. A value given when opening overrides the registry default.
          </P>
          <Table
            head={["Option", "Description"]}
            rows={[
              ["id, ifExists", "Single-instance window and what happens if it is already open"],
              ["title, icon", "Override the registry title and icon"],
              ["x, y, width, height", "Position and size"],
              ["minWidth, minHeight, maxWidth, maxHeight", "Size limits"],
              ["placement", "When no position is given: \"cascade\", \"center\", \"smart\" or your own function"],
              ["anchor", "Pins to one of 9 points (\"center\", \"bottom-right\"…); kept even when the size changes"],
              ["view", "\"normal\" or \"maximized\" (opens filling the area)"],
              ["modal", "The background is dimmed and the windows below can't be used"],
              ["alwaysOnTop", "Stays above normal windows"],
              ["aspectRatio", "Locks the content ratio: 16 / 9 or true (initial ratio)"],
              ["opacity", "A number or { active, inactive, dragging }"],
              ["animation", "\"fade\", \"zoom\", \"slide-up\", \"pop\", \"flip-x\", \"none\" or { enter, exit, duration }"],
              ["draggable, resizable", "Dragging and resizing"],
              ["closable, minimizable, maximizable", "Title bar buttons"],
              ["showInDock", "false: never shown in the dock (for confirm dialogs)"],
              ["favoritable", "Shows a favorite (star) button in the title bar"],
              ["closeOnEscape, closeOnBackdropClick", "Close shortcuts (Esc is on by default for modals)"],
              ["chrome", "\"default\", \"none\" or your own title bar component"],
              ["beforeClose, onClose", "Ask before closing, and a function called after closing"],
              ["className", "Extra class on the window frame"],
            ]}
          />
          <P>
            A registry entry also accepts <C>description</C>, <C>keywords</C>, <C>category</C>, <C>searchable</C>,{" "}
            <C>maxInstances</C> and <C>favorite</C>.
          </P>
          <Note>
            If <C>minWidth</C>/<C>minHeight</C> are not given, the default minimum size is 240×160; but if an explicitly
            given <C>width</C>/<C>height</C> is smaller, the minimum drops to that value (e.g. a 76 px tall toast).
          </Note>
        </>
      ),
    },
    {
      id: "manager-config",
      title: "Manager settings",
      content: (
        <>
          <CodeBlock>{`export const webWindows = createWebWindows({
  registry,
  layout: { placement: "cascade", gap: 12, cascadeOffset: 28, zIndex: 40 },
  defaults: { animation: { enter: "fade", exit: "fade" } }, // options shared by all windows
  onLimitExceeded: ({ key, maxInstances }) => toast(\`\${key} can be opened at most \${maxInstances} times\`),
});`}</CodeBlock>
          <Table
            head={["layout field", "Description (default)"]}
            rows={[
              ["placement", "Windows without a position: \"cascade\" (default), \"center\", \"smart\" or a function"],
              ["gap", "Minimum space between windows and the area edge (8)"],
              ["cascadeOffset", "How far each window shifts when cascading (32)"],
              ["zIndex", "z-index of the window layer (40); windows are stacked inside it"],
              ["animation", "Default animation (slide-up on open, pop on close)"],
            ]}
          />
          <P>
            For your own placement rule, placement can be a function; it receives the size, the area and the open
            windows:
          </P>
          <CodeBlock>{`const bottomRight: WebWindowPlacement = ({ size, bounds, gap }) => ({
  x: bounds.width - size.width - gap,
  y: bounds.height - size.height - gap,
});

webWindows.openWindow("toast", props, { placement: bottomRight });`}</CodeBlock>
        </>
      ),
    },
    {
      id: "manager",
      title: "Manager API",
      content: (
        <>
          <P>The manager is not a React hook; it can be called from an event handler, a service or any file.</P>
          <Table
            head={["Method", "Description"]}
            rows={[
              ["openWindow, openByKey", "Opens a window and returns a handle"],
              ["closeWindow(id, result?, { force })", "Closes it; force skips guards"],
              ["closeAll({ force })", "Closes all windows"],
              ["focusWindow, minimizeWindow, maximizeWindow, restoreWindow, toggleMaximize", "View commands (by id)"],
              ["updateWindow(id, patch)", "Updates title, position, size, opacity, chrome, etc."],
              ["setWindowProps(id, props)", "Updates the component props of an open window"],
              ["arrange(\"cascade\" | \"tile\")", "Cascades or tiles the windows"],
              ["getWindow, getHandle, isOpen", "Queries"],
              ["getLayoutSnapshot, restoreLayout", "Saving and restoring the layout"],
              ["getFavorites, isFavorite, setFavorite, toggleFavorite, setFavorites", "Favorite modules (see Favorites)"],
              ["getMessages, setMessages", "The package's texts and switching language at runtime (see Language support)"],
              ["getEntryText, refreshEntryTexts", "Translated module title/description and refreshing them when the language changes"],
              ["getDirection, setDirection", "Text direction of the windows and the dock: \"ltr\" or \"rtl\" (see Right-to-left)"],
            ]}
          />
          <P>To subscribe to state inside React, use the hooks on the manager:</P>
          <CodeBlock>{`const windows = webWindows.useWindows();          // open windows
const activeId = webWindows.useActiveWindowId();   // active window
const count = webWindows.useManagerState((state) => state.order.length);`}</CodeBlock>
        </>
      ),
    },
    {
      id: "dock",
      title: "Dock",
      content: (
        <>
          <CodeBlock>{`<WebWindowDock
  manager={webWindows}
  position="bottom"          // "top" | "bottom" | "left" | "right"
  align="center"             // "start" | "center" | "end"
  groupBy="key"              // "none" | "key" | (window) => group name
  display="label"            // "label" | "icon"
  actions={defaultWebWindowDockActions(webWindows)}  // or false
/>`}</CodeBlock>
          <P>
            The dock only renders the buttons; you decide where it goes (a sidebar, a bottom bar). Several windows of the
            same module are grouped, and clicking the group opens a list.
          </P>
        </>
      ),
    },
    {
      id: "router",
      title: "Using with React Router",
      content: (
        <>
          <P>
            Window state is kept in the manager (in a module-level store); it isn't tied to any page. When you put the
            host in a root layout that doesn't unmount on route changes, a window opened on one page stays open on the
            other pages too.
          </P>
          <CodeBlock>{`const RootLayout = () => (
  <div className="flex h-dvh">
    <Sidebar />
    <main className="relative flex-1 overflow-auto">
      <Outlet />                                       {/* pages change in the background */}
    </main>
    <WebWindowHost manager={webWindows} />            {/* windows in front, persistent */}
  </div>
);

const router = createBrowserRouter([
  { element: <RootLayout />, children: [
    { index: true, element: <Dashboard /> },
    { path: "customers", element: <CustomersPage /> },
  ]},
]);`}</CodeBlock>
          <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
            <li>
              Because the host is inside the router, windows can use <C>useNavigate</C>, <C>useLocation</C>,{" "}
              <C>useParams</C>; for example, a customer window can filter the orders page.
            </li>
            <li>
              Pages open windows directly: <C>onClick={"{() => openCustomer(id)}"}</C>. No context or props needed.
            </li>
            <li>
              To keep the same record from opening twice, give it a record-specific id:{" "}
              <C>{"{ id: `customer-${id}` }"}</C>.
            </li>
            <li>
              Working example: <C>apps/router-demo</C> in the monorepo (<C>npm run dev:router</C>).
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "responsive",
      title: "Responsive inside a window",
      content: (
        <>
          <P>
            Tailwind variants like <C>md:</C> and <C>lg:</C> are media queries and look at the browser width; they don't
            change even if the window is small. For a layout based on the window width, make the module's root element{" "}
            <C>@container</C> and use container variants. This doesn't depend on the package; it comes built into
            Tailwind v4:
          </P>
          <CodeBlock>{`<div className="@container h-full overflow-auto">
  <div className="grid grid-cols-1 gap-3 @md:grid-cols-2 @3xl:grid-cols-4">…</div>
  <div className="grid grid-cols-12 gap-3">
    <div className="col-span-12 @3xl:col-span-8">…</div>
    <div className="col-span-12 @3xl:col-span-4">…</div>
  </div>
</div>`}</CodeBlock>
          <Table
            head={["Viewport", "Container variant of the same width"]}
            rows={[
              ["sm (40rem)", "@2xl (42rem) is the closest; for an exact match use @min-[40rem]:"],
              ["md (48rem)", "@3xl"],
              ["lg (64rem)", "@5xl"],
              ["xl (80rem)", "@7xl"],
            ]}
          />
          <P>
            In plain CSS: <C>container-type: inline-size</C> and <C>@container (width &gt;= 48rem) {"{ … }"}</C>. Demo:
            Appearance → Responsive Module in the menu.
          </P>
        </>
      ),
    },
    {
      id: "layout",
      title: "Saving the layout",
      content: (
        <>
          <P>
            A snapshot is a JSON-serializable picture of the open windows (key, props, position, view). You can save it to
            localStorage or a server and reopen it exactly as it was later.
          </P>
          <CodeBlock>{`localStorage.setItem("layout", JSON.stringify(webWindows.getLayoutSnapshot()));

const saved = localStorage.getItem("layout");
if (saved) webWindows.restoreLayout(JSON.parse(saved));`}</CodeBlock>
          <P>
            To save automatically, <C>webWindows.useLayoutSnapshot()</C> returns a new snapshot on every change. Options
            that contain functions or components (e.g. a custom chrome) are not included in the snapshot.
          </P>
        </>
      ),
    },
    {
      id: "favorites",
      title: "Favorites",
      content: (
        <>
          <P>
            A favorite is a <strong>module</strong> (a registry key), not an open window: every open from a favorite is a
            new window of that module. The manager keeps the list; where it is saved (localStorage, a server…) is up to
            you.
          </P>
          <CodeBlock>{`export const webWindows = createWebWindows({
  registry,
  defaults: { favoritable: true },          // star button in the title bar
  favorites: {
    initial: loadFavorites(),                // saved list; otherwise registry entries with favorite: true
    onChange: (keys) => saveFavorites(keys), // on every change
  },
});

// From anywhere (even outside React)
webWindows.toggleFavorite("notes");
webWindows.setFavorite("terminal", true);
webWindows.isFavorite("notes");
webWindows.setFavorites(["terminal", "notes"]); // reordering / bulk change`}</CodeBlock>
          <P>A hook to show the list; the order is the order in which favorites were added:</P>
          <CodeBlock>{`const favorites = useWebWindowFavorites(webWindows);

favorites.map(({ key, title, icon: Icon, openCount, open, remove }) => (
  <button key={key} onClick={() => open()}>{title}{openCount > 0 && \` (\${openCount} open)\`}</button>
));`}</CodeBlock>
          <P>
            From inside a window: <C>const {"{ isFavorite, toggleFavorite }"} = useWebWindow()</C> gives the state of its
            own module.
          </P>
          <Note>
            <C>open()</C> passes no props; for modules that need required props (e.g. Customer Details) set{" "}
            <C>favoritable: false</C>. The dock doesn't show favorites; build your own bar with the hook if you need one.
            In this demo, the Favorites menu on the right of the menu bar is built with this hook.
          </Note>
        </>
      ),
    },
    {
      id: "search",
      title: "Search",
      content: (
        <>
          <P>
            Searches the titles, descriptions and keywords in the registry. It is language-independent and ignores case
            and accents (ş → s, é → e, ı → i).
          </P>
          <CodeBlock>{`const results = useWebWindowSearch(webWindows, query, { limit: 8 });

results.map(({ entry }) => (
  <button key={entry.key} onClick={() => webWindows.openByKey(entry.key)}>{entry.title}</button>
));`}</CodeBlock>
          <P>
            For your own rules you can pass a function to the <C>normalize</C> option. Entries with{" "}
            <C>searchable: false</C> don't appear in search.
          </P>
        </>
      ),
    },
    {
      id: "theming",
      title: "Theming and custom chrome",
      content: (
        <>
          <P>Styles are driven by CSS variables; no Tailwind or UI library is required.</P>
          <CodeBlock language="css">{`:root {
  --rww-bg: #fff;
  --rww-fg: #111;
  --rww-border: #e5e5e5;
  --rww-radius: 10px;
  --rww-header-bg: #fafafa;
}`}</CodeBlock>
          <P>
            Every selector weighs exactly one class (states are wrapped in <C>:where()</C>), and the variable defaults sit
            on <C>:where(:root)</C>. Your app's global element rules such as <C>button {"{}"}</C> don't break the windows;
            a single class of yours (including <C>className</C>/<C>classNames</C>) overrides the package rule when your CSS
            loads after the package; your <C>--rww-*</C> variables always win.
          </P>
          <Note>
            In a setup that uses cascade layers, such as Tailwind v4, put the package in a layer so utilities win:{" "}
            <C>@import "react-web-windows/styles.css" layer(components);</C>
          </Note>
          <P>
            To replace the title bar entirely, pass a component to the <C>chrome</C> option. It receives the window info,
            the controls and the <C>dragHandleProps</C> to spread on the drag area:
          </P>
          <CodeBlock>{`const MyChrome = ({ window, controls, dragHandleProps, children }: WebWindowChromeProps) => (
  <>
    <header {...dragHandleProps}>
      <span id={window.titleId}>{window.title}</span>
      {controls.canClose && <button onClick={controls.close}>×</button>}
    </header>
    {children}
  </>
);`}</CodeBlock>
        </>
      ),
    },
    {
      id: "host-props",
      title: "Language support, loading and errors",
      content: (
        <>
          <P>
            Every text the package renders (title bar buttons, dock, loading and error fallbacks) comes from one dictionary
            on the manager. English is the default, and there are 18 built-in language packs (en, tr, de, fr, es, it,
            pt-BR, nl, pl, ru, uk, ja, ko, zh-CN, sv, hi, id, ar); each is a separate import, so only the languages you use end
            up in your bundle. Texts you leave out fall back to English:
          </P>
          <CodeBlock>{`import { tr } from "react-web-windows/locales/tr";
import { de } from "react-web-windows/locales/de";

const webWindows = createWebWindows({
  registry,
  messages: tr,                                   // or partial: { window: { close: "Kapat" } }
  // Translate module titles/descriptions/keywords with your own i18n library
  getEntryText: (key) => ({
    title: t(\`modules.\${key}.title\`),
    description: t(\`modules.\${key}.description\`),
  }),
});

// In the language switcher: buttons, dock, favorites, search and open window titles update instantly
webWindows.setMessages(de);
webWindows.refreshEntryTexts();`}</CodeBlock>
          <P>
            Windows opened with their own title (the <C>title</C> option, <C>setTitle</C>) are left untouched. In a custom
            chrome the texts arrive through the <C>messages</C> prop; in a custom dock, through{" "}
            <C>useWebWindowMessages(manager)</C>.
          </P>
          <CodeBlock>{`<WebWindowHost
  manager={webWindows}
  loadingFallback={<Spinner />}                       // while a lazy module loads
  renderError={(error, reset) => (                    // if an error occurs inside a window
    <div>
      <p>{error.message}</p>
      <button onClick={reset}>Try again</button>
    </div>
  )}
  classNames={{ frame: "shadow-xl", header: "bg-muted" }}  // extra classes per part
/>

<WebWindowDock
  manager={webWindows}
  actions={[...defaultWebWindowDockActions(webWindows), myAction]}  // built-in actions + your own
/>`}</CodeBlock>
          <P>
            An error only affects the window it happens in (each window has its own error boundary); the rest of the app
            keeps working.
          </P>
        </>
      ),
    },
    {
      id: "rtl",
      title: "Right-to-left (RTL)",
      content: (
        <>
          <P>
            For right-to-left languages such as Arabic, Hebrew and Persian, set the manager's direction. The Arabic pack
            (<C>ar</C>) is built in:
          </P>
          <CodeBlock>{`import { ar } from "react-web-windows/locales/ar";

const webWindows = createWebWindows({ registry, messages: ar, direction: "rtl" });

// When the language changes (with i18next: i18n.dir(language) returns "ltr" or "rtl")
webWindows.setDirection("ltr");`}</CodeBlock>
          <Table
            head={["In RTL", "Behavior"]}
            rows={[
              ["Title bar, dock, menus", "The window layer, the dock and its popovers get dir=\"rtl\": the icon and title move to the right, the window buttons to the left"],
              ["placement, arrange", "cascade, smart and arrange start from the top right; custom placements receive direction in their context"],
              ["Open windows", "Keep their place when the direction changes; only new windows and arrange follow it"],
              ["x, anchor, snapshot", "Stay physical: \"top-left\" is always the left edge of the screen"],
              ["Keyboard", "In menus, Left moves to the next item and Right to the previous one"],
            ]}
          />
          <Note>
            Try it in this playground: turn on <strong>Right-to-left windows</strong> in Settings. Only the windows and the
            dock change direction; the language stays the same.
          </Note>
        </>
      ),
    },
    {
      id: "tips",
      title: "Tips",
      content: (
        <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
          <li>
            Create the manager once at module level and import it everywhere; no context needed.
          </li>
          <li>
            Register large modules with <C>lazy(() =&gt; import(...))</C>; the host shows <C>loadingFallback</C>.
          </li>
          <li>
            <strong className="text-foreground">z-index:</strong> Selects, dropdowns and tooltips inside a window are
            usually portaled to <C>document.body</C>. So they don't end up behind the windows, keep{" "}
            <C>layout.zIndex</C> below their z-index (below 50 for shadcn/Radix; the default is 40).
          </li>
          <li>
            In a window without a title bar (<C>chrome: "none"</C>), mark the drag area with{" "}
            <C>&lt;WebWindowDragHandle&gt;</C>. Give buttons or inputs inside the drag area{" "}
            <C>WEB_WINDOW_NO_DRAG_CLASS</C> so clicks don't turn into drags.
          </li>
          <li>
            For confirm and form dialogs, <C>modal</C>, <C>anchor: "center"</C> and <C>showInDock: false</C> work well
            together.
          </li>
          <li>
            Next.js App Router: the package is marked with <C>'use client'</C>; render the host in a client component.
          </li>
        </ul>
      ),
    },
  ],
};
