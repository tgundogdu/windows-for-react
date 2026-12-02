# react-web-windows — Plan

> **Proje taşındı (2026-11-27):** Paket ve demo artık `AI_FOLDER/windows-for-react` monorepo'sunda
> (npm workspaces). `packages/react-web-windows`: tsdown → yalnızca ESM + `.d.ts`, `'use client'` banner,
> `styles.css` ayrı export, peer `react`/`react-dom` >=18, bağımlılıklar `zustand` + `react-rnd`.
> `apps/playground`: Vite demo, paketi kaynaktan kullanır (`USE_PACKAGE_DIST=1` ile dist). Kontroller: publint + attw
> (esm-only profili). Sürüm/yayın: Changesets + GitHub Actions (npm trusted publishing). Testler henüz yok.
> **Playground (2026-11-27):** `apps/playground` yeni ana demo. Üstte sabit logo + Ctrl+K arama + sahte kullanıcı,
> altında sabit modül menüsü (shadcn Menubar, iç içe alt menüler), boş çalışma alanı (`contained` host) ve
> varsayılan olarak sağda dikey, aşağı hizalı dock (`position: right`, `align: end`). Menünün başındaki **Generator** de bir modül: "Pencere aç" (tüm
> `openWindow` seçenekleri + props JSON + üretilen kod), "Açık pencereler" (focus/minimize/maximize/restore/close/
> force, `updateWindow`, `setWindowProps`), "Dock" (görünürlük, konum, hizalama, gruplama, görünüm, eylemler),
> "Düzen" (arrange, closeAll/force, canlı snapshot, restoreLayout, localStorage). ~25 örnek modül. Eski
> `apps/demo` kaldırıldı (2026-12-01). Çalışma alanı arka planı noktalı grid.
> **Router demo (2026-12-01):** `apps/router-demo` (kökten `npm run dev` iki demoyu birlikte, `npm run dev:router` yalnızca bunu açar), react-router 8: kök layout'ta `<Outlet />`
> sayfaları arkada, `WebWindowHost contained` önde; host router'ın içinde olduğu için pencereler `useNavigate`/
> `useLocation` kullanır, route değişse de pencereler ve iç state'leri korunur. Sayfalar: panel, müşteriler,
> siparişler (`?customer=` filtresi, `/orders/:orderId` seçili satır), ayarlar, 404.
> **Manager yeniden düzenlendi (2026-12-01):** `create-window-manager.ts` → `create-web-windows.ts` (fabrika,
> bölümlere ayrılmış: sorgular, state güncelleme, görünüm komutları, açma/kapama, snapshot, kayıtlar). Yardımcılar
> `src/manager/`: `types.ts` (WebWindowManager, Handle, Config, WindowRuntime), `resolve-config.ts`, `geometry.ts`
> (isSameRect, isShallowEqual, fitRect), `snapshot.ts`. Yerel `window` değişkenleri `instance` oldu (global
> `window` gölgelenmiyor). Public API değişmedi.
> **Modal odak tuzağı (2026-12-01):** `hooks/use-modal-focus.ts` + `utils/focus.ts`. Modal içinde Tab/Shift+Tab
> uçlarda döner; host, odak modal dışındayken (sayfa, alttaki pencereler, body) Tab'ı modal'a çeker; layer'dan
> sonra gelen portal'lar (modal içinden açılan select/menü) etkilenmez. Modal kapanınca odak açan elemana döner
> (ilk render'da yakalanır; kullanıcı odağı başka yere taşıdıysa dokunulmaz).
> **window-frame sadeleştirildi (2026-12-01):** 253 → 158 satır, davranış ve public API aynı.
> `hooks/use-window-view-animation.ts` (giriş/çıkış, FLIP büyütme, minimize/restore; gizlilik `view`'dan render
> sırasında türetiliyor, tüm efektler tam bağımlılıklı), `hooks/use-aspect-ratio-lock.ts` (chrome yüksekliği,
> başlangıç oranı). Chrome props `useMemo` ile yalnızca okunan alanlara bağlı: konum/boyut/z-index değişimi
> memo'lu özel chrome'u render etmez. `window` → `instance`; registry'de olmayan key'de `!` yerine `null`.
> Frame'de `exhaustive-deps` susturması kalmadı.
> **Testler (2026-12-01):** Vitest 5, tarayıcı/Playwright yok (dış bağımlılık istenmedi). `packages/react-web-windows/
> vitest.config.ts` üç proje: `unit` (Node; manager, placement, z-order, config/geometry, snapshot, search, misc),
> `dom` (jsdom + Testing Library; host, frame, odak/klavye, hook'lar, animasyon akışı, dock, gruplar, arama hook'u),
> `types` (`*.test-d.ts`, tsc ile `expectTypeOf`). jsdom eksikleri `test/support/dom-environment.ts` ile taklit:
> layer boyutu (`setHostSize`), sahte Web Animations (`animations.mode = 'manual'` + `finishAll()`), getClientRects,
> ResizeObserver, matchMedia, CSS.escape. 533 test, hepsi geçiyor; kapsam ~%99 satır (animations.ts ve use-aspect-ratio-lock.ts %100).
> Paket tsconfig'i solution-style: `tsconfig.lib.json` (src, Node tipi yok; tsdown d.ts'i bundan üretir),
> `tsconfig.node.json` (tsdown/vitest config, Node tipleri), `test/tsconfig.json`. `typecheck` = `tsc -b`.
> Favoriler: registry key'leri (pencere değil). Store'da `favorites: string[]`; `favorites: { initial, onChange }`
> (kalıcılık uygulamada), registry `favorite: true` (initial yoksa), `getFavorites/isFavorite/setFavorite/
> toggleFavorite/setFavorites`, `useWebWindowFavorites` (openCount, open, remove), `useWebWindow().isFavorite/
> toggleFavorite`, `favoritable` ile başlıkta yıldız (varsayılan kapalı). Dock'a eklenmedi; playground'da menü
> çubuğunun sağında Favoriler menüsü (localStorage).
> Test edilemeyen: gerçek layout ölçümü, react-rnd ile sürükleme/boyutlandırma, animasyonların görsel akışı.
> Testlerin bulduğu hatalar düzeltildi: (1) `cascadeOffset` 0/negatif/NaN ise placement ve arrange 1px adım kullanır
> (sonsuz döngü ve sıfıra bölme yok); (2) `animation: 'none'`/`false` minimize/restore animasyonunu da kapatır;
> (3) `isShallowEqual` anahtarların b'de de bulunmasını kontrol eder.
> Aşağıdaki dosya yolları (`src/react-web-windows/…`) eski `windows-demo` yapısına aittir; `windows-demo` olduğu
> gibi bırakıldı.

