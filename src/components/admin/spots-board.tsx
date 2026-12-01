"use client";

import { useMemo, useState, useTransition } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import {
  ChevronDown,
  Eye,
  EyeOff,
  Flag,
  MapPin,
  Pencil,
  Plus,
  Tags,
  Trash2,
} from "lucide-react";
import {
  deleteSpot,
  dismissPlaceReport,
  setSpotHidden,
} from "@/app/admin/(protected)/spots/actions";
import { CategoryManager } from "@/components/admin/category-manager";
import { SpotFormModal } from "@/components/admin/spot-form-modal";
import { categoryLabel } from "@/components/map/categories";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useDebouncedSearch } from "@/components/admin/admin-search-field";
import { SearchField } from "@/components/ui/search-field";
import { Toast } from "@/components/ui/toast";
import { splitPlaceReason } from "@/lib/report/place-reasons";

// Same map as the user site
const MapCore = dynamic(() => import("@/components/map/map-core"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse bg-cream" />,
});

export type SpotCategory = {
  id: string;
  name: string;
  slug: string;
  placeCount: number;
};

export type AdminSpot = {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  imageUrl: string | null;
  openingHours: string | null;
  phone: string | null;
  description: string | null;
  hidden: boolean;
  category: Omit<SpotCategory, "placeCount">;
};

export type PlaceReport = {
  id: string;
  placeId: string;
  reason: string;
  date: string;
};

const actionClass =
  "inline-flex h-8 items-center gap-1.5 rounded-10 border border-line bg-white px-2.5 text-[13px] font-medium text-brown transition-colors hover:bg-ivory disabled:opacity-50";
const dangerClass = `${actionClass} text-coral! hover:bg-coral-soft!`;

