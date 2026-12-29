import { capabilities, philosophy } from '@/data/capabilities';
import { about } from '@/data/profile';
import { techCategories, technologies } from '@/data/technologies';
import { RichText } from '@/components/RichText';
import styles from './Depths.module.css';

export function About() {
  return (
    <>
      <section id="about" className={styles.long} aria-labelledby="about-title">
        <h2 id="about-title" className="visually-hidden">
          About
        </h2>
        <p className={styles.title} style={{ fontWeight: 600, lineHeight: 1.1, letterSpacing: '-0.03em' }}>
          {philosophy}
        </p>
        <div className={styles.text}>
          {about.paragraphs.map((paragraph) => (
            <p key={paragraph}>
              <RichText text={paragraph} />
            </p>
          ))}
        </div>
      </section>

      <section className={styles.long} aria-labelledby="help-title">
        <h2 id="help-title" className={styles.title}>
          What I can help with
        </h2>
        <dl className={styles.rows}>
          {capabilities.map((item) => (
            <div key={item.id}>
              <dt>{item.title}</dt>
              <dd>{item.description}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={styles.long} aria-labelledby="stack-title">
        <h2 id="stack-title" className={styles.title}>
          What I work with
        </h2>
        <dl className={styles.rows}>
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
    </>
  );
}