> İsim geçmişi: window-manager → react-windowkit (`rwk`) → **react-web-windows** (`rww`). Aşağıdaki eski
> bölümlerdeki örnekler eski isimleri kullanır; güncel eşleştirme "İsimlendirme: react-web-windows" bölümünde.

React uygulamalarında, registry'ye kayıtlı herhangi bir component'i sürüklenebilir/boyutlandırılabilir
bir pencere içinde açan, programatik olarak yönetilebilen window manager.
`src/react-web-windows/` ileride bağımsız bir npm paketine dönüşecek şekilde geliştirilir.

## Hedef API

```tsx
// registry
export const registry = defineWindowRegistry({
  'customer-list': {
    component: lazy(() => import('./customer-list')),
    title: 'Müşteri Listesi',
    description: 'Tüm müşterileri listeler',
    keywords: ['cari', 'customer'],
    category: 'CRM',
    icon: UsersIcon,
  },
  'customer-preview': {
    component: CustomerPreview,      // props: { customerId: string }
    title: 'Müşteri Önizleme',
    searchable: false,               // aramada görünmez; geliştirici karar verir
    maxInstances: 4,
    defaults: { width: 480 },
  },
});

// manager
export const rwk = createWindowManager({
  registry,
  layout: { placement: 'cascade' },  // verilmezse varsayılan layout
  defaults: { width: 720 },          // tüm pencereler için varsayılan seçenekler
});

// uygulama kökü
<WindowHost manager={rwk} />

// herhangi bir yerden (React içi/dışı)
const handle = rwk.openWindow('customer-preview', { customerId: '42' }, { id: 'customer-42' });
handle.close();
await handle.result;

// pencere içeriğinden
const { close, setTitle, toggleMaximize } = useWindow();
useBeforeClose(() => confirm('Kaydedilmemiş değişiklikler var. Kapatılsın mı?'));
```

## Mimari kararlar

- **Sadece React.** Core/React ayrımı yok; klasör işleve göre düz bölünür.
- **Factory + instance store.** `createWindowManager` her çağrıda izole bir zustand (vanilla) store ve
  ona bağlı imperatif API + hook'lar döndürür. `openWindow` React dışından çağrılabilir; Provider gerekmez.
- **Type-safe registry.** Prop tipleri component'ten çıkarılır; zorunlu prop'u olmayan modüllerde
  `props` argümanı opsiyoneldir.
- **Aranabilirlik.** Registry kaydında yalnızca `searchable?: boolean` (varsayılan `true`) bulunur.
  Prop gerektiren bir modülün aramaya açık olup olmayacağına geliştirici karar verir. Arama mantığı headless
  (`searchWindows`, `useWindowSearch`); UI uygulamanın işidir (demoda shadcn `Command`).
- **Arama meta verisi component'ten ayrı.** Lazy modüllerin kodu, tıklanana kadar yüklenmez; yüzlerce kayıt sorun değil.
- **Türkçe duyarlı arama.** `tr` locale, ı/i ve aksan toleransı, title > keywords > category > description sıralaması.
- **id / singleton.** `options.id` verilmezse otomatik id. Aynı id açıksa `ifExists: 'focus' | 'update'`.
- **Layout dışarıdan.** `placement: 'cascade' | 'center' | 'smart' | (ctx) => Point`, `gap`, `cascadeOffset`,
  `zIndexBase`. Verilmezse varsayılan layout. Pencereler host alanına göre sınırlanır; alan değişince clamp edilir.
- **Maximize CSS/host boyutuna göre.** Normal geometri (`rect`) korunur; maximize iken host boyutundan hesaplanır,
  restore'da geri dönülecek ayrı state tutulmaz.
