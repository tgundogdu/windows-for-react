import type { RegistryTranslation } from "../../registry-translation";

/** Module titles, descriptions and search keywords (English ones are in `app/registry.ts`). */
export const registry: RegistryTranslation = {
  generator: {
    description: "Paketin tüm özelliklerini değiştirip sonucu görün",
    keywords: ["ayar", "seçenek", "options", "playground"],
  },
  notes: {
    title: "Not Defteri",
    description: "Kaydedilmemiş değişiklikte kapatmayı sorar",
    keywords: ["metin", "yazı", "close guard"],
  },
  calculator: {
    title: "Hesap Makinesi",
    description: "Sabit boyutlu pencere",
    keywords: ["hesap", "matematik"],
  },
  counter: {
    title: "Sayaç",
    description: "En fazla 4 pencere; sonucu döndürerek kapanır",
    keywords: ["maxInstances", "result"],
  },
  "world-clock": {
    title: "Dünya Saatleri",
    description: "Kendi kendini güncelleyen içerik",
    keywords: ["saat", "zaman"],
  },
  "todo-list": {
    title: "Görev Listesi",
    description: "Başlığı içerikten güncellenir",
    keywords: ["todo", "yapılacak"],
  },
  paint: {
    title: "Çizim",
    description: "Canvas üzerinde serbest çizim",
    keywords: ["canvas", "boya"],
  },
  terminal: {
    description: "Pencereleri komutlarla yönetin",
    keywords: ["konsol", "komut", "cli"],
  },
  "customer-list": {
    title: "Müşteriler",
    description: "Lazy yüklenen tablo; satır başka pencere açar",
    keywords: ["crm", "tablo", "lazy"],
  },
  "customer-preview": {
    title: "Müşteri Detayı",
    description: "Zorunlu prop alan modül",
  },
  "sales-chart": {
    title: "Satış Grafiği",
    description: "Pencereyle ölçeklenen SVG grafik",
    keywords: ["grafik", "chart", "rapor"],
  },
  "file-explorer": {
    title: "Dosya Gezgini",
    description: "Dosyaya göre başka modül açar",
    keywords: ["dosya", "klasör", "ağaç"],
  },
  "confirm-dialog": {
    title: "Onay",
    description: "Modal; sonucu açana döndürür",
    keywords: ["modal", "dialog", "evet hayır"],
  },
  "signup-form": {
    title: "Kayıt Formu",
    description: "Form verisini sonuç olarak döndürür",
    keywords: ["form", "result"],
  },
  "color-picker": {
    title: "Renk Seçici",
    description: "Seçilen rengi döndürür",
    keywords: ["renk", "palet"],
  },
  about: {
    title: "Hakkında",
    description: "Esc ve backdrop ile kapanan küçük modal",
  },
  toast: {
    title: "Bildirim (toast)",
  },
  "anchored-notice": {
    title: "Sabit Bildirim",
    description: "9 noktadan birine sabitlenen pencere",
    keywords: ["anchor", "konum"],
  },
  "image-viewer": {
    title: "Görsel",
    description: "En-boy oranı kilitli içerik",
    keywords: ["aspect ratio", "resim"],
  },
  "responsive-demo": {
    title: "Responsive Modül",
    description: "Düzen pencere genişliğine göre değişir (Tailwind @container)",
    keywords: ["responsive", "container query", "breakpoint", "duyarlı"],
  },
  "sticky-note": {
    title: "Yapışkan Not",
    description: "Chrome'suz, her zaman üstte",
    keywords: ["not", "chrome none"],
  },
  welcome: {
    title: "Örnek Pencere",
    description: "Chrome, saydamlık ve animasyon örnekleri için",
    keywords: ["örnek"],
  },
  settings: {
    title: "Ayarlar",
    description: "Tema ve köşe yuvarlaklığı",
    keywords: ["tema", "dark", "koyu"],
  },
  "window-inspector": {
    title: "Pencere Denetçisi",
    description: "Manager durumunu canlı izler",
    keywords: ["debug", "store", "durum"],
  },
  "crash-test": {
    title: "Hata Testi",
    description: "Hata yalnızca kendi penceresinde kalır",
    keywords: ["error boundary", "hata"],
  },
  "slow-module": {
    title: "Yavaş Modül",
    description: "Lazy yükleme + Suspense",
    keywords: ["lazy", "suspense", "yükleme"],
  },
  docs: {
    title: "Kullanım Kılavuzu",
    description: "react-web-windows kullanım dokümanı",
    keywords: ["doküman", "yardım", "help", "docs", "rehber"],
  },
};
