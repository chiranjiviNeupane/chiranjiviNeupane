'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './Scene.module.css';

/**
 * The dive behind the page. Decorative: the CSS sky and water underneath it
 * stay visible while it loads, and for good where WebGL is unavailable or the
 * visitor has asked to save data.
 */
export function Scene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!canvas || connection?.saveData) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stop: (() => void) | undefined;
    let cancelled = false;
    // three.js is only fetched after the page itself is readable.
    import('./startScene')
      .then(({ startScene }) => {
        if (cancelled) return;
        stop = startScene(canvas, reduced.matches);
        setReady(true);
      })
      .catch(() => {
        // No WebGL: the CSS backdrop is already in place.
      });
    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  return (
    <div className={styles.scene} aria-hidden="true" data-print="hide">
      <canvas ref={canvasRef} className={styles.canvas} data-ready={ready || undefined} />
    </div>
  );
}
