import type {
  WebWindowInstance,
  WebWindowLayoutSnapshot,
  WebWindowOptions,
  WebWindowSize,
  WebWindowSnapshot,
  WebWindowSnapshotOptions
} from '../types';

const SNAPSHOT_OPTION_KEYS = [
  'minWidth',
  'minHeight',
  'maxWidth',
  'maxHeight',
  'anchor',
  'aspectRatio',
  'opacity',
  'animation',
  'modal',
  'alwaysOnTop',
  'draggable',
  'resizable',
  'closable',
  'minimizable',
  'showInDock',
  'maximizable',
  'favoritable',
  'closeOnEscape',
  'closeOnBackdropClick',
  'className'
] as const satisfies ReadonlyArray<keyof WebWindowSnapshotOptions>;

/** Serializable subset of the options passed to `openWindow` (functions and components are left out). */
export const pickSnapshotOptions = (options: WebWindowOptions): WebWindowSnapshotOptions => {
  const picked: Record<string, unknown> = {};
  for (const key of SNAPSHOT_OPTION_KEYS) {
    if (options[key] !== undefined) picked[key] = options[key];
  }
  if (typeof options.title === 'string') picked.title = options.title;
  if (options.chrome === 'default' || options.chrome === 'none') picked.chrome = options.chrome;
  return picked as WebWindowSnapshotOptions;
};

/** Drops values JSON can't represent (functions, symbols, React elements...) and warns about them. */
const toSerializableProps = (id: string, props: Record<string, unknown>): Record<string, unknown> => {
  const dropped: string[] = [];
  const json = JSON.stringify(props, (key, value) => {
    if (typeof value === 'function' || typeof value === 'symbol' || (value && typeof value === 'object' && '$$typeof' in value)) {
      dropped.push(key);
      return undefined;
    }
    return value;
  });
  if (dropped.length) {
    console.warn(`[react-web-windows] Window "${id}" props are not serializable; dropped: ${dropped.join(', ')}.`);
  }
  return json ? JSON.parse(json) : {};
};

type BuildSnapshotArgs = {
  /** Open windows ordered bottom to top. */
  instances: WebWindowInstance[];
  activeId: string | null;
  bounds: WebWindowSize;
  getSnapshotOptions: (id: string) => WebWindowSnapshotOptions | undefined;
};

export const buildSnapshot = ({ instances, activeId, bounds, getSnapshotOptions }: BuildSnapshotArgs): WebWindowLayoutSnapshot => ({
  version: 1,
  bounds,
  activeId,
  windows: instances.map(
    (instance): WebWindowSnapshot => ({
      id: instance.id,
      key: instance.key,
      props: toSerializableProps(instance.id, instance.props),
      rect: instance.rect,
      view: instance.view,
      restoreView: instance.restoreView,
      options: {
        // Holds `title` only when the window got its own (option, `setTitle`); registry titles follow the language.
        ...getSnapshotOptions(instance.id),
        // Runtime changes (dragging releases the anchor) win over the original options.
        anchor: instance.config.anchor ?? undefined
      }
    })
  )
});

export const isSupportedSnapshot = (snapshot: WebWindowLayoutSnapshot | undefined): boolean =>
  snapshot?.version === 1 && Array.isArray(snapshot.windows);