- **Z-order dizi ile.** `order: string[]`; z-index sıradan ve katmandan (`normal`, `top`, `modal`) türetilir.
- **State / config ayrımı.** `rect`, `view` runtime state; `title`, kontroller, `chrome` vb. config.
- **Lifecycle.** `beforeClose` (option) + `useBeforeClose` (içerikten), `onClose(result)`, handle'da `result` Promise'i.
- **Limit.** `maxInstances` aşılırsa son pencere öne gelir ve `onLimitExceeded` callback'i çağrılır (toast/i18n yok).
- **Bağımlılık hijyeni.** Kütüphane klasöründe yalnızca relative import; `@/` alias, lucide, shadcn, i18n yok.
  Peer: `react`, `react-dom`, `zustand`, `react-rnd`. Stil framework'süz: düz `styles.css`
  (`react-windowkit` cascade layer'ı, `rwk-*` class'ları, `data-*` state attribute'ları), tema `--rwk-*` CSS değişkenleriyle;
  özelleştirme için `classNames` slotları. Tailwind/shadcn yalnızca demo uygulamasında.

## Klasör yapısı

```
src/react-windowkit/
├── index.ts                    # public API (tek giriş noktası)
├── types.ts
├── defaults.ts
├── registry.ts                 # defineWindowRegistry + tip yardımcıları
├── create-web-windows.ts       # store + komutlar + bağlı hook'lar (eski adı create-window-manager.ts)
├── placement.ts                # center / cascade / smart / custom, anchor, clamp, arrange
├── animations.ts               # preset keyframe'leri (WAAPI), minimize/restore (dock'a doğru)
├── z-order.ts
├── search.ts                   # normalize (tr), searchWindows
├── context.ts
├── styles.css                  # düz CSS, @layer react-windowkit, --rwk-* değişkenleri
├── components/                 # window-host, window-frame, default-chrome, window-backdrop,
│                               # window-dock, dock-actions, dock-popover, window-boundary, window-drag-handle
├── hooks/                      # use-window, use-before-close, use-window-search, use-dock-groups, use-hover-popover
├── primitives/                 # icon-button, inline SVG ikonlar
└── utils/                      # cx, id

src/demo/                       # modüller, registry, windowkit (rwk instance), chromes/, layout-storage, Ctrl+K arama
src/main.tsx                    # demo senaryoları, dock ayarları
```

## Fazlar

- [x] **Faz 0 – Kurulum:** Vite, React 19, TS, Tailwind v4, shadcn, zustand, react-rnd
- [x] **Faz 1 – Temel:** tipler, registry tipleri, store, `createWindowManager`, z-order, id
- [x] **Faz 2 – Placement:** stratejiler, host sınırları, resize clamp, arrange (cascade/tile)
- [x] **Faz 3 – Component'ler:** host, frame, chrome, backdrop, boundary, `useWindow`
- [x] **Faz 4 – Gelişmiş:** modal, alwaysOnTop, minimize + dock, `result`, `beforeClose`, limit, Esc, a11y
- [x] **Faz 5 – Arama:** `search.ts`, `useWindowSearch`, `searchable`
- [x] **Faz 6 – Demo:** Ctrl+K arama, ~200 modüllü registry, senaryolar
- [x] **Faz 6.1 – Tailwind'den bağımsızlık:** kütüphane düz CSS (`styles.css`) + CSS değişkenleriyle stillenir
- [x] **Faz 7 – Animasyonlar (tamamlandı):** aşağıdaki "Animasyon özelliği" bölümü
- [x] **Faz 7.1 – Anchor (tamamlandı):** aşağıdaki "Anchor özelliği" bölümü
- [x] **Faz 7.2 – Dock gruplama + ikon modu (tamamlandı):** aşağıdaki "Dock gruplama" bölümü
- [x] **Faz 7.3 – Özel chrome bileşeni (tamamlandı):** aşağıdaki "Chrome özelliği" bölümü
- [x] **Faz 7.4 – İsimlendirme: react-windowkit / rwk (tamamlandı):** aşağıdaki "İsimlendirme" bölümü
- [x] **Faz 7.5 – En-boy oranı kilidi, saydamlık, layout kaydet/geri yükle (tamamlandı):** aşağıdaki "Pencere ek özellikleri" bölümü
- [ ] **Faz 8 – Paketleme (sonra):** testler (Vitest), library build, README, `packages/` altına taşıma

## Animasyon özelliği (uygulandı)

Hazır presetler (açılış / kapanış):

| Preset | Açılış | Kapanış |
|---|---|---|
| `fade` | opacity 0→1, 160ms, ease-out | opacity 1→0, 120ms, ease-in |
| `zoom` | scale .95→1 + fade, 180ms, `cubic-bezier(.16,1,.3,1)` | scale 1→.95 + fade, 130ms, ease-in |
| `slide-up` | translateY 16px→0 + fade, 220ms | translateY 0→12px + fade, 140ms |
| `pop` | scale .85→1.03→1 + fade, 260ms | scale 1→.9 + fade, 140ms |
| `flip-x` | rotateX 90°→-20°→10°→-5°→0 + fade, 480ms | rotateX 0→-20°→90° + fade, 260ms |
| `none` / `false` | — | — |

Varsayılan: açılış `slide-up`, kapanış `pop` (`DEFAULT_ENTER_ANIMATION` / `DEFAULT_EXIT_ANIMATION`). Animasyon
nesnesinde `enter` veya `exit` verilmezse de bunlar kullanılır.

API taslağı:

```ts
createWindowManager({ registry, layout: { animation: 'zoom' } });          // global varsayılan
'confirm-dialog': { component, defaults: { animation: 'pop' } }            // registry
rwk.openWindow('notes', {}, { animation: 'slide-up' });                       // çağrı
rwk.openWindow('notes', {}, { animation: { enter: 'slide-up', exit: 'fade', duration: 200 } });
rwk.openWindow('notes', {}, { animation: false });
```

Uygulama notları:

- Web Animations API (`element.animate`) — CSS bağımlılığı yok, `finished` Promise'i ile beklenebilir, özel keyframe verilebilir.
  Animasyon iç `section`'a uygulanır (react-rnd'nin `transform`'u ile çakışmaz).
- İki aşamalı kapanış: guard'lar → `closing` durumu + exit animasyonu → state'ten sil.
  - `result` / `onClose` kapanış kararında hemen çözülür, animasyonu beklemez.
  - `closing` pencere etkileşim almaz, aktif sayılmaz, `maxInstances`'a dahil edilmez.
  - Aynı id kapanırken tekrar açılırsa eski pencere anında silinir.
- Modal backdrop pencereyle senkron fade.
- `prefers-reduced-motion` açıksa otomatik `none`.
- `flip-x`: perspektif `transform` içinde (`perspective(Npx) rotateX(..)`), N pencere yüksekliğine göre
  çalışma anında hesaplanır (büyük pencerede abartılı görünmesin); `backface-visibility: hidden`.
  İleride aynı altyapıyla `flip-y` eklenebilir.
- `closeAll` animasyonları paralel oynatır.
- Minimize/restore animasyonu (sabit, preset'ten bağımsız) — karar verildi:
  - Minimize: pencere dock'taki kendi düğmesinin merkezine doğru `translate` + `scale(~0.2)` + fade-out,
    ~240ms, ease-in. Restore: tersi (düğmeden çıkıp yerine oturur), ~260ms, ease-out.
  - Hedef: dock, render ettiği düğmeleri manager'a kaydeder (`windowId → element`; gruplamada gruptaki her
    pencere grup düğmesine eşlenir). Animasyon anında iki `getBoundingClientRect()` farkından kayma hesaplanır;
    dock hangi kenarda olursa olsun doğru yöne gider.
  - Dock yoksa / düğme bulunamazsa: yerinde scale + fade.
  - Store `view: 'minimized'`'i hemen alır (activeId hemen değişir); `display: none` yalnızca frame içinde
    animasyon bittikten sonra uygulanır (store'a yeni state gerekmez). Maximized pencere de aynı şekilde.
  - `prefers-reduced-motion` → animasyonsuz. (macOS genie bükülmesi yok; WebGL/canvas gerektirir.)
- Maximize/restore geçişi (uygulandı): FLIP, 220 ms, expo easing. Görünüm değişmeden önceki ekran dikdörtgeni
  store aboneliğiyle (setState içinde, commit'ten önce) ölçülür; React son boyutu uygular; `section` üzerinde ters
  `translate + scale` sıfıra animasyonlanır. Yalnızca `transform` animasyonlanır, içerik bir kez yerleşir ve render
  olmaz. Yarıda tersine çevrilince o anki görsel konumdan devam eder. `animation: 'none'`, reduced motion,
  layout restore ve maximize iken alan boyutu değişiminde çalışmaz; minimize'dan dönüş mevcut restore animasyonuyla.
  `arrange()` maximize pencereleri normale alırken de aynı geçişi kullanır.
  İçerik soldurma (A seçeneği): `section`'ın doğrudan çocukları (chrome başlığı + içerik) animasyonun ilk %55'inde
  gizli kalır, sonra belirir; gerilen içerik değil yalnızca boş kabuk görünür. Değerlendirilip seçilmeyenler:
  kırparak açma (translate + clip-path, küçülürken boyut gecikmeli) ve hayalet çerçeve. Kullanıcı hiçbirini tam
  beğenmedi; ileride yeniden ele alınabilir.

## Anchor özelliği (uygulandı)

Pencereyi host alanında 9 sabit noktadan birine kilitler; alan yeniden boyutlansa da konum korunur.

```ts
type WindowAnchor =
  | 'top-left'    | 'top-center'    | 'top-right'
  | 'center-left' | 'center'        | 'center-right'
  | 'bottom-left' | 'bottom-center' | 'bottom-right';

'confirm-dialog': { component: ConfirmDialog, defaults: { modal: true, anchor: 'center' } }
rwk.openWindow('toast', props, { anchor: 'bottom-right' });
```

Kurallar:

- `anchor` verilince `placement` yok sayılır; konum anchor'dan hesaplanır. Kenarlara uzaklık `layout.gap`.
- `anchor` verilince `draggable` varsayılan olarak `false` olur. Geliştirici açıkça `draggable: true` verirse
  sürükleme mümkündür ve kullanıcı sürüklediğinde anchor kalkar (pencere normal davranır).
- Host/viewport resize (`setBounds`): anchor'lı pencere clamp yerine yeniden anchor'a göre konumlanır.
- Kullanıcı boyutlandırması (`updateWindow`): yeni boyutla anchor noktası korunur
  (ör. `bottom-right` sağ alt köşede kalır).
- Maximize/restore: maximize değişmez; restore'da anchor konumuna döner.
- `arrange('tile' | 'cascade')`: anchor'lı pencerelere dokunmaz.
- Uygulama: `WindowConfig.anchor`, `placement.ts` içinde tek bir `getAnchoredPosition(anchor, size, bounds, gap)`;
  `openByKey`, `setBounds`, `updateWindow`, `arrange` bunu kullanır. CSS ile ortalama (translate) react-rnd'nin
  transform'u ile çakışacağı için konum store'da hesaplanır.
- İleride (backlog): anchor'a ek ofset (`anchorOffset: { x, y }`).

## Dock gruplama özelliği (uygulandı)

```tsx
<WindowDock
  manager={rwk}
  groupBy="key"        // 'none' (varsayılan) | 'key' | (window) => string
  display="icon"       // 'label' (varsayılan) | 'icon'
/>
```

Kararlar:

- `groupBy`: `'none'`, `'key'` (aynı registry modülü) ve fonksiyon (`(window) => string`, ör. kategoriye göre) — üçü de ilk sürümde.
- Grupta 2+ pencere varsa sayı rozeti.
- `display="icon"`: yalnızca ikon; başlık hover'da tooltip olarak (aynı popover bileşeni), `aria-label` = başlık.
  İkon yoksa başlığın baş harfinden oluşan kare.
- Tek pencere: tıklama mevcut davranış (odakla / aktifse küçült).
  Kapatma: label modunda öğenin sağında X (hover/focus/aktifken görünür); ikon modunda hover kartında başlık + X.
  (Gruptan son pencere kalınca da dock'tan kapatılabilsin diye — test geri bildirimi.)
- Grup (2+): hover'da yukarı açılan liste; tıklama listeyi aç/kapat (dokunmatik + klavye için).
- Liste satırı: ikon + başlık + kapat (X). Aktif vurgulu, minimized soluk. Satıra tıklama → odakla/restore, liste kapanır.
  Liste altında "Tümünü kapat".
- Sıralama: gruplar modülün ilk açılış sırasına göre (stabil), grup içi açılış sırası.
- Grup durumu: içindeki pencere aktifse aktif; hepsi minimized ise soluk.

Uygulama notları:

- Popover kütüphanesiz: `document.body`'ye portal, düğme `getBoundingClientRect()`'ine göre `fixed` konum;
  yatayda viewport'a clamp, yukarıda yer yoksa aşağı açılır.
- z-index: pencere katmanının üstü; `--rwk-popover-z` ile değiştirilebilir.
- Hover-intent: açılış ~150ms, kapanış ~250ms gecikme (düğmeden listeye geçerken kapanmaz).
- A11y: düğmede `aria-haspopup="menu"` + `aria-expanded`; liste `role="menu"`, ok tuşları, Enter, Esc.
- Headless: `useDockGroups(manager, { groupBy })` hook'u export edilir (özel dock yazmak için).
- Stil: `rwk-dock-*`, `rwk-popover`, `rwk-menu-*`, `rwk-tooltip` (styles.css, `--rwk-*` ile).
- Dock konumu: `position?: 'bottom' (varsayılan) | 'top' | 'left' | 'right'`.
  - `left`/`right` dikey dizilir; `display` verilmezse bu konumlarda varsayılan `icon`
    (label modunda sabit genişlik + kısaltılmış başlık).
  - Grup listesi ve tooltip kenarın tersine açılır (bottom→yukarı, top→aşağı, left→sağa, right→sola);
    yer yoksa ters yöne çevrilir.
  - `position` dock'u ekrana yerleştirmez; yerleşimi uygulamanın layout'u yapar. `data-position` attribute'u ile stillenir.
- Dock eylem menüsü: pencere listesinin sonunda (yatayda sağında, dikeyde altında) ayırıcı (`|`) + bir ikon
  düğmesi (pencere düzeni ikonu, inline SVG). Grup listesiyle aynı popover bileşeni, aynı açılış yönü kuralları.
  - Varsayılan eylemler: Basamakla (`arrange('cascade')`), Döşe (`arrange('tile')`), Tümünü kapat (`closeAll()`;
    `beforeClose` guard'ları çalışır).
  - API: `actions?: boolean | DockAction[]` — `true` (varsayılan) hazır eylemler, `false` gizler, dizi verilirse
    özel eylemler (`{ id, label, icon?, onSelect, disabled? }`); hazır eylemler `defaultDockActions` olarak export
    edilir, birleştirilebilir.
  - Metinler `labels` prop'u ile (i18n bağımlılığı yok; varsayılan İngilizce).
  - Açık pencere yokken ayırıcı + menü gizlenir.
- Dock hizalama: `align?: 'start' | 'center' | 'end'` (varsayılan `start`).
  - Yatayda sol / orta / sağ; dikeyde üst / orta / alt. Eylem menüsü listeyle birlikte hizalanır.
  - Taşma durumunda `center` içeriği iki yandan kesmesin diye "safe center" (iç sarmalayıcıda `margin: auto`)
    kullanılır; kaydırma her zaman başlangıçtan erişilebilir kalır.
- Demo: dock için `groupBy="key"`, label/ikon geçişi, dock konumu (alt/üst/sol/sağ — demo layout'u değişir) ve
  hizalama (başlangıç/orta/son) seçicileri; header'daki Basamakla/Döşe/Tümünü kapat dock menüsüne taşınır.

## Chrome özelliği (uygulandı)

Ad `chrome` olarak kalır. Tip:

```ts
chrome?: 'default' | 'none' | ComponentType<WindowChromeProps>   // verilmezse 'default'
```

```tsx
rwk.openWindow('notes', {}, { chrome: MacChrome });                              // tek pencere
'customer-list': { component: CustomerList, defaults: { chrome: CompactChrome } } // registry
createWindowManager({ registry, defaults: { chrome: MacChrome } });             // tüm uygulama
```

`WindowChromeProps`:

| Prop | İçerik |
|---|---|
| `window` | `id`, `key`, `title`, `icon`, `view`, `isActive`, `layer` |
| `controls` | `close`, `minimize`, `toggleMaximize`, `canClose`, `canMinimize`, `canMaximize` (seçeneklerden hesaplanır) |
| `dragHandleProps` | Sürükleme alanına yayılır; maximized / `draggable: false` iken sürüklemeyi kapatır |
| `labels` | Host'tan gelen düğme metinleri |
| `children` | Modül içeriği (error boundary + Suspense içinde); chrome istediği yere koyar |

Kararlar:

- Kütüphane yalnızca `'default'` ve `'none'` tasarımlarını ve `WindowChromeProps` sözleşmesini sağlar.
  Hazır yapı taşları (WindowTitle, WindowControls vb.) **yok**; özel chrome tamamen geliştiricinin elinde.
- Ad ile kayıt / modül genişletme yok; bileşen referansı doğrudan verilir (tip güvenliği kendiliğinden).
- Kenarlık, gölge, radius, resize tutamakları, animasyonlar, focus ve a11y attribute'ları kütüphanede kalır
  (bütün chrome'larda ortak).
- İçerik `children` olarak verilir. Chrome bileşeni başka bir bileşenle değiştirilirse (`updateWindow({ chrome })`) React alt ağacı yeniden kurar ve içerik state'i sıfırlanır; chrome'u açılışta belirleyip sabit tutmak önerilir.
- Bugünkü `WindowChrome` → `'default'` tasarımı (iç implementasyon); frame bileşeni `'default' | 'none' | bileşen` ayrımı yapar.
- Geriye dönük uyumlu: mevcut `'default'` / `'none'` kullanımları değişmez.

Dokümantasyon notları:

- Chrome'u modül seviyesinde (ayrı dosya) tanımlayıp registry/manager `defaults`'ta vermek önerilir.
- Satır içi tanım (`openWindow(..., { chrome: (p) => ... })`) çalışır; referans açılışta store'a yazılıp sabit kalır.
  Ancak dış değişkenleri açılış anındaki değerleriyle yakalar (stale closure); güncel veri gerekiyorsa chrome
  veriyi hook/store ile kendisi okumalı.
- Chrome sürekli yeni bir bileşenle değiştirilirse (`updateWindow` ile) başlık yeniden mount olur.
- Seçenekler JSON'a çevrilemez; ileride layout persistence key + rect saklar, chrome registry/manager defaults'tan yeniden çözülür.

Demo: `mac` (sol üstte trafik ışıkları) ve `compact` örnek chrome'ları + "chrome seç" senaryosu; yapışkan not `'none'` kalır.

## İsimlendirme: react-windowkit / rwk (onaylandı)

Paket/kütüphane adı **`react-windowkit`** (npm'de boş), kısaltma/önek **`rwk`**:

| Nerede | Eski | Yeni |
|---|---|---|
| Klasör / import yolu | `src/window-manager`, `@/window-manager` | `src/react-windowkit`, `@/react-windowkit` |
| CSS class'ları | `wm-frame`, `wm-dock-item`, `wm-drag-handle`, `wm-no-drag` … | `rwk-frame`, `rwk-dock-item`, `rwk-drag-handle`, `rwk-no-drag` … |
| CSS değişkenleri | `--wm-bg`, `--wm-radius` … | `--rwk-bg`, `--rwk-radius` … `--rwk-popover-z` |
| Keyframe'ler | `wm-fade-in`, `wm-zoom-in` | `rwk-fade-in`, `rwk-zoom-in` |
| Cascade layer | `@layer window-manager` | `@layer react-windowkit` (demo `index.css` layer sırası da) |
| Hata/uyarı öneki | `[window-manager] …` | `[react-windowkit] …` |
| Data attribute'ları | `data-window-layer`, `data-window-id` | `data-rwk-layer`, `data-rwk-window-id` |
| Demo instance | `wm` (`src/demo/window-manager.ts`) | `rwk` (`src/demo/windowkit.ts`) |

- Yeni özelliklerin class/değişken adları doğrudan `rwk-` ile yazılır. Önce bu değişiklik uygulanır.
- PascalCase API adları (`createWindowManager`, `WindowManager`, `WindowHost`, `WindowDock` …) açıklayıcı
  oldukları için aynı kalır; yalnızca önekler/kısaltmalar değişir.

> Bu bölüm aşağıdaki "react-web-windows" kararıyla geçersiz kaldı.

## İsimlendirme: react-web-windows (onaylandı, uygulandı)

Paket adı **`react-web-windows`** (npm'de boş). Dışarı açılan tüm isimler pakete özgü önek taşır; amaç
uygulamanın kendi isimleriyle (`useWindow`, `Rect`, `SearchResult` …) çakışmamak.

| Yer | Biçim | Örnek |
|---|---|---|
| Bileşen / tip | `WebWindow…` (eski adın `Window`'u `WebWindow` olur, diğerlerine önek eklenir) | `WebWindowHost`, `WebWindowOptions`, `WebWindowRect` |
| Hook | `useWebWindow…` | `useWebWindow`, `useWebWindowSearch` |
| Fabrika | `createWebWindows` | |
| Sabit | `WEB_WINDOW_…` | `WEB_WINDOW_NO_DRAG_CLASS`, `WEB_WINDOW_DEFAULT_LAYOUT` |
| CSS class / değişken / data attribute | `rww-`, `--rww-`, `data-rww-` | `.rww-frame`, `--rww-border` |
| CSS layer, log öneki | `react-web-windows` | `@layer react-web-windows` |
| Klasör / import | `src/react-web-windows`, `@/react-web-windows` | |
| Demo instance | `webWindows` (`src/demo/web-windows.ts`) | `webWindows.openWindow(...)` |

Export eşleştirmesi:

| Eski | Yeni |
|---|---|
| `createWindowManager`, `defineWindowRegistry` | `createWebWindows`, `defineWebWindowRegistry` |
| `WindowManager`, `AnyWindowManager`, `WindowManagerConfig`, `WindowManagerState` | `WebWindowManager`, `AnyWebWindowManager`, `WebWindowManagerConfig`, `WebWindowManagerState` |
| `WindowHandle` | `WebWindowHandle` |
| `WindowRegistry`, `WindowRegistryEntry`, `WindowKey`, `WindowProps`, `OpenWindowArgs` | `WebWindowRegistry`, `WebWindowRegistryEntry`, `WebWindowKey`, `WebWindowComponentProps`, `OpenWebWindowArgs` |
| `WindowHost(Props)`, `WindowDock(Props)`, `WindowDragHandle` | `WebWindowHost(Props)`, `WebWindowDock(Props)`, `WebWindowDragHandle` |
| `NO_DRAG_CLASS` | `WEB_WINDOW_NO_DRAG_CLASS` (`'rww-no-drag'`) |
| `WindowClassNames`, `RenderWindowError`, `WindowLabels` | `WebWindowClassNames`, `RenderWebWindowError`, `WebWindowLabels` |
| `useWindow`, `UseWindowResult` | `useWebWindow`, `WebWindowControls` |
| `useBeforeClose`, `useWindowSearch` | `useWebWindowCloseGuard`, `useWebWindowSearch` |
| `useDockGroups`, `buildDockGroups`, `UseDockGroupsOptions` | `useWebWindowDockGroups`, `buildWebWindowDockGroups`, `WebWindowDockGroupsOptions` |
| `DockAction`, `DockLabels`, `DockPosition`, `DockAlign`, `DockDisplay`, `DockGroup`, `DockGroupBy` | `WebWindowDock…` |
| `defaultDockActions`, `DEFAULT_DOCK_LABELS` | `defaultWebWindowDockActions`, `WEB_WINDOW_DEFAULT_DOCK_LABELS` |
| `WindowOptions`, `WindowConfig`, `WindowInstance`, `WindowUpdate` | `WebWindowOptions`, `WebWindowConfig`, `WebWindowInstance`, `WebWindowUpdate` |
| `WindowView`, `WindowLayer`, `WindowStatus`, `WindowAnchor`, `WindowOpacity` | `WebWindowView`, `WebWindowLayer`, `WebWindowStatus`, `WebWindowAnchor`, `WebWindowOpacity` |
| `WindowAnimation(Preset)`, `WindowChrome(Props/Component)` | `WebWindowAnimation(Preset)`, `WebWindowChrome(Props/Component)` |
| `Rect`, `Point`, `Size` | `WebWindowRect`, `WebWindowPoint`, `WebWindowSize` |
| `CloseGuard`, `CloseOptions`, `ArrangeMode`, `IconComponent` | `WebWindowCloseGuard`, `WebWindowCloseOptions`, `WebWindowArrangeMode`, `WebWindowIcon` |
| `WindowLayout`, `DEFAULT_LAYOUT` | `WebWindowLayout`, `WEB_WINDOW_DEFAULT_LAYOUT` |
| `PlacementStrategy`, `PlacementContext` | `WebWindowPlacement`, `WebWindowPlacementContext` |
| `centerPlacement`, `cascadePlacement`, `smartPlacement` | `webWindowPlacements.center / .cascade / .smart` |
| `getAnchoredPosition` | `getWebWindowAnchorPosition` |
| `WindowLayoutSnapshot`, `WindowSnapshot`, `SerializableWindowOptions` | `WebWindowLayoutSnapshot`, `WebWindowSnapshot`, `WebWindowSnapshotOptions` |
| `searchWindows`, `SearchableEntry`, `SearchResult` | `searchWebWindowRegistry`, `WebWindowSearchEntry`, `WebWindowSearchResult` |

- Public API'den çıkarılanlar: `normalizeSearchText`, `ResolvedAnimation`, `ResolvedOpacity`, `BuiltInPlacement`
  (`export type *` yerine açık tip listesi).
- Arama dilden bağımsız (2026-11-27): `normalizeWebWindowSearchText` = NFKD + birleşik işaretleri silme +
  locale'siz `toLowerCase` + ayrışmayan harfler için katlama tablosu (ı→i, ø→o, ł→l, đ→d, ħ→h, ß→ss, æ→ae, œ→oe,
  þ→th). Türkçeye özel `toLocaleLowerCase('tr')` ve `localeCompare(…, 'tr')` kaldırıldı (eşitlikte sıralama
  kullanıcının locale'i). `searchWebWindowRegistry(entries, query, { limit, normalize })` ve
  `useWebWindowSearch(manager, query, { limit, normalize })`: `normalize` ile dile özel kural verilebilir; indeks
  önbelleği normalize fonksiyonu başına tutulur. Public: `normalizeWebWindowSearchText`,
  `WebWindowSearchNormalize`, `WebWindowSearchOptions`.
- `WebWindowOptions` (çağrıdaki girdi) ile `WebWindowConfig` (varsayılanları doldurulmuş kesin değerler) farkı JSDoc'ta.
- Dışarı açılmayan iç isimler (`WindowFrame`, `WindowContent`, `WindowHostContext` …) olduğu gibi kalır.
- Kayıtlı düzen uyumlu: localStorage anahtarı demo'ya ait, snapshot formatı değişmedi.

## Pencere ek özellikleri (uygulandı)

### En-boy oranı kilidi

```ts
rwk.openWindow('video-preview', props, { aspectRatio: 16 / 9 });   // number | true (açılış oranını koru) | false
```

- react-rnd `lockAspectRatio` ile; chrome başlık yüksekliği oran hesabından hariç tutulur
  (`lockAspectRatioExtraHeight` = header yüksekliği), yani oran **içerik alanına** uygulanır.
- Açılışta verilen width/height orana göre düzeltilir; maximize'da oran uygulanmaz.
- `updateWindow(id, { aspectRatio })` ile sonradan değiştirilebilir.

### Saydamlık

```ts
rwk.openWindow('notes', {}, { opacity: 0.9 });                // sabit saydamlık (0–1)
rwk.openWindow('notes', {}, { opacity: { inactive: 0.85, dragging: 0.7 } });  // duruma göre
```

- Pencere sarmalayıcısında inline `opacity` (CSS transition ile; giriş/çıkış animasyonlarıyla çakışmaz).
- Duruma göre değerler: `active` (varsayılan 1), `inactive`, `dragging`. Sürükleme durumu `onDragStart/Stop` ile.
- Manager `defaults` ile global verilebilir; `updateWindow` ile değiştirilebilir.

### Layout kaydetme / geri yükleme

API:

```ts
const snapshot = rwk.getLayoutSnapshot();      // anlık görüntü (JSON'a çevrilebilir)
localStorage.setItem('layout', JSON.stringify(snapshot));

rwk.restoreLayout(JSON.parse(localStorage.getItem('layout')!));   // kayıtlı pencereleri açar

const snapshot = rwk.useLayoutSnapshot();      // reaktif hook (değiştikçe güncellenir; otomatik kayıt için)
```

Snapshot içeriği (`WindowLayoutSnapshot`):

```ts
{
  version: 1,
  bounds: { width, height },                   // kaydedildiği andaki host boyutu
  activeId: string | null,
  windows: Array<{
    id, key, props,                            // props JSON'a çevrilebilir olmalı
    rect, view, restoreView,
    order: number,                             // z-sırası
    options: { title?, anchor?, alwaysOnTop?, modal?, aspectRatio?, opacity?, ... } // serileştirilebilir alanlar
  }>
}
```

Kurallar:

- Fonksiyon/bileşen içeren alanlar (`chrome` bileşeni, `icon` ReactNode, `beforeClose`, `onClose`) snapshot'a
  girmez; geri yüklemede registry/manager `defaults`'tan yeniden çözülür. Başlık string ise saklanır.
- `props` JSON'a çevrilemiyorsa (fonksiyon vb.) geliştirme ortamında uyarı; o alan atlanır.
- Registry'de artık olmayan `key` → pencere atlanır + uyarı.
- Host boyutu farklıysa rect'ler yeni sınırlara clamp edilir; anchor'lı pencereler anchor'dan yeniden konumlanır.
- `restoreLayout` mevcut pencereleri kapatmaz; snapshot'taki pencereleri açar (aynı id zaten açıksa atlanır).
- z-sırası ve aktif pencere geri yüklenir.
- `version` alanı ileride snapshot formatı değişirse geçiş için.
- Opsiyonel kolaylık (sonra): `createWindowManager({ persist: { key, storage } })` ile otomatik kaydet/yükle.

Demo (karar verildi):

- Dock eylem menüsünde tek özel eylem: **"Düzeni kaydet"** — basıldığında o anki düzeni `localStorage`'a yazar.
  "Geri yükle" / "Sil" eylemleri **yok**.
- Uygulama ilk açıldığında `localStorage`'da kayıtlı düzen varsa pencereler otomatik geri yüklenir (açılır).
- Olay günlüğüne kaydetme/yükleme bilgisi.

## Uygulamada eklenenler (plan dışı)

- `closable: false` artık tüm kullanıcı yollarını kapatır: başlık X'i, dock'taki X'ler ve grup listesi,
  "Gruptakileri kapat", dock "Tümünü kapat" (`closeAll()` bu pencereleri atlar; `closeAll({ force: true })` hariç),
  Esc ve backdrop tıklaması. Pencere yalnızca koddan kapanır: `useWindow().close()`, `handle.close()`,
  `closeWindow(id)`. `updateWindow(id, { closable: true })` ile çalışma anında değiştirilebilir.
- `showInDock` (varsayılan `true`): `false` verilen pencere `WindowDock` ve `useDockGroups`'ta hiç görünmez.
  Bu durumda `minimizable` varsayılanı `false` olur (dock'u olmayan minimize pencere geri getirilemez); açıkça
  `true` verilirse yalnızca koddan geri getirilebilir. Snapshot'a girer, `updateWindow` ile değiştirilebilir.
  Dock'taki "Tümünü kapat" gizli pencereleri de kapatır (`closable` kuralı geçerli). Demo: `confirm-dialog`.

- Pencere bazında `placement` seçeneği (ör. dialog'lar için `'center'`)
- `manager.getEntry(key)`, `manager.arrange('cascade' | 'tile')`
- Host katmanı kendi stacking context'ini kurar (`layout.zIndex`, varsayılan 40); uygulama overlay'leri (z-50) her zaman üstte kalır
- Pencereler DOM'da açılış sırasıyla kalır, öne alma yalnızca z-index ile yapılır (focus/iframe kaybı olmaz)

## Render performansı (uygulandı)

Kural: pencere özellikleri (odak, z-index, konum, görünüm, alan boyutu) değişince modül içeriği render olmaz.

1. İçerik `memo(WindowContent)` içinde: yalnızca `props` referansı değişince (`setWindowProps`) ya da modül
   kendisi bir şeye abone olduysa (`useWindow` vb.) render olur.
2. Frame `bounds`'a yalnızca maximize iken abone; diğer pencereler alan boyutu değişiminden etkilenmez.
3. Referans koruma: `setBounds` yalnızca rect'i gerçekten değişen pencereler için yeni nesne üretir;
   `updateWindow` değişmeyen `config`/`rect` referansını korur; etkisiz `patchWindow` state'e dokunmaz.
   (rAF ile kısma eklenmedi: ResizeObserver zaten kare başına en fazla bir kez tetiklenir.)
4. Dock yalnızca dock'u ilgilendiren alanlar değişince render olur; taşıma/boyutlandırma dock'u yenilemez
   (`DockGroup.windows[].rect` bu yüzden güncel olmayabilir).

Açık kalanlar: z-index'i render'sız (store.subscribe ile DOM'a) uygulamak; chrome prop'larını sabitlemek.

## Sonraya kalanlar / backlog

- Layout persistence (pencere konum/boyutlarını kaydet-yükle; `zustand/persist` veya `serialize()/hydrate()`)
- `result` için registry seviyesinde tip (`openWindow(...).result` şu an `unknown`)
- Snap (kenarlara yapıştırma), klavye ile taşıma/boyutlandırma
- Çoklu host / workspace (sanal masaüstleri)
- Pencere içi focus trap (modal için)
- Paket adı (aday `oriel` beğenilmedi; karar bekliyor)
- Ekrana sabitlenen dock (`floating`) + pencere alanında dock kadar boşluk bırakma (`layout.insets` / host safe area)
