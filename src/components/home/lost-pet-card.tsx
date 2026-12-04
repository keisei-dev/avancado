import Link from "next/link";
import Image from "next/image";

type LostPetCardProps = {
  onSeeAll?: () => void;
  lostPets: {
    id: string;
    caption: string;
    imageUrl: string;
    location: string | null;
  }[];
};

export default function LostPetCard({ lostPets, onSeeAll }: LostPetCardProps) {
  if (lostPets.length === 0) return null;

  return (
    <section className="rounded-20 border border-line bg-white p-4">
      <header className="mb-3 flex items-center justify-between">
        <h2 className="text-sm font-bold">Lost pets nearby</h2>
        {onSeeAll ? (
          <button
            type="button"
            onClick={onSeeAll}
            className="text-xs font-semibold text-olive-dark hover:text-olive"
          >
            See all
          </button>
        ) : (
          <Link
            href="/community"
            className="text-xs font-semibold text-olive-dark hover:text-olive"
          >
            See all
          </Link>
        )}
      </header>

      {lostPets.map((post) => (
        <Link
          key={post.id}
          href={`/community/${post.id}`}
          className="flex items-center gap-3 border-t border-line py-3"
        >
          <Image
            unoptimized
            src={post.imageUrl}
            alt=""
            width={44}
            height={44}
            className="size-11 rounded-full object-cover outline-2 outline-offset-2 outline-coral"
          />
          <span className="min-w-0 flex-1">
            <strong className="block truncate text-xs">{post.caption}</strong>
            <span className="block truncate text-xs text-muted">
              Last seen near {post.location || "Vancouver"}
            </span>
          </span>
          <span className="rounded-full bg-coral-soft px-2 py-1 text-[10px] text-coral">
            Lost
          </span>
        </Link>
      ))}
    </section>
  );
}
