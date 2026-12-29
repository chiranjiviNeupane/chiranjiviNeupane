import { profile } from '@/data/profile';
import styles from './Hero.module.css';

/** Name in the sky, job under the water. */
export function Hero() {
  return (
    <section id="home" className={styles.hero} aria-labelledby="hero-title">
      <h1 id="hero-title" className={styles.name}>
        {profile.firstName} <br />
        {profile.lastName}
      </h1>
      <div className={styles.under}>
        <p className={styles.line}>I build and run the part nobody sees.</p>
        <p className={styles.intro}>
          {profile.title} in {profile.location.display}. {profile.headline}
        </p>
        <p className={styles.open}>
          {profile.availability}.{' '}
          <a href="#contact" className="link">
            Get in touch
          </a>
        </p>
      </div>
    </section>
  );
}
