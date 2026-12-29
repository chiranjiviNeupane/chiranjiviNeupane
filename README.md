# Chiranjivi Neupane

Backend Software Engineer based in Sydney, Australia — 5+ years across enterprise and platform environments, specializing in Java, Spring Boot, Go, microservices and AWS.

I own services end-to-end, from architecture through production support, with a focus on CI/CD, automated testing, and resolving critical incidents under pressure. Currently building backend systems at **Team Internet**.

**Status:** Open to select opportunities

## What I work with

- **Backend:** Java, Spring Boot, Go, Grails, REST APIs, Microservices
- **Cloud & DevOps:** AWS, Docker, Jenkins, Bamboo, Rancher, CI/CD
- **Data:** PostgreSQL, MySQL
- **Testing:** JUnit, Mockito, Cucumber, BDD
- **Security:** Spring Security, JWT, Keycloak
- **Observability:** Splunk, Grafana

## Portfolio

**[chiranjivineupane.com.np](https://www.chiranjivineupane.com.np/)** — this repository is also the source for that site.

## Contact

- Email: [chiranjivi.neupane96@gmail.com](mailto:chiranjivi.neupane96@gmail.com)
- LinkedIn: [linkedin.com/in/chiranjivi-neupane-315104123](https://www.linkedin.com/in/chiranjivi-neupane-315104123)

---

## About this repository

This repo doubles as both my GitHub profile README and the source for my portfolio site, deployed to GitHub Pages.

### Stack

- **Next.js** (App Router, static export) + **React** + **TypeScript**
- **three.js** for the scene, loaded after the page is readable
- CSS Modules with a small token layer in `app/globals.css`; Host Grotesk self-hosted via `next/font`

### Design

Backend work is the part nobody sees, so the page is a dive: a small cabin on the water, and beneath it the machine that holds it up. Scrolling sinks through one continuous 3D world. Deeper is also further back in time, ending with education and contact at the seabed city.

- `lib/dive.ts` maps scroll to depth and is unit tested. The first screen moves 1:1 with the page so the waterline stays put behind the text.
- `components/scene/world.ts` builds the cabin, tower and city; `shaders.ts` lights them; `startScene.ts` runs the frame loop.
- The scene is decorative. All content is server-rendered HTML over a CSS sky and sea, which is what shows without WebGL or with Save-Data on. With `prefers-reduced-motion` the scene only redraws when the reader scrolls.

### Updating content

Professional content lives in typed data files — UI components never need editing for CV updates:

| File                   | Contents                                                          |
| ---------------------- | ----------------------------------------------------------------- |
| `data/profile.ts`      | Name, headline, contact links, About copy, SEO strings            |
| `data/experience.ts`   | Roles (reverse-chronological), highlights, technologies           |
| `data/work.ts`         | Selected work: situation, action and outcome, each tied to a role |
| `data/technologies.ts` | Expertise categories, technologies, descriptions and connections  |
| `data/capabilities.ts` | Capability areas and where each was applied                       |
| `data/education.ts`    | Qualifications                                                    |
| `data/sections.ts`     | Navigation order and labels                                       |

Facts that appear in several places (role, employer, years of experience, location) are defined once in `data/profile.ts`. The résumé at `/resume` is generated from the same files, so it never drifts from the home page. Selected work restates highlights from `data/experience.ts`, so update both together.

Experience entries and technologies are linked by id, and `npm test` fails if any id reference is broken.

### Structure

```
├── app/                 # Layout + metadata, home page, /resume, 404, manifest, robots.txt, sitemap.xml
├── components/
│   ├── scene/           # The 3D dive
│   └── sections/        # Hero, Work, About, Experience, Contact
├── data/                # All profile content (see above)
├── lib/                 # Dates, scroll-to-depth mapping, structured data
├── tests/               # Data integrity, dates, depth mapping, breakpoints
└── public/              # CNAME, favicon, touch icon, Open Graph image
```

### Running locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export to ./out
npm start          # serve ./out
npm run check      # typecheck, lint, formatting and tests (also run in CI)
```

Breakpoints are defined once in `lib/breakpoints.ts` (640 / 900px); a test rejects any other value in a stylesheet media query.

### Deployment

Pull requests run the checks and a build (`.github/workflows/ci.yml`) without deploying.

`.github/workflows/deploy.yml` builds the static export on every push to `main` and publishes `out/` with GitHub Pages Actions. In the repository settings, **Pages → Build and deployment → Source** must be set to **GitHub Actions**. The custom domain (`www.chiranjivineupane.com.np`) stays configured in Pages settings; `public/CNAME` is kept for reference and is copied into the build.
