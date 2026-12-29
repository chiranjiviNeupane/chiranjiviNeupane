'use client';

import { useState } from 'react';
import { profile } from '@/data/profile';
import styles from './Depths.module.css';

/**
 * The address stays out of the rendered page until asked for. One click shows
 * it as a mail link and copies it.
 */
export function EmailButton() {
  const [state, setState] = useState<'hidden' | 'shown' | 'copied'>('hidden');
  const { email } = profile.contact;

  const reveal = async () => {
    setState('shown');
    try {
      await navigator.clipboard.writeText(email);
      setState('copied');
    } catch {
      // Clipboard blocked: the address is on screen, so nothing is lost.
    }
  };

  return (
    <div>
      {state === 'hidden' ? (
        <button type="button" className={styles.email} onClick={reveal}>
          Show my email address
        </button>
      ) : (
        // Focus moves here because the button that had it is gone.
        <a href={`mailto:${email}`} className={styles.email} ref={(el) => el?.focus({ preventScroll: true })}>
          {email}
        </a>
      )}
      <p role="status" className={styles.copied}>
        {state === 'copied' ? 'Copied to your clipboard.' : ''}
      </p>
    </div>
  );
}
