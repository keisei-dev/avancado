import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Cat, Dog, MapPin } from "lucide-react";

type SitterNeedCardProps = {
  sitterNeeds: {
    id: string;
    title: string;
    areaName: string;
    startAt: Date;
    pet: { name: string; species: "DOG" | "CAT"; imageUrl: string | null };
  }[];
};

// Vancouver time
function dateLabel(date: Date) {
  return date.toLocaleDateString("en-CA", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "America/Vancouver",
  });
}

export default function SitterNeedCard({ sitterNeeds }: SitterNeedCardProps) {
  if (sitterNeeds.length === 0) return null;

  return (
    <section>
      <header className="mb-3 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">Neighbours who need a hand</h2>
          <p className="text-sm text-muted">
            {sitterNeeds.length} sitter{" "}
            {sitterNeeds.length === 1 ? "request" : "requests"} near you
          </p>
        </div>
        <Link
          href="/sitter-board"
          className="flex shrink-0 items-center gap-1 text-sm font-semibold text-olive-dark hover:text-olive"
        >
          Sitter board <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </header>

      <div className="flex gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {sitterNeeds.map((request) => (
          <Link
            key={request.id}
            href={`/sitter-board/${request.id}`}
            className="flex w-56 shrink-0 flex-col overflow-hidden rounded-20 border border-line bg-white transition hover:-translate-y-0.5 hover:shadow-card"
          >
            <span className="relative block aspect-[4/3] bg-sage-soft">
              {request.pet.imageUrl ? (
                <Image
                  unoptimized
                  src={request.pet.imageUrl}
                  alt=""
                  fill
                  sizes="224px"
                  className="object-cover"
                />
              ) : (
                <span className="absolute inset-0 grid place-items-center text-olive-dark">
                  {request.pet.species === "CAT" ? (
                    <Cat size={48} aria-hidden="true" />
                  ) : (
                    <Dog size={48} aria-hidden="true" />
                  )}
                </span>
              )}
              <em className="absolute top-2.5 left-2.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-brown not-italic">
                {dateLabel(request.startAt)}
              </em>
            </span>

            {/* Text */}
            <span className="flex flex-col gap-0.5 px-3.5 pt-3 pb-3.5 text-left">
              <strong className="text-[15px] text-brown">
                {request.pet.name}
              </strong>
              <span className="truncate text-[13px] text-brown-2">
                {request.title}
              </span>
              <span className="mt-1 flex items-center gap-1 text-xs text-muted">
                <MapPin size={13} aria-hidden="true" />
                {request.areaName}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
