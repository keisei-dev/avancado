import { prisma } from "@/lib/prisma/client";
import type { PetProfile } from "@/lib/pets/types";

export async function getProfileData(userId: string, viewerId: string) {
    const user = await prisma.user.findFirst({
        where: { id: userId, accountStatus: "ACTIVE" },
        select: {
            id: true, name: true, image: true, isVerified: true,
            accountStatus: true, createdAt: true, areaName: true, bio: true,
            careSpecies: true, certificateName: true, certificateIssuedBy: true,
            sittingExperience: true,
        },
    });
    if (!user) return null;

    const sitterReviewWhere = {
        revieweeId: userId,
        status: "ACTIVE" as const,
        request: { authorId: { not: userId } },
    };

    const reviews = await prisma.review.findMany({
        where: sitterReviewWhere,
        orderBy: { createdAt: "desc" },
        select: {
            id: true, rating: true, comment: true, createdAt: true,
            reviewer: { select: { name: true, image: true } },
        },
    });

    const sitterRating = await prisma.review.aggregate({ where: sitterReviewWhere, _avg: { rating: true }, _count: { _all: true } });
    const petRows = await prisma.pet.findMany({
        where: { ownerId: userId, status: "ACTIVE" },
        orderBy: { createdAt: "asc" },
        select: {
            id: true, name: true, species: true, breed: true, birthDate: true,
            weight: true, gender: true, isNeutered: true, isVaccinated: true,
            notes: true, imageUrl: true, updatedAt: true,
        },
    });

    const pets: PetProfile[] = petRows.map((pet) => ({
        ...pet,
        birthDate: pet.birthDate ? pet.birthDate.toISOString().slice(0, 10) : null,
        weight: pet.weight === null ? null : Number(pet.weight),
        updatedAt: pet.updatedAt.toISOString(),
    }));

    const postRows = await prisma.communityPost.findMany({
        where: { authorId: userId, status: { not: "HIDDEN" } },
        include: {
            author: { select: { id: true, name: true, image: true, isVerified: true } },
            likes: { where: { userId: viewerId }, select: { userId: true } }, // viewer, not owner
        },
        orderBy: { createdAt: "desc" },
    });
    const completedSits = await prisma.sitterApply.count({
        where: { applicantId: userId, status: "ACCEPTED", request: { status: "DONE" } },
    });

    // Sitters' feedback about this member as a pet owner:
    // reviews on requests this member posted (Good = 5, Not great = 1)
    const ownerReviewWhere = {
        revieweeId: userId,
        status: "ACTIVE" as const,
        request: { authorId: userId },
    };
    const ownerGood = await prisma.review.count({ where: { ...ownerReviewWhere, rating: 5 } });
    const ownerReviews = await prisma.review.count({ where: ownerReviewWhere });

    return { user, reviews, sitterRating, pets, postRows, completedSits, ownerGood, ownerReviews };
}