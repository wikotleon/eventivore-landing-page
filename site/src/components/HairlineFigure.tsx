import {useEffect, useRef, useState} from 'react';

type Figure = {
  name: string;
  means: string;
  range: [number, number, number];
  mount: (host: {stage: HTMLElement; svg: SVGSVGElement; read: {textContent: string}}, value: number) => {destroy: () => void};
};
type HLKernel = {inject: (root: Document) => void; mk: (tag: string, attrs: Record<string, string>, parent: Element) => SVGSVGElement};
declare global {
  interface Window { HL?: HLKernel; hairline?: (f: Figure) => void }
}

// Figure scripts all call the global hairline(); each mounted component waits for its own figure by name.
const waiting = new Map<string, (f: Figure) => void>();
let runs = 0;

/** The kernel is a classic script, loaded once; a figure is a module, run afresh on each mount. */
function load(src: string, asModule = false) {
  return new Promise<void>((resolve, reject) => {
    if (!asModule && document.querySelector(`script[data-src="${src}"]`)) return resolve();
    const s = document.createElement('script');
    if (asModule) s.type = 'module';
    s.src = asModule ? `${src}?run=${++runs}` : src;
    s.dataset.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Could not load ${src}`));
    document.head.append(s);
  });
}

/** Mounts a Hairline figure from /hairline/<name>.js the way the package's bench does: an svg, a read-out, the middle of its range. */
export function HairlineFigure({name, className, label}: {name: string; className: string; label: string}) {
  const stage = useRef<HTMLElement>(null);
  const [means, setMeans] = useState('');

  useEffect(() => {
    let handle: {destroy: () => void} | null = null;
    let cancelled = false;
    const host = stage.current!;
    window.hairline = (f) => waiting.get(f.name)?.(f);
    waiting.set(name, (f) => {
      if (cancelled || handle) return;
      const HL = window.HL!;
      HL.inject(document);
      host.setAttribute('data-hairline', f.name);
      setMeans(f.means);
      const svg = HL.mk('svg', {viewBox: '0 0 400 320', 'aria-hidden': 'true'}, host);
      // The figure names what is under the pointer; the page keeps its own lines still, so the name is not shown.
      handle = f.mount({stage: host, svg, read: {textContent: 'rest'}}, f.range[1]);
    });
    load('/hairline/kernel.js')
      .then(() => load(`/hairline/${name}.js`, true))
      .catch(() => {});
    return () => {
      cancelled = true;
      waiting.delete(name);
      handle?.destroy();
      host.removeAttribute('data-hairline');
    };
  }, [name]);

  return <figure ref={stage} className={className} role="img" aria-label={means || label} />;
}
