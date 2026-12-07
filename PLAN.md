# react-web-windows — Plan

React uygulamalarında registry'ye kayıtlı herhangi bir bileşeni sürüklenebilir, boyutlandırılabilir bir pencerede
açan, kodla yönetilebilen bir pencere yöneticisi. npm paketi olarak yayınlanır; repo paketi ve iki demo uygulamasını
içeren bir npm workspaces monorepo'sudur.

## Gereksinimler

| | En düşük |
|---|---|
| React / React DOM (peer) | 18 (`>=18`, üst sınır yok) |
| Tarayıcı | Chrome / Edge 93, Firefox 92, Safari 15.4 (JS: ES2022, `Object.hasOwn`; CSS: `:where()`) |
| Modül biçimi | Yalnızca ESM, ES2022 |
| TypeScript (kullanan taraf) | `moduleResolution`: `bundler`, `node16` veya `nodenext` |
| Node (yalnızca geliştirme) | `^22.22.2`, `^24.15.0` veya `>=26` (jsdom, Vitest, tsdown, react-router) |

Bağımlılıklar: `zustand` (store), `react-rnd` (sürükleme/boyutlandırma). Tailwind, shadcn, ikon kütüphanesi ve i18n
pakette yoktur; bunlar yalnızca demolarda kullanılır.

## Hedef API

```tsx
// registry
export const registry = defineWebWindowRegistry({
  'customer-list': {
    component: lazy(() => import('./customer-list')),
    title: 'Müşteri Listesi',
    description: 'Tüm müşterileri listeler',
    keywords: ['cari', 'customer'],
    category: 'CRM',
    icon: UsersIcon,
    favorite: true,
  },
  'customer-preview': {
    component: CustomerPreview,      // props: { customerId: string }
    title: 'Müşteri Önizleme',
    searchable: false,
    maxInstances: 4,
    defaults: { width: 480 },
  },
});

// manager
export const webWindows = createWebWindows({
  registry,
  layout: { placement: 'smart' },
  defaults: { favoritable: true },
  favorites: { initial: loadFavorites(), onChange: saveFavorites },
  messages: tr,                                   // import { tr } from 'react-web-windows/locales/tr'
  getEntryText: (key) => ({ title: t(`modules.${key}.title`) }),
  onLimitExceeded: ({ key, maxInstances }) => toast(`${key}: en fazla ${maxInstances}`),
});

// uygulama kökü
<WebWindowHost manager={webWindows} />
<WebWindowDock manager={webWindows} groupBy="key" />

// herhangi bir yerden (React içi veya dışı)
const handle = webWindows.openWindow('customer-preview', { customerId: '42' }, { id: 'customer-42' });
const answer = await handle.result;

// pencere içeriğinden
const { close, setTitle, toggleMaximize, isFavorite, toggleFavorite } = useWebWindow();
useWebWindowCloseGuard(() => confirm('Kaydedilmemiş değişiklikler var. Kapatılsın mı?'));
```

## Mimari kararlar

- **Yalnızca React.** Core/React ayrımı yok; klasörler işleve göre bölünür.
- **Fabrika + instance store.** `createWebWindows` her çağrıda izole bir zustand (vanilla) store, ona bağlı komutlar
  ve hook'lar döndürür. Provider gerekmez; `openWindow` React dışından da çağrılır. Birden fazla manager birlikte
  çalışabilir (ör. çalışma alanı + her şeyin üstündeki diyaloglar).
- **Serileştirilebilir state, ayrı runtime.** Store yalnızca JSON'a çevrilebilir veri tutar:
  `{ windows, order, activeId, bounds, favorites, messages, entryTexts }`. Sonuç Promise'leri, close guard'lar, dock hedefleri ve
  kaldırma zamanlayıcıları store dışındaki map'lerde durur.
- **Tip güvenli registry.** Props tipi bileşenden çıkarılır; zorunlu prop'u olmayan modüllerde `props` argümanı
  opsiyoneldir. Yanlış key derleme hatasıdır. `openByKey` dinamik key'ler (arama, route, snapshot) için tipsiz
  varyanttır.
- **Options / config ayrımı.** `WebWindowOptions` çağrıda verilen girdidir; `WebWindowConfig` tüm varsayılanları
  doldurulmuş kesin değerlerdir. Öncelik sırası: paket varsayılanı → manager `defaults` → registry `defaults` →
  çağrı seçenekleri.
- **id ve tekillik.** `options.id` verilmezse key önekli benzersiz id üretilir. Aynı id açıksa
  `ifExists: 'focus'` (varsayılan) veya `'update'` (props ve başlık güncellenir).
- **Geometri store'da.** Konum, anchor ve clamp hesapları store'da yapılır; CSS transform ile ortalama yapılmaz
  (react-rnd'nin transform'u ile çakışır). `rect` normal görünümün geometrisidir; maximize iken host boyutundan
  hesaplanır, böylece restore kayıpsızdır.
