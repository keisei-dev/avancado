import Image from "next/image";
import { Cat, Dog } from "lucide-react";
import type { Species } from "@/generated/prisma/client";

export function PetAvatars({
  pets,
  size = 24,
}: {
  pets: { id: string; imageUrl: string | null }[];
  size?: number;
}) {
  return (
    <span className="inline-flex -space-x-2 align-middle">
      {pets.map((pet) => (
        <span
          key={pet.id}
          style={{ width: size, height: size }}
          className="relative inline-block shrink-0 overflow-hidden rounded-full bg-ivory ring-2 ring-white"
        >
          {pet.imageUrl && (
            <Image
              src={pet.imageUrl}
              alt=""
              fill
              sizes={`${size}px`}
              className="object-cover"
            />
          )}
        </span>
      ))}
    </span>
  );
}

const SPECIES = [
  { key: "DOG", Icon: Dog, one: "dog", many: "dogs" },
  { key: "CAT", Icon: Cat, one: "cat", many: "cats" },
] as const;

// "2 cats", or just the icon and the number when compact
export function PetSpecies({
  pets,
  compact = false,
}: {
  pets: { species: Species }[];
  compact?: boolean;
}) {
  const groups = SPECIES.map((item) => ({
    ...item,
    count: pets.filter((pet) => pet.species === item.key).length,
  })).filter((item) => item.count > 0);

  if (compact) {
    return (
      <span className="inline-flex items-center gap-2 align-middle">
        {groups.map(({ key, Icon, count, one, many }) => (
          <span key={key} className="inline-flex items-center gap-0.5">
            <Icon size={14} aria-hidden="true" />
            {count}
            <span className="sr-only">{count === 1 ? one : many}</span>
          </span>
        ))}
      </span>
    );
  }

  return (
    <>
      {groups.map(({ key, Icon, count, one, many }) => (
        <span
          key={key}
          className="inline-flex items-center gap-1.5 rounded-full bg-ivory px-2.5 py-1 text-[13px] font-semibold text-brown-2"
        >
          <Icon size={15} aria-hidden="true" />
          {count} {count === 1 ? one : many}
        </span>
      ))}
    </>
  );
}
