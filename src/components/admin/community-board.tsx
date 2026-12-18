import type { ButtonHTMLAttributes } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Flag,
  Heart,
  PawPrint,
} from "lucide-react";
import { PostStatus } from "@/generated/prisma/client";
import {
  hideCommunityPost,
  restoreCommunityPost,
} from "@/app/admin/(protected)/community/actions";
import {
  DeleteCommunityPostButton,
  RelativePostedAt,
  ViewCommunityPostButton,
} from "@/components/admin/community-controls";
import { AdminRangePills } from "@/components/admin/range-pills";
import { UsersPerPageSelect } from "@/components/admin/users-controls";
import { EmptyState } from "@/components/ui/empty-state";
import { AdminSearchField } from "@/components/admin/admin-search-field";
import {
  communityListHref,
  type AdminCommunityFilter,
  type AdminCommunityListResult,
  type AdminCommunityPost,
  type AdminCommunityRange,
} from "@/lib/admin/community";
import { cn } from "@/lib/cn";

const FILTERS: { id: AdminCommunityFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "reported", label: "Reported" },
  { id: "lost", label: "Lost pets" },
  { id: "hidden", label: "Hidden" },
];

type CommunityBoardProps = {
  list: AdminCommunityListResult;
  q: string;
  filter: AdminCommunityFilter;
  range: AdminCommunityRange;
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

function PostThumb({ post }: { post: AdminCommunityPost }) {
  if (!post.imageUrl) {
    return (
      <span className="grid size-16 place-items-center rounded-12 bg-cream text-muted">
        <PawPrint size={18} aria-hidden="true" />
      </span>
    );
  }
  return (
    // Photos come from Supabase Storage; a plain img avoids next/image host config.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={post.imageUrl}
      alt=""
      className="size-16 rounded-12 object-cover"
    />
  );
}

// Taller buttons on touch layouts; the table keeps the compact desktop size
const CARD_TAP = "[&_button]:min-h-10 [&_button]:px-3.5";

function PostBadges({ post }: { post: AdminCommunityPost }) {
  const hidden = post.status === PostStatus.HIDDEN;
  const reportCount = post.openReports.length;
  const reportReason = post.openReports[0]?.reason;
  if (reportCount === 0 && !hidden) return null;
  return (
    <div className="mt-1.5 flex min-w-0 flex-wrap gap-1">
      {reportCount > 0 ? (
        <span className={cn(PILL_BADGE, "max-w-full bg-coral-soft text-coral")}>
          <Flag size={12} strokeWidth={2.4} aria-hidden="true" />
          <span className="min-w-0 truncate">
            {reportCount === 1 ? "1 report" : `${reportCount} reports`}
            {reportReason ? ` · ${reportReason}` : ""}
          </span>
        </span>
      ) : null}
      {hidden ? (
        <span className={cn(PILL_BADGE, "bg-cream text-muted")}>Hidden</span>
      ) : null}
    </div>
  );
}

function PostActions({ post }: { post: AdminCommunityPost }) {
  const hidden = post.status === PostStatus.HIDDEN;
  const author = post.author.name.trim() || "Member";
  return (
    <>
      <ViewCommunityPostButton post={post} />
      {hidden ? (
        <form action={restoreCommunityPost}>
          <input type="hidden" name="postId" value={post.id} />
          <ActionButton aria-label={`Unhide post by ${author}`}>
            <Eye size={15} aria-hidden="true" />
            Unhide
          </ActionButton>
        </form>
      ) : (
        <form action={hideCommunityPost}>
          <input type="hidden" name="postId" value={post.id} />
          <ActionButton aria-label={`Hide post by ${author}`}>
            <EyeOff size={15} aria-hidden="true" />
            Hide
          </ActionButton>
        </form>
      )}
      <DeleteCommunityPostButton postId={post.id} />
    </>
  );
}

// Below lg the table becomes a card list, so captions and actions never clip
function PostCard({ post }: { post: AdminCommunityPost }) {
  const author = post.author.name.trim() || "Member";
  return (
    <li className="flex min-w-0 flex-col gap-3 rounded-16 border border-line bg-white p-4">
      <div className="flex min-w-0 gap-3">
        <span className="shrink-0">
          <PostThumb post={post} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold break-words text-brown">
            {author}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[13px] text-muted">
            <RelativePostedAt at={post.createdAt} />
            <span className="inline-flex items-center gap-1 font-semibold text-peach-ink">
              <Heart size={13} fill="currentColor" aria-hidden="true" />
              {post.likeCount}
              <span className="sr-only">paws</span>
            </span>
          </p>
          <PostBadges post={post} />
        </div>
      </div>
      <p className="line-clamp-3 text-sm leading-6 break-words text-brown-2">
        {post.caption}
      </p>
      <div className={cn("mt-auto flex flex-wrap gap-2", CARD_TAP)}>
        <PostActions post={post} />
      </div>
    </li>
  );
}

export function CommunityBoard({
  list,
  q,
  filter,
  range,
  from: rangeFrom,
  to: rangeTo,
}: CommunityBoardProps) {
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
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <div className="min-w-0">
          <h1 className="font-display text-[30px] font-bold tracking-tight text-brown">
            Community Moderation
          </h1>
          <p className="mt-1 max-w-[640px] text-sm leading-6 text-muted">
            Review photos and lost-pet alerts shared by the community.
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
            all: communityListHref({
              q,
              filter,
              range: "all",
              perPage: list.perPage,
            }),
            "7d": communityListHref({
              q,
              filter,
              range: "7d",
              perPage: list.perPage,
            }),
            "30d": communityListHref({
              q,
              filter,
              range: "30d",
              perPage: list.perPage,
            }),
          }}
          clearHref={communityListHref({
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
            pathname="/admin/community"
            label="Search by author, pet, caption or place"
            placeholder="Search by author, pet, caption or place"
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
                href={communityListHref({ ...hrefOpts, filter: item.id })}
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
        {list.posts.length === 0 ? (
          <div className="p-4">
            <EmptyState
              title="No posts match this view"
              text="Try another filter, or search by a different author or caption."
            />
          </div>
        ) : (
          <>
            <ul className="grid gap-3 bg-ivory/40 p-3 md:grid-cols-2 lg:hidden">
              {list.posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </ul>
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full text-left xl:table-fixed">
                <colgroup>
                  <col className="w-[11%]" />
                  <col className="w-[18%]" />
                  <col className="w-[28%]" />
                  <col className="w-[8%]" />
                  <col className="w-[13%]" />
                  <col className="w-[22%]" />
                </colgroup>
                <thead>
                  <tr className="border-b border-line bg-ivory text-[11px] font-semibold tracking-[0.08em] text-muted uppercase">
                    <th className="px-4 py-3 font-semibold">
                      <span className="xl:hidden">Photo</span>
                      <span className="hidden xl:inline">Thumbnail</span>
                    </th>
                    <th className="px-4 py-3 font-semibold">Author / Pet</th>
                    <th className="px-4 py-3 font-semibold">Caption</th>
                    <th className="px-4 py-3 font-semibold">Paws</th>
                    <th className="px-4 py-3 font-semibold">Posted</th>
                    <th className="px-4 py-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {list.posts.map((post) => {
                    const author = post.author.name.trim() || "Member";
                    return (
                      <tr
                        key={post.id}
                        className="border-b border-line last:border-0 hover:bg-row-hover"
                      >
                        <td className="px-4 py-3.5 align-middle max-xl:w-24 max-xl:min-w-24">
                          <PostThumb post={post} />
                        </td>
                        <td className="px-4 py-3.5 align-middle">
                          <p className="text-sm font-semibold text-brown">
                            {author}
                          </p>
                          {/* TODO: CommunityPost has no petId; pets belong to User / SitterRequest only. */}
                        </td>
                        <td className="px-4 py-3.5 align-middle max-xl:w-full max-xl:max-w-0">
                          <p className="line-clamp-4 text-sm leading-6 break-words text-brown-2">
                            {post.caption}
                          </p>
                          <PostBadges post={post} />
                        </td>
                        <td className="px-4 py-3.5 align-middle">
                          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-peach-ink">
                            <Heart
                              size={15}
                              fill="currentColor"
                              aria-hidden="true"
                            />
                            {post.likeCount}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 align-middle text-sm text-brown">
                          <RelativePostedAt at={post.createdAt} />
                        </td>
                        <td className="px-4 py-3.5 align-middle">
                          <div className="flex flex-wrap gap-1.5">
                            <PostActions post={post} />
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
              ? "Showing 0 of 0 posts"
              : `Showing ${from}–${to} of ${list.total} posts`}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <UsersPerPageSelect
              value={list.perPage}
              hrefs={{
                5: communityListHref({ ...hrefOpts, perPage: 5 }),
                10: communityListHref({ ...hrefOpts, perPage: 10 }),
                25: communityListHref({ ...hrefOpts, perPage: 25 }),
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
                  href={communityListHref({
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
                    href={communityListHref({ ...hrefOpts, page })}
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
                  href={communityListHref({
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
  );
}
