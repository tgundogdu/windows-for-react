import type { modules as source } from "../en/modules";

export const modules: typeof source = {
  about: {
    tagline: "React için masaüstü tarzı pencere yöneticisi",
    close: "Kapat",
  },
  anchoredNotice: {
    message: "Bu pencere <code>{{anchor}}</code> noktasına sabitlendi. Tarayıcıyı boyutlandırmayı deneyin.",
    close: "Kapat",
  },
  calculator: {
    clear: "Temizle",
  },
  colorPicker: {
    select: "Seç",
  },
  confirmDialog: {
    confirm: "Onayla",
    cancel: "Vazgeç",
  },
  counter: {
    closeWithResult: "Sonucu döndürerek kapat",
  },
  crashTest: {
    errorMessage: "Bu modül bilerek hata fırlattı.",
    description: "Hata yalnızca bu pencerede kalır; diğer pencereler etkilenmez.",
    throwError: "Hata fırlat",
  },
  customerList: {
    id: "No",
    name: "Ad Soyad",
    city: "Şehir",
    balance: "Bakiye",
    openInNewWindow: "Yeni pencerede aç",
  },
  customerPreview: {
    previewTitle: "Önizleme · {{name}}",
    notFound: "#{{id}} numaralı müşteri bulunamadı.",
    customerId: "Müşteri No",
    name: "Ad Soyad",
    city: "Şehir",
    email: "E-posta",
    balance: "Bakiye",
  },
  fileExplorer: {
    hint: "Dosyayı açmak için çift tıklayın.",
    files: {
      documents: "Belgeler",
      meetingNotes: "toplanti-notlari.txt",
      meetingNotesContent: "Pazartesi 10:00 — sprint planlama.",
      ideas: "fikirler.txt",
      ideasContent: "Pencereleri gruplayan bir dock.",
      archive: "Arşiv",
      archiveContent: "Eski kayıtlar.",
      pictures: "Resimler",
      landscape: "manzara.jpg",
      readme: "beni-oku.txt",
      readmeContent: "Dosyaya çift tıklayınca uygun modül açılır.",
    },
  },
  notes: {
    title: "Not Defteri",
    placeholder: "Bir şeyler yazın, kaydetmeden kapatmayı deneyin…",
    saved: "Kaydedildi",
    unsaved: "Kaydedilmedi",
    save: "Kaydet",
    confirmClose: "Kaydedilmemiş değişiklikler var. Yine de kapatılsın mı?",
  },
  paint: {
    clear: "Temizle",
  },
  responsiveDemo: {
    title: "Pencere içi responsive",
    description: "Pencereyi boyutlandırın: düzen tarayıcıya değil pencereye göre değişir.",
    baseBreakpoint: "temel",
    stats: {
      revenue: "Gelir",
      orders: "Sipariş",
      customers: "Müşteri",
      conversion: "Dönüşüm",
    },
    weeklySales: "Haftalık satış",
    recentActivity: "Son işlemler",
    activities: {
      createdOrder: "yeni sipariş oluşturdu",
      paidInvoice: "faturayı ödedi",
      addedCustomer: "müşteri kaydı ekledi",
      openedReturn: "iade talebi açtı",
    },
    quickSignup: "Hızlı kayıt",
    fields: {
      firstName: "Ad",
      lastName: "Soyad",
      email: "E-posta",
      phone: "Telefon",
    },
    howTitle: "Nasıl?",
    equivalents: "Viewport → container karşılıkları:",
  },
  salesChart: {
    title: "Aylık satış (bin ₺)",
    total: "Toplam {{total}}",
  },
  settings: {
    darkTheme: "Koyu tema",
    darkThemeHint: "Uygulama ve tüm pencereler birlikte değişir.",
    radius: "Köşe yuvarlaklığı",
  },
  signupForm: {
    invalid: "Ad ve geçerli bir e-posta girin.",
    name: "Ad Soyad",
    email: "E-posta",
    plan: "Paket",
    plans: {
      basic: "Temel",
      pro: "Pro",
      team: "Takım",
    },
    cancel: "Vazgeç",
    submit: "Kaydol",
  },
  slowModule: {
    message: "Bu modül lazy olarak, 1.5 sn gecikmeyle yüklendi.",
  },
  stickyNote: {
    defaultText: "Yapışkan not — her zaman üstte.",
    close: "Kapat",
  },
  terminal: {
    welcome: "react-web-windows terminal — 'help' yazın.",
    help: {
      help: "komutları listeler",
      ls: "registry'deki modül anahtarları",
      ps: "açık pencereler",
      open: "modül açar",
      close: "pencereyi kapatır",
      focus: "pencereyi öne alır / küçültür / büyütür",
      arrange: "pencereleri düzenler",
      clear: "ekranı temizler",
    },
    noOpenWindows: "açık pencere yok",
    unknownModule: "bilinmeyen modül: {{key}}",
    opened: "açıldı: {{id}}",
    windowNotOpen: "açık pencere yok: {{id}}",
    ok: "tamam",
    commandNotFound: "komut bulunamadı: {{name}}",
  },
  toast: {
    close: "Kapat",
  },
  todoList: {
    title_one: "Görev Listesi ({{count}})",
    title_other: "Görev Listesi ({{count}})",
    samples: {
      dragWindow: "Pencereyi sürükle",
      openWithGenerator: "Generator ile bir modül aç",
    },
    newTask: "Yeni görev…",
    add: "Ekle",
    delete: "Sil",
  },
  welcome: {
    defaultMessage: "Bu pencere bir örnek modüldür.",
    active: "aktif",
    yes: "evet",
    no: "hayır",
  },
  worldClock: {
    cities: {
      istanbul: "İstanbul",
      london: "Londra",
      newYork: "New York",
      tokyo: "Tokyo",
      sydney: "Sidney",
    },
  },
};
