import { experience } from '@/data/experience';
import { work } from '@/data/work';
import styles from './Depths.module.css';

const roleById = new Map(experience.map((role) => [role.id, role]));

/** One stop on the way down for each piece of work. */
export function Work() {
  return (
    <section id="work" aria-labelledby="work-title">
      <h2 id="work-title" className="visually-hidden">
        Selected work
      </h2>
      {work.map((item) => {
        const role = roleById.get(item.roleId)!;
        return (
          <article key={item.id} className={styles.station}>
            <h3 className={styles.big}>{item.outcome}</h3>
            <p className={styles.lead}>
              {item.situation} {item.action}
            </p>
            <p className={styles.where}>
              <a href={`#role-${role.id}`} className="link">
                {role.role} at {role.shortName}
              </a>
            </p>
          </article>
        );
      })}
    </section>
  );
}
