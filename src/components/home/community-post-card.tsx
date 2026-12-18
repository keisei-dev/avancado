import Link from "next/link";
import Image from "next/image";
import { ArrowRight, PawPrint } from "lucide-react";

type CommunityPostCardProps = {
  communityPosts: {
    id: string;
    caption: string;
    imageUrl: string;
    location: string | null;
    type: "GENERAL" | "LOST_PET";
    status: "ACTIVE" | "FOUND" | "HIDDEN";
    likeCount: number;
    author: { name: string; image: string | null };
  }[];
};

export default function CommunityPostCard({
  communityPosts,
}: CommunityPostCardProps) {
  if (communityPosts.length === 0) return null;

  return (
    <section>
      <header className="mb-3 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">From the community</h2>
          <p className="text-sm text-muted">
            Everyday moments and alerts from neighbours
          </p>
        </div>
        <Link
          href="/community"
          className="flex shrink-0 items-center gap-1 text-sm font-semibold text-olive-dark hover:text-olive"
        >
          Community <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </header>

      <div className="flex gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {communityPosts.map((post) => {
          const isLost = post.type === "LOST_PET" && post.status === "ACTIVE";
          const firstName = post.author.name.split(" ")[0];

          return (
            <Link
              key={post.id}
              href={`/community/${post.id}`}
              className="group relative aspect-square w-56 shrink-0 overflow-hidden rounded-20 bg-sage-soft"
            >
              <Image
                unoptimized
                src={post.imageUrl}
                alt=""
                fill
                sizes="224px"
                className="object-cover transition duration-500 group-hover:scale-105"
              />

              <span className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent" />

              {isLost && (
                <em className="absolute top-3 left-3 rounded-full bg-coral px-3 py-1 text-xs font-bold text-white not-italic">
                  Lost pet
                </em>
              )}

              <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 text-sm font-semibold text-white">
                <span className="truncate">
                  {firstName}
                  {post.location && ` · ${post.location}`}
                </span>
                <span className="flex shrink-0 items-center gap-1">
                  <PawPrint size={15} aria-hidden="true" />
                  {post.likeCount}
                  <span className="sr-only">paws</span>
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
