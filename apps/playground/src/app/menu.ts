import type { WebWindowAnchor, WebWindowAnimationPreset } from "react-web-windows";
import { CompactChrome } from "@/chromes/compact-chrome";
import { MacChrome } from "@/chromes/mac-chrome";
import { CUSTOMERS } from "./data";
import { restoreSavedLayout, saveLayout } from "./layout-storage";
import { showToast, TOAST_CORNERS } from "./toast";
import { webWindows } from "./web-windows";

export type MenuNode =
  | { type: "item"; label: string; onSelect: () => void }
  | { type: "group"; label: string; children: MenuNode[] }
  | { type: "separator" };

const item = (label: string, onSelect: () => void): MenuNode => ({ type: "item", label, onSelect });
const group = (label: string, children: MenuNode[]): MenuNode => ({ type: "group", label, children });
const separator: MenuNode = { type: "separator" };

const ANCHORS: WebWindowAnchor[] = [
  "top-left",
  "top-center",
  "top-right",
  "center-left",
  "center",
  "center-right",
  "bottom-left",
  "bottom-center",
  "bottom-right",
];

const ANIMATIONS: WebWindowAnimationPreset[] = ["fade", "zoom", "slide-up", "pop", "flip-x", "none"];

const TOAST_SAMPLES = [
  { tone: "info", label: "Bilgi", message: "Yeni bir sürüm mevcut." },
  { tone: "success", label: "Başarılı", message: "Kayıt güncellendi." },
  { tone: "warning", label: "Uyarı", message: "Oturumunuz 5 dakika içinde sona erecek." },
  { tone: "error", label: "Hata", message: "Sunucuya bağlanılamadı." },
] as const;

export const openGenerator = () => webWindows.openWindow("generator", {}, { id: "generator" });

const DOCS_ID = "docs";

export const openDocs = () => webWindows.openWindow("docs", {}, { id: DOCS_ID });

const askConfirmation = async () => {
  const handle = webWindows.openWindow("confirm-dialog", {
    message: "3 kayıt kalıcı olarak silinecek. Emin misiniz?",
    confirmText: "Sil",
  });
  const result = await handle.result;
  showToast({ tone: result ? "success" : "info", message: `Onay sonucu: ${String(result)}` });
};

const askRequiredChoice = async () => {
  const handle = webWindows.openWindow(
    "confirm-dialog",
    { message: "Devam etmek için bir seçim yapmalısınız.", confirmText: "Evet", cancelText: "Hayır" },
    { title: "Seçim zorunlu", closable: false },
  );
  showToast({ message: `Zorunlu seçim: ${String(await handle.result)}` });
};

const openSignupForm = async () => {
  const result = await webWindows.openWindow("signup-form").result;
  showToast(
    result
      ? { tone: "success", message: `Kayıt: ${JSON.stringify(result)}`, duration: 6000 }
      : { message: "Form vazgeçildi." },
  );
};

const pickColor = async () => {
  const color = await webWindows.openWindow("color-picker").result;
  if (color) showToast({ tone: "success", message: `Seçilen renk: ${String(color)}` });
};

