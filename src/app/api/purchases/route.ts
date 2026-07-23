import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

// GET /api/purchases - Get user's purchase history
export async function GET(req: Request) {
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

    const purchases = await prisma.purchase.findMany({
      where: { userId: user.id },
      include: {
        skin: {
          include: { images: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: purchases });
  } catch (error) {
    console.error("Get purchases error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}

// POST /api/purchases - Create a new purchase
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

    const { skinId, depositId } = await req.json();

    if (!skinId || !depositId) {
      return NextResponse.json(
        { error: "Skin ID dan Deposit ID diperlukan" },
        { status: 400 }
      );
    }

    // Check if skin exists and not sold
    const skin = await prisma.skin.findUnique({
      where: { id: skinId },
    });

    if (!skin) {
      return NextResponse.json(
        { error: "Skin tidak ditemukan" },
        { status: 404 }
      );
    }

    if (skin.sold) {
      return NextResponse.json(
        { error: "Skin sudah terjual" },
        { status: 400 }
      );
    }

    // Check if user already bought this skin
    const existingPurchase = await prisma.purchase.findFirst({
      where: { userId: user.id, skinId },
    });

    if (existingPurchase) {
      return NextResponse.json(
        { error: "Kamu sudah memiliki skin ini" },
        { status: 400 }
      );
    }

    // Create purchase
    const purchase = await prisma.purchase.create({
      data: {
        userId: user.id,
        skinId,
        price: skin.price,
        depositId,
        status: "completed",
      },
    });

    // Mark skin as sold
    await prisma.skin.update({
      where: { id: skinId },
      data: {
        sold: true,
        purchaseCount: { increment: 1 },
      },
    });

    return NextResponse.json(
      { success: true, data: purchase },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create purchase error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 }
    );
  }
}

