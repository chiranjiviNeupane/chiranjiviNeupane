import Link from 'next/link';
import { profile } from '@/data/profile';
import { EmailButton } from './EmailButton';
import styles from './Depths.module.css';

/** The seabed: the camera tilts to show the whole city while this is on screen. */
export function Contact() {
  return (
    <section id="contact" className={`${styles.station} ${styles.contact}`} aria-labelledby="contact-title">
      <h2 id="contact-title" className={styles.big}>
        Need someone who&rsquo;s comfortable down here?
      </h2>
      <p className={styles.lead}>
        {profile.availability}, and happy to talk about backend systems, Java and cloud architecture.
      </p>
      <EmailButton />
      <ul className={styles.links}>
        <li>
          <a href={profile.contact.linkedin} className="link">
            LinkedIn
          </a>
        </li>
        <li>
          <a href={profile.contact.github} className="link">
            GitHub
          </a>
        </li>
        <li>
          <Link href="/resume" prefetch={false} className="link">
            Résumé
          </Link>
        </li>
        <li>
          <a href="#home" className="link">
            Back to the surface
          </a>
        </li>
      </ul>
    </section>
  );
}
