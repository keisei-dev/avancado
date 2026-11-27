import { prisma } from "@/lib/prisma/client";

export async function getHomeData(memberId: string | null) {
    const lostPets = await prisma.communityPost.findMany({
        where: {
            type: "LOST_PET",
            status: "ACTIVE",
            author: { accountStatus: "ACTIVE" },
        },
        select: { id: true, caption: true, imageUrl: true, location: true },
        orderBy: { createdAt: "desc" },
        take: 3, // only show the 3 most recent lost pets
    });

    const candidates = await prisma.user.findMany({
        where: { isVerified: true, accountStatus: "ACTIVE" },
        select: {
            id: true,
            name: true,
            image: true,
            reviewsReceived: {
                where: { status: "ACTIVE" },
                select: { rating: true },
            },
            _count: {
                select: {
                    sitterApplications: {
                        where: { status: "ACCEPTED", request: { status: "DONE" } },
                    },
                    communityPosts: {
                        where: { status: "ACTIVE" },
                    },
                },
            },
        },
    });


    const sitters = candidates
        .filter((user) => user._count.sitterApplications >= 1)
        .map((user) => {
            const ratings = user.reviewsReceived.map((review) => review.rating);
            const total = ratings.reduce((sum, rating) => sum + rating, 0);
            return {
                id: user.id,
                name: user.name,
                image: user.image,
                sits: user._count.sitterApplications,
                rating: ratings.length ? total / ratings.length : 0,
                communityPosts: user._count.communityPosts,
            };
        })
        .sort((a, b) => {
            // Rule 1: more finished sits first
            if (b.sits !== a.sits) return b.sits - a.sits;
            // Rule 2: same number of sits → higher stars first
            if (b.rating !== a.rating) return b.rating - a.rating;
            // Rule 3: same stars → more active community posts first
            return b.communityPosts - a.communityPosts;
        })
        .slice(0, 3);

    const lostCount = await prisma.communityPost.count({ where: { type: "LOST_PET", status: "ACTIVE", author: { accountStatus: "ACTIVE" } } });
    const openRequests = await prisma.sitterRequest.count({ where: { status: "OPEN" } });

    const sitterNeeds = await prisma.sitterRequest.findMany({
        where: {
            status: "OPEN",
            author: { accountStatus: "ACTIVE" }, // skip deactivated members
        },
        select: {
            id: true,
            title: true,
            areaName: true,
            startAt: true,
            pet: { select: { name: true, species: true, imageUrl: true } },
        },
        orderBy: { createdAt: "desc" },
    });


    const heroPet = await prisma.pet.findFirst({
        where: memberId
            ? { ownerId: memberId, status: "ACTIVE" }
            : { status: "ACTIVE", imageUrl: { not: null }, owner: { accountStatus: "ACTIVE" } },
        select: { id: true, name: true, species: true, imageUrl: true },
        orderBy: { createdAt: "asc" },
    });



    const neighbourPets = await prisma.pet.findMany({
        where: {
            status: "ACTIVE", // skip pets the owner removed
            owner: { accountStatus: "ACTIVE" }, // skip deactivated members
        },
        select: {
            id: true,
            name: true,
            species: true,
            imageUrl: true,
            owner: { select: { id: true, name: true } }, // the owner's name
        },
        orderBy: [
            // 1. Pets whose owner posts the most come first
            { owner: { communityPosts: { _count: "desc" } } },
            // 2. Same number of posts → newest pet first
            { createdAt: "desc" },
        ],
    });

    const places = await prisma.place.findMany({
        where: { status: "ACTIVE" }, // skip places an admin hid
        select: {
            id: true,
            name: true,
            imageUrl: true,
            address: true,
            category: { select: { name: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 6,

    });


    const communityPosts = await prisma.communityPost.findMany({
        where: {
            status: { not: "HIDDEN" }, // skip posts an admin hid
            author: { accountStatus: "ACTIVE" }, // skip deactivated members
        },
        select: {
            id: true,
            caption: true,
            imageUrl: true,
            location: true,
            type: true,
            status: true,
            likeCount: true,
            author: { select: { name: true, image: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 6,
    });

    return { lostPets, sitters, lostCount, openRequests, sitterNeeds, heroPet, neighbourPets, places, communityPosts };
}




