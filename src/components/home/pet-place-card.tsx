import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MapPin } from "lucide-react";

type PetPlaceProps = {
  places: {
    id: string;
    name: string;
    imageUrl: string | null;
    address: string;
    category: { name: string };
  }[];
};

export default function PetPlaceCard({ places }: PetPlaceProps) {
  if (places.length === 0) return null;

  return (
    <section>
      <header className="mb-3 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold">Pet-friendly places</h2>
          <p className="text-sm text-muted">
            Parks, cafés and shops neighbours recommend
          </p>
        </div>
        <Link
          href="/map"
          className="flex shrink-0 items-center gap-1 text-sm font-semibold text-olive-dark hover:text-olive"
        >
          Open map <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </header>

      <div className="flex gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {places.map((place) => (
          <Link
            key={place.id}
            href={`/map/${place.id}`}
            className="flex w-56 shrink-0 flex-col overflow-hidden rounded-20 border border-line bg-white transition hover:-translate-y-0.5 hover:shadow-card"
          >
            <span className="relative block aspect-[4/3] bg-sage-soft">
              {place.imageUrl ? (
                <Image
                  unoptimized
                  src={place.imageUrl}
                  alt=""
                  fill
                  sizes="224px"
                  className="object-cover"
                />
              ) : (
                <span className="absolute inset-0 grid place-items-center text-olive-dark">
                  <MapPin size={40} aria-hidden="true" />
                </span>
              )}
              <em className="absolute top-2.5 left-2.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-brown not-italic">
                {place.category.name}
              </em>
            </span>

            {/* Text */}
            <span className="flex flex-col gap-0.5 px-3.5 pt-3 pb-3.5 text-left">
              <strong className="truncate text-[15px] text-brown">
                {place.name}
              </strong>
              <span className="mt-1 flex items-center gap-1 text-xs text-muted">
                <MapPin size={13} aria-hidden="true" className="shrink-0" />
                <span className="truncate">{place.address}</span>
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
