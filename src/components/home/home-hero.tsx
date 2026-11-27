import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { PawPrint, Flag } from "lucide-react";


type HeroProps = {
    name: string | null; // null = logged out
    heroPet: { name: string; species: "DOG" | "CAT"; imageUrl: string | null } | null;
    lostCount: number;
    openRequests: number;
};

export default function Hero({ name, heroPet, lostCount, openRequests }: HeroProps) {
    const loggedIn = name !== null;

    // Vancouver Time
    const hour = Number(
        new Date().toLocaleString("en-CA", {
            hour: "numeric",
            hour12: false,
            timeZone: "America/Vancouver",
        }),
    );
    const time = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";

    const PET_LINES = {
        DOG: { morning: "Woof! Good morning! Is it walk time yet?", afternoon: "You’re here! Ball? Ball? Ball?", evening: "Woof… long day? Let’s chill together." },
        CAT: { morning: "Meow. You’re up. My bowl looks a little empty.", afternoon: "Meow. I was napping. Carry on.", evening: "Meow. Lap time. You may pet me now." },
    };

    return (
        <section className="grid overflow-hidden rounded-[28px] bg-sage-soft md:grid-cols-2">
            <div className="flex flex-col items-start justify-center p-6 sm:p-12">
                <span className="text-[13px] font-semibold text-olive-dark">
                    Vancouver’s pet community
                </span>
                <h1 className="mt-2.5 font-display text-4xl font-bold leading-tight">
                    {loggedIn
                        ? `Good ${time}, ${name.split(" ")[0]}`
                        : "Happy pets, better neighbourhoods."}
                </h1>

                {loggedIn ? (
                    <div className="mt-4">
                        <p className="text-xs font-semibold tracking-[0.06em] text-olive-dark uppercase">
                            Today in your neighbourhood
                        </p>

                        {lostCount === 0 && openRequests === 0 ? (
                            <p className="mt-2 text-[17px] text-brown-2">
                                It’s a quiet day in the neighbourhood. 🌿
                            </p>
                        ) : (
                            <ul className="mt-2 flex flex-col gap-1.5 text-[16px] text-brown-2">
                                {lostCount > 0 && (
                                    <li className="flex items-center gap-2">
                                        <Flag size={16} aria-hidden="true" className="text-coral" />
                                        {lostCount} lost {lostCount === 1 ? "pet" : "pets"} nearby
                                    </li>
                                )}
                                {openRequests > 0 && (
                                    <li className="flex items-center gap-2">
                                        <PawPrint size={16} aria-hidden="true" className="text-olive" />
                                        {openRequests} {openRequests === 1 ? "pet needs" : "pets need"} a sitter
                                    </li>
                                )}
                            </ul>
                        )}
                    </div>
                ) : (
                    <p className="mt-3.5 max-w-md text-[17px] text-brown-2">
                        Meet the pets next door, find a trusted sitter nearby, and help bring lost
                        pets home.
                    </p>
                )}

                <div className="mt-7 flex flex-wrap gap-2.5">
                    {loggedIn ? (
                        <>
                            <Link href="/sitter-board" className={buttonClass({})}>Find a sitter</Link>
                            <Link href="/community" className={buttonClass({ variant: "secondary" })}>Share a moment</Link>
                        </>
                    ) : (
                        <>
                            <Link href="/signup" className={buttonClass({})}>Join Avancado</Link>
                            <Link href="/community" className={buttonClass({ variant: "secondary" })}>Browse the community</Link>
                        </>
                    )}
                </div>
            </div>

            {/* Right: photo */}
            <div className="relative min-h-[300px] bg-sage">
                {heroPet?.imageUrl ? (
                    <>
                        <img src={heroPet.imageUrl} alt={heroPet.name} className="absolute inset-0 size-full object-cover" />
                        <p className="absolute right-5 bottom-5 left-5 max-w-sm rounded-[18px] bg-white/95 px-4 py-3 text-[15px] text-brown shadow-card">
                            <span className="block text-xs font-bold text-olive-dark">{heroPet.name} says</span>
                            “{PET_LINES[heroPet.species][time]}”
                        </p>
                    </>
                ) : loggedIn ? (
                    <Link
                        href="/my-pets"
                        className="absolute inset-5 grid place-content-center justify-items-center gap-1.5 rounded-[22px] border-2 border-dashed border-olive-soft bg-sage-faint text-olive-dark"
                    >
                        <PawPrint size={30} aria-hidden="true" />
                        <strong className="text-base text-brown">Add your pet</strong>
                        <small className="text-[13px] text-brown-2">They’ll say hello here every day.</small>
                    </Link>
                ) : null}
            </div>
        </section>
    );
}