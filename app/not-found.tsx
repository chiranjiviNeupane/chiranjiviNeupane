import type { Metadata } from 'next';
import Link from 'next/link';
import { profile } from '@/data/profile';
import styles from './not-found.module.css';

export const metadata: Metadata = {
  title: `Page not found | ${profile.name}`,
  robots: { index: false },
};

export default function NotFound() {
  return (
    <main className={styles.page}>
      <h1>There&rsquo;s no page at this address.</h1>
      <p>The link may be old or mistyped.</p>
      <Link href="/" prefetch={false} className="button">
        Go to the home page
      </Link>
    </main>
  );
}
