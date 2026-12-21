import { Section } from "./section";
import { Reveal } from "./reveal";
import { projectAnchor, projects } from "@/lib/data";

export function Projects() {
  return (
    <Section
      id="projects"
      index="03"
      label="projects"
      title="Things I've worked on"
    >
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((p, i) => {
          // Clicking anywhere on the card opens the live link, or the repo if there's none.
          const href = p.url ?? p.github;
          return (
            <Reveal
              key={p.name}
              delay={Math.min(i * 0.06, 0.25)}
              className={p.featured ? "lg:col-span-2" : ""}
            >
              {/* Hover lift/highlight only on cards that actually go somewhere. */}
              <article
                id={projectAnchor(p.name)}
                className={`group relative h-full scroll-mt-24 overflow-hidden rounded-2xl border border-line bg-surface p-7 transition-all duration-300 ${
                  href
                    ? "hover:-translate-y-1 hover:border-accent/50 has-[a:focus-visible]:-translate-y-1 has-[a:focus-visible]:border-accent"
                    : ""
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <p
                    className={`telemetry ${
                      p.status === "champion" ? "text-gold" : "text-fg3"
                    }`}
                  >
                    {p.status}
                  </p>
                  <p className="telemetry text-fg3">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                </div>
                <h3
                  className={`mt-4 font-display text-xl font-semibold transition-colors duration-300 md:text-2xl ${
                    href ? "group-hover:text-accent" : ""
                  }`}
                >
                  {href ? (
                    // Stretched link: its ::after covers the whole card.
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="outline-none after:absolute after:inset-0 after:content-['']"
                    >
                      {p.name}
                    </a>
                  ) : (
                    p.name
                  )}
                </h3>
                <p className="mt-1 text-sm font-medium text-fg2">{p.tagline}</p>
                <p className="mt-3 text-sm leading-relaxed text-fg2">
                  {p.description}
                </p>
                <p className="telemetry mt-5 text-fg3">{p.role}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {p.tags.map((t) => (
                    <li
                      key={t}
                      className="telemetry rounded-full border border-line px-3 py-1.5 text-fg3"
                    >
                      {t}
                    </li>
                  ))}
                </ul>
                {(p.github || p.url) && (
                  <div className="relative z-10 mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-4">
                    {p.github && (
                      <a
                        href={p.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${p.name} on GitHub`}
                        className="telemetry text-fg2 transition-colors hover:text-accent"
                      >
                        GitHub ↗
                      </a>
                    )}
                    {p.url && (
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${p.name}, live`}
                        className="telemetry text-fg2 transition-colors hover:text-accent"
                      >
                        Live ↗
                      </a>
                    )}
                  </div>
                )}
                {href && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 h-px w-0 bg-accent transition-all duration-500 group-hover:w-full"
                  />
                )}
              </article>
            </Reveal>
          );
        })}
      </div>
    </Section>
  );
}
