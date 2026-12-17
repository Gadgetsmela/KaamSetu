import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getUser } from "@/lib/getUser";

export async function POST(req: Request) {
  try {
    const user = await getUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { revieweeId, rating, comment } = body;

    const ratingNumber = Number(rating);

    if (!revieweeId || !ratingNumber) {
      return NextResponse.json(
        {
          success: false,
          message: "Reviewee and rating required",
        },
        { status: 400 }
      );
    }

    if (ratingNumber < 1 || ratingNumber > 5) {
      return NextResponse.json(
        {
          success: false,
          message: "Rating must be between 1 and 5",
        },
        { status: 400 }
      );
    }

    if (revieweeId === user.userId) {
      return NextResponse.json(
        {
          success: false,
          message: "You cannot review yourself",
        },
        { status: 400 }
      );
    }

    if (!Number.isInteger(ratingNumber)) {
      return NextResponse.json(
        { success: false, message: "Rating must be a whole number from 1 to 5" },
        { status: 400 }
      );
    }

    // Review sirf tab, jab dono ke beech ek COMPLETED booking ho.
    // Pehle koi bhi kisi ko bhi fake 1-star / 5-star review de sakta tha.
    const completedBooking = await prisma.booking.findFirst({
      where: {
        status: { in: ["COMPLETED", "REVIEWED"] },
        OR: [
          { ownerId: user.userId, workerId: revieweeId },
          { workerId: user.userId, ownerId: revieweeId },
        ],
      },
      select: { ownerId: true },
    });

    if (!completedBooking) {
      return NextResponse.json(
        { success: false, message: "You can review only after the work is completed" },
        { status: 403 }
      );
    }

    const type =
      completedBooking.ownerId === user.userId ? "OWNER_TO_WORKER" : "WORKER_TO_OWNER";

    const review = await prisma.review.create({
      data: {
        reviewerId: user.userId,
        revieweeId,
        type,
        rating: ratingNumber,
        comment: typeof comment === "string" ? comment.slice(0, 1000) : "",
      },
      include: {
        reviewer: {
          select: {
            id: true,
            name: true,
            role: true,
          },
        },
        reviewee: {
          select: {
            id: true,
            name: true,
            role: true,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Review submitted successfully",
      data: review,
    });
  } catch (error) {
    console.error("REVIEW POST ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Review failed",
      },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    const reviews = await prisma.review.findMany({
      where: userId
        ? {
            revieweeId: userId,
          }
        : {},
      include: {
        reviewer: {
          select: {
            id: true,
            name: true,
            role: true,
          },
        },
        reviewee: {
          select: {
            id: true,
            name: true,
            role: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const totalReviews = reviews.length;
    const averageRating =
      totalReviews > 0
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews
        : 0;

    return NextResponse.json({
      success: true,
      data: {
        reviews,
        totalReviews,
        averageRating: Number(averageRating.toFixed(1)),
      },
    });
  } catch (error) {
    console.error("REVIEW GET ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch reviews",
      },
      { status: 500 }
    );
  }
}