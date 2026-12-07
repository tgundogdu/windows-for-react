import {
  AppWindowIcon,
  BombIcon,
  BookOpenIcon,
  BrushIcon,
  CalculatorIcon,
  ChartColumnIcon,
  ClipboardPenIcon,
  ClockIcon,
  FolderTreeIcon,
  HashIcon,
  HourglassIcon,
  ImageIcon,
  InfoIcon,
  ListTodoIcon,
  MonitorSmartphoneIcon,
  NotebookPenIcon,
  PaletteIcon,
  PinIcon,
  ScanSearchIcon,
  SettingsIcon,
  ShieldQuestionIcon,
  SlidersHorizontalIcon,
  SquareTerminalIcon,
  StickyNoteIcon,
  BellIcon,
  UserRoundIcon,
  UsersIcon,
} from "lucide-react";
import { lazy } from "react";
import { defineWebWindowRegistry } from "react-web-windows";
import { About } from "@/modules/about";
import { AnchoredNotice } from "@/modules/anchored-notice";
import { Calculator } from "@/modules/calculator";
import { ColorPicker } from "@/modules/color-picker";
import { ConfirmDialog } from "@/modules/confirm-dialog";
import { Counter } from "@/modules/counter";
import { CrashTest } from "@/modules/crash-test";
import { CustomerPreview } from "@/modules/customer-preview";
import { Docs } from "@/modules/docs/docs";
import { FileExplorer } from "@/modules/file-explorer";
import { Generator } from "@/modules/generator/generator";
import { ImageViewer } from "@/modules/image-viewer";
import { Notes } from "@/modules/notes";
import { Paint } from "@/modules/paint";
import { ResponsiveDemo } from "@/modules/responsive-demo";
import { SalesChart } from "@/modules/sales-chart";
import { Settings } from "@/modules/settings";
import { SignupForm } from "@/modules/signup-form";
import { StickyNote } from "@/modules/sticky-note";
import { Terminal } from "@/modules/terminal";
import { TodoList } from "@/modules/todo-list";
import { Toast } from "@/modules/toast";
import { Welcome } from "@/modules/welcome";
import { WindowInspector } from "@/modules/window-inspector";
import { WorldClock } from "@/modules/world-clock";

const CustomerList = lazy(() => import("@/modules/customer-list"));

const SlowModule = lazy(
  () =>
    new Promise<typeof import("@/modules/slow-module")>((resolve) =>
      setTimeout(() => resolve(import("@/modules/slow-module")), 1500),
    ),
);

