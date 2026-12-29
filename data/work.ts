export interface WorkItem {
  id: string;
  /** Experience id the work belongs to; supplies the employer and the "read more" link. */
  roleId: string;
  /** What changed because of the work. Shown as the headline. */
  outcome: string;
  situation: string;
  action: string;
  /** Technology ids from data/technologies.ts. */
  technologies: string[];
}

/**
 * Selected work, strongest first. Each item restates a highlight from
 * data/experience.ts as situation, action and outcome; keep the two in step.
 */
export const work: WorkItem[] = [
  {
    id: 'migration',
    roleId: 'team-internet',
    outcome: 'Every record moved. Nothing went down.',
    situation:
      'A large volume of customer records had to move under a tight deadline, with no direct API or database access.',
    action: 'I built an automated migration pipeline that carried them across with zero downtime and no data loss.',
    technologies: [],
  },
  {
    id: 'payment-incident',
    roleId: 'iag',
    outcome: 'Payments were failing. I found out why.',
    situation: 'A production failure had stopped transactions from processing.',
    action: 'I traced it to a Kafka misconfiguration in a Helm chart and got them moving again.',
    technologies: ['kafka'],
  },
  {
    id: 'go-service',
    roleId: 'team-internet',
    outcome: 'One Go service, from first design to production.',
    situation: 'A cloud platform integration needed a service of its own.',
    action: 'I designed and built it from the ground up, owning it from architecture through deployment.',
    technologies: ['go', 'microservices'],
  },
  {
    id: 'api-layer',
    roleId: 'team-internet',
    outcome: 'Onboarding customers, with less developer time.',
    situation: 'Integrating customers through a legacy API architecture took manual developer intervention.',
    action: 'I replaced it with a simpler, more maintainable API layer.',
    technologies: ['rest'],
  },
];
