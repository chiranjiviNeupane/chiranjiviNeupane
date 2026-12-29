import { education } from '@/data/education';
import { SITE_URL, profile } from '@/data/profile';

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  jobTitle: profile.currentRole,
  description: profile.seo.personDescription,
  url: `${SITE_URL}/`,
  email: `mailto:${profile.contact.email}`,
  sameAs: [profile.contact.linkedin, profile.contact.github],
  worksFor: { '@type': 'Organization', name: profile.currentEmployer },
  address: {
    '@type': 'PostalAddress',
    addressLocality: profile.location.locality,
    addressRegion: profile.location.region,
    addressCountry: profile.location.country,
  },
  alumniOf: education.filter((e) => e.tertiary).map((e) => ({ '@type': 'CollegeOrUniversity', name: e.institution })),
  knowsAbout: profile.seo.knowsAbout,
};

const profilePageJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: `${SITE_URL}/`,
  name: profile.seo.shortTitle,
  mainEntity: { '@type': 'Person', name: profile.name, url: `${SITE_URL}/` },
};

/** schema.org data for the home page. */
export const homeJsonLd = [personJsonLd, profilePageJsonLd];