- **Z-order dizi ile.** `order: string[]` alttan üste; z-index sıradan ve katmandan (`normal`, `top`, `modal`)
  türetilir. Pencereler DOM'da açılış sırasıyla kalır, öne alma yalnızca z-index'le yapılır (odak ve iframe
  durumu kaybolmaz).
- **İki aşamalı kapanış.** Guard'lar → `closing` durumu + çıkış animasyonu → store'dan silme. `result` ve
  `onClose` kapanış kararında hemen çözülür. Silme zamanlayıcısı manager'dadır; host mount edilmemiş olsa da
  pencere kaldırılır.
- **Limit.** `maxInstances` dolunca o key'in en üstteki penceresi öne gelir ve `onLimitExceeded` çağrılır.
  Paket kendi başına toast göstermez.
- **Bağımlılık hijyeni.** Pakette yalnızca relative import; `@/` alias, ikon kütüphanesi, shadcn ve i18n
  kütüphanesi yok. Metinler manager'daki tek sözlükten gelir (bkz. Dil desteği).
- **Dışarı açılan isimler önekli.** Uygulamanın kendi isimleriyle çakışmasın diye:

  | Yer | Biçim | Örnek |
  |---|---|---|
  | Bileşen, tip | `WebWindow…` | `WebWindowHost`, `WebWindowOptions`, `WebWindowRect` |
  | Hook | `useWebWindow…` | `useWebWindow`, `useWebWindowSearch` |
  | Fabrika, yardımcı | `createWebWindows`, `defineWebWindowRegistry` | |
  | Sabit | `WEB_WINDOW_…` | `WEB_WINDOW_NO_DRAG_CLASS`, `WEB_WINDOW_DEFAULT_LAYOUT` |
  | CSS class, değişken, data attribute | `rww-`, `--rww-`, `data-rww-` | `.rww-frame`, `--rww-border` |
  | Log öneki | `[react-web-windows]` | `[react-web-windows] Unknown window key …` |

  İç isimler (`WindowFrame`, `WindowContent`, `WindowHostContext` …) export edilmez. Çözümlenmiş iç tipler
  (`ResolvedAnimation`, `ResolvedOpacity`) public API'de yoktur.

## Bileşenler

### WebWindowHost

| Prop | Açıklama |
|---|---|
| `manager` | Manager instance |
| `contained` | `false` (varsayılan): katman `document.body`'ye portal edilir, `position: fixed`, tüm viewport. `true`: en yakın konumlandırılmış ebeveynin içinde, `position: absolute` |
| `portalContainer` | `contained` değilken portal hedefi |
| `classNames` | `layer`, `backdrop`, `frame`, `header`, `title`, `controls`, `content` slotları |
| `loadingFallback`, `renderError` | Lazy modül yüklenirken ve modül hata verince gösterilen içerik |

- Katman `pointer-events: none`; pencereler ve backdrop `auto`. Pencere açıkken arkadaki sayfa tıklanabilir
  (modal hariç).
- Katman kendi stacking context'ini kurar (`layout.zIndex`, varsayılan 40); uygulamanın daha yüksek z-index'li
  overlay'leri her zaman üstte kalır.
- `ResizeObserver` ile alan boyutu manager'a bildirilir; pencereler yeni sınırlara clamp edilir, anchor'lı
  pencereler anchor'dan yeniden konumlanır.
- Her pencere kendi error boundary'si ve Suspense'i içinde render edilir; bir modülün hatası diğerlerini etkilemez.
- Host router'ın içinde render edilirse pencereler router hook'larını kullanabilir; route değişse de pencereler ve
  iç state'leri korunur.

### Pencere chrome'u

```ts
chrome?: 'default' | 'none' | ComponentType<WebWindowChromeProps>   // varsayılan 'default'
```

| `WebWindowChromeProps` | İçerik |
|---|---|
| `window` | `id`, `key`, `title`, `titleId`, `icon`, `view`, `isActive`, `layer` |
| `controls` | `close`, `minimize`, `toggleMaximize`, `toggleFavorite`; `canClose`, `canMinimize`, `canMaximize`, `canFavorite`, `isFavorite` |
| `dragHandleProps` | Sürükleme alanına yayılır; maximize iken veya `draggable: false` iken sürüklemeyi kapatır |
| `messages` | Manager'ın güncel metinleri (`WebWindowMessages`); dil değişince yeni nesne gelir |
| `children` | Modül içeriği (error boundary + Suspense içinde) |

- Paket yalnızca `'default'` ve `'none'` tasarımlarını ve bu sözleşmeyi sağlar; hazır yapı taşı bileşen yoktur.
- Kenarlık, gölge, radius, resize tutamakları, animasyonlar, odak ve a11y attribute'ları her chrome'da ortaktır.
- Chrome props'u yalnızca okunan alanlara bağlı memo'lanır: konum, boyut veya z-index değişimi memo'lu özel
  chrome'u render etmez.
