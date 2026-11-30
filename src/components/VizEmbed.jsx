import { useEffect, useRef } from 'preact/hooks';
import { escapeHtml } from '../utils/helpers.js';
import { VIZ } from '../viz/index.js';

export function VizEmbed({ name }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    el.innerHTML = '<div class="stage h240" aria-busy="true"></div>';
    let cleanup;
    try {
      cleanup = VIZ[name](el);
    } catch (err) {
      el.innerHTML = `<p class="muted small">Visualisation indisponible (${escapeHtml(err.message)}).</p>`;
      console.error(err);
    }

    return () => {
      if (typeof cleanup === 'function') cleanup();
    };
  }, [name]);

  return <div className="viz" data-viz={name} ref={containerRef} />;
}
