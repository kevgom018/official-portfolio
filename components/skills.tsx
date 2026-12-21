import { Section } from "./section";
import { Reveal } from "./reveal";
import { resolveWork, systems } from "@/lib/data";

export function Skills() {
  return (
    <Section
      id="systems"
      index="04"
      label="capabilities"
      title="What I work with"
    >
      <Reveal>
        <p className="-mt-8 mb-12 max-w-xl text-fg2">
          Some of the systems, technologies, and skills I&apos;ve gained along
          the way. Grouped by what I&apos;ve actually used them for.
        </p>
      </Reveal>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {systems.map((s, i) => (
          <Reveal
            key={s.id}
            delay={Math.min(i * 0.07, 0.28)}
            className="h-full"
          >
            <div className="flex h-full flex-col rounded-2xl border border-line bg-surface p-6">
              <div className="flex items-center justify-between">
                <p className="telemetry text-accent">{s.id}</p>
                <p className="telemetry flex items-center gap-2 text-fg3">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-accent"
                  />
                  online
                </p>
              </div>
              <h3 className="mt-3 font-display text-lg font-semibold">
                {s.title}
              </h3>
              <ul className="mt-4 flex flex-wrap gap-2">
                {s.items.map((item) => (
                  <li
                    key={item}
                    className="telemetry rounded-full border border-line px-3 py-1.5 text-fg2"
                  >
                    {item}
                  </li>
                ))}
              </ul>
              {s.usedIn && s.usedIn.length > 0 && (
                // mt-auto pins this to the bottom of the card.
                <div className="mt-auto pt-6">
                  <div className="border-t border-line pt-4">
                    <p className="telemetry mb-2 text-fg3">used in</p>
                    <ul className="space-y-1">
                      {s.usedIn.map(resolveWork).map((w) => (
                        <li key={w.href}>
                          <a
                            href={w.href}
                            className="group/link flex items-baseline justify-between gap-4 py-0.5 text-sm text-fg2 transition-colors hover:text-accent"
                          >
                            <span>
                              {/* Keep the arrow glued to the last word so it never wraps alone. */}
                              {w.label.split(" ").slice(0, -1).join(" ")}{" "}
                              <span className="whitespace-nowrap">
                                {w.label.split(" ").at(-1)}
                                <span
                                  aria-hidden="true"
                                  className="ml-1.5 inline-block text-fg3 transition-transform group-hover/link:translate-y-0.5 group-hover/link:text-accent"
                                >
                                  ↓
                                </span>
                              </span>
                            </span>
                            <span className="telemetry shrink-0 text-fg3">
                              {w.kind}
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
