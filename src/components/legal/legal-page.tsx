import type { LegalDoc } from "@/lib/legal/content";
import { BackButton } from "@/components/profile/back-button";

export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <main className="mx-auto w-full max-w-[1040px] p-4 sm:p-8">
      <BackButton>Back</BackButton>

      {/* Title */}
      <header className="mb-8 mt-4 flex flex-col gap-2 border-b border-line pt-0 pb-5 sm:pt-2 sm:pb-5">
        <h1 className="font-display text-3xl font-bold text-brown">
          {doc.title}
        </h1>
        <p className="mt-2 text-brown-2">{doc.intro}</p>
        <p className="mt-1 text-sm text-muted">Last updated {doc.updated}</p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[210px_1fr]">
        {/* "On this page" list. Desktop only, sticks while scrolling */}
        <nav
          aria-label="On this page"
          className="hidden lg:sticky lg:top-24 lg:block lg:self-start"
        >
          <p className="text-sm uppercase font-semibold text-muted">
            On this page
          </p>
          <ul className="mt-2 flex flex-col gap-1 text-sm">
            {doc.sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="block rounded-10 px-2 py-3 text-brown transition-colors hover:bg-sage/30 hover:text-olive focus-visible:shadow-focus focus-visible:outline-none"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Sections */}
        <div className="flex flex-col gap-4">
          {doc.sections.map((section, index) => (
            <section
              key={section.id}
              id={section.id}
              className="scroll-mt-24 border-b border-line p-5 sm:p-6"
            >
              <h2 className="text-lg font-semibold text-brown">
                <span className="mr-2 text-olive">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {section.title}
              </h2>

              {/* 1 line = paragraph, more = bullet list */}
              {section.body.length === 1 ? (
                <p className="mt-2 text-sm  text-brown-2">{section.body[0]}</p>
              ) : (
                <ul className="mt-2 text-sm list-disc space-y-1 pl-5 text-brown-2">
                  {section.body.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
