import { Fragment } from "react";
import { connection } from "next/server";
import Image from "next/image";
import Link from "next/link";
import { MessageButton } from "@/components/sitter-board/message-button";
import {
  Activity,
  ArrowLeft,
  Calendar,
  ChevronRight,
  CircleCheck,
  Clock,
  Heart,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import { ApplicantList } from "@/components/sitter-board/applicant-list";
import { ApplicationAction } from "@/components/sitter-board/application-buttons";
import { DeleteRequestButton } from "@/components/sitter-board/owner-actions";
import { ReportRequestButton } from "@/components/sitter-board/report-request-button";
import { PetAvatars, PetSpecies } from "@/components/sitter-board/pet-badges";
import { PetSwitcher } from "@/components/sitter-board/pet-switcher";
import { SitterMini } from "@/components/sitter-board/sitter-mini";
import {
  dayKey,
  firstName,
  hasStarted,
  hoursLabel,
  statsLine,
  TIME_ZONE,
  timeAgo,
  timeFormat,
} from "@/lib/sitter-board/format";
import { getSitterStats } from "@/lib/sitter-board/stats";
import { petNames, requestPets } from "@/lib/sitter-board/pets";
import type { Pet } from "@/generated/prisma/client";
import { Avatar } from "@/components/ui/avatar";
import { buttonClass } from "@/components/ui/button";
import { getCurrentMember, isAdminMember } from "@/lib/auth/member";
import { getSitterRequestDetail } from "./actions";

export const instant = false;

interface PageProps {
  params: Promise<{ requestId: string }>;
}

// DOG -> Dog
function titleCase(value: string) {
  return value.charAt(0) + value.slice(1).toLowerCase();
}

function AsideStatus({ children }: { children: string }) {
  return (
    <p className="rounded-12 bg-ivory px-4 py-3.5 text-center text-sm font-semibold text-muted">
      {children}
    </p>
  );
}

function petAge(birthDate: Date | null) {
  if (!birthDate) return "N/A";
  const years = Math.floor(
    (new Date().getTime() - new Date(birthDate).getTime()) /
      (365.25 * 24 * 3600 * 1000),
  );
  return years > 0
    ? `${years} ${years === 1 ? "year" : "years"}`
    : "Less than a year";
}

export default async function SitterDetailPage({ params }: PageProps) {
  await connection();

  const { requestId } = await params;

  const [result, member] = await Promise.all([
    getSitterRequestDetail(requestId),
    getCurrentMember(),
  ]);

  if (!result.success || !result.data) {
    return (
      <div className="p-8 text-center text-coral">
        {result.error || "An error occurred while loading the details."}
      </div>
    );
  }

  const req = result.data;
  const pet = req.pet;
  const pets = requestPets(req.pet, req.pets);
  const names = petNames(pets.map((p) => p.name));
  const isAdmin = member ? isAdminMember(member) : false;
  const isMine = member?.id === req.authorId;

  const start = new Date(req.startAt);
  const end = new Date(req.endAt);
  const sameDay = dayKey(start) === dayKey(end);
  const shortDate = (d: Date) =>
    d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      timeZone: TIME_ZONE,
    });
  const longDate = (d: Date) =>
    d.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      timeZone: TIME_ZONE,
    });
  const dateParts = sameDay
    ? [longDate(start)]
    : [`${longDate(start)} –`, longDate(end)];
  const applicantCount = req.applications.length;
  const myApplication = member
    ? req.applications.find((a) => a.applicantId === member.id)
    : undefined;

  const stats = isMine
    ? await getSitterStats(req.applications.map((a) => a.applicantId))
    : {};
  const matched = req.applications.find((a) => a.status === "ACCEPTED");
  const sendMessageClass = buttonClass({
    variant: "secondary",
    size: "sm",
    className: "rounded-12! border-olive! text-olive-dark",
  });

  const applicants = req.applications.map((a) => ({
    id: a.id,
    userId: a.applicant.id,
    name: a.applicant.name,
    image: a.applicant.image,
    isVerified: a.applicant.isVerified,
    message: a.message,
    appliedLabel: `Applied ${shortDate(a.createdAt)}`,
    // On an OPEN request, REJECTED means this sitter's match was cancelled
    cancelled: req.status === "OPEN" && a.status === "REJECTED",
    stats: stats[a.applicantId],
  }));

  const startTime = start.toLocaleTimeString("en-US", timeFormat);
  const endTime = end.toLocaleTimeString("en-US", timeFormat);
  const when = sameDay
    ? `${longDate(start)} from ${startTime} – ${endTime}`
    : `from ${longDate(start)}, ${startTime} to ${longDate(end)}, ${endTime}`;

  const started = hasStarted(start);
  const acceptingApplications = req.status === "OPEN" && !started;

  const closedText =
    myApplication?.status === "REJECTED"
      ? "Your application was not selected"
      : req.status === "OPEN" && started
        ? "This request has already started"
        : req.status === "DONE"
          ? "This sitting is complete"
          : req.status === "CANCELLED"
            ? "This request was cancelled"
            : "This request has been matched";

  const facts = [
    // Short month so it fits the small box on phones
    {
      icon: Calendar,
      label: "Date",
      parts: sameDay
        ? [shortDate(start)]
        : [`${shortDate(start)} –`, shortDate(end)],
    },
    {
      icon: Clock,
      label: "Time",
      parts: [`${startTime} –`, endTime],
    },
    {
      icon: Activity,
      label: "Duration",
      parts: [req.durationMinutes ? hoursLabel(req.durationMinutes) : "N/A"],
    },
    { icon: MapPin, label: "Location", parts: [req.areaName] },
  ];

  return (
    <main className="mx-auto w-full max-w-[1200px] px-7 py-12">
      <Link
        href="/sitter-board"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-brown-2 hover:text-brown transition-colors"
      >
        <ArrowLeft size={17} aria-hidden="true" />
        Back to sitter board
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-6 items-start">
        <div className="min-w-0">
          {/* Main card */}
          <article className="bg-white rounded-2xl border border-line shadow-card overflow-hidden">
            <div className="relative w-full h-[360px] bg-ivory">
              {pet.imageUrl ? (
                <Image
                  src={pet.imageUrl}
                  alt={pet.name}
                  fill
                  sizes="(min-width: 1024px) 800px, 100vw"
                  className="object-cover"
                  priority
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted text-sm">
                  No Pet Image
                </div>
              )}
            </div>

            <div className="p-8">
              <div className="flex items-center justify-between gap-4 mb-3">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-olive-dark">
                  <Heart size={13} aria-hidden="true" />
                  Community help request
                </span>
                <span className="text-xs text-muted">
                  Posted {timeAgo(new Date(req.createdAt))}
                </span>
              </div>

              <h1
                className={`text-[30px] font-display font-bold tracking-[-0.02em] leading-[1.2] text-brown wrap-break-word ${
                  pets.length > 1 ? "mb-3" : "mb-6"
                }`}
              >
                {req.title}
              </h1>
              {/* Only for more pets. One pet is already in the photo and the side card. */}
              {pets.length > 1 && (
                <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span className="flex items-center gap-2 text-[15px] font-semibold text-brown">
                    <PetAvatars pets={pets} size={28} />
                    {names}
                  </span>
                  <PetSpecies pets={pets} />
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
                {facts.map(({ icon: Icon, label, parts }) => (
                  <div
                    key={label}
                    className="flex items-center gap-2.5 rounded-16 bg-ivory px-3 py-3"
                  >
                    <Icon
                      size={18}
                      className="shrink-0 text-olive"
                      aria-hidden="true"
                    />
                    <div className="min-w-0">
                      <span className="block text-xs text-muted">{label}</span>
                      <span className="block text-sm font-semibold leading-snug text-brown">
                        {/* Space outside the span so the parts can wrap */}
                        {parts.map((part, i) => (
                          <Fragment key={i}>
                            {i > 0 && " "}
                            <span className="whitespace-nowrap">{part}</span>
                          </Fragment>
                        ))}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <h2 className="text-lg font-display font-bold text-brown mb-2">
                About the care request
              </h2>
              <p className="text-[15px] text-brown-2 whitespace-pre-line wrap-break-word leading-relaxed mb-8">
                {req.description}
              </p>

              {isMine && req.status === "MATCHED" && matched && (
                <div className="mb-6">
                  <SitterMini
                    name={matched.applicant.name}
                    image={matched.applicant.image}
                    verified={matched.applicant.isVerified}
                    label="Selected sitter"
                    stats={statsLine(stats[matched.applicantId])}
                    action={
                      <MessageButton
                        requestId={req.id}
                        applicantId={matched.applicantId}
                        className={sendMessageClass}
                      >
                        <MessageCircle size={14} aria-hidden="true" />
                        Send message
                      </MessageButton>
                    }
                  />
                </div>
              )}

              {isAdmin ||
              (isMine && req.status === "CANCELLED") ? null : isMine ? (
                <DeleteRequestButton
                  requestId={req.id}
                  title={req.title}
                  applicantCount={applicantCount}
                />
              ) : (
                <ReportRequestButton
                  requestId={req.id}
                  signedIn={Boolean(member)}
                  isOwn={isMine}
                />
              )}
            </div>
          </article>

          {isMine && (
            <ApplicantList
              open={req.status === "OPEN"}
              requestId={req.id}
              petName={names}
              dateLabel={dateParts.join(" ")}
              applicants={applicants}
            />
          )}
        </div>

        {/* Pet + action card */}
        <aside className="min-w-0 space-y-4 lg:sticky lg:top-24">
          {/* New request, start again from the first pet */}
          <PetSwitcher key={req.id} names={pets.map((p) => p.name)}>
            {pets.map((p) => (
              <PetInfo
                key={p.id}
                pet={p}
                emptyNote={
                  isMine
                    ? "You haven't added care notes yet."
                    : `${req.author.name} hasn't added care notes yet.`
                }
              />
            ))}
          </PetSwitcher>

          <div className="bg-white rounded-2xl border border-line shadow-card p-6">
            <dl className="text-sm mb-4">
              <div className="flex items-center justify-between pb-3">
                <dt className="text-muted">Applicants</dt>
                <dd className="font-semibold text-brown">
                  {applicantCount}{" "}
                  {applicantCount === 1 ? "neighbour" : "neighbours"}
                </dd>
              </div>
            </dl>

            <Link
              href={`/profile/${req.author.id}`}
              className="flex items-center gap-3 rounded-2xl border border-line px-4 py-3 mb-4 hover:border-beige transition-colors"
            >
              <Avatar name={req.author.name} src={req.author.image} size="md" />
              <div className="min-w-0 flex-1">
                <span className="block text-xs text-muted">Posted by</span>
                <span className="block font-semibold text-brown truncate">
                  {req.author.name}
                  {isMine && " (you)"}
                </span>
              </div>
              <ChevronRight
                size={18}
                className="text-muted"
                aria-hidden="true"
              />
            </Link>

            {isAdmin ? null : isMine && req.status === "OPEN" ? (
              <a
                href="#applicants"
                className={buttonClass({
                  variant: "primary",
                  size: "md",
                  className: "w-full",
                })}
              >
                Review applicants ({applicantCount})
              </a>
            ) : isMine && req.status === "MATCHED" && matched ? (
              <MessageButton
                requestId={req.id}
                applicantId={matched.applicantId}
                className={buttonClass({
                  variant: "primary",
                  size: "md",
                  className: "w-full",
                })}
              >
                <MessageCircle size={17} aria-hidden="true" />
                Message {firstName(matched.applicant.name)}
              </MessageButton>
            ) : isMine && req.status === "DONE" ? (
              <p className="flex items-center justify-center gap-2 rounded-12 bg-success-soft px-4 py-3.5 text-sm font-semibold text-success">
                <CircleCheck size={16} aria-hidden="true" />
                Sitting completed
              </p>
            ) : isMine ? (
              <AsideStatus>{closedText}</AsideStatus>
            ) : !member && acceptingApplications ? (
              <>
                <Link
                  href="/login"
                  className={buttonClass({
                    variant: "primary",
                    size: "md",
                    className: "w-full",
                  })}
                >
                  Apply
                </Link>
                <p className="mt-3 flex items-center justify-center gap-1.5 text-sm text-muted">
                  <ShieldCheck
                    size={15}
                    className="text-olive"
                    aria-hidden="true"
                  />
                  Log in to offer your help.
                </p>
              </>
            ) : member &&
              acceptingApplications &&
              (!myApplication || myApplication.status === "PENDING") ? (
              <ApplicationAction
                applied={!!myApplication}
                requestId={req.id}
                petName={names}
                species={pets.map((p) => p.species)}
                vaccinated={pets.every((p) => p.isVaccinated)}
                when={when}
                areaName={req.areaName}
                note={
                  !member.isVerified && (
                    <p className="mt-3 flex items-start gap-1.5 text-sm text-muted">
                      <ShieldCheck
                        size={15}
                        className="mt-0.5 shrink-0 text-olive"
                        aria-hidden="true"
                      />
                      <span>
                        Optional: owners often pick neighbours with a verified
                        badge.{" "}
                        <Link
                          href="/profile/me/verification"
                          className="font-semibold text-olive-dark hover:underline"
                        >
                          Get verified
                        </Link>
                      </span>
                    </p>
                  )
                }
              />
            ) : myApplication?.status === "ACCEPTED" &&
              req.status === "MATCHED" ? (
              <MessageButton
                requestId={req.id}
                className={buttonClass({
                  variant: "primary",
                  size: "md",
                  className: "w-full",
                })}
              >
                <MessageCircle size={17} aria-hidden="true" />
                Send message
              </MessageButton>
            ) : (
              <AsideStatus>{closedText}</AsideStatus>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}

function PetInfo({ pet, emptyNote }: { pet: Pet; emptyNote: string }) {
  const facts = [
    pet.gender !== "UNKNOWN" ? titleCase(pet.gender) : null,
    pet.isNeutered ? (pet.gender === "FEMALE" ? "Spayed" : "Neutered") : null,
  ].filter(Boolean);

  return (
    <section className="h-full bg-white rounded-2xl border border-line shadow-card p-6">
      <div className="flex items-center gap-4 pb-5 border-b border-line">
        <div className="relative size-[72px] shrink-0 rounded-16 overflow-hidden bg-ivory">
          {pet.imageUrl && (
            <Image
              src={pet.imageUrl}
              alt=""
              fill
              sizes="72px"
              className="object-cover"
            />
          )}
        </div>
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
            Meet
          </span>
          <h2 className="text-[22px] font-display font-bold text-brown leading-tight">
            {pet.name}
          </h2>
          <p className="text-sm text-brown-2">{titleCase(pet.species)}</p>
        </div>
      </div>

      <dl className="text-sm">
        <div className="flex items-center justify-between py-3 border-b border-line">
          <dt className="text-muted">Breed</dt>
          <dd className="font-semibold text-brown">{pet.breed || "N/A"}</dd>
        </div>
        <div className="flex items-center justify-between py-3 border-b border-line">
          <dt className="text-muted">Age</dt>
          <dd className="font-semibold text-brown">{petAge(pet.birthDate)}</dd>
        </div>
        <div className="flex items-center justify-between py-3 border-b border-line">
          <dt className="text-muted">Weight</dt>
          <dd className="font-semibold text-brown">
            {pet.weight ? `${Number(pet.weight)} kg` : "N/A"}
          </dd>
        </div>
        <div className="flex items-center justify-between py-3">
          <dt className="text-muted">Vaccinated</dt>
          <dd>
            {pet.isVaccinated ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-success-soft text-success">
                <ShieldCheck size={14} aria-hidden="true" />
                Vaccinated
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-soft text-amber-ink">
                <ShieldCheck size={14} aria-hidden="true" />
                Not vaccinated yet
              </span>
            )}
          </dd>
        </div>
      </dl>

      <div className="rounded-2xl border border-sage bg-sage-faint p-4 mt-4">
        <h3 className="text-base font-display font-semibold text-brown mb-1">
          About {pet.name}
        </h3>
        {facts.length > 0 && (
          <p className="text-[13px] font-semibold text-olive-dark mb-2">
            {facts.join(" · ")}
          </p>
        )}
        <p className="text-sm text-brown-2 leading-relaxed">
          {pet.notes || emptyNote}
        </p>
      </div>
    </section>
  );
}
