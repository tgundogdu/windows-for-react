import { Badge } from '@/components/ui/badge';
import { webWindows } from '@/app/web-windows';

/** Live view of the manager state, built with `webWindows.useWindows()`. */
export const WindowInspector = () => {
  const windows = webWindows.useWindows();
  const activeId = webWindows.useActiveWindowId();

  return (
    <ul className="divide-y text-xs">
      {[...windows].reverse().map(({ id, key, view, rect, config }) => (
        <li key={id} className="flex items-center gap-2 px-3 py-2">
          <button type="button" className="min-w-0 flex-1 text-left" onClick={() => webWindows.focusWindow(id)}>
            <div className="truncate font-medium">{config.title}</div>
            <div className="truncate font-mono text-muted-foreground">
              {id} · {key}
            </div>
          </button>
          <span className="shrink-0 font-mono text-muted-foreground tabular-nums">
            {rect.x},{rect.y} · {rect.width}×{rect.height}
          </span>
          {config.layer !== 'normal' && <Badge variant="outline">{config.layer}</Badge>}
          <Badge variant={id === activeId ? 'default' : 'secondary'}>{id === activeId ? 'active' : view}</Badge>
        </li>
      ))}
    </ul>
  );
};