export function SpotsBoard({
  categories,
  places,
  reports,
  adminId,
}: {
  categories: SpotCategory[];
  places: AdminSpot[];
  reports: PlaceReport[];
  adminId: string;
}) {
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedSearch(query);
  const [selectedId, setSelectedId] = useState(places[0]?.id);
  const [editing, setEditing] = useState<{
    spot: AdminSpot | null;
    fromReport: boolean;
  } | null>(null);
  const [deleting, setDeleting] = useState<AdminSpot | null>(null);
  const [managingCategories, setManagingCategories] = useState(false);
  // Reports start closed to keep the page simple
  const [reportsOpen, setReportsOpen] = useState(false);
  // New id so the same toast can show again
  const [notice, setNotice] = useState<{ id: number; text: string } | null>(
    null,
  );
  const [pending, startTransition] = useTransition();

  const showNotice = (text: string) =>
    setNotice((prev) => ({ id: (prev?.id ?? 0) + 1, text }));

  // Back to All if the chosen category was deleted or got a new icon
  const activeCategory = categories.some((c) => c.slug === category)
    ? category
    : "all";

  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    return places.filter((spot) => {
      if (activeCategory !== "all" && spot.category.slug !== activeCategory) {
        return false;
      }
      return !q || `${spot.name} ${spot.address}`.toLowerCase().includes(q);
    });
  }, [places, activeCategory, debouncedQuery]);

  const selected = filtered.find((s) => s.id === selectedId) ?? filtered[0];
  const placeById = new Map(places.map((p) => [p.id, p]));
  const reportedIds = new Set(reports.map((r) => r.placeId));

  const chips = [
    { slug: "all", label: "All" },
    ...categories.map((c) => ({ slug: c.slug, label: categoryLabel(c) })),
  ];

  const run = (
    action: () => Promise<{ ok: boolean; error?: string }>,
    message: string,
  ) => {
    startTransition(async () => {
      try {
        const result = await action();
        showNotice(
          result.ok ? message : (result.error ?? "Something went wrong."),
        );
      } catch {
        showNotice("Something went wrong. Please try again.");
      }
    });
  };

  const toggleHidden = (spot: AdminSpot) =>
    run(
      () => setSpotHidden(spot.id, !spot.hidden),
      spot.hidden
        ? `${spot.name} is back on the map.`
        : `${spot.name} is hidden from the map.`,
    );

  const confirmDelete = () => {
    if (!deleting) return;
    const spot = deleting;
    run(async () => {
      const result = await deleteSpot(spot.id);
      setDeleting(null);
      return result;
    }, "Place deleted from the map.");
  };

  return (
    <div className="-mx-4 -my-5 md:-mx-8 md:-my-8 md:grid md:h-[calc(100dvh-64px)] md:grid-cols-2">
      <section className="flex min-h-0 flex-col md:overflow-y-auto">
        <div className="border-b border-line px-5 pt-7 pb-5 md:px-7 md:pt-8">
          <h1 className="font-display text-[26px] font-bold tracking-[-0.02em] text-brown">
            Pet-Friendly Spots Management
          </h1>
          <p className="mt-0.5 text-[15px] text-muted">
            Manage trusted places across Vancouver.
          </p>

          {reports.length > 0 && (
            <section className="mt-5 rounded-20 border border-coral/30 bg-coral-soft px-4">
              <h2>
                <button
                  type="button"
                  aria-expanded={reportsOpen}
                  onClick={() => setReportsOpen((open) => !open)}
                  className="flex w-full items-center justify-between gap-3 py-3.5 text-left"
                >
                  <span className="font-display text-base font-bold text-brown">
                    Place reports
                  </span>
                  <span className="flex items-center gap-2">
                    <Badge tone="amber">{reports.length} open</Badge>
                    <ChevronDown
                      size={18}
                      aria-hidden="true"
                      className={`text-muted transition-transform ${
                        reportsOpen ? "rotate-180" : ""
                      }`}
                    />
                  </span>
                </button>
              </h2>
              <div
                hidden={!reportsOpen}
                className="divide-y divide-coral-line border-t border-coral-line"
              >
                {reports.map((report) => {
                  const place = placeById.get(report.placeId);
                  const { label, details } = splitPlaceReason(report.reason);
                  return (
                    <article key={report.id} className="py-3">
                      <div className="min-w-0">
                        <strong className="block truncate text-sm font-semibold text-brown">
                          {place?.name ?? "Deleted place"}
                        </strong>
                        <span className="mt-0.5 flex items-center gap-1.5 text-[13px] text-coral">
                          <Flag size={12} aria-hidden="true" />
                          {label} · {report.date}
                        </span>
                        {details && (
                          <p className="mt-1.5 text-[13px] wrap-break-word whitespace-pre-line text-brown-2">
                            {details}
                          </p>
                        )}
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={pending}
                          className={actionClass}
                          onClick={() =>
                            run(
                              () => dismissPlaceReport(report.id),
                              "Report rejected. The place was not changed.",
                            )
                          }
                        >
                          Reject report
                        </button>
                        {place && (
                          <>
                            <button
                              type="button"
                              className={actionClass}
                              onClick={() =>
                                setEditing({ spot: place, fromReport: true })
                              }
                            >
                              <Pencil size={14} aria-hidden="true" />
                              Edit place
                            </button>
                            <button
                              type="button"
                              className={dangerClass}
                              onClick={() => setDeleting(place)}
                            >
                              <Trash2 size={14} aria-hidden="true" />
                              Delete place
                            </button>
                          </>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          <div
            role="group"
            aria-label="Categories"
            className="-mx-5 mt-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] md:-mx-7 md:px-7 [&::-webkit-scrollbar]:hidden"
          >
            {chips.map((chip) => {
              const active = chip.slug === activeCategory;
              return (
                <button
                  key={chip.slug}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(chip.slug)}
                  className={`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "border-olive-dark bg-olive-dark text-white"
                      : "border-line-strong bg-white text-brown hover:border-beige"
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex gap-3">
            <SearchField
              label="Search places"
              placeholder="Search places..."
              value={query}
              onValueChange={setQuery}
              className="flex-1 bg-white"
            />
            <Button
              variant="secondary"
              aria-label="Manage categories"
              title="Manage categories"
              onClick={() => setManagingCategories(true)}
            >
              <Tags size={18} aria-hidden="true" />
            </Button>
            <Button
              onClick={() => setEditing({ spot: null, fromReport: false })}
            >
              <Plus size={18} aria-hidden="true" />
              Add Spot
            </Button>
          </div>
        </div>

        <div className="grid gap-3 px-5 py-4 md:px-7">
          {filtered.map((spot) => {
            const active = selected?.id === spot.id;
            return (
              <article
                key={spot.id}
                onClick={() => setSelectedId(spot.id)}
                className={`flex cursor-pointer gap-4 rounded-16 border bg-white p-3 transition-shadow ${
                  active
                    ? "border-olive ring-2 ring-sage"
                    : "border-line hover:shadow-card"
                }`}
              >
                <div
                  className={`relative h-[100px] w-[112px] shrink-0 overflow-hidden rounded-12 bg-cream ${
                    spot.hidden ? "opacity-50" : ""
                  }`}
                >
                  {spot.imageUrl && (
                    <Image
                      src={spot.imageUrl}
                      alt=""
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex flex-wrap gap-1.5">
                    <Badge tone="default">{spot.category.name}</Badge>
                    {spot.hidden && (
                      <Badge tone="slate" icon={<EyeOff size={11} />}>
                        Hidden
                      </Badge>
                    )}
                    {reportedIds.has(spot.id) && (
                      <Badge tone="red" icon={<Flag size={11} />}>
                        Reported
                      </Badge>
                    )}
                  </div>
                  <div className={spot.hidden ? "opacity-50" : ""}>
                    <h3 className="truncate font-display text-[15px] font-semibold text-brown">
                      {spot.name}
                    </h3>
                    <p className="mt-0.5 flex items-center gap-1.5 truncate text-[13px] text-muted">
                      <MapPin
                        size={15}
                        className="shrink-0"
                        aria-hidden="true"
                      />
                      {spot.address}
                    </p>
                  </div>
                  <div
                    className="mt-2 flex flex-wrap gap-2"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      className={actionClass}
                      onClick={() => setEditing({ spot, fromReport: false })}
                    >
                      <Pencil size={15} aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={pending}
                      className={actionClass}
                      onClick={() => toggleHidden(spot)}
                    >
                      {spot.hidden ? (
                        <>
                          <Eye size={15} aria-hidden="true" />
                          Unhide
                        </>
                      ) : (
                        <>
                          <EyeOff size={15} aria-hidden="true" />
                          Hide
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      className={dangerClass}
                      onClick={() => setDeleting(spot)}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
          {!filtered.length && (
            <p className="text-sm text-muted">No spots match this filter.</p>
          )}
        </div>
      </section>

      <div className="isolate h-[360px] border-line md:h-full md:border-l">
        <MapCore
          places={filtered}
          selected={selected}
          onSelect={(place) => setSelectedId(place.id)}
          showDetailsLink={false}
        />
      </div>

      {managingCategories && (
        <CategoryManager
          categories={categories}
          onClose={() => setManagingCategories(false)}
          onDone={showNotice}
        />
      )}

      {editing && (
        <SpotFormModal
          adminId={adminId}
          spot={editing.spot}
          categories={categories}
          resolveReports={editing.fromReport}
          onClose={() => setEditing(null)}
          onSaved={(message) => {
            setEditing(null);
            showNotice(message);
          }}
        />
      )}

      <Modal
        open={Boolean(deleting)}
        onClose={() => !pending && setDeleting(null)}
        eyebrow="Permanent action"
        title={`Delete “${deleting?.name ?? ""}”?`}
        lead="This permanently removes it from Avancado and cannot be undone. Use Hide if you might want to restore it later."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setDeleting(null)}
              disabled={pending}
            >
              Cancel
            </Button>
            <Button variant="danger" loading={pending} onClick={confirmDelete}>
              <Trash2 size={16} aria-hidden="true" />
              Delete permanently
            </Button>
          </>
        }
      />

      {notice && <Toast key={notice.id} message={notice.text} />}
    </div>
  );
}
