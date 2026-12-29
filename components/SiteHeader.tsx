'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { sections } from '@/data/sections';
import styles from './SiteHeader.module.css';

/** Dark over the sky, light once the page is under water. */
export function SiteHeader() {
  const [submerged, setSubmerged] = useState(false);

  useEffect(() => {
    const update = () => setSubmerged(window.scrollY > window.innerHeight * 0.48);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <header className={styles.header} data-submerged={submerged || undefined} data-print="hide">
      <nav aria-label="Primary">
        <ul className={styles.links}>
          {sections.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`}>{section.label}</a>
            </li>
          ))}
          <li>
            <Link href="/resume" prefetch={false}>
              Résumé
            </Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