- Chrome bileşeni modül seviyesinde tanımlanmalı. Çalışma anında başka bir bileşene değiştirilirse içerik yeniden
  mount olur.
- Sürükleme alanı için `WebWindowDragHandle`; sürüklemeyi başlatmaması gereken elemanlar için
  `WEB_WINDOW_NO_DRAG_CLASS`.

### WebWindowDock

| Prop | Açıklama |
|---|---|
| `position` | `'bottom'` (varsayılan), `'top'`, `'left'`, `'right'`. Dock'u ekrana yerleştirmez; yerleşim uygulamanındır |
| `align` | `'start'` (varsayılan), `'center'`, `'end'`; taşmada içerik kesilmez ("safe center") |
| `groupBy` | `'none'` (varsayılan), `'key'` veya `(window) => string` |
| `display` | `'label'` veya `'icon'`; `left`/`right`'ta varsayılan `'icon'` |
| `actions` | `true` (Basamakla, Döşe, Tümünü kapat), `false` veya özel eylem dizisi (`defaultWebWindowDockActions` ile birleştirilebilir) |
| `className`, `itemClassName`, `emptyText` | Stil ve boş durum içeriği (metinler manager'dan gelir) |

- Tek pencere: tıklama odaklar, aktifse küçültür. Label modunda sağda kapat (X); ikon modunda hover kartında
  başlık + X. İkon yoksa başlığın baş harfi.
- Grup (2+ pencere): sayı rozeti; hover'da veya tıklamada liste. Satır: ikon, başlık, kapat. Aktif satır vurgulu,
  küçültülmüş soluk. Altında "Tümünü kapat".
- Sıralama: gruplar modülün ilk açılış sırasına göre, grup içi açılış sırası.
- Popover kütüphanesiz: `document.body`'ye portal, butona göre `fixed`; kenarın tersine açılır, yer yoksa
  döner. Hover-intent gecikmeleri (açılış ~150 ms, kapanış ~250 ms). z-index `--rww-popover-z` ile değişir.
- A11y: `aria-haspopup="menu"`, `aria-expanded`; liste `role="menu"`, ok tuşları, Enter, Esc.
- Dock yalnızca kendisini ilgilendiren alanlar değişince render olur; taşıma ve boyutlandırma dock'u yenilemez.
- Headless kullanım: `useWebWindowDockGroups(manager, { groupBy })` ve `buildWebWindowDockGroups`.
- `showInDock: false` pencereler dock'ta ve gruplarda hiç görünmez.
- Dock favorileri göstermez; isteyen `useWebWindowFavorites` ile kendi çubuğunu kurar.

## Pencere seçenekleri

| Seçenek | Açıklama |
|---|---|
| `id`, `ifExists` | Tekil pencere; zaten açıksa `'focus'` veya `'update'` |
| `title`, `icon` | Registry başlığını ve ikonunu ezer |
| `x`, `y`, `width`, `height` | Konum ve boyut (varsayılan 640×440) |
| `minWidth`, `minHeight`, `maxWidth`, `maxHeight` | Sınırlar. Varsayılan en küçük boyut 240×160; açıkça verilen `width`/`height` bundan küçükse en küçük boyut o değere iner |
| `placement` | Bu pencere için yerleşim stratejisi |
| `anchor` | 9 noktadan birine kilitler |
| `aspectRatio` | İçerik alanı oranı: sayı veya `true` (ilk oran) |
| `opacity` | Sayı veya `{ active, inactive, dragging }` |
| `animation` | Preset, `false` veya `{ enter, exit, duration }` |
| `view` | Açılış görünümü: `'normal'` veya `'maximized'` |
| `modal`, `alwaysOnTop` | Katman |
| `draggable`, `resizable` | Etkileşim |
| `closable` | `false`: kullanıcı hiçbir arayüzden kapatamaz (başlık, dock, Esc, backdrop, "Tümünü kapat"); yalnızca koddan kapanır |
| `minimizable` | Varsayılan: modal değilse ve dock'ta görünüyorsa açık (dock'u olmayan küçültülmüş pencere geri getirilemez) |
| `maximizable` | Büyüt butonu ve başlığa çift tık |
| `favoritable` | Başlıkta favori (yıldız) butonu; varsayılan kapalı |
| `showInDock` | `false`: dock'ta hiç görünmez |
| `closeOnEscape`, `closeOnBackdropClick` | Kapatma kısayolları; Esc modal'da varsayılan açık |
| `chrome`, `className` | Başlık çubuğu ve çerçeve sınıfı |
| `beforeClose`, `onClose` | Kapatma guard'ı ve kapanış callback'i |

Registry girdisi aynı seçenekleri `defaults` altında alır; ayrıca `description`, `keywords`, `category`,
`searchable`, `maxInstances` ve `favorite`.

