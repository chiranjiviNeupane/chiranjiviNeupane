import { education } from '@/data/education';
import { experience } from '@/data/experience';
import { currentYearMonth, formatRange } from '@/lib/dates';
import { RoleDuration } from './RoleDuration';
import styles from './Depths.module.css';

/** Newest first, so going deeper means going further back; education is the foundation. */
export function Experience() {
  const builtAt = currentYearMonth();
  return (
    <>
      <section id="experience" className={styles.long} aria-labelledby="experience-title">
        <h2 id="experience-title" className="visually-hidden">
          Experience
        </h2>
        <ol>
          {experience.map((role) => (
            <li key={role.id} id={`role-${role.id}`} className={styles.role}>
              <p className={styles.dates}>
                {formatRange(role.start, role.end)} (
                <RoleDuration start={role.start} end={role.end} builtAt={builtAt} />)
              </p>
              <h3>
                {role.role} at {role.company}
              </h3>
              <p className={styles.facts}>
                {[role.location, role.via && `through ${role.via}`, role.project].filter(Boolean).join(', ')}
              </p>
              <ul className={styles.highlights}>
                {role.highlights.map((highlight) => (
                  <li key={highlight.text}>
                    <strong>{highlight.focus}.</strong> {highlight.text}.
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <section id="education" className={styles.long} aria-labelledby="education-title">
        <h2 id="education-title" className={styles.title}>
          Where it started
        </h2>
        <dl className={styles.rows}>
          {education.map((item) => (
            <div key={item.id}>
              <dt>{item.qualification}</dt>
              <dd>
                {item.institution}, {item.dates}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
