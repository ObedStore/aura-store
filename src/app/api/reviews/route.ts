import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

// GET /api/reviews?skinId=xxx
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const skinId = searchParams.get("skinId");

    if (!skinId) {
      return NextResponse.json(
        { error: "Skin ID diperlukan" },
        { status: 400 }
      );
    }

    const reviews = await prisma.review.findMany({
      where: { skinId },
      include: {
        user: { select: { id: true, name: true, image: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: reviews });
  } catch (error) {
    console.error("Get reviews error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

// POST /api/reviews - Add a review
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const { skinId, rating, comment } = await req.json();

    if (!skinId || !rating || !comment) {
      return NextResponse.json(
        { error: "Semua field harus diisi" },
        { status: 400 }
      );
    }

    // Check if user has purchased this skin
    const hasPurchased = await prisma.purchase.findFirst({
      where: { userId: user.id, skinId, status: "completed" },
    });

    if (!hasPurchased) {
      return NextResponse.json(
        { error: "Kamu harus membeli skin ini terlebih dahulu" },
        { status: 400 }
      );
    }

    // Check if already reviewed
    const existingReview = await prisma.review.findFirst({
      where: { userId: user.id, skinId },
    });

    if (existingReview) {
      return NextResponse.json(
        { error: "Kamu sudah memberikan review untuk skin ini" },
        { status: 400 }
      );
    }

    const review = await prisma.review.create({
      data: {
        userId: user.id,
        skinId,
        rating: parseInt(rating),
        comment,
      },
      include: {
        user: { select: { id: true, name: true, image: true } },
      },
    });

    // Update average rating on skin
    const avgResult = await prisma.review.aggregate({
      where: { skinId },
      _avg: { rating: true },
    });

    await prisma.skin.update({
      where: { id: skinId },
      data: { averageRating: avgResult._avg.rating || 0 },
    });

    return NextResponse.json(
      { success: true, data: review },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create review error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

