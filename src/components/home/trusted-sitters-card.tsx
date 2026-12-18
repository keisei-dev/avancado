import Link from "next/link";
import { ChevronRight, Star } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";

type TrustedSittersCardProps = {
  sitters: {
    id: string;
    name: string;
    image: string | null;
    rating: number;
    sits: number;
  }[];
};

export default function TrustedSittersCard({
  sitters,
}: TrustedSittersCardProps) {
  return (
    <section className="rounded-20 border border-line bg-white p-4">
      <header className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-bold">Trusted sitters</h2>
        <Link
          href="/sitter-board"
          className="text-xs font-semibold text-olive-dark hover:text-olive"
        >
          Board
        </Link>
      </header>

      {sitters.length ? (
        sitters.map((sitter) => (
          <Link
            key={sitter.id}
            href={`/profile/${sitter.id}`}
            className="flex items-center gap-3 border-t border-line py-3"
          >
            <Avatar name={sitter.name} src={sitter.image} verified />
            <span className="min-w-0 flex-1">
              <strong className="block text-xs">
                {sitter.name.split(" ")[0]}
              </strong>
              <span className="flex items-center gap-1 text-xs text-muted">
                <Star fill="currentColor" size={11} className="text-star" />
                {sitter.rating.toFixed(1)} · {sitter.sits} sits
              </span>
            </span>
            <ChevronRight size={16} />
          </Link>
        ))
      ) : (
        <p className="text-xs text-muted">
          Meet local helpers on the Sitter board.
        </p>
      )}
    </section>
  );
}
