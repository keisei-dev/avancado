import Link from "next/link";
import { Cat, Dog } from "lucide-react";


type PetLivingProps = {
    pets: {
        id: string;
        name: string;
        species: "DOG" | "CAT";
        imageUrl: string | null;
        owner: { id: string; name: string };
    }[];
    loggedIn: boolean; // true = a member is visiting
};

export default function PetLivingCard({ pets, loggedIn }: PetLivingProps) {
    if (pets.length === 0) return null;


    return (
        <section>
            <header className="mb-3">
                <h2 className="text-xl font-bold">Meet the neighbours</h2>
                <p className="text-sm text-muted">                {loggedIn
                    ? "More posts, more visibility! Let's share your moments with the community."
                    : "Want your pets to be featured in the community? Join us and start sharing!"}
                </p>
            </header>

            <div className="flex gap-4 overflow-x-auto py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {pets.map((pet) => (
                    <Link
                        key={pet.id}
                        href={`/profile/${pet.owner.id}`}
                        className="flex w-18 shrink-0 flex-col items-center gap-1.5 text-center"
                    >
                        {pet.imageUrl ? (
                            <img src={pet.imageUrl} alt="" className="size-16 rounded-full object-cover outline-2 outline-offset-2 outline-olive" />
                        ) : (
                            <span className="grid size-16 place-items-center rounded-full bg-sage-soft text-olive-dark">
                                {pet.species === "CAT" ? <Cat size={28} /> : <Dog size={28} />}
                            </span>
                        )}
                        <strong className="w-full truncate text-sm">{pet.name}</strong>
                    </Link>
                ))}
            </div>
        </section>
    );
}