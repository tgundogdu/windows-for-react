/** Loaded through a lazy import with an artificial delay (see registry). */
const SlowModule = () => (
  <div className="flex h-full items-center justify-center p-6 text-sm text-muted-foreground">
    Bu modül lazy olarak, 1.5 sn gecikmeyle yüklendi.
  </div>
);

export default SlowModule;
