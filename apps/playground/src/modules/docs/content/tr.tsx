import { CodeBlock } from "../code-block";
import { C, Note, P, Table } from "../docs-primitives";
import type { DocsContent } from "./types";

export const content: DocsContent = {
  title: "Kullanım Kılavuzu",
  sections: [
    {
      id: "intro",
      title: "Genel bakış",
      content: (
        <>
          <P>
            <strong className="text-foreground">react-web-windows</strong>, React bileşenlerinizi masaüstü tarzı pencerelerde
            açmanızı sağlar. Bileşenleri bir kez kaydedersiniz; sonra uygulamanın herhangi bir yerinden (React dışından da)
            sürüklenebilir, boyutlandırılabilir pencere olarak açarsınız.
          </P>
          <P>Üç parçadan oluşur:</P>
          <Table
            head={["Parça", "Görevi"]}
            rows={[
              ["registry", "Hangi bileşenin hangi anahtarla, hangi varsayılanlarla açılacağı"],
              ["manager", "Pencereleri açan, kapatan, düzenleyen nesne (createWebWindows)"],
              ["WebWindowHost, WebWindowDock", "Pencereleri ve görev çubuğunu ekrana çizen bileşenler"],
            ]}
          />
        </>
      ),
    },
    {
      id: "install",
      title: "Kurulum",
      content: (
        <>
          <CodeBlock language="bash">npm install react-web-windows</CodeBlock>
          <P>
            React 18 veya üstü gerekir. Paket yalnızca ESM'dir. Stil dosyasını uygulamada bir kez içe aktarın:
          </P>
          <CodeBlock>{`import "react-web-windows/styles.css";`}</CodeBlock>
        </>
      ),
    },
    {
      id: "quick-start",
      title: "Hızlı başlangıç",
      content: (
        <>
          <P>1. Registry ve manager'ı tek bir dosyada oluşturun:</P>
          <CodeBlock>{`// web-windows.ts
import { createWebWindows, defineWebWindowRegistry } from "react-web-windows";
import { Notes } from "./notes";
import { ConfirmDialog } from "./confirm-dialog";

const registry = defineWebWindowRegistry({
  notes: { component: Notes, title: "Not Defteri", defaults: { width: 520, height: 380 } },
  "confirm-dialog": {
    component: ConfirmDialog,
    title: "Onay",
    defaults: { modal: true, anchor: "center", width: 380, height: 190, showInDock: false },
  },
});

export const webWindows = createWebWindows({ registry });`}</CodeBlock>
          <P>2. Host ve dock'u uygulamaya yerleştirin:</P>
          <CodeBlock>{`import { WebWindowDock, WebWindowHost } from "react-web-windows";
import { webWindows } from "./web-windows";

export const App = () => (
  <>
    <button onClick={() => webWindows.openWindow("notes")}>Not aç</button>
    <WebWindowHost manager={webWindows} />
    <WebWindowDock manager={webWindows} />
  </>
);`}</CodeBlock>
          <P>
            <C>createWebWindows</C> ayrıca <C>layout</C> (placement, gap, cascadeOffset, zIndex, animation),{" "}
            <C>defaults</C> (tüm pencerelere ortak seçenekler) ve <C>onLimitExceeded</C> alır.
          </P>
          <Note>
            <C>WebWindowHost</C> varsayılan olarak tüm tarayıcı penceresini kullanır. Pencereleri bir alanın içinde tutmak
            için sonraki bölüme bakın.
          </Note>
        </>
      ),
    },
    {
      id: "host",
      title: "Host yerleşimi (contained)",
      content: (
        <>
          <P>
            Host'un iki çalışma şekli vardır. Fark, pencere katmanının DOM'da nereye konduğu ve hangi alanı kapladığıdır:
          </P>
          <Table
            head={["Kullanım", "Davranış"]}
            rows={[
              [
                "<WebWindowHost manager={m} />",
                "Varsayılan. Katman document.body'ye portal'lanır, position: fixed ile tüm tarayıcı penceresini kaplar; sayfa kaydırmasından etkilenmez.",
              ],
              ["portalContainer={element}", "Portal hedefini body yerine başka bir eleman yapar."],
              [
                "<WebWindowHost manager={m} contained />",
                "Portal yok: katman JSX'te host nereye yazıldıysa orada oluşur ve position: absolute ile en yakın konumlandırılmış atanın (relative, absolute, fixed…) alanını kaplar.",
              ],
            ]}
          />
          <CodeBlock>{`// Pencereler yalnızca bu alanın içinde: alan relative, host contained
<main className="relative flex-1 overflow-hidden">
  <Outlet />
  <WebWindowHost manager={webWindows} contained />
</main>`}</CodeBlock>
          <Note>
            <C>contained</C> verip hiçbir ata konumlandırılmamışsa katman sayfanın en dış bloğuna yayılır; tam ekran gibi
            görünür ama sayfayla birlikte kayar. Tam ekran isteniyorsa <C>contained</C> vermeyin.
          </Note>
          <P>Her iki modda da geçerli olanlar:</P>
          <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
            <li>
              <strong className="text-foreground">Context korunur.</strong> Portal DOM'daki yeri değiştirir, React ağacındaki
              yeri değiştirmez. Host'u saran provider'lar (router, tema, query client) pencerelerin içinde de kullanılabilir.
            </li>
            <li>
              <strong className="text-foreground">Arkası tıklanabilir.</strong> Katman <C>pointer-events: none</C> çalışır;
              tıklamaları yalnızca pencerelerin kendisi yakalar. Modal pencereler bilerek bir backdrop (overlay) koyar ve
              arkayı engeller.
            </li>
            <li>
              <strong className="text-foreground">Sınırlar otomatik.</strong> Host katmanın boyutunu izler; büyütme, anchor
              ve sürükleme sınırları bu alana göre hesaplanır.
            </li>
            <li>
              <strong className="text-foreground">Host kalıcı bir yerde olmalı.</strong> Pencere kayıtları manager'da durur,
              ama host unmount olursa pencere bileşenlerinin iç state'i (form, scroll, yazılan metin) sıfırlanır. Host'u
              sayfa yerine layout'a koyun.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: "open",
      title: "Pencere açma",
      content: (
        <>
          <CodeBlock>{`webWindows.openWindow(key, props?, options?)`}</CodeBlock>
          <P>
            TypeScript'te <C>props</C> tipi registry'deki bileşenden çıkarılır; zorunlu prop'u olan modülde ikinci parametre
            zorunlu olur.
          </P>
          <Table
            head={["Durum", "Davranış"]}
            rows={[
              ["openWindow(\"notes\")", "Her çağrı yeni pencere açar (aynı modülden birden fazla)"],
              [`{ id: "settings" }`, "Tekil pencere: zaten açıksa öne gelir"],
              [`{ id, ifExists: "update" }`, "Açıksa öne gelir ve props güncellenir"],
              ["maxInstances", "Registry'de modül başına üst sınır; aşılınca onLimitExceeded çağrılır"],
            ]}
          />
          <P>
            <C>openWindow</C> bir <C>handle</C> döndürür. <C>handle.result</C>, pencere <C>close(değer)</C> ile kapandığında o
            değerle çözülen bir Promise'tir; diyaloglar için idealdir:
          </P>
          <CodeBlock>{`const handle = webWindows.openWindow("confirm-dialog", { message: "Silinsin mi?" });
const confirmed = await handle.result; // true | false | undefined (X ile kapatılırsa)`}</CodeBlock>
          <P>
            Anahtar dinamikse (arama sonucu, route, kayıtlı düzen) tipsiz <C>openByKey(key, props, options)</C> kullanın.
          </P>
        </>
      ),
    },
    {
      id: "dialogs",
      title: "Diyalog ve onay pencereleri",
      content: (
        <>
          <P>
            <C>modal: true</C> pencerenin arkasına overlay koyar; overlay açıkken sayfa ve diğer pencereler kullanılamaz.
            Klavye de modal'ın içinde kalır: Tab / Shift+Tab pencerenin içinde döner, kapanınca odak modal'ı açan elemana
            geri verilir. Onay, form ve seçim diyalogları için önerilen varsayılanlar:
          </P>
          <CodeBlock>{`"confirm-delete": {
  component: ConfirmDelete,
  title: "Silme onayı",
  defaults: {
    modal: true,                 // overlay + arkayı engeller
    anchor: "center",            // ortada sabit
    width: 400, height: 190,
    resizable: false, maximizable: false,
    showInDock: false,           // dock'ta görünmez
    closeOnBackdropClick: true,  // overlay'e tıklayınca kapanır (Esc modal'da zaten açık)
    animation: "pop",
  },
},`}</CodeBlock>
          <P>Sonucu açan tarafa döndürmek için pencere içinde <C>close(değer)</C>, dışarıda <C>handle.result</C>:</P>
          <CodeBlock>{`// Pencere
const { close } = useWebWindow<boolean>();
<Button onClick={() => close(true)}>Sil</Button>

// Açan taraf
const confirmDelete = async (name: string) => {
  const handle = webWindows.openWindow("confirm-delete", { name }, { id: "confirm-delete" });
  return (await handle.result) === true; // Esc, X, overlay: undefined → false
};

if (await confirmDelete(customer.name)) removeCustomer(customer.id);`}</CodeBlock>
          <P>
            Kullanıcının mutlaka seçim yapması gerekiyorsa <C>closable: false</C> verin: X butonu, Esc ve overlay ile
            kapanmaz; yalnızca <C>close(değer)</C> ile kapanır. <C>closeAll()</C> de bu pencereleri atlar (
            <C>{"{ force: true }"}</C> hariç).
          </P>
        </>
      ),
    },
    {
      id: "inside",
      title: "Pencere içinden kontrol",
      content: (
        <>
          <P>
            Pencere içindeki bileşen kendi penceresini <C>useWebWindow()</C> ile yönetir. Hangi pencerede olduğunu bilmesine
            gerek yoktur.
          </P>
          <CodeBlock>{`import { useWebWindow, useWebWindowCloseGuard } from "react-web-windows";

export const ConfirmDialog = ({ message }: { message: string }) => {
  const { close } = useWebWindow<boolean>();
  return (
    <div>
      <p>{message}</p>
      <button onClick={() => close(true)}>Evet</button>
      <button onClick={() => close(false)}>Hayır</button>
    </div>
  );
};`}</CodeBlock>
          <Table
            head={["useWebWindow()", "Açıklama"]}
            rows={[
              ["id, view, isActive", "Pencerenin kimliği, görünümü ve aktif olup olmadığı"],
              ["close(result?)", "Kapatır; result, handle.result'a gider"],
              ["focus, minimize, maximize, restore, toggleMaximize", "Görünüm komutları"],
              ["setTitle(title)", "Başlığı değiştirir (ör. kaydedilmemiş değişiklik işareti)"],
              ["update(patch)", "Konum, boyut, saydamlık, chrome vb. değiştirir"],
            ]}
          />
          <P>Kaydedilmemiş veri varken kapatmayı engellemek için:</P>
          <CodeBlock>{`useWebWindowCloseGuard(() => !isDirty || window.confirm("Değişiklikler kaybolsun mu?"));`}</CodeBlock>
          <P>Guard false (veya false'a çözülen Promise) döndürürse pencere kapanmaz.</P>
        </>
      ),
    },
    {
      id: "options",
      title: "Pencere seçenekleri",
      content: (
        <>
          <P>
            Aynı seçenekler hem <C>openWindow</C>'un üçüncü parametresinde hem registry'de <C>defaults</C> altında
            kullanılabilir. Açılışta verilen değer registry varsayılanını ezer.
          </P>
          <Table
            head={["Seçenek", "Açıklama"]}
            rows={[
              ["id, ifExists", "Tekil pencere ve zaten açıksa ne olacağı"],
              ["title, icon", "Registry başlığını ve ikonunu ezer"],
              ["x, y, width, height", "Konum ve boyut"],
              ["minWidth, minHeight, maxWidth, maxHeight", "Boyut sınırları"],
              ["placement", "Konum verilmezse: \"cascade\", \"center\", \"smart\" veya kendi fonksiyonunuz"],
              ["anchor", "9 noktadan birine sabitler (\"center\", \"bottom-right\"…); boyut değişse de korunur"],
              ["view", "\"normal\" veya \"maximized\" (tam alan açılış)"],
              ["modal", "Arkaplan karartılır, alttaki pencereler kullanılamaz"],
              ["alwaysOnTop", "Normal pencerelerin üstünde kalır"],
              ["aspectRatio", "İçerik oranını kilitler: 16 / 9 veya true (ilk oran)"],
              ["opacity", "Sayı ya da { active, inactive, dragging }"],
              ["animation", "\"fade\", \"zoom\", \"slide-up\", \"pop\", \"flip-x\", \"none\" ya da { enter, exit, duration }"],
              ["draggable, resizable", "Sürükleme ve boyutlandırma"],
              ["closable, minimizable, maximizable", "Başlık butonları"],
              ["showInDock", "false: dock'ta hiç görünmez (onay diyalogları için)"],
              ["favoritable", "Başlık çubuğunda favori (yıldız) butonu gösterir"],
              ["closeOnEscape, closeOnBackdropClick", "Kapatma kısayolları (Esc, modal'da varsayılan açık)"],
              ["chrome", "\"default\", \"none\" veya kendi başlık çubuğu bileşeniniz"],
              ["beforeClose, onClose", "Kapatmadan önce sorma ve kapanınca çağrılan fonksiyon"],
              ["className", "Pencere çerçevesine ek sınıf"],
            ]}
          />
          <P>
            Registry girdisi ayrıca <C>description</C>, <C>keywords</C>, <C>category</C>, <C>searchable</C>,{" "}
            <C>maxInstances</C> ve <C>favorite</C> alır.
          </P>
          <Note>
            <C>minWidth</C>/<C>minHeight</C> verilmezse varsayılan en küçük boyut 240×160'tır; ancak açıkça verilen{" "}
            <C>width</C>/<C>height</C> bundan küçükse en küçük boyut o değere iner (ör. 76 px yüksekliğinde bir toast).
          </Note>
        </>
      ),
    },
    {
      id: "manager-config",
      title: "Manager ayarları",
      content: (
        <>
          <CodeBlock>{`export const webWindows = createWebWindows({
  registry,
  layout: { placement: "cascade", gap: 12, cascadeOffset: 28, zIndex: 40 },
  defaults: { animation: { enter: "fade", exit: "fade" } }, // tüm pencerelere ortak seçenekler
  onLimitExceeded: ({ key, maxInstances }) => toast(\`\${key} en fazla \${maxInstances} kez açılabilir\`),
});`}</CodeBlock>
          <Table
            head={["layout alanı", "Açıklama (varsayılan)"]}
            rows={[
              ["placement", "Konum verilmeyen pencereler: \"cascade\" (varsayılan), \"center\", \"smart\" veya fonksiyon"],
              ["gap", "Pencerelerle alan kenarı arasındaki en az boşluk (8)"],
              ["cascadeOffset", "Basamaklamada her pencerenin kayma miktarı (32)"],
              ["zIndex", "Pencere katmanının z-index'i (40); pencereler bunun içinde sıralanır"],
              ["animation", "Varsayılan animasyon (açılış slide-up, kapanış pop)"],
            ]}
          />
          <P>Kendi yerleşim kuralınız için placement bir fonksiyon olabilir; boyutu, alanı ve açık pencereleri alır:</P>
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
          <P>Manager bir React hook'u değildir; event handler'dan, servisten, herhangi bir dosyadan çağrılabilir.</P>
          <Table
            head={["Metot", "Açıklama"]}
            rows={[
              ["openWindow, openByKey", "Pencere açar, handle döndürür"],
              ["closeWindow(id, result?, { force })", "Kapatır; force guard'ları atlar"],
              ["closeAll({ force })", "Tüm pencereleri kapatır"],
              ["focusWindow, minimizeWindow, maximizeWindow, restoreWindow, toggleMaximize", "Görünüm komutları (id ile)"],
              ["updateWindow(id, patch)", "Başlık, konum, boyut, saydamlık, chrome vb. günceller"],
              ["setWindowProps(id, props)", "Açık pencerenin bileşen props'unu günceller"],
              ["arrange(\"cascade\" | \"tile\")", "Pencereleri basamaklar veya döşer"],
              ["getWindow, getHandle, isOpen", "Sorgular"],
              ["getLayoutSnapshot, restoreLayout", "Düzeni kaydetme ve geri yükleme"],
              ["getFavorites, isFavorite, setFavorite, toggleFavorite, setFavorites", "Favori modüller (bkz. Favoriler)"],
              ["getMessages, setMessages", "Paketin metinleri ve çalışma anında dil değiştirme (bkz. Dil desteği)"],
              ["getEntryText, refreshEntryTexts", "Çevrilmiş modül başlığı/açıklaması ve dil değişince yenileme"],
              ["getDirection, setDirection", "Pencerelerin ve dock'un yazı yönü: \"ltr\" veya \"rtl\" (bkz. Sağdan sola)"],
            ]}
          />
          <P>React içinde duruma abone olmak için manager üzerindeki hook'ları kullanın:</P>
          <CodeBlock>{`const windows = webWindows.useWindows();          // açık pencereler
const activeId = webWindows.useActiveWindowId();   // aktif pencere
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
  groupBy="key"              // "none" | "key" | (window) => grup adı
  display="label"            // "label" | "icon"
  actions={defaultWebWindowDockActions(webWindows)}  // veya false
/>`}</CodeBlock>
          <P>
            Dock yalnızca butonları çizer; nereye yerleşeceğini (kenar çubuğu, alt bar) siz belirlersiniz. Aynı modülden
            birden fazla pencere gruplanır ve tıklandığında liste açılır.
          </P>
        </>
      ),
    },
    {
      id: "router",
      title: "React Router ile kullanım",
      content: (
        <>
          <P>
            Pencere durumu manager'da (modül seviyesindeki store'da) tutulur; hiçbir sayfaya bağlı değildir. Host'u route
            değişince unmount olmayan kök layout'a koyduğunuzda bir sayfada açılan pencere diğer sayfalarda da açık kalır.
          </P>
          <CodeBlock>{`const RootLayout = () => (
  <div className="flex h-dvh">
    <Sidebar />
    <main className="relative flex-1 overflow-auto">
      <Outlet />                                       {/* sayfalar arkada değişir */}
    </main>
    <WebWindowHost manager={webWindows} />            {/* pencereler önde, kalıcı */}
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
              Host router'ın içinde olduğu için pencereler <C>useNavigate</C>, <C>useLocation</C>, <C>useParams</C>{" "}
              kullanabilir; örneğin müşteri penceresinden siparişler sayfasını filtreleyebilir.
            </li>
            <li>Sayfalar pencereleri doğrudan açar: <C>onClick={"{() => openCustomer(id)}"}</C>. Context veya prop gerekmez.</li>
            <li>
              Aynı kaydın ikinci kez açılmasını önlemek için kayda özel id verin: <C>{"{ id: `customer-${id}` }"}</C>.
            </li>
            <li>Çalışan örnek: monorepo'daki <C>apps/router-demo</C> (<C>npm run dev:router</C>).</li>
          </ul>
        </>
      ),
    },
    {
      id: "responsive",
      title: "Pencere içi responsive",
      content: (
        <>
          <P>
            <C>md:</C>, <C>lg:</C> gibi Tailwind varyantları media query'dir ve tarayıcı genişliğine bakar; pencere küçük
            olsa da değişmez. Pencere genişliğine göre düzen için modülün kök elemanını <C>@container</C> yapın ve container
            varyantlarını kullanın. Pakete bağlı değildir, Tailwind v4'te hazır gelir:
          </P>
          <CodeBlock>{`<div className="@container h-full overflow-auto">
  <div className="grid grid-cols-1 gap-3 @md:grid-cols-2 @3xl:grid-cols-4">…</div>
  <div className="grid grid-cols-12 gap-3">
    <div className="col-span-12 @3xl:col-span-8">…</div>
    <div className="col-span-12 @3xl:col-span-4">…</div>
  </div>
</div>`}</CodeBlock>
          <Table
            head={["Viewport", "Aynı genişlikteki container varyantı"]}
            rows={[
              ["sm (40rem)", "@2xl (42rem) en yakını, birebir için @min-[40rem]:"],
              ["md (48rem)", "@3xl"],
              ["lg (64rem)", "@5xl"],
              ["xl (80rem)", "@7xl"],
            ]}
          />
          <P>
            Düz CSS'te: <C>container-type: inline-size</C> ve <C>@container (width &gt;= 48rem) {"{ … }"}</C>. Demo: menüde
            Görünüm → Responsive Modül.
          </P>
        </>
      ),
    },
    {
      id: "layout",
      title: "Düzeni kaydetme",
      content: (
        <>
          <P>
            Snapshot, açık pencerelerin JSON'a çevrilebilir bir resmidir (anahtar, props, konum, görünüm). localStorage'a veya
            sunucuya kaydedip sonra aynen geri açabilirsiniz.
          </P>
          <CodeBlock>{`localStorage.setItem("layout", JSON.stringify(webWindows.getLayoutSnapshot()));

const saved = localStorage.getItem("layout");
if (saved) webWindows.restoreLayout(JSON.parse(saved));`}</CodeBlock>
          <P>
            Otomatik kaydetmek için <C>webWindows.useLayoutSnapshot()</C> her değişiklikte yeni snapshot verir. Fonksiyon
            veya bileşen içeren seçenekler (ör. özel chrome) snapshot'a girmez.
          </P>
        </>
      ),
    },
    {
      id: "favorites",
      title: "Favoriler",
      content: (
        <>
          <P>
            Favori bir <strong>modüldür</strong> (registry anahtarı), açık pencere değil: favoriden her açılış o modülün yeni
            bir penceresidir. Listeyi manager tutar; nereye kaydedileceği (localStorage, sunucu…) sizin kararınızdır.
          </P>
          <CodeBlock>{`export const webWindows = createWebWindows({
  registry,
  defaults: { favoritable: true },          // başlıkta yıldız butonu
  favorites: {
    initial: loadFavorites(),                // kayıtlı liste; yoksa registry'deki favorite: true girdiler
    onChange: (keys) => saveFavorites(keys), // her değişiklikte
  },
});

// Her yerden (React dışından da)
webWindows.toggleFavorite("notes");
webWindows.setFavorite("terminal", true);
webWindows.isFavorite("notes");
webWindows.setFavorites(["terminal", "notes"]); // sıralama / toplu değişiklik`}</CodeBlock>
          <P>Listeyi göstermek için hook; sıra favorilere eklenme sırasıdır:</P>
          <CodeBlock>{`const favorites = useWebWindowFavorites(webWindows);

favorites.map(({ key, title, icon: Icon, openCount, open, remove }) => (
  <button key={key} onClick={() => open()}>{title}{openCount > 0 && \` (\${openCount} açık)\`}</button>
));`}</CodeBlock>
          <P>
            Pencere içinden: <C>const {"{ isFavorite, toggleFavorite }"} = useWebWindow()</C> kendi modülünün durumunu
            verir.
          </P>
          <Note>
            <C>open()</C> props vermez; zorunlu prop isteyen modüllerde (ör. Müşteri Detayı) <C>favoritable: false</C>{" "}
            verin. Dock favorileri göstermez; isteyen hook ile kendi çubuğunu kurar. Bu demoda menü çubuğunun sağındaki
            Favoriler menüsü bu hook ile yapıldı.
          </Note>
        </>
      ),
    },
    {
      id: "search",
      title: "Arama",
      content: (
        <>
          <P>
            Registry'deki başlık, açıklama ve anahtar kelimelerde arar. Dilden bağımsızdır; büyük/küçük harf ve aksanları
            yok sayar (ş → s, é → e, ı → i).
          </P>
          <CodeBlock>{`const results = useWebWindowSearch(webWindows, query, { limit: 8 });

results.map(({ entry }) => (
  <button key={entry.key} onClick={() => webWindows.openByKey(entry.key)}>{entry.title}</button>
));`}</CodeBlock>
          <P>
            Kendi kurallarınız için <C>normalize</C> seçeneğine bir fonksiyon verebilirsiniz. <C>searchable: false</C> olan
            girdiler aramada çıkmaz.
          </P>
        </>
      ),
    },
    {
      id: "theming",
      title: "Tema ve özel chrome",
      content: (
        <>
          <P>Stiller CSS değişkenleriyle yönetilir; Tailwind veya UI kütüphanesi gerekmez.</P>
          <CodeBlock language="css">{`:root {
  --rww-bg: #fff;
  --rww-fg: #111;
  --rww-border: #e5e5e5;
  --rww-radius: 10px;
  --rww-header-bg: #fafafa;
}`}</CodeBlock>
          <P>
            Her seçici tam olarak bir class ağırlığındadır (durumlar <C>:where()</C> içinde), değişken varsayılanları{" "}
            <C>:where(:root)</C> üzerindedir. Uygulamanın <C>button {"{}"}</C> gibi genel element kuralları pencereleri bozmaz;
            sizin tek bir class'ınız (<C>className</C>/<C>classNames</C> dahil) CSS'iniz paketten sonra yüklendiğinde
            paket kuralını ezer; <C>--rww-*</C> değişkenleriniz her zaman kazanır.
          </P>
          <Note>
            Tailwind v4 gibi katman kullanan bir yapıda paketi bir katmana alın ki utility'ler kazansın:{" "}
            <C>@import "react-web-windows/styles.css" layer(components);</C>
          </Note>
          <P>
            Başlık çubuğunu tamamen değiştirmek için <C>chrome</C> seçeneğine bir bileşen verin. Bileşen pencere bilgisini,
            kontrolleri ve sürükleme alanına yayılacak <C>dragHandleProps</C>'u alır:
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
      title: "Dil desteği, yükleme ve hata",
      content: (
        <>
          <P>
            Paketin tüm metinleri (başlık butonları, dock, yükleme/hata yedekleri) manager'daki tek bir sözlükten gelir.
            18 hazır dil paketi vardır (en, tr, de, fr, es, it, pt-BR, nl, pl, ru, uk, ja, ko, zh-CN, sv, hi, id, ar); her biri
            ayrı import edildiği için yalnızca kullandığınız dil bundle'a girer. Eksik bıraktığınız metinler İngilizce olur:
          </P>
          <CodeBlock>{`import { tr } from "react-web-windows/locales/tr";
import { de } from "react-web-windows/locales/de";

const webWindows = createWebWindows({
  registry,
  messages: tr,                                   // ya da kısmi: { window: { close: "Kapat" } }
  // Modül başlık/açıklama/anahtar kelimelerini kendi i18n aracınızla çevirin
  getEntryText: (key) => ({
    title: t(\`modules.\${key}.title\`),
    description: t(\`modules.\${key}.description\`),
  }),
});

// Dil seçicide: butonlar, dock, favoriler, arama ve açık pencere başlıkları anında güncellenir
webWindows.setMessages(de);
webWindows.refreshEntryTexts();`}</CodeBlock>
          <P>
            Kendi başlığıyla açılan pencerelere (<C>title</C> seçeneği, <C>setTitle</C>) dokunulmaz. Kendi chrome'unuzda
            metinler <C>messages</C> prop'uyla, kendi dock'unuzda <C>useWebWindowMessages(manager)</C> ile gelir.
          </P>
          <CodeBlock>{`<WebWindowHost
  manager={webWindows}
  loadingFallback={<Spinner />}                       // lazy modül yüklenirken
  renderError={(error, reset) => (                    // pencere içinde hata olursa
    <div>
      <p>{error.message}</p>
      <button onClick={reset}>Tekrar dene</button>
    </div>
  )}
  classNames={{ frame: "shadow-xl", header: "bg-muted" }}  // parça bazında ek sınıflar
/>

<WebWindowDock
  manager={webWindows}
  actions={[...defaultWebWindowDockActions(webWindows), myAction]}  // hazır eylemler + kendi eylemleriniz
/>`}</CodeBlock>
          <P>
            Hata yalnızca ilgili pencereyi etkiler (her pencere kendi error boundary'sine sahiptir); uygulamanın geri kalanı
            çalışmaya devam eder.
          </P>
        </>
      ),
    },
    {
      id: "rtl",
      title: "Sağdan sola (RTL)",
      content: (
        <>
          <P>
            Arapça, İbranice, Farsça gibi sağdan sola yazılan diller için manager'ın yönünü verin. Arapça dil paketi
            (<C>ar</C>) hazır gelir:
          </P>
          <CodeBlock>{`import { ar } from "react-web-windows/locales/ar";

const webWindows = createWebWindows({ registry, messages: ar, direction: "rtl" });

// Dil değişince (i18next ile: i18n.dir(language) "ltr" veya "rtl" döndürür)
webWindows.setDirection("ltr");`}</CodeBlock>
          <Table
            head={["RTL'de", "Davranış"]}
            rows={[
              ["Başlık çubuğu, dock, menüler", "Pencere katmanı, dock ve popover'ları dir=\"rtl\" alır: ikon ve başlık sağa, pencere butonları sola geçer"],
              ["placement, arrange", "cascade, smart ve arrange sağ üstten başlar; özel yerleşimler context'te direction alır"],
              ["Açık pencereler", "Yön değişince yerinde kalır; yalnızca yeni pencereler ve arrange yeni yöne uyar"],
              ["x, anchor, snapshot", "Fiziksel kalır: \"top-left\" her zaman ekranın sol kenarıdır"],
              ["Klavye", "Menülerde ← sonraki, → önceki öğeye gider"],
            ]}
          />
          <Note>
            Bu playground'da deneyin: Ayarlar'da <strong>Sağdan sola pencereler</strong> anahtarını açın. Yalnızca pencereler
            ve dock yön değiştirir; dil aynı kalır.
          </Note>
        </>
      ),
    },
    {
      id: "tips",
      title: "İpuçları",
      content: (
        <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
          <li>
            Manager'ı modül seviyesinde bir kez oluşturun ve her yerden import edin; context gerekmez.
          </li>
          <li>
            Büyük modülleri <C>lazy(() =&gt; import(...))</C> ile kaydedin; host <C>loadingFallback</C> gösterir.
          </li>
          <li>
            <strong className="text-foreground">z-index:</strong> Pencere içindeki select, dropdown ve tooltip'ler genelde{" "}
            <C>document.body</C>'ye portal'lanır. Pencerelerin arkasında kalmamaları için <C>layout.zIndex</C> değerini
            bunların z-index'inden küçük tutun (shadcn/Radix için 50'nin altı; varsayılan 40).
          </li>
          <li>
            <C>chrome: "none"</C> ile başlıksız pencerede sürükleme alanını <C>&lt;WebWindowDragHandle&gt;</C> ile
            belirleyin. Sürükleme alanının içindeki buton veya input'lara <C>WEB_WINDOW_NO_DRAG_CLASS</C> verin ki tıklama
            sürüklemeye dönüşmesin.
          </li>
          <li>
            Onay ve form diyaloglarında <C>modal</C>, <C>anchor: "center"</C> ve <C>showInDock: false</C> birlikte iyi çalışır.
          </li>
          <li>
            Next.js App Router: paket <C>'use client'</C> ile işaretli; host'u bir client bileşeninde render edin.
          </li>
        </ul>
      ),
    },
  ],
};