`updateWindow(id, patch)` çalışma anında değiştirir: konum/boyut, `title`, `icon`, `className`, `chrome`,
`closable`, `showInDock`, `anchor` (`null` anchor'ı kaldırır), `aspectRatio`, `opacity`.

## Özellikler

### Yerleşim

- `layout`: `placement` (`'cascade'` varsayılan, `'center'`, `'smart'` veya `(context) => point`), `gap` (8),
  `cascadeOffset` (32), `zIndex` (40), `animation`.
- `cascade`: merkezin biraz sol üstünden çapraz adımlar; boşalan yuva yeniden kullanılır.
- `smart`: ızgarayı tarar, en az çakışan ve merkeze en yakın noktayı seçer.
- `cascadeOffset` 0, negatif veya geçersizse 1 px adım kullanılır.
- `arrange('cascade' | 'tile')`: görünür pencereleri basamaklar veya döşer; maximize pencereleri normale alır,
  anchor'lı pencerelere dokunmaz.
- Yerleşim stratejileri `webWindowPlacements` ile özel stratejilere temel olarak kullanılabilir.

### Anchor

```ts
type WebWindowAnchor =
  | 'top-left'    | 'top-center'    | 'top-right'
  | 'center-left' | 'center'        | 'center-right'
  | 'bottom-left' | 'bottom-center' | 'bottom-right';
```

- `anchor` verilince `placement` ve `x`/`y` yok sayılır; kenarlara uzaklık `layout.gap`.
- `draggable` varsayılanı `false` olur. Açıkça `draggable: true` verilirse kullanıcı sürükleyince anchor kalkar.
- Alan boyutu değişince ve kullanıcı boyutlandırınca anchor noktası korunur (`bottom-right` sağ altta kalır).
- Konum hesabı `getWebWindowAnchorPosition` ile dışarı da açıktır.

### Katmanlar, modal ve odak

- Katmanlar: `normal` < `top` (`alwaysOnTop`) < `modal`. Modal pencere backdrop'la alttaki pencereleri engeller.
- Yeni açılan pencere odağı alır (içinde `autoFocus` olan bir eleman yoksa).
- Modal odak tuzağı: modal içinde Tab/Shift+Tab uçlarda döner. Odak modal dışındaysa (sayfa, alttaki pencereler,
  body) Tab odağı modal'a çeker. Katmandan sonra gelen portal'lar (modal içinden açılan select veya menü)
  etkilenmez.
- Modal kapanınca odak, açılışta odaklı olan elemana döner; kullanıcı odağı başka yere taşıdıysa dokunulmaz.
- Esc, izin veriliyorsa ve odak başka bir overlay'de değilse aktif pencereyi kapatır.

### Animasyonlar

Web Animations API ile (CSS keyframe gerekmez); animasyon iç `section`'a uygulanır, react-rnd'nin transform'u ile
çakışmaz.

| Preset | Açılış | Kapanış |
|---|---|---|
| `fade` | opacity 0→1, 160 ms | opacity 1→0, 120 ms |
| `zoom` | scale .95→1 + fade, 180 ms | scale 1→.95 + fade, 130 ms |
| `slide-up` | translateY 16px→0 + fade, 220 ms | translateY 0→12px + fade, 140 ms |
| `pop` | scale .85→1.03→1 + fade, 260 ms | scale 1→.9 + fade, 140 ms |
| `flip-x` | rotateX 90°→-20°→10°→-5°→0 + fade, 480 ms | rotateX 0→-20°→90° + fade, 260 ms |
| `none` / `false` | — | — |

- Varsayılan: açılış `slide-up`, kapanış `pop`. Nesnede eksik yön de bunlarla doldurulur.
- `flip-x`: perspektif pencere yüksekliğine göre hesaplanır; animasyon süresince `backface-visibility: hidden`.
- Minimize: pencere dock'taki kendi butonunun merkezine doğru kayar, küçülür ve solar (240 ms). Restore tersi
  (260 ms). Dock yoksa yerinde küçülür. Dock butonları manager'a kaydedilir; gruplamada grup butonu hedeftir.
- Maximize/restore: FLIP, 220 ms. Önceki dikdörtgen store aboneliğiyle ölçülür, yalnızca `transform`
  animasyonlanır; içerik bir kez yerleşir. Başlık ve içerik animasyonun ilk %55'inde gizli kalıp belirir.
- Modal backdrop pencereyle eş zamanlı solar.
- `animation: 'none'`/`false`, `prefers-reduced-motion` ve Web Animations API'si olmayan tarayıcılar animasyonsuz
  çalışır.

### En-boy oranı ve saydamlık

- `aspectRatio` içerik alanına uygulanır (başlık yüksekliği hariç tutulur). Açılış yüksekliği orana göre
  düzeltilir; maximize iken oran uygulanmaz.
- `opacity`: sarmalayıcıda inline, CSS transition ile. Duruma göre `active` (varsayılan 1), `inactive`,
  `dragging`.

### Düzen kaydetme

```ts
const snapshot = webWindows.getLayoutSnapshot();   // JSON'a çevrilebilir
webWindows.restoreLayout(snapshot);
const live = webWindows.useLayoutSnapshot();       // değiştikçe güncellenir (otomatik kayıt için)
```

- Snapshot: `{ version: 1, bounds, activeId, windows: [{ id, key, props, rect, view, restoreView, options }] }`,
  pencereler alttan üste sıralı.
- Fonksiyon ve bileşen içeren alanlar (özel chrome, ReactNode ikon, `beforeClose`, `onClose`) saklanmaz; geri
  yüklemede registry ve manager `defaults`'tan çözülür. String başlık saklanır.
- JSON'a çevrilemeyen props alanları atlanır ve uyarı verilir.
- Registry'de olmayan key'ler uyarıyla atlanır; zaten açık id'ler atlanır; mevcut pencereler kapatılmaz.
- Rect'ler yeni sınırlara clamp edilir; küçültülmüş pencereler animasyonsuz gizli başlar; z-sırası ve aktif
  pencere geri yüklenir.
- Favoriler snapshot'a girmez (snapshot açık pencereler, favoriler kalıcı tercih).

### Arama

- `useWebWindowSearch(manager, query, { limit, normalize })` ve `searchWebWindowRegistry(entries, query, options)`.
  Headless; arayüz uygulamanındır. Lazy modüllerin kodu yüklenmez.
- Her kelime bir yerde eşleşmeli (AND). Başlıktaki eşleşme anahtar kelime, kategori ve açıklamadan önce gelir;
  eşitlikte başlığa göre sıralanır.
- Dilden bağımsız normalleştirme (`normalizeWebWindowSearchText`): NFKD + birleşik işaretleri silme + locale'siz
  küçük harf + katlama tablosu (ı→i, ø→o, ł→l, đ→d, ħ→h, ß→ss, æ→ae, œ→oe, þ→th). `normalize` ile dile özel
  kural verilebilir.
- `searchable: false` girdiler aramada çıkmaz.

### Favoriler

Favori bir **registry key'idir** (modül), açık pencere değil; favoriden her açılış o modülün yeni penceresidir.

- Manager config: `favorites: { initial, onChange }`. Kalıcılık (localStorage, sunucu) uygulamanındır.
  `initial` yoksa registry'de `favorite: true` girdiler başlangıç favorileridir. Bilinmeyen key'ler ve tekrarlar
  atılır. `onChange` yalnızca gerçek değişiklikte çağrılır.
- Manager: `getFavorites`, `isFavorite`, `setFavorite(key, bool)`, `toggleFavorite`, `setFavorites(keys)`
  (sıralama ve toplu değişiklik). Hepsi tipli.
- `useWebWindowFavorites(manager)`: `{ key, title, description, category, icon, openCount, open, remove }[]`,
  favori sırasıyla. Yalnızca liste veya açık pencere sayıları değişince render olur. `open()` props vermez;
  zorunlu prop'lu modüller için uygun değildir.
- Pencere içinden `useWebWindow().isFavorite` ve `toggleFavorite`.
- `favoritable: true` varsayılan başlık çubuğuna yıldız butonu ekler (`aria-pressed`, `--rww-favorite-fg`).

### Dil desteği

Paketin render ettiği tüm metinler tek, tipli bir sözlükte durur; i18n kütüphanesine bağımlılık yoktur, uygulama
hangi aracı kullanıyorsa onunla çalışır.

```ts
type WebWindowMessages = {
  window: { minimize; maximize; restore; close; addFavorite; removeFavorite };   // varsayılan chrome
  dock: { windowActions; cascade; tile; closeAll; closeWindow; closeGroup };     // WebWindowDock, hazır eylemler
  fallback: { loading; errorTitle; retry };                                       // varsayılan Suspense/hata içeriği
};
```

- **Hazır diller.** 18 paket, her biri ayrı giriş noktası (`react-web-windows/locales/<kod>`); yalnızca import
  edilen dil bundle'a girer: `en` (varsayılan), `tr`, `de`, `fr`, `es`, `it`, `pt-BR` (`ptBR`), `nl`, `pl`, `ru`,
  `uk`, `ja`, `ko`, `zh-CN` (`zhCN`), `sv`, `hi`, `id`, `ar` (sağdan sola). Dil paketleri düz veridir, `'use client'` taşımaz.
- **Manager seviyesinde.** `createWebWindows({ messages })` ve çalışma anında `setMessages(messages)`;
  `getMessages()`. Kısmi sözlük verilebilir, eksik metinler İngilizce'den tamamlanır (önceki dilden değil).
  Mesajlar store'dadır: değişince host, chrome'lar, dock ve yedek içerikler yeniden render olur, modül içerikleri
  olmaz. Ayrı `labels` prop'u yoktur; tek yöntem `messages`'tır.
- **Registry metinleri.** `getEntryText: (key, entry) => Partial<{ title, description, keywords }>` uygulamanın
  `t` fonksiyonunu çağırır; döndürülmeyen alanlar registry'deki değerde kalır. Sonuçlar store'da `entryTexts`
  olarak tutulur; `getEntryText(key)` okur, `refreshEntryTexts()` dil değişince yeniden hesaplar.
- **Etkilenenler.** Yeni açılan pencerelerin başlığı, dock grupları (`groupBy: 'key'`), `useWebWindowFavorites`,
  `getSearchableEntries` / `useWebWindowSearch`. Açık pencerelerin başlığı da güncellenir; kendi başlığıyla
  açılanlar (`title` seçeneği, `ifExists: 'update'` ile başlık, `setTitle`) korunur.
- **Snapshot.** Düzen kaydı yalnızca pencerenin kendi başlığını saklar; registry başlıklı pencereler geri
  yüklenince o anki dilin başlığını alır.
- **Özel arayüz.** Özel chrome metinleri `messages` prop'uyla alır; özel dock `useWebWindowMessages(manager)` ile.
  `defaultWebWindowDockActions(manager)` güncel mesajlarla etiketlenir.
- **Kapsam dışı.** Çoğul ekleri/ICU formatları ve tarayıcı dilini otomatik algılama yoktur.

### Sağdan sola (RTL)

- Manager config: `direction: 'ltr' | 'rtl'` (varsayılan `'ltr'`); çalışma anında `setDirection`, `getDirection`.
  Yön store'dadır (`direction`), çünkü yerleşim manager'da hesaplanır.
- Host katmanı ve dock (portal edilen popover'lar dahil) `dir` attribute'u alır; portal edilen katman sayfanın
  yönüne bağlı kalmaz. Başlık çubuğu, dock ve menüler flex sayesinde kendiliğinden aynalanır. CSS'te fiziksel
  yön kalmadı: `padding-inline`, `inset-inline-end`, `margin-inline-*`.
- Yerleşik yerleşimler (`center`, `cascade`, `smart`) soldan sağa yazılıdır; RTL'de pencereler aynalanıp strateji
  çalıştırılır ve sonuç geri aynalanır (`x' = genişlik − pencere genişliği − x`). `arrange` sonucu da aynalanır.
  Özel yerleşimler context'te `direction` alır, aynalama yapılmaz.
- Koordinatlar fizikseldir: `x`, anchor'lar (`top-left` = ekranın solu) ve snapshot'lar yönden bağımsızdır. Yön
  değişince açık pencereler yerinde kalır; yalnızca yeni pencereler ve `arrange` yeni yöne uyar.
- Menülerde RTL'de ← sonraki, → önceki öğeye gider.
- Demolarda RTL yoktur; paket testleri (yerleşim aynalama, `dir`, ok tuşları) kapsar.

### Render performansı

Kural: pencere özellikleri (odak, z-index, konum, görünüm, alan boyutu) değişince modül içeriği render olmaz.

1. İçerik `memo` içinde; yalnızca `props` referansı değişince (`setWindowProps`) veya modül kendisi bir şeye abone
   olduysa render olur.
2. Frame `bounds`'a yalnızca maximize iken abone olur.
3. Referans koruma: `setBounds` yalnızca rect'i gerçekten değişen pencereler için yeni nesne üretir; `updateWindow`
   değişmeyen `config`/`rect` referansını korur; etkisiz güncellemeler state'e dokunmaz.
4. Chrome props'u ve dock yalnızca kendi okudukları alanlara bağlıdır.

### Stil ve tema

- Düz CSS (`react-web-windows/styles.css`), framework gerektirmez; cascade layer kullanmaz.
- Her seçici tam olarak bir class ağırlığındadır (0,1,0); durumlar ve atalar `:where()` içinde yazılır
  (ör. `.rww-header:where(.rww-frame[data-active] *)`). Uygulamanın genel element kuralları (`button {}`,
  reset'ler) pencereleri bozmaz; kullanıcının tek class'ı (`className`/`classNames` dahil) paketten sonra
  yüklendiğinde kazanır.
- Değişken varsayılanları `:where(:root)` üzerinde; kullanıcının `--rww-*` tanımları yükleme sırasından
  bağımsız kazanır.
- Katman kullanan framework'lerde (Tailwind v4) paket bir katmana alınır:
  `@import "react-web-windows/styles.css" layer(components);` Demolar bu şekilde kullanır.
- Tema `--rww-*` değişkenleriyle: `bg`, `fg`, `muted-fg`, `border`, `radius`, `shadow`, `shadow-active`,
  `header-bg`, `header-bg-inactive`, `header-height`, `control-hover-bg`, `danger-bg`, `danger-fg`,
  `favorite-fg`, `focus-ring`, `backdrop`, `badge-bg`, `badge-fg`, `popover-shadow`, `font-family`, `font-size`.
- Durumlar `data-*` attribute'larıyla stillenir (`data-active`, `data-view`, `data-status`, `data-position` …).

## Repo yapısı

```
windows-for-react/
├── packages/react-web-windows/      # yayınlanan paket
├── apps/playground/                 # ana demo (port 5173)
├── apps/router-demo/                # react-router demosu (port 5174)
├── .changeset/                      # sürüm notları
└── .github/workflows/               # ci.yml, release.yml
```

Paket:

```
packages/react-web-windows/
├── src/
│   ├── index.ts                     # public API (ana giriş noktası)
│   ├── create-web-windows.ts        # fabrika: sorgular, state güncelleme, görünüm komutları,
│   │                                # açma/kapama, snapshot, favoriler, metinler, kayıtlar
│   ├── manager/                     # types, resolve-config, geometry, snapshot
│   ├── registry.ts, types.ts, defaults.ts
│   ├── messages.ts                  # WebWindowMessages tipi, İngilizce ile tamamlama
│   ├── locales/                     # 18 dil paketi; her biri ayrı giriş noktası (locales/<kod>)
│   ├── placement.ts                 # center / cascade / smart, anchor, clamp, arrange
│   ├── animations.ts                # preset'ler, minimize/restore, FLIP
│   ├── z-order.ts, search.ts, context.ts
│   ├── styles.css
│   ├── components/                  # window-host, window-frame, default-chrome, window-backdrop,
│   │                                # window-content, window-boundary, window-dock, dock-actions,
│   │                                # dock-popover, window-drag-handle, host-context
│   ├── hooks/                       # use-window, use-before-close, use-window-search, use-window-favorites,
│   │                                # use-window-messages,
│   │                                # use-dock-groups, use-hover-popover, use-modal-focus,
│   │                                # use-window-view-animation, use-aspect-ratio-lock
│   ├── primitives/                  # icon-button, inline SVG ikonlar
│   └── utils/                       # cx, id, focus
├── test/                            # unit/, dom/, types/, support/
├── tsconfig.json                    # yalnızca referanslar
├── tsconfig.lib.json                # src (Node tipleri yok; d.ts bundan üretilir)
├── tsconfig.node.json               # tsdown ve vitest config'leri (Node tipleri)
├── tsdown.config.ts
└── vitest.config.ts
```

Kök script'ler: `dev` (iki demo birlikte, concurrently), `dev:playground`, `dev:router`, `build`, `test`,
`test:coverage`, `typecheck`, `lint` (oxlint), `check:package`, `changeset`.

## Demolar

Demolar paketi kaynaktan kullanır (anında HMR); `USE_PACKAGE_DIST=1` ile build edilmiş paketle derlenebilir.
İkisi de Vite + React 19 + Tailwind v4 + shadcn/ui, varsayılan koyu tema. Router demo paket metinlerini
`react-web-windows/locales/tr` dil paketiyle Türkçe gösterir; playground çok dillidir (aşağıda).

### Playground

- Üstte logo, Ctrl+K modül araması (shadcn Command), dil seçici ve örnek kullanıcı. Altında menü çubuğu: başta
  **Generator**, iç içe modül menüleri, en sonda Yardım; sağda **Favoriler** menüsü.
- Çalışma alanı `contained` host; arka plan gri tonlu noktalı ızgara. Dock varsayılan olarak sağda, dikey ve
  aşağı hizalı.
- Yerleşim `smart`. Tüm pencerelerde favori butonu açık; diyaloglarda, Generator'da ve zorunlu prop'lu
  modüllerde kapalı. Favoriler localStorage'a kaydedilir; varsayılan favoriler Not Defteri, Hesap Makinesi ve
  Kullanım Kılavuzu.
- **Generator** modülü: "Pencere aç" (tüm `openWindow` seçenekleri, props JSON, üretilen kod), "Açık pencereler"
  (görünüm komutları, `updateWindow`, `setWindowProps`, force close), "Dock" (görünürlük, konum, hizalama,
  gruplama, görünüm, eylemler), "Düzen" (arrange, closeAll, canlı snapshot, restoreLayout, localStorage).
- Örnek modüller: not defteri (close guard), hesap makinesi, sayaç (`maxInstances`), dünya saatleri, görev
  listesi, çizim, terminal (pencereleri komutla yönetir), lazy müşteri listesi, müşteri detayı (zorunlu prop),
  satış grafiği, dosya gezgini, onay ve kayıt formu diyalogları (sonuç döndürür), renk seçici, hakkında, toast,
  sabit bildirim (anchor), görsel (en-boy oranı), responsive modül (`@container`), yapışkan not (chrome yok),
  ayarlar, pencere denetçisi, hata testi (error boundary), yavaş modül (Suspense).
- **Dil desteği** (react-i18next): İngilizce (varsayılan), İspanyolca, Türkçe; seçim localStorage'da saklanır.
  - Namespace'ler: `common` (kabuk, menü, arama, favoriler), `modules` (pencere içerikleri), `generator`,
    `registry` (modül başlık/açıklama/anahtar kelimeleri; İngilizcesi `registry.ts`'in kendisi). Anahtarlar
    İngilizce kaynaktan tiplenir; diğer diller `typeof` kaynak ile eksiksiz olmak zorundadır.
  - Dil değişince manager `setMessages` (paketin 17 dil paketinden) ve `refreshEntryTexts` (`getEntryText`
    registry namespace'ini okur) ile güncellenir: dock, favoriler, arama ve açık pencere başlıkları da değişir.
  - Kendi başlığıyla açılan örnek pencereler başlığı `titleKey` prop'undan yeniden kurar. Kullanım kılavuzu
    her dil için ayrı içerik dosyasıdır (`modules/docs/content/<dil>.tsx`). Modal diyaloglar açıldıkları dilde
    kalır.
- Örnek özel chrome'lar: `mac` ve `compact`.
- **Kullanım Kılavuzu** modülü (tam alan açılır): kurulum, host ve `contained`, pencere açma, diyaloglar, pencere
  içinden kontrol, seçenekler, manager ayarları ve API, dock, router, responsive, düzen kaydetme, favoriler,
  arama, tema, host props'ları, ipuçları.

### Router demo

- react-router 8. Kök layout'ta yan menü, `<Outlet />` ile sayfalar, altta dock; `WebWindowHost` router'ın
  içinde ve `contained` değil (tüm viewport).
- Sayfalar: panel, müşteriler, siparişler (`?customer=` filtresi, `/orders/:orderId`), ayarlar, 404.
- Pencereler `useNavigate`/`useLocation` kullanır; route değişse de açık kalır.
- Müşteri silme: modal onay penceresi (`confirmDelete` → `Promise<boolean>`), silinen müşterinin açık penceresi
  zorla kapatılır, geri alma.

## Test stratejisi

Vitest + jsdom; gerçek tarayıcı veya harici program gerekmez. `vitest.config.ts` içinde üç proje:

| Proje | Ortam | Kapsam |
|---|---|---|
| `unit` | Node | Manager (açma/kapama, guard, limit, odak, katman, görünüm, güncelleme, bounds, arrange, snapshot, favoriler), yerleşim, z-order, config/geometri, snapshot yardımcıları, arama |
| `dom` | jsdom + Testing Library | Host, frame, chrome, hata izolasyonu, lazy, Esc/backdrop, odak tuzağı, hook'lar, memo davranışı (render sayımı), animasyon akışı ve fonksiyonları, en-boy oranı, dock, gruplar, favoriler |
| `types` | tsc (`*.test-d.ts`) | Props çıkarımı, zorunlu/opsiyonel argümanlar, yanlış key, export edilen tipler |

- jsdom'da olmayanlar `test/support/dom-environment.ts` ile kontrol edilebilir şekilde taklit edilir: katman boyutu
  (`setHostSize`), Web Animations (`animations.mode = 'manual'` + `finishAll()`), `getClientRects`,
  `ResizeObserver`, `matchMedia`, `CSS.escape`.
- Hedef kapsam ~%99 satır.
- Test edilemeyenler (tarayıcıda elle doğrulanır): gerçek layout ölçümü, react-rnd ile fareyle sürükleme ve
  boyutlandırma, animasyonların görsel akışı.

## Build ve yayın

- tsdown: tek giriş, ESM, ES2022, `.d.ts`, sourcemap, `'use client'` banner; `styles.css` ayrı export
  (`react-web-windows/styles.css`).
- `check:package`: publint (strict) + attw (esm-only profili).
- CI: install, lint, typecheck, test, build, `check:package`.
- Canlı demo: `pages.yml`, `main`'e her push'ta playground'u GitHub Pages'e yayınlar
  (https://tgundogdu.github.io/windows-for-react/). Alt yol için build'de `PLAYGROUND_BASE=/windows-for-react/`;
  yerel geliştirme ve normal build `/` kullanır.
- Sürüm: Changesets; `main`'de "Version Packages" PR'ı, birleşince npm trusted publishing ile provenance'lı yayın.
- Yayın öncesi: `package.json`'a `repository`, `homepage` ve gerekiyorsa `author` eklenir; npm'de trusted
  publishing yapılandırılır.

## Backlog

- `result` için registry seviyesinde tip (`openWindow(...).result` şu an `unknown`).
- Snap (kenarlara yapıştırma), klavyeyle taşıma ve boyutlandırma.
- Anchor'a ek ofset (`anchorOffset: { x, y }`).
- `flip-y` animasyonu (aynı altyapıyla).
- Maximize geçişi için alternatif efektler (kırparak açma, hayalet çerçeve).
- Manager'da otomatik kalıcılık kısayolu (`persist: { key, storage }`).
- Sanal masaüstleri / çoklu çalışma alanı.
- Ekrana sabitlenen dock (`floating`) ve pencere alanında dock kadar boşluk (`layout.insets`).
- Z-index'i render'sız uygulamak (store aboneliğiyle doğrudan DOM'a).
- Pencere açılınca odak çalmama seçeneği (`focusOnOpen: false`, toast'lar için).
- Birden fazla host aynı anda açıkken Esc önceliği: odak body'deyken üstteki katmanın penceresi kapanmalı.
- Router demosuna favoriler.