/** Menu bar tree (after the fixed "Generator" button). */
export const MENU: MenuNode[] = [
  group("Uygulamalar", [
    item("Not Defteri", () => webWindows.openWindow("notes")),
    item("Hesap Makinesi", () => webWindows.openWindow("calculator")),
    item("Sayaç (en fazla 4)", () => webWindows.openWindow("counter")),
    item("Görev Listesi", () => webWindows.openWindow("todo-list")),
    item("Çizim", () => webWindows.openWindow("paint")),
    item("Dünya Saatleri", () => webWindows.openWindow("world-clock")),
    separator,
    item("Terminal", () => webWindows.openWindow("terminal")),
  ]),
  group("Veri", [
    group("Müşteriler", [
      item("Müşteri Listesi (lazy)", () => webWindows.openWindow("customer-list", {}, { id: "customer-list" })),
      group(
        "Müşteri Detayı",
        CUSTOMERS.map(({ id, name }) =>
          item(name, () => webWindows.openWindow("customer-preview", { customerId: id }, { id: `customer-${id}`, title: name })),
        ),
      ),
    ]),
    item("Satış Grafiği", () => webWindows.openWindow("sales-chart")),
    item("Dosya Gezgini", () => webWindows.openWindow("file-explorer")),
  ]),
  group("Diyaloglar", [
    item("Onay (sonuç bildirir)", askConfirmation),
    item("Zorunlu Seçim (kapatılamaz)", askRequiredChoice),
    item("Kayıt Formu (veri döndürür)", openSignupForm),
    item("Renk Seçici", pickColor),
    separator,
    item("Hakkında", () => webWindows.openWindow("about", {}, { id: "about" })),
  ]),
  group("Bildirimler", [
    group(
      "Toast",
      TOAST_CORNERS.map((corner) =>
        group(
          corner,
          TOAST_SAMPLES.map(({ tone, label, message }) => item(label, () => showToast({ tone, message, corner }))),
        ),
      ),
    ),
    group(
      "Sabit Bildirim (anchor)",
      ANCHORS.map((anchor) =>
        item(anchor, () =>
          webWindows.openWindow("anchored-notice", { anchor }, { id: `notice-${anchor}`, anchor, title: `Anchor: ${anchor}` }),
        ),
      ),
    ),
  ]),
  group("Görünüm", [
    item("Görsel (16:9 kilitli)", () => webWindows.openWindow("image-viewer")),
    item("Responsive Modül (container)", () => webWindows.openWindow("responsive-demo")),
    item("Yapışkan Not (chrome yok)", () => webWindows.openWindow("sticky-note")),
    group("Chrome", [
      item("Varsayılan", () => webWindows.openWindow("welcome", { message: "chrome: 'default'" }, { title: "Varsayılan chrome" })),
      item("Mac", () => webWindows.openWindow("welcome", { message: "chrome: MacChrome" }, { chrome: MacChrome, title: "Mac chrome" })),
      item("Kompakt", () =>
        webWindows.openWindow("welcome", { message: "chrome: CompactChrome" }, { chrome: CompactChrome, title: "Kompakt chrome" }),
      ),
    ]),
    group("Saydamlık", [
      item("Sabit %70", () => webWindows.openWindow("welcome", { message: "opacity: 0.7" }, { opacity: 0.7, title: "Saydam" })),
      item("Pasifken saydam", () =>
        webWindows.openWindow(
          "welcome",
          { message: "opacity: { inactive: 0.55, dragging: 0.8 }" },
          { opacity: { inactive: 0.55, dragging: 0.8 }, title: "Pasifken saydam" },
        ),
      ),
    ]),
    group(
      "Animasyonlar",
      ANIMATIONS.map((animation) =>
        item(animation, () =>
          webWindows.openWindow("welcome", { message: `animation: '${animation}'` }, { animation, title: `Animasyon: ${animation}` }),
        ),
      ),
    ),
    item("Büyütülmüş açılış", () =>
      webWindows.openWindow("welcome", { message: "view: 'maximized'" }, { view: "maximized", title: "Büyütülmüş açılış" }),
    ),
  ]),
  group("Sistem", [
    item("Ayarlar", () => webWindows.openWindow("settings", {}, { id: "settings" })),
    item("Pencere Denetçisi", () => webWindows.openWindow("window-inspector", {}, { id: "window-inspector" })),
    item("Hata Testi", () => webWindows.openWindow("crash-test")),
    item("Yavaş Modül (lazy)", () => webWindows.openWindow("slow-module")),
    separator,
    group("Düzen", [
      item("Basamakla", () => webWindows.arrange("cascade")),
      item("Döşe", () => webWindows.arrange("tile")),
      separator,
      item("Düzeni kaydet", saveLayout),
      item("Kayıtlı düzeni aç", restoreSavedLayout),
      separator,
      item("Tümünü kapat", () => void webWindows.closeAll()),
      item("Zorla tümünü kapat", () => void webWindows.closeAll({ force: true })),
    ]),
  ]),
  group("Yardım", [item("Kullanım Kılavuzu", openDocs)]),
];
