import type { ButtonHTMLAttributes } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Eye, EyeOff, Flag } from "lucide-react";
import { RequestStatus } from "@/generated/prisma/client";
import {
  hideSitterRequest,
  restoreSitterRequest,
} from "@/app/admin/(protected)/sitter-requests/actions";
import { RelativePostedAt } from "@/components/admin/community-controls";
import { AdminRangePills } from "@/components/admin/range-pills";
import {
  DeleteSitterRequestButton,
  SitterRequestActionForm,
  SitterRequestsToastProvider,
  ViewSitterRequestButton,
} from "@/components/admin/sitter-requests-controls";
import { UsersPerPageSelect } from "@/components/admin/users-controls";
import { EmptyState } from "@/components/ui/empty-state";
import { AdminSearchField } from "@/components/admin/admin-search-field";
import {
  formatSittingDate,
  requestStatusLabel,
  shortRequestId,
  sitterListHref,
  type AdminSitterFilter,
  type AdminSitterListResult,
  type AdminSitterRange,
} from "@/lib/admin/sitter-requests";
import { cn } from "@/lib/cn";

const FILTERS: { id: AdminSitterFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "reported", label: "Reported" },
  { id: "open", label: "Open" },
  { id: "matched", label: "Matched" },
  { id: "done", label: "Done" },
  { id: "hidden", label: "Hidden" },
];

type SitterRequestsBoardProps = {
  list: AdminSitterListResult;
  q: string;
  filter: AdminSitterFilter;
  range: AdminSitterRange;
  from?: string;
  to?: string;
};

const PILL_BADGE =
  "inline-flex min-h-6 items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold leading-none";

