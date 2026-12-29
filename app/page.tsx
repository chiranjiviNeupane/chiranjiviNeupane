import { homeJsonLd } from '@/lib/structuredData';
import { Scene } from '@/components/scene/Scene';
import { SiteHeader } from '@/components/SiteHeader';
import { About } from '@/components/sections/About';
import { Contact } from '@/components/sections/Contact';
import { Experience } from '@/components/sections/Experience';
import { Hero } from '@/components/sections/Hero';
import { Work } from '@/components/sections/Work';
import styles from '@/components/sections/Depths.module.css';

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }} />
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Scene />
        <div className={styles.depths}>
          <Work />
          <About />
          <Experience />
          <Contact />
        </div>
      </main>
    </>
  );
}