export const registry = defineWebWindowRegistry({
  generator: {
    component: Generator,
    title: "Generator",
    description: "Change every option of the package and see the result",
    keywords: ["settings", "options", "playground"],
    category: "tools",
    icon: SlidersHorizontalIcon,
    defaults: { width: 780, height: 640, minWidth: 560, minHeight: 420, favoritable: false },
  },
  notes: {
    component: Notes,
    title: "Notepad",
    description: "Asks before closing with unsaved changes",
    keywords: ["text", "writing", "close guard"],
    category: "apps",
    icon: NotebookPenIcon,
    favorite: true,
    defaults: { width: 520, height: 380 },
  },
  calculator: {
    component: Calculator,
    title: "Calculator",
    description: "Fixed-size window",
    keywords: ["math", "numbers"],
    category: "apps",
    icon: CalculatorIcon,
    favorite: true,
    defaults: { width: 280, height: 400, resizable: false, maximizable: false },
  },
  counter: {
    component: Counter,
    title: "Counter",
    description: "At most 4 windows; returns a result when closed",
    keywords: ["maxInstances", "result"],
    category: "apps",
    icon: HashIcon,
    maxInstances: 4,
    defaults: { width: 320, height: 280 },
  },
  "world-clock": {
    component: WorldClock,
    title: "World Clock",
    description: "Content that updates itself",
    keywords: ["clock", "time", "timezone"],
    category: "apps",
    icon: ClockIcon,
    defaults: { width: 380, height: 370 },
  },
  "todo-list": {
    component: TodoList,
    title: "Task List",
    description: "Its title is updated from its content",
    keywords: ["todo", "tasks"],
    category: "apps",
    icon: ListTodoIcon,
    defaults: { width: 380, height: 420 },
  },
  paint: {
    component: Paint,
    title: "Paint",
    description: "Freehand drawing on a canvas",
    keywords: ["canvas", "draw"],
    category: "apps",
    icon: BrushIcon,
    defaults: { width: 560, height: 420 },
    favorite: true,
  },
  terminal: {
    component: Terminal,
    title: "Terminal",
    description: "Manage windows with commands",
    keywords: ["console", "command", "cli"],
    category: "apps",
    icon: SquareTerminalIcon,
    defaults: { width: 600, height: 360 },
  },
  "customer-list": {
    component: CustomerList,
    title: "Customers",
    description: "Lazy-loaded table; a row opens another window",
    keywords: ["crm", "table", "lazy"],
    category: "data",
    icon: UsersIcon,
    defaults: { width: 620, height: 380 },
  },
  "customer-preview": {
    component: CustomerPreview,
    title: "Customer Details",
    description: "Module with a required prop",
    category: "data",
    icon: UserRoundIcon,
    searchable: false,
    // Needs a customer id: opening it from favorites would have no props.
    defaults: { width: 380, height: 300, favoritable: false },
  },
  "sales-chart": {
    component: SalesChart,
    title: "Sales Chart",
    description: "SVG chart that scales with the window",
    keywords: ["chart", "graph", "report"],
    category: "data",
    icon: ChartColumnIcon,
    defaults: { width: 560, height: 360 },
  },
  "file-explorer": {
    component: FileExplorer,
    title: "File Explorer",
    description: "Opens another module depending on the file",
    keywords: ["file", "folder", "tree"],
    category: "data",
    icon: FolderTreeIcon,
    defaults: { width: 360, height: 420 },
  },
  "confirm-dialog": {
    component: ConfirmDialog,
    title: "Confirm",
    description: "Modal; returns the result to its opener",
    keywords: ["modal", "dialog", "yes no"],
    category: "dialogs",
    icon: ShieldQuestionIcon,
    defaults: {
      modal: true,
      anchor: "center",
      width: 380,
      height: 190,
      resizable: false,
      maximizable: false,
      showInDock: false,
      animation: "pop",
      favoritable: false,
    },
  },
  "signup-form": {
    component: SignupForm,
    title: "Sign-up Form",
    description: "Returns the form data as its result",
    keywords: ["form", "result"],
    category: "dialogs",
    icon: ClipboardPenIcon,
    defaults: {
      modal: true,
      anchor: "center",
      width: 400,
      height: 380,
      maximizable: false,
      showInDock: false,
      favoritable: false,
    },
  },
  "color-picker": {
    component: ColorPicker,
    title: "Color Picker",
    description: "Returns the selected color",
    keywords: ["color", "palette"],
    category: "dialogs",
    icon: PaletteIcon,
    defaults: { width: 340, height: 300, resizable: false, maximizable: false },
  },
  about: {
    component: About,
    title: "About",
    description: "Small modal that closes with Esc or a backdrop click",
    category: "dialogs",
    icon: InfoIcon,
    defaults: {
      modal: true,
      anchor: "center",
      width: 320,
      height: 240,
      resizable: false,
      maximizable: false,
      closeOnBackdropClick: true,
      showInDock: false,
      favoritable: false,
    },
  },
  toast: {
    component: Toast,
    title: "Notification (toast)",
    icon: BellIcon,
    searchable: false,
    defaults: {
      chrome: "none",
      alwaysOnTop: true,
      showInDock: false,
      draggable: false,
      resizable: false,
      maximizable: false,
      width: 320,
      height: 60,
    },
  },
  "anchored-notice": {
    component: AnchoredNotice,
    title: "Pinned Notice",
    description: "Window pinned to one of 9 positions",
    keywords: ["anchor", "position"],
    category: "notifications",
    icon: PinIcon,
    defaults: {
      anchor: "bottom-right",
      width: 300,
      height: 150,
      maximizable: false,
      animation: "slide-up",
    },
  },
  "image-viewer": {
    component: ImageViewer,
    title: "Image",
    description: "Content with a locked aspect ratio",
    keywords: ["aspect ratio", "picture"],
    category: "appearance",
    icon: ImageIcon,
    defaults: { aspectRatio: 16 / 9, width: 480 },
  },
  "responsive-demo": {
    component: ResponsiveDemo,
    title: "Responsive Module",
    description: "The layout follows the window width (Tailwind @container)",
    keywords: ["responsive", "container query", "breakpoint"],
    category: "appearance",
    icon: MonitorSmartphoneIcon,
    defaults: { width: 800, height: 700, minWidth: 300 },
  },
  "sticky-note": {
    component: StickyNote,
    title: "Sticky Note",
    description: "No chrome, always on top",
    keywords: ["note", "chrome none"],
    category: "appearance",
    icon: StickyNoteIcon,
    defaults: {
      chrome: "none",
      alwaysOnTop: true,
      width: 240,
      height: 200,
      maximizable: false,
    },
  },
  welcome: {
    component: Welcome,
    title: "Sample Window",
    description: "Used by the chrome, opacity and animation examples",
    keywords: ["sample", "example"],
    category: "appearance",
    icon: AppWindowIcon,
    defaults: { width: 360, height: 240 },
  },
  settings: {
    component: Settings,
    title: "Settings",
    description: "Theme and corner radius",
    keywords: ["theme", "dark", "radius"],
    category: "system",
    icon: SettingsIcon,
    defaults: { width: 380, height: 330, resizable: false, maximizable: false },
  },
  "window-inspector": {
    component: WindowInspector,
    title: "Window Inspector",
    description: "Watches the manager state live",
    keywords: ["debug", "store", "state"],
    category: "system",
    icon: ScanSearchIcon,
    defaults: { width: 560, height: 320 },
  },
  "crash-test": {
    component: CrashTest,
    title: "Crash Test",
    description: "An error stays inside its own window",
    keywords: ["error boundary", "crash"],
    category: "system",
    icon: BombIcon,
    defaults: { width: 380, height: 260 },
  },
  "slow-module": {
    component: SlowModule,
    title: "Slow Module",
    description: "Lazy loading + Suspense",
    keywords: ["lazy", "suspense", "loading"],
    category: "system",
    icon: HourglassIcon,
    defaults: { width: 360, height: 200 },
  },
  docs: {
    component: Docs,
    title: "User Guide",
    description: "How to use react-web-windows",
    keywords: ["documentation", "help", "docs", "guide"],
    category: "help",
    icon: BookOpenIcon,
    favorite: true,
    defaults: { width: 1000, height: 800, minWidth: 420 },
  },
});