function ActionButton({
  children,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="submit"
      className={cn(
        "inline-flex h-8 items-center gap-1.5 rounded-10 border border-line bg-white px-2.5 text-[12px] font-medium text-brown-2 outline-none hover:bg-ivory focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-45",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

function StatusBadge({ status }: { status: RequestStatus }) {
  const label = requestStatusLabel(status);
  return (
    <span
      className={cn(
        PILL_BADGE,
        status === RequestStatus.OPEN
          ? "bg-success-soft text-success"
          : status === RequestStatus.MATCHED
            ? "bg-sage-soft text-olive-hover"
            : status === RequestStatus.DONE
              ? "bg-sky-soft text-sky-ink"
              : "bg-cream text-muted",
      )}
    >
      {label}
    </span>
  );
}

type SitterRequestRow = AdminSitterListResult["requests"][number];

// Taller buttons on touch layouts; the table keeps the compact desktop size
const CARD_TAP = "[&_button]:min-h-10 [&_button]:px-3.5";

function ownerName(request: SitterRequestRow) {
  return request.author.name.trim() || "Member";
}

function OwnerAvatar({ owner }: { owner: string }) {
  return (
    <span
      aria-hidden="true"
      className="grid size-8 shrink-0 place-items-center rounded-full bg-sage text-sm font-semibold text-olive"
    >
      {(owner.split(/\s+/)[0]?.[0] ?? "?").toUpperCase()}
    </span>
  );
}

function ReportBadge({ request }: { request: SitterRequestRow }) {
  const reportCount = request.openReports.length;
  if (reportCount === 0) return null;
  const reportReason = request.openReports[0]?.reason;
  return (
    <span
      className={cn(PILL_BADGE, "mt-1.5 max-w-full bg-coral-soft text-coral")}
    >
      <Flag size={12} strokeWidth={2.4} aria-hidden="true" />
      <span className="min-w-0 truncate">
        {reportCount === 1 ? "1 report" : `${reportCount} reports`}
        {reportReason ? ` · ${reportReason}` : ""}
      </span>
    </span>
  );
}

function RequestActions({ request }: { request: SitterRequestRow }) {
  const hidden = request.status === RequestStatus.HIDDEN;
  return (
    <>
      <ViewSitterRequestButton request={request} />
      {hidden ? (
        <SitterRequestActionForm
          action={restoreSitterRequest}
          message="Request is visible again."
        >
          <input type="hidden" name="requestId" value={request.id} />
          <ActionButton aria-label={`Unhide request ${request.title}`}>
            <Eye size={15} aria-hidden="true" />
            Unhide
          </ActionButton>
        </SitterRequestActionForm>
      ) : (
        <SitterRequestActionForm
          action={hideSitterRequest}
          message="Request hidden."
        >
          <input type="hidden" name="requestId" value={request.id} />
          <ActionButton aria-label={`Hide request ${request.title}`}>
            <EyeOff size={15} aria-hidden="true" />
            Hide
          </ActionButton>
        </SitterRequestActionForm>
      )}
      <DeleteSitterRequestButton requestId={request.id} />
    </>
  );
}

// Below lg the table becomes a card list, so titles and actions never clip
function RequestCard({ request }: { request: SitterRequestRow }) {
  const owner = ownerName(request);
  return (
    <li className="flex min-w-0 flex-col gap-3 rounded-16 border border-line bg-white p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-bold text-brown" title={request.id}>
          {shortRequestId(request.id)}
        </span>
        <StatusBadge status={request.status} />
      </div>
      <div className="min-w-0">
        <p className="line-clamp-2 text-sm leading-6 font-semibold break-words text-brown">
          {request.title}
        </p>
        <ReportBadge request={request} />
      </div>
      <div className="flex min-w-0 items-center gap-2">
        <OwnerAvatar owner={owner} />
        <p className="min-w-0 text-sm break-words text-brown-2">{owner}</p>
      </div>
      <dl className="grid grid-cols-2 gap-2 text-[13px]">
        <div className="rounded-12 bg-ivory px-3 py-2">
          <dt className="text-muted">Posted</dt>
          <dd className="font-semibold text-brown">
            <RelativePostedAt at={request.createdAt} />
          </dd>
        </div>
        <div className="rounded-12 bg-ivory px-3 py-2">
          <dt className="text-muted">Sitting date</dt>
          <dd className="font-semibold text-brown">
            {formatSittingDate(request.startAt)}
          </dd>
        </div>
      </dl>
      <div className={cn("mt-auto flex flex-wrap gap-2", CARD_TAP)}>
        <RequestActions request={request} />
      </div>
    </li>
  );
}

export function SitterRequestsBoard({
  list,
  q,
  filter,
  range,
  from: rangeFrom,
  to: rangeTo,
}: SitterRequestsBoardProps) {
  const from = list.total === 0 ? 0 : (list.page - 1) * list.perPage + 1;
  const to = Math.min(list.page * list.perPage, list.total);
  const hrefOpts = {
    q,
    filter,
    range,
    from: rangeFrom,
    to: rangeTo,
    perPage: list.perPage,
  };

  return (
    <SitterRequestsToastProvider>
      <div>
        <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
          <div className="min-w-0">
            <h1 className="font-display text-[30px] font-bold tracking-tight text-brown">
              Sitter Requests Moderation
            </h1>
            <p className="mt-1 max-w-[640px] text-sm leading-6 text-muted">
              Review and manage sitter request posts.
            </p>
          </div>
          <AdminRangePills
            range={range}
            from={rangeFrom}
            to={rangeTo}
            options={[
              { id: "all", label: "All time" },
              { id: "7d", label: "Last 7 days" },
              { id: "30d", label: "Last 30 days" },
            ]}
            hrefs={{
              all: sitterListHref({
                q,
                filter,
                range: "all",
                perPage: list.perPage,
              }),
              "7d": sitterListHref({
                q,
                filter,
                range: "7d",
                perPage: list.perPage,
              }),
              "30d": sitterListHref({
                q,
                filter,
                range: "30d",
                perPage: list.perPage,
              }),
            }}
            clearHref={sitterListHref({
              q,
              filter,
              range: "all",
              perPage: list.perPage,
            })}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-2.5">
          <div className="w-full sm:w-auto sm:max-w-[360px] sm:min-w-[240px] sm:flex-[1_1_280px]">
            <AdminSearchField
              pathname="/admin/sitter-requests"
              label="Search by title, owner, area or ID"
              placeholder="Search by title, owner, area or ID"
              defaultValue={q}
              keptParams={{
                filter: filter !== "all" ? filter : undefined,
                range: range !== "all" ? range : undefined,
                from:
                  range === "custom" && rangeFrom && rangeTo
                    ? rangeFrom
                    : undefined,
                to:
                  range === "custom" && rangeFrom && rangeTo
                    ? rangeTo
                    : undefined,
                perPage: list.perPage !== 5 ? String(list.perPage) : undefined,
              }}
            />
          </div>
          <div className="flex min-w-0 flex-[2_1_420px] flex-wrap gap-1.5">
            {FILTERS.map((item) => {
              const selected = filter === item.id;
              const reported = item.id === "reported";
              return (
                <Link
                  key={item.id}
                  href={sitterListHref({ ...hrefOpts, filter: item.id })}
                  aria-current={selected ? "page" : undefined}
                  className={cn(
                    "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-semibold outline-none focus-visible:shadow-focus",
                    selected
                      ? "bg-olive-hover text-white"
                      : reported
                        ? "border border-line-strong bg-white text-coral hover:bg-coral-soft"
                        : "border border-line bg-white text-brown hover:bg-ivory",
                  )}
                >
                  {item.label}
                  <span
                    className={cn(
                      "inline-grid h-[18px] min-w-[18px] place-items-center rounded-full px-1 text-[11px] font-semibold",
                      selected
                        ? "bg-white/20 text-white"
                        : reported
                          ? "bg-coral-soft text-coral"
                          : "bg-cream text-muted",
                    )}
                  >
                    {list.counts[item.id]}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        <section className="mt-4 overflow-hidden rounded-20 border border-line bg-white shadow-admin">
          {list.requests.length === 0 ? (
            <div className="p-4">
              <EmptyState
                title="No requests match this view"
                text="Try another filter, or search by a different title, owner or area."
              />
            </div>
          ) : (
            <>
              <ul className="grid gap-3 bg-ivory/40 p-3 md:grid-cols-2 lg:hidden">
                {list.requests.map((request) => (
                  <RequestCard key={request.id} request={request} />
                ))}
              </ul>
              <div className="hidden overflow-x-auto lg:block">
                {/* Below xl the content area is ~700px, so Posted folds under the title */}
                <table className="w-full text-left xl:table-fixed">
                  <thead>
                    <tr className="border-b border-line bg-ivory text-[11px] font-semibold tracking-[0.08em] text-muted uppercase">
                      <th className="px-4 py-3 font-semibold xl:w-[12%]">
                        Post ID
                      </th>
                      <th className="px-4 py-3 font-semibold xl:w-[18%]">
                        Author / Pet Owner
                      </th>
                      <th className="px-4 py-3 font-semibold xl:w-[28%]">
                        Title
                      </th>
                      <th className="hidden px-4 py-3 font-semibold xl:table-cell xl:w-[12%]">
                        Posted
                      </th>
                      <th className="px-4 py-3 font-semibold xl:w-[12%]">
                        Sitting date
                      </th>
                      <th className="px-4 py-3 font-semibold xl:w-[10%]">
                        Status
                      </th>
                      <th className="px-4 py-3 font-semibold xl:w-[18%]">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.requests.map((request) => {
                      const owner = ownerName(request);
                      return (
                        <tr
                          key={request.id}
                          className="border-b border-line last:border-0 hover:bg-row-hover"
                        >
                          <td className="px-4 py-3.5 align-middle">
                            <span
                              className="text-sm font-bold whitespace-nowrap text-brown"
                              title={request.id}
                            >
                              {shortRequestId(request.id)}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 align-middle">
                            <div className="flex min-w-0 items-center gap-2">
                              <OwnerAvatar owner={owner} />
                              <p className="min-w-0 text-sm leading-5 font-semibold text-brown">
                                {owner}
                              </p>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 align-middle max-xl:w-full max-xl:max-w-0">
                            <p className="line-clamp-2 text-sm leading-6 break-words text-brown-2">
                              {request.title}
                            </p>
                            <p className="mt-0.5 text-[12px] text-muted xl:hidden">
                              Posted <RelativePostedAt at={request.createdAt} />
                            </p>
                            <ReportBadge request={request} />
                          </td>
                          <td className="hidden px-4 py-3.5 align-middle text-sm xl:table-cell">
                            <RelativePostedAt
                              at={request.createdAt}
                              className="text-muted"
                            />
                          </td>
                          <td className="px-4 py-3.5 align-middle text-sm whitespace-nowrap text-brown">
                            {formatSittingDate(request.startAt)}
                          </td>
                          <td className="px-4 py-3.5 align-middle">
                            <StatusBadge status={request.status} />
                          </td>
                          <td className="px-4 py-3.5 align-middle">
                            <div className="flex flex-wrap gap-1.5">
                              <RequestActions request={request} />
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}

          <div className="flex flex-col gap-3 border-t border-line bg-ivory/70 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[13px] text-muted">
              {list.total === 0
                ? "Showing 0 of 0 requests"
                : `Showing ${from}–${to} of ${list.total} requests`}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <UsersPerPageSelect
                value={list.perPage}
                hrefs={{
                  5: sitterListHref({ ...hrefOpts, perPage: 5 }),
                  10: sitterListHref({ ...hrefOpts, perPage: 10 }),
                  25: sitterListHref({ ...hrefOpts, perPage: 25 }),
                }}
              />
              <nav
                aria-label="Pages"
                className="flex flex-wrap items-center gap-1 max-sm:[&>*]:h-10 max-sm:[&>*]:min-w-10"
              >
                {list.page <= 1 ? (
                  <span className="grid h-8 w-8 place-items-center rounded-10 border border-line text-muted opacity-45">
                    <ChevronLeft size={16} aria-hidden="true" />
                    <span className="sr-only">Previous page</span>
                  </span>
                ) : (
                  <Link
                    href={sitterListHref({
                      ...hrefOpts,
                      page: list.page - 1,
                    })}
                    className="grid h-8 w-8 place-items-center rounded-10 border border-line bg-white text-brown outline-none hover:bg-ivory focus-visible:shadow-focus"
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={16} aria-hidden="true" />
                  </Link>
                )}
                {Array.from({ length: list.pageCount }, (_, index) => {
                  const page = index + 1;
                  const current = page === list.page;
                  return (
                    <Link
                      key={page}
                      href={sitterListHref({ ...hrefOpts, page })}
                      aria-current={current ? "page" : undefined}
                      className={cn(
                        "grid h-8 min-w-8 place-items-center rounded-10 px-2 text-[13px] font-semibold outline-none focus-visible:shadow-focus",
                        current
                          ? "bg-olive-hover text-white"
                          : "border border-line bg-white text-brown hover:bg-ivory",
                      )}
                    >
                      {page}
                    </Link>
                  );
                })}
                {list.page >= list.pageCount ? (
                  <span className="grid h-8 w-8 place-items-center rounded-10 border border-line text-muted opacity-45">
                    <ChevronRight size={16} aria-hidden="true" />
                    <span className="sr-only">Next page</span>
                  </span>
                ) : (
                  <Link
                    href={sitterListHref({
                      ...hrefOpts,
                      page: list.page + 1,
                    })}
                    className="grid h-8 w-8 place-items-center rounded-10 border border-line bg-white text-brown outline-none hover:bg-ivory focus-visible:shadow-focus"
                    aria-label="Next page"
                  >
                    <ChevronRight size={16} aria-hidden="true" />
                  </Link>
                )}
              </nav>
            </div>
          </div>
        </section>
      </div>
    </SitterRequestsToastProvider>
  );
}
