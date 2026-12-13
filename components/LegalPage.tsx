// Privacy Policy aur Terms dono isi dhaanche me dikhte hain.
// ⚠️ DRAFT: launch se pehle kisi vakeel se zaroor check karwayein.
export type LegalSection = { title: string; points: string[] };

export default function LegalPage({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <article className="mx-auto max-w-3xl space-y-8 py-4">
      <header>
        <h1 className="text-3xl font-extrabold text-white sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-zinc-500">{updated}</p>
        <p className="mt-4 leading-relaxed text-zinc-300">{intro}</p>
      </header>

      {sections.map((section, i) => (
        <section key={section.title}>
          <h2 className="text-xl font-bold text-white">
            {i + 1}. {section.title}
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-zinc-300">
            {section.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </section>
      ))}
    </article>
  );
}
