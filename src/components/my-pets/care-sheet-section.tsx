"use client";

// Care sheet section on the pet dashboard.
// The AI writes the text; the vaccine and emergency facts come from the database.

import { useState } from "react";
import { Check, Copy, Phone, RotateCcw, Sparkles, Syringe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { makeCareSheet } from "@/app/my-pets/care-sheet-actions";
import { factsToText, type CareSheetFacts } from "@/lib/pets/care-sheet";
import { formatDay } from "@/lib/pets/format";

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
            <div aria-live="polite" className="rounded-12 bg-ivory p-4">
              <p className="text-sm leading-relaxed whitespace-pre-line text-brown">
                {sheet}
              </p>
            </div>

            <CareSheetFactsList facts={facts} />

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

function CareSheetFactsList({ facts }: { facts: CareSheetFacts }) {
  const { nextVaccine, emergency } = facts;
  if (!nextVaccine && emergency.length === 0) return null;

  return (
    <dl className="flex flex-col gap-2 text-sm">
      {nextVaccine && (
        <div className="flex items-start gap-2">
          <Syringe
            size={16}
            className="mt-0.5 shrink-0 text-olive-dark"
            aria-hidden="true"
          />
          <div>
            <dt className="font-semibold text-brown">Next vaccine</dt>
            <dd className="text-muted">
              {nextVaccine.vaccineName} · {formatDay(nextVaccine.nextDueOn)}
            </dd>
          </div>
        </div>
      )}
      {emergency.map((contact) => (
        <div key={contact.id} className="flex items-start gap-2">
          <Phone
            size={16}
            className="mt-0.5 shrink-0 text-coral"
            aria-hidden="true"
          />
          <div>
            <dt className="font-semibold text-brown">{contact.clinicName}</dt>
            <dd className="text-muted">
              <a
                href={`tel:${contact.phone}`}
                className="text-olive-dark hover:text-olive"
              >
                {contact.phone}
              </a>
              {contact.address && ` · ${contact.address}`}
            </dd>
          </div>
        </div>
      ))}
    </dl>
  );
}
