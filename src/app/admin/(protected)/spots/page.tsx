// Notion flow: Admin: Map

import type { Metadata } from "next";
import { Suspense } from "react";
import { ReportStatus } from "@/generated/prisma/client";
import { SpotsBoard } from "@/components/admin/spots-board";
import { requireAdmin } from "@/lib/auth/admin";
import { prisma } from "@/lib/prisma/client";
import { timeAgo } from "@/lib/sitter-board/format";

export const metadata: Metadata = {
  title: "Pet-Friendly Spots",
};

export default function AdminSpotsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading spots…</p>}>
      <SpotsContent />
    </Suspense>
  );
}

async function SpotsContent() {
  const admin = await requireAdmin();

  const [categories, places, reports] = await Promise.all([
    prisma.placeCategory.findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { places: true } } },
    }),
    prisma.place.findMany({
      orderBy: { name: "asc" },
      include: { category: true },
    }),
    prisma.report.findMany({
      where: { placeId: { not: null }, status: ReportStatus.OPEN },
      orderBy: { createdAt: "desc" },
      select: { id: true, placeId: true, reason: true, createdAt: true },
    }),
  ]);

  return (
    <SpotsBoard
      adminId={admin.id}
      categories={categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        placeCount: c._count.places,
      }))}
      places={places.map((place) => ({
        id: place.id,
        name: place.name,
        address: place.address,
        latitude: Number(place.latitude),
        longitude: Number(place.longitude),
        imageUrl: place.imageUrl,
        openingHours: place.openingHours,
        phone: place.phone,
        description: place.description,
        hidden: place.status === "HIDDEN",
        category: {
          id: place.category.id,
          name: place.category.name,
          slug: place.category.slug,
        },
      }))}
      reports={reports.map((r) => ({
        id: r.id,
        placeId: r.placeId!,
        reason: r.reason,
        date: timeAgo(r.createdAt),
      }))}
    />
  );
}
