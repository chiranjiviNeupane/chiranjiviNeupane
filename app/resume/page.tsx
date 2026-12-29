import type { Metadata } from 'next';
import Link from 'next/link';
import { education } from '@/data/education';
import { experience } from '@/data/experience';
import { SITE_URL, about, profile } from '@/data/profile';
import { techCategories, technologies } from '@/data/technologies';
import { formatRange } from '@/lib/dates';
import { RichText } from '@/components/RichText';
import { PrintButton } from './PrintButton';
import styles from './resume.module.css';

const title = `Résumé | ${profile.name}`;

export const metadata: Metadata = {
  title,
  description: `Résumé of ${profile.name}, ${profile.title} in ${profile.location.display}.`,
  alternates: { canonical: '/resume' },
  openGraph: {
    type: 'profile',
    siteName: profile.name,
    title,
    description: profile.seo.socialDescription,
    url: '/resume',
    locale: 'en_AU',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: `${profile.name}, ${profile.title}` }],
  },
};

const bare = (url: string) => url.replace(/^https:\/\/(www\.)?/, '');

const links = [
  { href: `mailto:${profile.contact.email}`, text: profile.contact.email },
  { href: SITE_URL, text: bare(SITE_URL) },
  { href: profile.contact.linkedin, text: bare(profile.contact.linkedin) },
  { href: profile.contact.github, text: bare(profile.contact.github) },
];

/** Printable résumé, generated from the same data files as the home page. */
export default function ResumePage() {
  return (
    <div className={styles.page}>
      <nav className={styles.toolbar} aria-label="Résumé" data-print="hide">
        <Link href="/" prefetch={false}>
          Back to portfolio
        </Link>
        <PrintButton />
      </nav>

      <main className={styles.sheet}>
        <header className={styles.header}>
          <h1>{profile.name}</h1>
          <p className={styles.title}>
            {profile.title}, {profile.location.display}
          </p>
          <ul className={styles.links}>
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.text}</a>
              </li>
            ))}
          </ul>
        </header>

        <section aria-labelledby="summary">
          <h2 id="summary">Summary</h2>
          {about.paragraphs.slice(0, 2).map((paragraph) => (
            <p key={paragraph}>
              <RichText text={paragraph} />
            </p>
          ))}
        </section>

        <section aria-labelledby="experience">
          <h2 id="experience">Experience</h2>
          {experience.map((job) => (
            <article key={job.id} className={styles.job}>
              <header className={styles.row}>
                <h3>
                  {job.role}, {job.company}
                </h3>
                <p className={styles.dates}>{formatRange(job.start, job.end)}</p>
              </header>
              <p className={styles.sub}>
                {[job.location, job.via && `via ${job.via}`, job.project].filter(Boolean).join(' · ')}
              </p>
              <ul className={styles.points}>
                {job.highlights.map((highlight) => (
                  <li key={highlight.text}>{highlight.text}</li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        <section aria-labelledby="skills">
          <h2 id="skills">Skills</h2>
          <dl className={styles.skills}>
            {techCategories.map((category) => (
              <div key={category.id}>
                <dt>{category.label}</dt>
                <dd>
                  {technologies
                    .filter((tech) => tech.category === category.id)
                    .map((tech) => tech.name)
                    .join(', ')}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="education">
          <h2 id="education">Education</h2>
          {education.map((item) => (
            <div key={item.id} className={styles.row}>
              <p>
                <strong>{item.qualification}</strong>, {item.institution}
              </p>
              <p className={styles.dates}>{item.dates}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
