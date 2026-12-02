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
    description: "Paketin tüm özelliklerini değiştirip sonucu görün",
    keywords: ["ayar", "seçenek", "options", "playground"],
    category: "Araçlar",
    icon: SlidersHorizontalIcon,
    defaults: { width: 780, height: 640, minWidth: 560, minHeight: 420, favoritable: false },
  },
  notes: {
    component: Notes,
    title: "Not Defteri",
    description: "Kaydedilmemiş değişiklikte kapatmayı sorar",
    keywords: ["metin", "yazı", "close guard"],
    category: "Uygulamalar",
    icon: NotebookPenIcon,
    favorite: true,
    defaults: { width: 520, height: 380 },
  },
  calculator: {
    component: Calculator,
    title: "Hesap Makinesi",
    description: "Sabit boyutlu pencere",
    keywords: ["hesap", "matematik"],
    category: "Uygulamalar",
    icon: CalculatorIcon,
    favorite: true,
    defaults: { width: 280, height: 400, resizable: false, maximizable: false },
  },
  counter: {
    component: Counter,
    title: "Sayaç",
    description: "En fazla 4 pencere; sonucu döndürerek kapanır",
    keywords: ["maxInstances", "result"],
    category: "Uygulamalar",
    icon: HashIcon,
    maxInstances: 4,
    defaults: { width: 320, height: 280 },
  },
  "world-clock": {
    component: WorldClock,
    title: "Dünya Saatleri",
    description: "Kendi kendini güncelleyen içerik",
    keywords: ["saat", "zaman"],
    category: "Uygulamalar",
    icon: ClockIcon,
    defaults: { width: 380, height: 370 },
  },
  "todo-list": {
    component: TodoList,
    title: "Görev Listesi",
    description: "Başlığı içerikten güncellenir",
    keywords: ["todo", "yapılacak"],
    category: "Uygulamalar",
    icon: ListTodoIcon,
    defaults: { width: 380, height: 420 },
  },
  paint: {
    component: Paint,
    title: "Çizim",
    description: "Canvas üzerinde serbest çizim",
    keywords: ["canvas", "boya"],
    category: "Uygulamalar",
    icon: BrushIcon,
    defaults: { width: 560, height: 420 },
    favorite: true,
  },
  terminal: {
    component: Terminal,
    title: "Terminal",
    description: "Pencereleri komutlarla yönetin",
    keywords: ["konsol", "komut", "cli"],
    category: "Uygulamalar",
    icon: SquareTerminalIcon,
    defaults: { width: 600, height: 360 },
  },
  "customer-list": {
    component: CustomerList,
    title: "Müşteriler",
    description: "Lazy yüklenen tablo; satır başka pencere açar",
    keywords: ["crm", "tablo", "lazy"],
    category: "Veri",
    icon: UsersIcon,
    defaults: { width: 620, height: 380 },
  },
  "customer-preview": {
    component: CustomerPreview,
    title: "Müşteri Detayı",
    description: "Zorunlu prop alan modül",
    category: "Veri",
    icon: UserRoundIcon,
    searchable: false,
    // Needs a customer id: opening it from favorites would have no props.
    defaults: { width: 380, height: 300, favoritable: false },
  },
  "sales-chart": {
    component: SalesChart,
    title: "Satış Grafiği",
    description: "Pencereyle ölçeklenen SVG grafik",
    keywords: ["grafik", "chart", "rapor"],
    category: "Veri",
    icon: ChartColumnIcon,
    defaults: { width: 560, height: 360 },
  },
  "file-explorer": {
    component: FileExplorer,
    title: "Dosya Gezgini",
    description: "Dosyaya göre başka modül açar",
    keywords: ["dosya", "klasör", "ağaç"],
    category: "Veri",
    icon: FolderTreeIcon,
    defaults: { width: 360, height: 420 },
  },
  "confirm-dialog": {
    component: ConfirmDialog,
    title: "Onay",
    description: "Modal; sonucu açana döndürür",
    keywords: ["modal", "dialog", "evet hayır"],
    category: "Diyaloglar",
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
    title: "Kayıt Formu",
    description: "Form verisini sonuç olarak döndürür",
    keywords: ["form", "result"],
    category: "Diyaloglar",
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
    title: "Renk Seçici",
    description: "Seçilen rengi döndürür",
    keywords: ["renk", "palet"],
    category: "Diyaloglar",
    icon: PaletteIcon,
    defaults: { width: 340, height: 300, resizable: false, maximizable: false },
  },
  about: {
    component: About,
    title: "Hakkında",
    description: "Esc ve backdrop ile kapanan küçük modal",
    category: "Diyaloglar",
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
    title: "Bildirim (toast)",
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
    title: "Sabit Bildirim",
    description: "9 noktadan birine sabitlenen pencere",
    keywords: ["anchor", "konum"],
    category: "Bildirimler",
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
    title: "Görsel",
    description: "En-boy oranı kilitli içerik",
    keywords: ["aspect ratio", "resim"],
    category: "Görünüm",
    icon: ImageIcon,
    defaults: { aspectRatio: 16 / 9, width: 480 },
  },
  "responsive-demo": {
    component: ResponsiveDemo,
    title: "Responsive Modül",
    description: "Düzen pencere genişliğine göre değişir (Tailwind @container)",
    keywords: ["responsive", "container query", "breakpoint", "duyarlı"],
    category: "Görünüm",
    icon: MonitorSmartphoneIcon,
    defaults: { width: 800, height: 700, minWidth: 300 },
  },
  "sticky-note": {
    component: StickyNote,
    title: "Yapışkan Not",
    description: "Chrome'suz, her zaman üstte",
    keywords: ["not", "chrome none"],
    category: "Görünüm",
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
    title: "Örnek Pencere",
    description: "Chrome, saydamlık ve animasyon örnekleri için",
    keywords: ["örnek"],
    category: "Görünüm",
    icon: AppWindowIcon,
    defaults: { width: 360, height: 240 },
  },
  settings: {
    component: Settings,
    title: "Ayarlar",
    description: "Tema ve köşe yuvarlaklığı",
    keywords: ["tema", "dark", "koyu"],
    category: "Sistem",
    icon: SettingsIcon,
    defaults: { width: 380, height: 260, resizable: false, maximizable: false },
  },
  "window-inspector": {
    component: WindowInspector,
    title: "Pencere Denetçisi",
    description: "Manager durumunu canlı izler",
    keywords: ["debug", "store", "durum"],
    category: "Sistem",
    icon: ScanSearchIcon,
    defaults: { width: 560, height: 320 },
  },
  "crash-test": {
    component: CrashTest,
    title: "Hata Testi",
    description: "Hata yalnızca kendi penceresinde kalır",
    keywords: ["error boundary", "hata"],
    category: "Sistem",
    icon: BombIcon,
    defaults: { width: 380, height: 260 },
  },
  "slow-module": {
    component: SlowModule,
    title: "Yavaş Modül",
    description: "Lazy yükleme + Suspense",
    keywords: ["lazy", "suspense", "yükleme"],
    category: "Sistem",
    icon: HourglassIcon,
    defaults: { width: 360, height: 200 },
  },
  docs: {
    component: Docs,
    title: "Kullanım Kılavuzu",
    description: "react-web-windows kullanım dokümanı",
    keywords: ["doküman", "yardım", "help", "docs", "rehber"],
    category: "Yardım",
    icon: BookOpenIcon,
    favorite: true,
    defaults: { width: 1000, height: 800, minWidth: 420 },
  },
});
