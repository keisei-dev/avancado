"use client";

// Care sheet section on the pet dashboard.
// The AI writes the text; the vaccine and emergency facts come from the database.

import { useState } from "react";
import {
  Check,
  Copy,
  Footprints,
  HeartPulse,
  Info,
  Phone,
  RotateCcw,
  Smile,
  Sparkles,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { makeCareSheet } from "@/app/my-pets/care-sheet-actions";
import {
  factsToText,
  parseCareSheet,
  type CareSheetFacts,
  type CareSheetHeading,
} from "@/lib/pets/care-sheet";
import { formatDay } from "@/lib/pets/format";
import { cn } from "@/lib/cn";

const HEADING_STYLES: Record<
  CareSheetHeading,
  { icon: LucideIcon; tone: string }
> = {
  Feeding: { icon: Utensils, tone: "bg-cream text-amber-ink" },
  Walks: { icon: Footprints, tone: "bg-sage-soft text-olive-dark" },
  Personality: { icon: Smile, tone: "bg-cream text-amber-ink" },
  Health: { icon: HeartPulse, tone: "bg-sage-soft text-olive-dark" },
  "Good to know": { icon: Info, tone: "bg-sage-soft text-olive-dark" },
};

type CareSheetSectionProps = {
  petId: string;
  petName: string;
  facts: CareSheetFacts;
};

export function CareSheetSection({
  petId,
  petName,
  facts,
}: CareSheetSectionProps) {
  const [sheet, setSheet] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleMake() {
    setLoading(true);
    setError("");
    setCopied(false);
    try {
      const result = await makeCareSheet(petId); // runs on our server
      if (result.ok) setSheet(result.text);
      else setError(result.error);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    const parts = [`${petName}'s care sheet`, sheet, factsToText(facts)];
    const text = parts.filter((part) => part !== "").join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Couldn't copy. Please select the text and copy it by hand.");
    }
  }

  return (
    <section className="flex flex-col gap-3" aria-labelledby="care-sheet-title">
      <div>
        <p className="text-xs font-semibold tracking-[0.06em] text-olive-dark uppercase">
          AI helper
        </p>
        <h2
          id="care-sheet-title"
          className="mt-1 font-display text-2xl font-bold tracking-tight text-brown"
        >
          Care sheet
        </h2>
      </div>

      <article className="flex flex-col gap-4 rounded-20 border border-line bg-white p-5 shadow-card">
        <header className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-12 bg-sage-soft text-olive-dark">
            <Sparkles size={20} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-brown">
              Share {petName}&apos;s care with a helper
            </h3>
            <p className="text-xs text-muted">
              Turns {petName}&apos;s profile and recent logs into a short sheet
              for a sitter, friend or family member.
            </p>
          </div>
        </header>

        {!sheet && (
          <Button className="self-start" loading={loading} onClick={handleMake}>
            {!loading && <Sparkles size={16} aria-hidden="true" />}
            {loading ? "Writing…" : "Make care sheet"}
          </Button>
        )}

        {error && (
          <p role="alert" className="text-sm text-coral">
            {error}
          </p>
        )}

        {sheet && (
          <>
            <div aria-live="polite" className="grid gap-3 tablet:grid-cols-2">
              <CareSheetBlocks text={sheet} />
              <FactsBlock facts={facts} />
            </div>

            <p className="text-xs text-muted">
              Made with AI from {petName}&apos;s details. Please check it before
              sharing.
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <Button variant="secondary" size="sm" onClick={handleCopy}>
                {copied ? (
                  <Check size={16} aria-hidden="true" />
                ) : (
                  <Copy size={16} aria-hidden="true" />
                )}
                {copied ? "Copied" : "Copy"}
              </Button>
              <Button
                variant="text"
                size="sm"
                loading={loading}
                onClick={handleMake}
              >
                {!loading && <RotateCcw size={15} aria-hidden="true" />}
                Make again
              </Button>
            </div>
          </>
        )}
      </article>
    </section>
  );
}

/** One small card per heading. Falls back to plain text if no heading is found. */
function CareSheetBlocks({ text }: { text: string }) {
  const blocks = parseCareSheet(text);

  if (blocks.length === 0) {
    return (
      <p className="text-sm leading-relaxed whitespace-pre-line text-brown tablet:col-span-2">
        {text}
      </p>
    );
  }

  return blocks.map((block, index) => {
    const style = block.heading ? HEADING_STYLES[block.heading] : null;
    return (
      <SheetBlock
        key={block.heading ?? `intro-${index}`}
        title={block.heading}
        icon={style?.icon}
        tone={style?.tone}
      >
        <ul className="flex flex-col gap-1">
          {block.lines.map((line, lineIndex) => (
            <li key={lineIndex}>{line}</li>
          ))}
        </ul>
      </SheetBlock>
    );
  });
}

/** Next vaccine and emergency contacts, straight from the database. */
function FactsBlock({ facts }: { facts: CareSheetFacts }) {
  const { nextVaccine, emergency } = facts;
  if (!nextVaccine && emergency.length === 0) return null;

  return (
    <SheetBlock
      title="Emergency & vaccines"
      icon={Phone}
      tone="bg-coral-soft text-coral"
      className="tablet:col-span-2"
    >
      <ul className="flex flex-col gap-1">
        {nextVaccine && (
          <li>
            <span className="font-semibold text-brown">Next vaccine:</span>{" "}
            {nextVaccine.vaccineName} · {formatDay(nextVaccine.nextDueOn)}
          </li>
        )}
        {emergency.map((contact) => (
          <li key={contact.id}>
            <span className="font-semibold text-brown">
              {contact.clinicName}:
            </span>{" "}
            <a
              href={`tel:${contact.phone}`}
              className="font-semibold text-olive-dark hover:text-olive"
            >
              {contact.phone}
            </a>
            {contact.address && ` · ${contact.address}`}
          </li>
        ))}
      </ul>
    </SheetBlock>
  );
}

/** The shared look of every block: icon chip + bold title + content. */
function SheetBlock({
  title,
  icon: Icon,
  tone,
  className,
  children,
}: {
  title: string | null;
  icon?: LucideIcon;
  tone?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn("rounded-12 border border-line bg-ivory p-4", className)}
    >
      {title && (
        <h4 className="mb-2 flex items-center gap-2 font-semibold text-brown">
          {Icon && (
            <span
              className={cn(
                "grid size-7 shrink-0 place-items-center rounded-10",
                tone,
              )}
            >
              <Icon size={15} aria-hidden="true" />
            </span>
          )}
          {title}
        </h4>
      )}
      <div className="text-sm leading-relaxed text-brown-2">{children}</div>
    </div>
  );
}
