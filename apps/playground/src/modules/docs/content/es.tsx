import { CodeBlock } from "../code-block";
import { C, Note, P, Table } from "../docs-primitives";
import type { DocsContent } from "./types";

export const content: DocsContent = {
  title: "Guía de uso",
  sections: [
    {
      id: "intro",
      title: "Introducción",
      content: (
        <>
          <P>
            <strong className="text-foreground">react-web-windows</strong> te permite abrir tus componentes de React en
            ventanas de estilo escritorio. Registras los componentes una vez y luego los abres como ventanas arrastrables
            y redimensionables desde cualquier parte de la aplicación (incluso fuera de React).
          </P>
          <P>Tiene tres partes:</P>
          <Table
            head={["Parte", "Función"]}
            rows={[
              ["registry", "Qué componente se abre con qué clave y con qué valores predeterminados"],
              ["manager", "El objeto que abre, cierra y organiza las ventanas (createWebWindows)"],
              ["WebWindowHost, WebWindowDock", "Componentes que dibujan las ventanas y la barra de tareas"],
            ]}
          />
        </>
      ),
    },
    {
      id: "install",
      title: "Instalación",
      content: (
        <>
          <CodeBlock language="bash">npm install react-web-windows</CodeBlock>
          <P>
            Requiere React 18 o superior. El paquete es solo ESM. Importa la hoja de estilos una vez en tu aplicación:
          </P>
          <CodeBlock>{`import "react-web-windows/styles.css";`}</CodeBlock>
        </>
      ),
    },
    {
      id: "quick-start",
      title: "Inicio rápido",
      content: (
        <>
          <P>1. Crea el registry y el manager en un solo archivo:</P>
          <CodeBlock>{`// web-windows.ts
import { createWebWindows, defineWebWindowRegistry } from "react-web-windows";
import { Notes } from "./notes";
import { ConfirmDialog } from "./confirm-dialog";

const registry = defineWebWindowRegistry({
  notes: { component: Notes, title: "Bloc de notas", defaults: { width: 520, height: 380 } },
  "confirm-dialog": {
    component: ConfirmDialog,
    title: "Confirmación",
    defaults: { modal: true, anchor: "center", width: 380, height: 190, showInDock: false },
  },
});

export const webWindows = createWebWindows({ registry });`}</CodeBlock>
          <P>2. Coloca el host y el dock en tu aplicación:</P>
          <CodeBlock>{`import { WebWindowDock, WebWindowHost } from "react-web-windows";
import { webWindows } from "./web-windows";

export const App = () => (
  <>
    <button onClick={() => webWindows.openWindow("notes")}>Abrir notas</button>
    <WebWindowHost manager={webWindows} />
    <WebWindowDock manager={webWindows} />
  </>
);`}</CodeBlock>
          <P>
            <C>createWebWindows</C> también acepta <C>layout</C> (placement, gap, cascadeOffset, zIndex, animation),{" "}
            <C>defaults</C> (opciones comunes a todas las ventanas) y <C>onLimitExceeded</C>.
          </P>
          <Note>
            Por defecto, <C>WebWindowHost</C> usa toda la ventana del navegador. Para mantener las ventanas dentro de un
            área, consulta la siguiente sección.
          </Note>
        </>
      ),
    },
    {
      id: "host",
      title: "Ubicación del host (contained)",
      content: (
        <>
          <P>
            El host funciona de dos maneras. La diferencia está en dónde se coloca la capa de ventanas en el DOM y qué
            área ocupa:
          </P>
          <Table
            head={["Uso", "Comportamiento"]}
            rows={[
              [
                "<WebWindowHost manager={m} />",
                "Predeterminado. La capa se renderiza mediante un portal en document.body y cubre toda la ventana del navegador con position: fixed; el desplazamiento de la página no la afecta.",
              ],
              ["portalContainer={element}", "Usa otro elemento como destino del portal en lugar de body."],
              [
                "<WebWindowHost manager={m} contained />",
                "Sin portal: la capa se crea donde esté escrito el host en el JSX y cubre el área del ancestro posicionado más cercano (relative, absolute, fixed…) con position: absolute.",
              ],
            ]}
          />
          <CodeBlock>{`// Las ventanas quedan solo dentro de esta área: el área es relative, el host es contained
<main className="relative flex-1 overflow-hidden">
  <Outlet />
  <WebWindowHost manager={webWindows} contained />
</main>`}</CodeBlock>
          <Note>
            Si pasas <C>contained</C> y ningún ancestro está posicionado, la capa se extiende sobre el bloque más externo
            de la página; parece pantalla completa, pero se desplaza con la página. Si quieres pantalla completa, no pases{" "}
            <C>contained</C>.
          </Note>
          <P>Esto se aplica en ambos modos:</P>
          <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
            <li>
              <strong className="text-foreground">El contexto se conserva.</strong> El portal cambia la posición en el DOM,
              no en el árbol de React. Los providers que envuelven el host (router, tema, query client) también están
              disponibles dentro de las ventanas.
            </li>
            <li>
              <strong className="text-foreground">El fondo sigue siendo clicable.</strong> La capa usa{" "}
              <C>pointer-events: none</C>; solo las propias ventanas capturan los clics. Las ventanas modales añaden a
              propósito un backdrop (overlay) que bloquea lo que hay detrás.
            </li>
            <li>
              <strong className="text-foreground">Los límites son automáticos.</strong> El host sigue el tamaño de la capa;
              los límites de maximizado, anchor y arrastre se calculan según esta área.
            </li>
            <li>
              <strong className="text-foreground">El host debe estar en un lugar permanente.</strong> Los registros de las
              ventanas se guardan en el manager, pero si el host se desmonta, el estado interno de los componentes de las
              ventanas (formularios, scroll, texto escrito) se reinicia. Coloca el host en el layout, no en una página.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "open",
      title: "Abrir ventanas",
      content: (
        <>
          <CodeBlock>{`webWindows.openWindow(key, props?, options?)`}</CodeBlock>
          <P>
            En TypeScript, el tipo de <C>props</C> se infiere del componente del registry; en un módulo con props
            obligatorias, el segundo argumento pasa a ser obligatorio.
          </P>
          <Table
            head={["Caso", "Comportamiento"]}
            rows={[
              ["openWindow(\"notes\")", "Cada llamada abre una ventana nueva (varias del mismo módulo)"],
              [`{ id: "settings" }`, "Ventana única: si ya está abierta, pasa al frente"],
              [`{ id, ifExists: "update" }`, "Si está abierta, pasa al frente y se actualizan sus props"],
              ["maxInstances", "Límite por módulo en el registry; al superarlo se llama a onLimitExceeded"],
            ]}
          />
          <P>
            <C>openWindow</C> devuelve un <C>handle</C>. <C>handle.result</C> es una Promise que se resuelve con el valor
            pasado a <C>close(valor)</C> cuando la ventana se cierra; ideal para diálogos:
          </P>
          <CodeBlock>{`const handle = webWindows.openWindow("confirm-dialog", { message: "¿Eliminar?" });
const confirmed = await handle.result; // true | false | undefined (si se cierra con la X)`}</CodeBlock>
          <P>
            Si la clave es dinámica (un resultado de búsqueda, una ruta, un diseño guardado), usa{" "}
            <C>openByKey(key, props, options)</C>, que no tiene tipos.
          </P>
        </>
      ),
    },
    {
      id: "dialogs",
      title: "Diálogos y confirmaciones",
      content: (
        <>
          <P>
            <C>modal: true</C> coloca un overlay detrás de la ventana; mientras está abierto, no se pueden usar la página
            ni las demás ventanas. El teclado también queda dentro del modal: Tab / Shift+Tab recorren la ventana y, al
            cerrarse, el foco vuelve al elemento que la abrió. Valores predeterminados recomendados para diálogos de
            confirmación, formularios y selección:
          </P>
          <CodeBlock>{`"confirm-delete": {
  component: ConfirmDelete,
  title: "Confirmar eliminación",
  defaults: {
    modal: true,                 // overlay + bloquea lo que hay detrás
    anchor: "center",            // fija en el centro
    width: 400, height: 190,
    resizable: false, maximizable: false,
    showInDock: false,           // no aparece en el dock
    closeOnBackdropClick: true,  // se cierra al hacer clic en el overlay (Esc ya está activo en los modales)
    animation: "pop",
  },
},`}</CodeBlock>
          <P>
            Para devolver el resultado a quien la abrió, usa <C>close(valor)</C> dentro de la ventana y{" "}
            <C>handle.result</C> fuera:
          </P>
          <CodeBlock>{`// Ventana
const { close } = useWebWindow<boolean>();
<Button onClick={() => close(true)}>Eliminar</Button>

// Quien la abre
const confirmDelete = async (name: string) => {
  const handle = webWindows.openWindow("confirm-delete", { name }, { id: "confirm-delete" });
  return (await handle.result) === true; // Esc, X, overlay: undefined → false
};

if (await confirmDelete(customer.name)) removeCustomer(customer.id);`}</CodeBlock>
          <P>
            Si el usuario debe elegir obligatoriamente, pasa <C>closable: false</C>: la ventana no se cierra con el botón
            X, Esc ni el overlay; solo con <C>close(valor)</C>. <C>closeAll()</C> también omite estas ventanas (salvo con{" "}
            <C>{"{ force: true }"}</C>).
          </P>
        </>
      ),
    },
    {
      id: "inside",
      title: "Control desde dentro de la ventana",
      content: (
        <>
          <P>
            El componente dentro de una ventana gestiona su propia ventana con <C>useWebWindow()</C>. No necesita saber en
            qué ventana está.
          </P>
          <CodeBlock>{`import { useWebWindow, useWebWindowCloseGuard } from "react-web-windows";

export const ConfirmDialog = ({ message }: { message: string }) => {
  const { close } = useWebWindow<boolean>();
  return (
    <div>
      <p>{message}</p>
      <button onClick={() => close(true)}>Sí</button>
      <button onClick={() => close(false)}>No</button>
    </div>
  );
};`}</CodeBlock>
          <Table
            head={["useWebWindow()", "Descripción"]}
            rows={[
              ["id, view, isActive", "El id de la ventana, su vista y si está activa"],
              ["close(result?)", "La cierra; result va a handle.result"],
              ["focus, minimize, maximize, restore, toggleMaximize", "Comandos de vista"],
              ["setTitle(title)", "Cambia el título (p. ej., un indicador de cambios sin guardar)"],
              ["update(patch)", "Cambia posición, tamaño, opacidad, chrome, etc."],
            ]}
          />
          <P>Para impedir el cierre mientras haya datos sin guardar:</P>
          <CodeBlock>{`useWebWindowCloseGuard(() => !isDirty || window.confirm("¿Descartar los cambios?"));`}</CodeBlock>
          <P>Si el guard devuelve false (o una Promise que se resuelve en false), la ventana no se cierra.</P>
        </>
      ),
    },
    {
      id: "options",
      title: "Opciones de ventana",
      content: (
        <>
          <P>
            Las mismas opciones se pueden usar tanto en el tercer argumento de <C>openWindow</C> como en el registry, bajo{" "}
            <C>defaults</C>. El valor indicado al abrir sobrescribe el predeterminado del registry.
          </P>
          <Table
            head={["Opción", "Descripción"]}
            rows={[
              ["id, ifExists", "Ventana única y qué ocurre si ya está abierta"],
              ["title, icon", "Sobrescriben el título y el icono del registry"],
              ["x, y, width, height", "Posición y tamaño"],
              ["minWidth, minHeight, maxWidth, maxHeight", "Límites de tamaño"],
              ["placement", "Si no se indica posición: \"cascade\", \"center\", \"smart\" o tu propia función"],
              ["anchor", "Fija la ventana a uno de 9 puntos (\"center\", \"bottom-right\"…); se mantiene aunque cambie el tamaño"],
              ["view", "\"normal\" o \"maximized\" (se abre ocupando toda el área)"],
              ["modal", "El fondo se oscurece y las ventanas de debajo no se pueden usar"],
              ["alwaysOnTop", "Se mantiene por encima de las ventanas normales"],
              ["aspectRatio", "Bloquea la proporción del contenido: 16 / 9 o true (proporción inicial)"],
              ["opacity", "Un número o { active, inactive, dragging }"],
              ["animation", "\"fade\", \"zoom\", \"slide-up\", \"pop\", \"flip-x\", \"none\" o { enter, exit, duration }"],
              ["draggable, resizable", "Arrastre y redimensionado"],
              ["closable, minimizable, maximizable", "Botones de la barra de título"],
              ["showInDock", "false: nunca aparece en el dock (para diálogos de confirmación)"],
              ["favoritable", "Muestra un botón de favorito (estrella) en la barra de título"],
              ["closeOnEscape, closeOnBackdropClick", "Atajos de cierre (Esc, activo por defecto en los modales)"],
              ["chrome", "\"default\", \"none\" o tu propio componente de barra de título"],
              ["beforeClose, onClose", "Preguntar antes de cerrar y función llamada al cerrarse"],
              ["className", "Clase adicional en el marco de la ventana"],
            ]}
          />
          <P>
            Una entrada del registry también acepta <C>description</C>, <C>keywords</C>, <C>category</C>,{" "}
            <C>searchable</C>, <C>maxInstances</C> y <C>favorite</C>.
          </P>
          <Note>
            Si no se indican <C>minWidth</C>/<C>minHeight</C>, el tamaño mínimo predeterminado es 240×160; pero si el{" "}
            <C>width</C>/<C>height</C> indicado explícitamente es menor, el mínimo baja a ese valor (p. ej., un toast de
            76 px de alto).
          </Note>
        </>
      ),
    },
    {
      id: "manager-config",
      title: "Configuración del manager",
      content: (
        <>
          <CodeBlock>{`export const webWindows = createWebWindows({
  registry,
  layout: { placement: "cascade", gap: 12, cascadeOffset: 28, zIndex: 40 },
  defaults: { animation: { enter: "fade", exit: "fade" } }, // opciones comunes a todas las ventanas
  onLimitExceeded: ({ key, maxInstances }) => toast(\`\${key} se puede abrir como máximo \${maxInstances} veces\`),
});`}</CodeBlock>
          <Table
            head={["Campo de layout", "Descripción (predeterminado)"]}
            rows={[
              ["placement", "Ventanas sin posición: \"cascade\" (predeterminado), \"center\", \"smart\" o una función"],
              ["gap", "Espacio mínimo entre las ventanas y el borde del área (8)"],
              ["cascadeOffset", "Desplazamiento de cada ventana al escalonarlas en cascada (32)"],
              ["zIndex", "z-index de la capa de ventanas (40); las ventanas se ordenan dentro de ella"],
              ["animation", "Animación predeterminada (slide-up al abrir, pop al cerrar)"],
            ]}
          />
          <P>
            Para tu propia regla de colocación, placement puede ser una función; recibe el tamaño, el área y las ventanas
            abiertas:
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
      title: "API del manager",
      content: (
        <>
          <P>
            El manager no es un hook de React; se puede llamar desde un event handler, un servicio o cualquier archivo.
          </P>
          <Table
            head={["Método", "Descripción"]}
            rows={[
              ["openWindow, openByKey", "Abre una ventana y devuelve un handle"],
              ["closeWindow(id, result?, { force })", "La cierra; force omite los guards"],
              ["closeAll({ force })", "Cierra todas las ventanas"],
              ["focusWindow, minimizeWindow, maximizeWindow, restoreWindow, toggleMaximize", "Comandos de vista (por id)"],
              ["updateWindow(id, patch)", "Actualiza título, posición, tamaño, opacidad, chrome, etc."],
              ["setWindowProps(id, props)", "Actualiza las props del componente de una ventana abierta"],
              ["arrange(\"cascade\" | \"tile\")", "Escalona las ventanas en cascada o en mosaico"],
              ["getWindow, getHandle, isOpen", "Consultas"],
              ["getLayoutSnapshot, restoreLayout", "Guardar y restaurar el diseño"],
              ["getFavorites, isFavorite, setFavorite, toggleFavorite, setFavorites", "Módulos favoritos (ver Favoritos)"],
              ["getMessages, setMessages", "Los textos del paquete y el cambio de idioma en tiempo de ejecución (ver Soporte de idiomas)"],
              ["getEntryText, refreshEntryTexts", "Título/descripción traducidos del módulo y su actualización al cambiar de idioma"],
              ["getDirection, setDirection", "Dirección del texto de las ventanas y el dock: \"ltr\" o \"rtl\" (ver De derecha a izquierda)"],
            ]}
          />
          <P>Para suscribirte al estado dentro de React, usa los hooks del manager:</P>
          <CodeBlock>{`const windows = webWindows.useWindows();          // ventanas abiertas
const activeId = webWindows.useActiveWindowId();   // ventana activa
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
  groupBy="key"              // "none" | "key" | (window) => nombre del grupo
  display="label"            // "label" | "icon"
  actions={defaultWebWindowDockActions(webWindows)}  // o false
/>`}</CodeBlock>
          <P>
            El dock solo dibuja los botones; tú decides dónde se coloca (una barra lateral, una barra inferior). Las
            ventanas del mismo módulo se agrupan y, al hacer clic, se abre una lista.
          </P>
        </>
      ),
    },
    {
      id: "router",
      title: "Uso con React Router",
      content: (
        <>
          <P>
            El estado de las ventanas se guarda en el manager (en un store a nivel de módulo); no está ligado a ninguna
            página. Si colocas el host en un layout raíz que no se desmonta al cambiar de ruta, una ventana abierta en una
            página sigue abierta en las demás.
          </P>
          <CodeBlock>{`const RootLayout = () => (
  <div className="flex h-dvh">
    <Sidebar />
    <main className="relative flex-1 overflow-auto">
      <Outlet />                                       {/* las páginas cambian detrás */}
    </main>
    <WebWindowHost manager={webWindows} />            {/* ventanas delante, persistentes */}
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
              Como el host está dentro del router, las ventanas pueden usar <C>useNavigate</C>, <C>useLocation</C>,{" "}
              <C>useParams</C>; por ejemplo, la ventana de un cliente puede filtrar la página de pedidos.
            </li>
            <li>
              Las páginas abren ventanas directamente: <C>onClick={"{() => openCustomer(id)}"}</C>. No hace falta context
              ni props.
            </li>
            <li>
              Para evitar que el mismo registro se abra dos veces, usa un id propio del registro:{" "}
              <C>{"{ id: `customer-${id}` }"}</C>.
            </li>
            <li>
              Ejemplo funcional: <C>apps/router-demo</C> en el monorepo (<C>npm run dev:router</C>).
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "responsive",
      title: "Responsive dentro de la ventana",
      content: (
        <>
          <P>
            Las variantes de Tailwind como <C>md:</C> y <C>lg:</C> son media queries y miran el ancho del navegador; no
            cambian aunque la ventana sea pequeña. Para un diseño según el ancho de la ventana, convierte el elemento raíz
            del módulo en <C>@container</C> y usa las variantes de container. No depende del paquete; viene incluido en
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
            head={["Viewport", "Variante de container del mismo ancho"]}
            rows={[
              ["sm (40rem)", "@2xl (42rem) es la más cercana; para la equivalencia exacta, @min-[40rem]:"],
              ["md (48rem)", "@3xl"],
              ["lg (64rem)", "@5xl"],
              ["xl (80rem)", "@7xl"],
            ]}
          />
          <P>
            En CSS puro: <C>container-type: inline-size</C> y <C>@container (width &gt;= 48rem) {"{ … }"}</C>. Demo: en el
            menú, Apariencia → Módulo responsive.
          </P>
        </>
      ),
    },
    {
      id: "layout",
      title: "Guardar el diseño",
      content: (
        <>
          <P>
            Un snapshot es una imagen serializable a JSON de las ventanas abiertas (clave, props, posición, vista). Puedes
            guardarlo en localStorage o en un servidor y volver a abrirlo después tal cual.
          </P>
          <CodeBlock>{`localStorage.setItem("layout", JSON.stringify(webWindows.getLayoutSnapshot()));

const saved = localStorage.getItem("layout");
if (saved) webWindows.restoreLayout(JSON.parse(saved));`}</CodeBlock>
          <P>
            Para guardarlo automáticamente, <C>webWindows.useLayoutSnapshot()</C> devuelve un snapshot nuevo en cada
            cambio. Las opciones que contienen funciones o componentes (p. ej., un chrome personalizado) no se incluyen en
            el snapshot.
          </P>
        </>
      ),
    },
    {
      id: "favorites",
      title: "Favoritos",
      content: (
        <>
          <P>
            Un favorito es un <strong>módulo</strong> (una clave del registry), no una ventana abierta: cada apertura desde
            un favorito es una ventana nueva de ese módulo. El manager guarda la lista; dónde se persiste (localStorage, un
            servidor…) lo decides tú.
          </P>
          <CodeBlock>{`export const webWindows = createWebWindows({
  registry,
  defaults: { favoritable: true },          // botón de estrella en la barra de título
  favorites: {
    initial: loadFavorites(),                // lista guardada; si no hay, las entradas del registry con favorite: true
    onChange: (keys) => saveFavorites(keys), // en cada cambio
  },
});

// Desde cualquier lugar (incluso fuera de React)
webWindows.toggleFavorite("notes");
webWindows.setFavorite("terminal", true);
webWindows.isFavorite("notes");
webWindows.setFavorites(["terminal", "notes"]); // reordenar / cambio masivo`}</CodeBlock>
          <P>Un hook para mostrar la lista; el orden es el orden en que se añadieron los favoritos:</P>
          <CodeBlock>{`const favorites = useWebWindowFavorites(webWindows);

favorites.map(({ key, title, icon: Icon, openCount, open, remove }) => (
  <button key={key} onClick={() => open()}>{title}{openCount > 0 && \` (\${openCount} abiertas)\`}</button>
));`}</CodeBlock>
          <P>
            Desde dentro de una ventana: <C>const {"{ isFavorite, toggleFavorite }"} = useWebWindow()</C> devuelve el
            estado de su propio módulo.
          </P>
          <Note>
            <C>open()</C> no pasa props; en los módulos que requieren props obligatorias (p. ej., Detalle del cliente)
            usa <C>favoritable: false</C>. El dock no muestra los favoritos; si lo necesitas, crea tu propia barra con el
            hook. En esta demo, el menú Favoritos a la derecha de la barra de menús está hecho con este hook.
          </Note>
        </>
      ),
    },
    {
      id: "search",
      title: "Búsqueda",
      content: (
        <>
          <P>
            Busca en los títulos, descripciones y palabras clave del registry. Es independiente del idioma e ignora
            mayúsculas/minúsculas y acentos (ş → s, é → e, ı → i).
          </P>
          <CodeBlock>{`const results = useWebWindowSearch(webWindows, query, { limit: 8 });

results.map(({ entry }) => (
  <button key={entry.key} onClick={() => webWindows.openByKey(entry.key)}>{entry.title}</button>
));`}</CodeBlock>
          <P>
            Para tus propias reglas, puedes pasar una función a la opción <C>normalize</C>. Las entradas con{" "}
            <C>searchable: false</C> no aparecen en la búsqueda.
          </P>
        </>
      ),
    },
    {
      id: "theming",
      title: "Temas y chrome personalizado",
      content: (
        <>
          <P>Los estilos se controlan con variables CSS; no se necesita Tailwind ni ninguna biblioteca de UI.</P>
          <CodeBlock language="css">{`:root {
  --rww-bg: #fff;
  --rww-fg: #111;
  --rww-border: #e5e5e5;
  --rww-radius: 10px;
  --rww-header-bg: #fafafa;
}`}</CodeBlock>
          <P>
            Cada selector pesa exactamente una clase (los estados van dentro de <C>:where()</C>) y los valores
            predeterminados de las variables están en <C>:where(:root)</C>. Las reglas globales de elementos de tu
            aplicación, como <C>button {"{}"}</C>, no rompen las ventanas; una sola clase tuya (incluidas{" "}
            <C>className</C>/<C>classNames</C>) sobrescribe la regla del paquete cuando tu CSS se carga después del
            paquete; tus variables <C>--rww-*</C> siempre ganan.
          </P>
          <Note>
            En un entorno que usa capas, como Tailwind v4, coloca el paquete en una capa para que las utilidades ganen:{" "}
            <C>@import "react-web-windows/styles.css" layer(components);</C>
          </Note>
          <P>
            Para reemplazar por completo la barra de título, pasa un componente a la opción <C>chrome</C>. El componente
            recibe la información de la ventana, los controles y los <C>dragHandleProps</C> que se aplican sobre el área
            de arrastre:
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
      title: "Soporte de idiomas, carga y errores",
      content: (
        <>
          <P>
            Todos los textos del paquete (botones de la barra de título, dock, contenidos de carga y error) provienen de un
            único diccionario en el manager. El inglés es el predeterminado y hay 18 paquetes de idioma incluidos (en, tr,
            de, fr, es, it, pt-BR, nl, pl, ru, uk, ja, ko, zh-CN, sv, hi, id, ar); cada uno se importa por separado, así que
            solo los idiomas que uses entran en el bundle. Los textos que no indiques se muestran en inglés:
          </P>
          <CodeBlock>{`import { tr } from "react-web-windows/locales/tr";
import { de } from "react-web-windows/locales/de";

const webWindows = createWebWindows({
  registry,
  messages: tr,                                   // o parcial: { window: { close: "Kapat" } }
  // Traduce los títulos/descripciones/palabras clave de los módulos con tu propia herramienta de i18n
  getEntryText: (key) => ({
    title: t(\`modules.\${key}.title\`),
    description: t(\`modules.\${key}.description\`),
  }),
});

// En el selector de idioma: botones, dock, favoritos, búsqueda y títulos de las ventanas abiertas se actualizan al instante
webWindows.setMessages(de);
webWindows.refreshEntryTexts();`}</CodeBlock>
          <P>
            Las ventanas abiertas con su propio título (la opción <C>title</C>, <C>setTitle</C>) no se modifican. En un
            chrome personalizado los textos llegan con la prop <C>messages</C>; en un dock personalizado, con{" "}
            <C>useWebWindowMessages(manager)</C>.
          </P>
          <CodeBlock>{`<WebWindowHost
  manager={webWindows}
  loadingFallback={<Spinner />}                       // mientras se carga un módulo lazy
  renderError={(error, reset) => (                    // si ocurre un error dentro de una ventana
    <div>
      <p>{error.message}</p>
      <button onClick={reset}>Reintentar</button>
    </div>
  )}
  classNames={{ frame: "shadow-xl", header: "bg-muted" }}  // clases adicionales por parte
/>

<WebWindowDock
  manager={webWindows}
  actions={[...defaultWebWindowDockActions(webWindows), myAction]}  // acciones incluidas + las tuyas
/>`}</CodeBlock>
          <P>
            Un error solo afecta a la ventana correspondiente (cada ventana tiene su propio error boundary); el resto de la
            aplicación sigue funcionando.
          </P>
        </>
      ),
    },
    {
      id: "rtl",
      title: "De derecha a izquierda (RTL)",
      content: (
        <>
          <P>
            Para idiomas que se escriben de derecha a izquierda, como el árabe, el hebreo o el persa, define la dirección
            del manager. El paquete de árabe (<C>ar</C>) viene incluido:
          </P>
          <CodeBlock>{`import { ar } from "react-web-windows/locales/ar";

const webWindows = createWebWindows({ registry, messages: ar, direction: "rtl" });

// Al cambiar de idioma (con i18next: i18n.dir(language) devuelve "ltr" o "rtl")
webWindows.setDirection("ltr");`}</CodeBlock>
          <Table
            head={["En RTL", "Comportamiento"]}
            rows={[
              ["Barra de título, dock, menús", "La capa de ventanas, el dock y sus popovers reciben dir=\"rtl\": el icono y el título pasan a la derecha y los botones de la ventana a la izquierda"],
              ["placement, arrange", "cascade, smart y arrange empiezan arriba a la derecha; las colocaciones propias reciben direction en su contexto"],
              ["Ventanas abiertas", "Se quedan en su sitio al cambiar la dirección; solo las nuevas ventanas y arrange la siguen"],
              ["x, anchor, snapshot", "Siguen siendo físicos: \"top-left\" es siempre el borde izquierdo de la pantalla"],
              ["Teclado", "En los menús, Izquierda pasa al siguiente elemento y Derecha al anterior"],
            ]}
          />
          <Note>
            Pruébalo en este playground: activa <strong>Ventanas de derecha a izquierda</strong> en Ajustes. Solo cambian de
            dirección las ventanas y el dock; el idioma sigue igual.
          </Note>
        </>
      ),
    },
    {
      id: "tips",
      title: "Consejos",
      content: (
        <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
          <li>
            Crea el manager una sola vez a nivel de módulo e impórtalo desde cualquier lugar; no hace falta context.
          </li>
          <li>
            Registra los módulos grandes con <C>lazy(() =&gt; import(...))</C>; el host muestra <C>loadingFallback</C>.
          </li>
          <li>
            <strong className="text-foreground">z-index:</strong> Los select, dropdown y tooltip dentro de una ventana
            suelen renderizarse mediante un portal en <C>document.body</C>. Para que no queden detrás de las ventanas,
            mantén <C>layout.zIndex</C> por debajo de su z-index (por debajo de 50 para shadcn/Radix; el predeterminado es
            40).
          </li>
          <li>
            En una ventana sin barra de título (<C>chrome: "none"</C>), define el área de arrastre con{" "}
            <C>&lt;WebWindowDragHandle&gt;</C>. Añade <C>WEB_WINDOW_NO_DRAG_CLASS</C> a los botones o inputs dentro del
            área de arrastre para que el clic no se convierta en arrastre.
          </li>
          <li>
            En los diálogos de confirmación y formularios, <C>modal</C>, <C>anchor: "center"</C> y{" "}
            <C>showInDock: false</C> funcionan bien juntos.
          </li>
          <li>
            Next.js App Router: el paquete está marcado con <C>'use client'</C>; renderiza el host en un componente de
            cliente.
          </li>
        </ul>
      ),
    },
  ],
};
